import type {
  GeocodingResult,
  HourlyWeatherPoint,
  WeatherForecastData,
} from '../src/types/potatoguard.ts';
import { aggregateHourlyToDaily } from './rules.ts';

interface OpenMeteoGeocodingApiResponse {
  results?: Array<{
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    admin1?: string;
    timezone?: string;
  }>;
}

interface OpenMeteoForecastApiResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  hourly?: {
    time: string[];
    temperature_2m: number[];
    relative_humidity_2m: number[];
    precipitation: number[];
  };
}

export async function geocodeLocation(query: string): Promise<GeocodingResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '6');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const response = await fetch(url.toString(), {
    signal: AbortSignal.timeout(8000),
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Open-Meteo Geocoding API returned status ${response.status}`);
  }

  const data = (await response.json()) as OpenMeteoGeocodingApiResponse;
  if (!data.results || data.results.length === 0) {
    return [];
  }

  return data.results.map((item) => {
    const parts = [item.name, item.admin1, item.country].filter(Boolean);
    return {
      id: item.id,
      name: item.name,
      latitude: Number(item.latitude.toFixed(4)),
      longitude: Number(item.longitude.toFixed(4)),
      country: item.country ?? '',
      admin1: item.admin1,
      timezone: item.timezone,
      displayName: parts.join(', '),
    };
  });
}

export async function fetchWeatherForecast(
  latitude: number,
  longitude: number,
  locationLabel: string
): Promise<WeatherForecastData> {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error('Invalid coordinates provided for weather lookup.');
  }
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    throw new Error('Coordinates out of valid geographic range.');
  }

  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set('hourly', 'temperature_2m,relative_humidity_2m,precipitation');
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '7');

  const response = await fetch(url.toString(), {
    signal: AbortSignal.timeout(10000),
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Open-Meteo Forecast API returned status ${response.status}`);
  }

  const data = (await response.json()) as OpenMeteoForecastApiResponse;
  if (
    !data.hourly ||
    !Array.isArray(data.hourly.time) ||
    data.hourly.time.length === 0
  ) {
    throw new Error('Open-Meteo Forecast API returned incomplete hourly data.');
  }

  const hourly: HourlyWeatherPoint[] = data.hourly.time.map((t, idx) => ({
    time: t,
    temperature: Number((data.hourly?.temperature_2m[idx] ?? 0).toFixed(1)),
    relativeHumidity: Math.round(data.hourly?.relative_humidity_2m[idx] ?? 0),
    precipitation: Number((data.hourly?.precipitation[idx] ?? 0).toFixed(2)),
  }));

  const daily = aggregateHourlyToDaily(hourly).slice(0, 7);

  // Use midday or current hour approximation from first 24 hours
  const nowHour = new Date().getUTCHours();
  const currentIdx = Math.min(nowHour, hourly.length - 1);
  const currentPt = hourly[currentIdx] ?? hourly[0];
  const precipitation24h = Number(
    hourly
      .slice(0, 24)
      .reduce((sum, pt) => sum + pt.precipitation, 0)
      .toFixed(1)
  );

  const avgMin = daily.reduce((s, d) => s + d.minTemp, 0) / Math.max(daily.length, 1);
  const avgMax = daily.reduce((s, d) => s + d.maxTemp, 0) / Math.max(daily.length, 1);
  const maxRhHours = Math.max(...daily.map((d) => d.hoursRh90), 0);
  const totalRain7d = Number(daily.reduce((s, d) => s + d.precipitationSum, 0).toFixed(1));

  let summaryText = `7-day temperatures range between ${avgMin.toFixed(1)} °C and ${avgMax.toFixed(1)} °C`;
  if (maxRhHours >= 6) {
    summaryText += `, with up to ${maxRhHours} hours/day above 90% relative humidity`;
  } else {
    summaryText += `, with relative humidity mostly staying below prolonged 90% thresholds`;
  }
  if (totalRain7d >= 2) {
    summaryText += ` and ${totalRain7d} mm total expected precipitation. Forecast values can change and may differ from conditions in an individual field.`;
  } else {
    summaryText += ` and minimal rainfall (${totalRain7d} mm total). Forecast values can change and may differ from conditions in an individual field.`;
  }

  return {
    locationLabel,
    latitude: Number(data.latitude.toFixed(4)),
    longitude: Number(data.longitude.toFixed(4)),
    timezone: data.timezone ?? 'UTC',
    fetchedAt: new Date().toISOString(),
    current: {
      temperature: currentPt.temperature,
      relativeHumidity: currentPt.relativeHumidity,
      precipitation24h,
      time: currentPt.time,
    },
    daily,
    summaryText,
    source: 'Weather data by Open-Meteo.com',
  };
}

export async function reverseGeocodeLocation(
  latitude: number,
  longitude: number
): Promise<{ displayName: string; latitude: number; longitude: number }> {
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error('Coordinates out of valid range.');
  }

  const latFixed = Number(latitude.toFixed(4));
  const lonFixed = Number(longitude.toFixed(4));

  try {
    const url = new URL('https://nominatim.openstreetmap.org/reverse');
    url.searchParams.set('format', 'jsonv2');
    url.searchParams.set('lat', String(latFixed));
    url.searchParams.set('lon', String(lonFixed));
    url.searchParams.set('zoom', '12');
    url.searchParams.set('accept-language', 'en');

    const response = await fetch(url.toString(), {
      signal: AbortSignal.timeout(5000),
      headers: {
        Accept: 'application/json',
        'User-Agent': 'PotatoGuardAI-FYP/1.0',
      },
    });

    if (response.ok) {
      const data = (await response.json()) as {
        address?: {
          village?: string;
          town?: string;
          city?: string;
          county?: string;
          state_district?: string;
          state?: string;
          country?: string;
        };
        display_name?: string;
      };
      const addr = data.address;
      if (addr) {
        const locality =
          addr.village ||
          addr.town ||
          addr.city ||
          addr.county ||
          addr.state_district;
        const parts = [locality, addr.state, addr.country].filter(Boolean);
        if (parts.length > 0) {
          return {
            displayName: parts.join(', '),
            latitude: latFixed,
            longitude: lonFixed,
          };
        }
      }
      if (data.display_name) {
        const shortParts = data.display_name
          .split(',')
          .slice(0, 3)
          .map((p) => p.trim())
          .filter(Boolean);
        if (shortParts.length > 0) {
          return {
            displayName: shortParts.join(', '),
            latitude: latFixed,
            longitude: lonFixed,
          };
        }
      }
    }
  } catch {
    // Fall back cleanly to formatted coordinates if Nominatim times out
  }

  return {
    displayName: `${latFixed.toFixed(4)}° N, ${lonFixed.toFixed(4)}° E`,
    latitude: latFixed,
    longitude: lonFixed,
  };
}

