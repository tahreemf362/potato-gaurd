import type {
  AdvisoryGuideSection,
  DocumentedRule,
  FarmProfile,
  GeocodingResult,
  GrowthStage,
  LeafDiagnosisResult,
  LeafScanRecord,
  RiskAssessmentRecord,
  RuleEvaluationResult,
  RuleTestCaseResult,
  UserPublic,
  WeatherForecastData,
} from '../types/potatoguard';

let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (inMemoryToken) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  const res = await fetch(path, { ...options, headers });
  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      if (res.status === 404) {
        throw new Error(
          'Server API route not found (404). Make sure the api/ folder and vercel.json are deployed from your project root (not dist/ only) and redeploy.'
        );
      }
      throw new Error(`Unexpected response from server (${res.status})`);
    }
  }

  if (!res.ok) {
    const errMsg =
      typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${res.status}`;
    throw new Error(errMsg);
  }

  return data as T;
}

export interface AuthResponse {
  token: string;
  user: UserPublic;
  farms: FarmProfile[];
}

export async function loginFarmer(email: string, password: string): Promise<AuthResponse> {
  const data = await apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setAuthToken(data.token);
  return data;
}

export async function registerFarmer(input: {
  name: string;
  email: string;
  password: string;
  city: string;
}): Promise<AuthResponse> {
  const data = await apiRequest<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  setAuthToken(data.token);
  return data;
}

export async function fetchFarms(): Promise<FarmProfile[]> {
  const data = await apiRequest<{ farms: FarmProfile[] }>('/api/farms');
  return data.farms;
}

export async function createFarm(input: {
  name: string;
  locationName: string;
  latitude: number;
  longitude: number;
  areaAcres: number;
  plantingDate: string;
  growthStage: GrowthStage;
}): Promise<FarmProfile> {
  const data = await apiRequest<{ farm: FarmProfile }>('/api/farms', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.farm;
}

export async function updateFarm(
  farmId: string,
  patch: Partial<{
    name: string;
    locationName: string;
    latitude: number;
    longitude: number;
    areaAcres: number;
    plantingDate: string;
    growthStage: GrowthStage;
  }>
): Promise<FarmProfile> {
  const data = await apiRequest<{ farm: FarmProfile }>(`/api/farms/${encodeURIComponent(farmId)}`, {
    method: 'PUT',
    body: JSON.stringify(patch),
  });
  return data.farm;
}

export async function deleteFarm(farmId: string): Promise<void> {
  await apiRequest<{ deleted: boolean }>(`/api/farms/${encodeURIComponent(farmId)}`, {
    method: 'DELETE',
  });
}

export async function searchLocations(query: string): Promise<GeocodingResult[]> {
  const data = await apiRequest<{ results: GeocodingResult[] }>(
    `/api/geocode?q=${encodeURIComponent(query)}`
  );
  return data.results;
}

export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<{ displayName: string; latitude: number; longitude: number }> {
  const data = await apiRequest<{
    location: { displayName: string; latitude: number; longitude: number };
  }>(
    `/api/reverse-geocode?lat=${encodeURIComponent(String(latitude))}&lon=${encodeURIComponent(
      String(longitude)
    )}`
  );
  return data.location;
}

export async function fetchApproxLocation(): Promise<{
  displayName: string;
  latitude: number;
  longitude: number;
}> {
  const data = await apiRequest<{
    location: { displayName: string; latitude: number; longitude: number };
  }>('/api/approx-location');
  return data.location;
}

export async function fetchWeather(
  latitude: number,
  longitude: number,
  label: string
): Promise<WeatherForecastData> {
  const data = await apiRequest<{ forecast: WeatherForecastData }>(
    `/api/weather?lat=${encodeURIComponent(String(latitude))}&lon=${encodeURIComponent(
      String(longitude)
    )}&label=${encodeURIComponent(label)}`
  );
  return data.forecast;
}

export async function runFarmAssessment(farmId: string): Promise<{
  forecast: WeatherForecastData;
  evaluation: RuleEvaluationResult;
  assessment: RiskAssessmentRecord;
}> {
  return apiRequest(`/api/farms/${encodeURIComponent(farmId)}/assess`, {
    method: 'POST',
  });
}

export async function fetchAssessments(farmId?: string): Promise<RiskAssessmentRecord[]> {
  const suffix = farmId ? `?farmId=${encodeURIComponent(farmId)}` : '';
  const data = await apiRequest<{ assessments: RiskAssessmentRecord[] }>(
    `/api/assessments${suffix}`
  );
  return data.assessments;
}

export interface AdvisoryPayload {
  rules: DocumentedRule[];
  advisories: AdvisoryGuideSection[];
  education: {
    pathogen: string;
    overview: string;
    symptoms: string[];
    growthStageContext: Array<{ stage: GrowthStage; note: string }>;
  };
  disclaimer: string;
  testSuite: RuleTestCaseResult[];
}

export async function fetchAdvisoryReference(): Promise<AdvisoryPayload> {
  return apiRequest<AdvisoryPayload>('/api/advisory');
}

export async function diagnoseLeafImage(input: {
  farmId: string;
  imageBase64: string;
  mimeType: string;
  fileName: string;
  weatherRiskLevel?: 'Low' | 'Medium' | 'High';
}): Promise<{ diagnosis: LeafDiagnosisResult; scan: LeafScanRecord }> {
  return apiRequest('/api/diagnose', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function fetchLeafScans(farmId?: string): Promise<LeafScanRecord[]> {
  const suffix = farmId ? `?farmId=${encodeURIComponent(farmId)}` : '';
  const data = await apiRequest<{ scans: LeafScanRecord[] }>(`/api/leaf-scans${suffix}`);
  return data.scans;
}

