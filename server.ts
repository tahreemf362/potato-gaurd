import 'dotenv/config';
import express from 'express';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import {
  GROWTH_STAGES,
  type GrowthStage,
} from './src/types/potatoguard.ts';
import {
  hashPassword,
  requireAuth,
  signAuthToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth.ts';
import {
  addAssessmentRecord,
  addLeafScanRecord,
  createFarmForUser,
  createUser,
  deleteFarmForUser,
  findUserByEmail,
  findUserById,
  getAssessmentsForUser,
  getFarmByIdForUser,
  getFarmsForUser,
  getLeafScansForUser,
  toPublicUser,
  updateFarmForUser,
} from './server/db.ts';
import { diagnosePotatoLeafImage } from './server/diagnose.ts';
import {
  ADVISORY_GUIDE,
  DISCLAIMER_TEXT,
  DOCUMENTED_RULES,
  LATE_BLIGHT_EDUCATION,
  evaluateLateBlightRisk,
  runRuleConsistencyTests,
} from './server/rules.ts';
import {
  fetchWeatherForecast,
  geocodeLocation,
  reverseGeocodeLocation,
} from './server/weather.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function isValidGrowthStage(value: unknown): value is GrowthStage {
  return typeof value === 'string' && (GROWTH_STAGES as string[]).includes(value);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'PotatoGuard AI' });
  });

  // --- Auth Routes ---
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { name, email, password, city } = req.body ?? {};
      if (
        typeof name !== 'string' ||
        name.trim().length < 2 ||
        typeof email !== 'string' ||
        !email.includes('@') ||
        typeof password !== 'string' ||
        password.length < 8 ||
        typeof city !== 'string' ||
        city.trim().length < 2
      ) {
        res.status(400).json({
          error:
            'Please provide your name, a valid email, a password (at least 8 characters), and your farm city.',
        });
        return;
      }

      const existing = findUserByEmail(email);
      if (existing) {
        res.status(409).json({ error: 'An account with this email already exists.' });
        return;
      }

      let defaultCoords: { latitude: number; longitude: number; resolvedName: string } | undefined;
      try {
        const matches = await geocodeLocation(city.trim());
        if (matches.length > 0) {
          defaultCoords = {
            latitude: matches[0].latitude,
            longitude: matches[0].longitude,
            resolvedName: matches[0].displayName,
          };
        }
      } catch {
        // Proceed with fallback coordinates if geocoding service is temporarily unreachable
      }

      const { user, defaultFarm } = createUser({
        name,
        email,
        city,
        passwordHash: hashPassword(password),
        defaultCoords,
      });

      const token = signAuthToken(user);
      res.status(201).json({ token, user, farms: [defaultFarm] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed.';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const stored = findUserByEmail(email);
    if (!stored || !verifyPassword(password, stored.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const user = toPublicUser(stored);
    const token = signAuthToken(user);
    const farms = getFarmsForUser(user.id);
    res.json({ token, user, farms });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = findUserById(req.authUserId!);
    if (!user) {
      res.status(401).json({ error: 'User account not found.' });
      return;
    }
    const farms = getFarmsForUser(user.id);
    res.json({ user: toPublicUser(user), farms });
  });

  // --- Farm & Crop Profile Routes ---
  app.get('/api/farms', requireAuth, (req: AuthenticatedRequest, res) => {
    const farms = getFarmsForUser(req.authUserId!);
    res.json({ farms });
  });

  app.post('/api/farms', requireAuth, (req: AuthenticatedRequest, res) => {
    const { name, locationName, latitude, longitude, areaAcres, plantingDate, growthStage } =
      req.body ?? {};

    if (
      typeof name !== 'string' ||
      name.trim().length < 2 ||
      typeof locationName !== 'string' ||
      locationName.trim().length < 2 ||
      typeof latitude !== 'number' ||
      typeof longitude !== 'number' ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      typeof areaAcres !== 'number' ||
      areaAcres <= 0 ||
      typeof plantingDate !== 'string' ||
      !isValidGrowthStage(growthStage)
    ) {
      res.status(400).json({ error: 'Invalid farm or crop profile data.' });
      return;
    }

    const farm = createFarmForUser(req.authUserId!, {
      name,
      locationName,
      latitude: Number(latitude.toFixed(4)),
      longitude: Number(longitude.toFixed(4)),
      areaAcres: Number(areaAcres.toFixed(2)),
      plantingDate,
      growthStage,
    });
    res.status(201).json({ farm });
  });

  app.put('/api/farms/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const farmId = String(req.params.id ?? '');
    const { name, locationName, latitude, longitude, areaAcres, plantingDate, growthStage } =
      req.body ?? {};

    const patch: Record<string, unknown> = {};
    if (typeof name === 'string' && name.trim().length >= 2) patch.name = name.trim();
    if (typeof locationName === 'string' && locationName.trim().length >= 2) {
      patch.locationName = locationName.trim();
    }
    if (typeof latitude === 'number' && Number.isFinite(latitude) && latitude >= -90 && latitude <= 90) {
      patch.latitude = Number(latitude.toFixed(4));
    }
    if (typeof longitude === 'number' && Number.isFinite(longitude) && longitude >= -180 && longitude <= 180) {
      patch.longitude = Number(longitude.toFixed(4));
    }
    if (typeof areaAcres === 'number' && Number.isFinite(areaAcres) && areaAcres > 0) {
      patch.areaAcres = Number(areaAcres.toFixed(2));
    }
    if (typeof plantingDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(plantingDate)) {
      patch.plantingDate = plantingDate;
    }
    if (isValidGrowthStage(growthStage)) {
      patch.growthStage = growthStage;
    }

    const updated = updateFarmForUser(farmId, req.authUserId!, patch);
    if (!updated) {
      res.status(404).json({ error: 'Farm not found.' });
      return;
    }
    res.json({ farm: updated });
  });

  app.delete('/api/farms/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const farmId = String(req.params.id ?? '');
    const deleted = deleteFarmForUser(farmId, req.authUserId!);
    if (!deleted) {
      res.status(400).json({ error: 'Cannot delete the only farm profile or farm not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // --- Weather & Geocoding Integration Routes ---
  app.get('/api/geocode', requireAuth, async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    if (q.trim().length < 2) {
      res.status(400).json({ error: 'Enter at least 2 characters to search a city or place.' });
      return;
    }
    try {
      const results = await geocodeLocation(q);
      res.json({ results });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Geocoding lookup failed.';
      res.status(502).json({ error: msg });
    }
  });

  app.get('/api/reverse-geocode', requireAuth, async (req, res) => {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      res.status(400).json({ error: 'Valid latitude and longitude are required.' });
      return;
    }
    try {
      const location = await reverseGeocodeLocation(lat, lon);
      res.json({ location });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Reverse geocoding failed.';
      res.status(400).json({ error: msg });
    }
  });

  app.get('/api/approx-location', requireAuth, async (req, res) => {
    try {
      const forwarded = req.headers['x-forwarded-for'];
      const rawFirst = Array.isArray(forwarded)
        ? forwarded[0]
        : typeof forwarded === 'string'
          ? forwarded.split(',')[0]?.trim()
          : '';
      const candidate = rawFirst || req.socket.remoteAddress || '';
      const cleanIp = candidate.replace(/^::ffff:/, '');
      const isPublicIp =
        net.isIP(cleanIp) !== 0 &&
        cleanIp !== '127.0.0.1' &&
        cleanIp !== '::1' &&
        !cleanIp.startsWith('10.') &&
        !cleanIp.startsWith('192.168.') &&
        !/^172\.(1[6-9]|2\d|3[0-1])\./.test(cleanIp);

      const lookupUrl = isPublicIp
        ? `https://ipwho.is/${encodeURIComponent(cleanIp)}`
        : 'https://ipwho.is/';

      const response = await fetch(lookupUrl, {
        signal: AbortSignal.timeout(5000),
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        res.status(502).json({ error: 'Approximate location service unavailable.' });
        return;
      }

      const data = (await response.json()) as {
        success?: boolean;
        latitude?: number;
        longitude?: number;
        city?: string;
        region?: string;
        country?: string;
      };

      if (
        !data.success ||
        typeof data.latitude !== 'number' ||
        typeof data.longitude !== 'number'
      ) {
        res.status(502).json({ error: 'Could not determine approximate location.' });
        return;
      }

      const displayName =
        [data.city, data.region, data.country].filter(Boolean).join(', ') ||
        `${data.latitude.toFixed(4)}° N, ${data.longitude.toFixed(4)}° E`;

      res.json({
        location: {
          latitude: Number(data.latitude.toFixed(4)),
          longitude: Number(data.longitude.toFixed(4)),
          displayName,
        },
      });
    } catch {
      res.status(502).json({ error: 'Approximate location lookup failed.' });
    }
  });

  app.get('/api/weather', requireAuth, async (req, res) => {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);
    const label = typeof req.query.label === 'string' && req.query.label.trim()
      ? req.query.label.trim()
      : `${lat.toFixed(2)}, ${lon.toFixed(2)}`;

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      res.status(400).json({ error: 'Valid latitude and longitude parameters are required.' });
      return;
    }

    try {
      const forecast = await fetchWeatherForecast(lat, lon, label);
      res.json({ forecast });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Weather forecast retrieval failed.';
      res.status(502).json({ error: msg });
    }
  });

  // --- Rule-Based Risk Assessment & History Routes ---
  app.post('/api/farms/:id/assess', requireAuth, async (req: AuthenticatedRequest, res) => {
    const farmId = String(req.params.id ?? '');
    const farm = getFarmByIdForUser(farmId, req.authUserId!);
    if (!farm) {
      res.status(404).json({ error: 'Farm not found.' });
      return;
    }

    try {
      const forecast = await fetchWeatherForecast(
        farm.latitude,
        farm.longitude,
        farm.locationName
      );
      const evaluation = evaluateLateBlightRisk(forecast.daily, farm.growthStage);

      const minTempRange = Math.min(...forecast.daily.map((d) => d.minTemp));
      const maxHours90 = Math.max(...forecast.daily.map((d) => d.hoursRh90));
      const totalRain = Number(
        forecast.daily.reduce((s, d) => s + d.precipitationSum, 0).toFixed(1)
      );

      const weatherSummary = `Min ${minTempRange} °C, up to ${maxHours90} h/day RH >= 90%, 7-day rain ${totalRain} mm`;
      const primaryRecommendation =
        evaluation.recommendations[0] ?? 'Continue routine field monitoring.';

      const assessment = addAssessmentRecord({
        userId: req.authUserId!,
        farmId: farm.id,
        farmName: farm.name,
        locationName: farm.locationName,
        growthStage: farm.growthStage,
        assessedAt: new Date().toISOString(),
        riskLevel: evaluation.riskLevel,
        temperatureCurrent: forecast.current.temperature,
        relativeHumidityCurrent: forecast.current.relativeHumidity,
        precipitation24h: forecast.current.precipitation24h,
        weatherSummary,
        primaryRecommendation,
        evaluation,
        dailySnapshot: forecast.daily,
        isSampleEntry: false,
      });

      res.json({ forecast, evaluation, assessment });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to fetch Open-Meteo weather data for risk assessment.';
      res.status(502).json({ error: msg });
    }
  });

  app.get('/api/assessments', requireAuth, (req: AuthenticatedRequest, res) => {
    const farmId = typeof req.query.farmId === 'string' && req.query.farmId ? req.query.farmId : undefined;
    if (farmId) {
      const owned = getFarmByIdForUser(farmId, req.authUserId!);
      if (!owned) {
        res.status(404).json({ error: 'Farm not found.' });
        return;
      }
    }
    const assessments = getAssessmentsForUser(req.authUserId!, farmId);
    res.json({ assessments });
  });

  // --- Advisory, Documented Rules & Deterministic Rule Consistency Tests ---
  app.get('/api/advisory', requireAuth, (_req, res) => {
    res.json({
      rules: DOCUMENTED_RULES,
      advisories: ADVISORY_GUIDE,
      education: LATE_BLIGHT_EDUCATION,
      disclaimer: DISCLAIMER_TEXT,
      testSuite: runRuleConsistencyTests(),
    });
  });

  // --- Leaf Image Disease Diagnosis Routes ---
  app.post('/api/diagnose', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { farmId, imageBase64, mimeType, fileName, weatherRiskLevel } = req.body ?? {};
      if (
        typeof farmId !== 'string' ||
        typeof imageBase64 !== 'string' ||
        typeof mimeType !== 'string'
      ) {
        res.status(400).json({ error: 'Farm ID, image data, and MIME type are required.' });
        return;
      }

      const farm = getFarmByIdForUser(farmId, req.authUserId!);
      if (!farm) {
        res.status(404).json({ error: 'Farm not found.' });
        return;
      }

      const safeFileName =
        typeof fileName === 'string' && fileName.trim()
          ? fileName.trim().slice(0, 120)
          : 'potato-leaf.jpg';

      const validRisk =
        weatherRiskLevel === 'Low' ||
        weatherRiskLevel === 'Medium' ||
        weatherRiskLevel === 'High'
          ? weatherRiskLevel
          : undefined;

      const diagnosis = await diagnosePotatoLeafImage({
        imageBase64,
        mimeType,
        farmName: farm.name,
        locationName: farm.locationName,
        growthStage: farm.growthStage,
        weatherRiskLevel: validRisk,
      });

      const scan = addLeafScanRecord({
        userId: req.authUserId!,
        farmId: farm.id,
        farmName: farm.name,
        locationName: farm.locationName,
        growthStage: farm.growthStage,
        fileName: safeFileName,
        scannedAt: new Date().toISOString(),
        diagnosis,
      });

      res.json({ diagnosis, scan });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Leaf image analysis failed.';
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/leaf-scans', requireAuth, (req: AuthenticatedRequest, res) => {
    const farmId =
      typeof req.query.farmId === 'string' && req.query.farmId ? req.query.farmId : undefined;
    if (farmId) {
      const owned = getFarmByIdForUser(farmId, req.authUserId!);
      if (!owned) {
        res.status(404).json({ error: 'Farm not found.' });
        return;
      }
    }
    const scans = getLeafScansForUser(req.authUserId!, farmId);
    res.json({ scans });
  });

  // Vite middleware in development, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`PotatoGuard AI server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PotatoGuard AI server:', err);
  process.exit(1);
});
