export type RiskLevel = 'Low' | 'Medium' | 'High';

export type GrowthStage =
  | 'Emergence'
  | 'Vegetative growth'
  | 'Tuber initiation'
  | 'Tuber bulking'
  | 'Maturity';

export const GROWTH_STAGES: GrowthStage[] = [
  'Emergence',
  'Vegetative growth',
  'Tuber initiation',
  'Tuber bulking',
  'Maturity',
];

export interface UserPublic {
  id: string;
  name: string;
  email: string;
  city: string;
  createdAt: string;
}

export interface FarmProfile {
  id: string;
  userId: string;
  name: string;
  locationName: string;
  latitude: number;
  longitude: number;
  areaAcres: number;
  plantingDate: string;
  growthStage: GrowthStage;
  updatedAt: string;
}

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
  timezone?: string;
  displayName: string;
}

export interface HourlyWeatherPoint {
  time: string;
  temperature: number;
  relativeHumidity: number;
  precipitation: number;
}

export interface DailyWeatherSummary {
  date: string;
  dayLabel: string;
  minTemp: number;
  maxTemp: number;
  meanTemp: number;
  meanRh: number;
  hoursRh90: number;
  hoursRh85: number;
  hoursThurstonFavorable: number;
  hoursJhulsacastTemp: number;
  precipitationSum: number;
  huttonDayMet: boolean;
}

export interface WeatherForecastData {
  locationLabel: string;
  latitude: number;
  longitude: number;
  timezone: string;
  fetchedAt: string;
  current: {
    temperature: number;
    relativeHumidity: number;
    precipitation24h: number;
    time: string;
  };
  daily: DailyWeatherSummary[];
  summaryText: string;
  source: string;
}

export interface RuleConditionMatch {
  ruleId: string;
  ruleName: string;
  citation: string;
  met: boolean;
  detail: string;
}

export interface RuleEvaluationResult {
  riskLevel: RiskLevel;
  ruleSetVersion: string;
  huttonPeriodsFound: number;
  thurstonFavorableDays: number;
  jhulsacast7DayRh85Hours: number;
  jhulsacast7DayTempHours: number;
  reasons: string[];
  contextualNotes: string[];
  matchedRules: RuleConditionMatch[];
  plainExplanation: string;
  recommendations: string[];
  disclaimer: string;
}

export interface RiskAssessmentRecord {
  id: string;
  userId: string;
  farmId: string;
  farmName: string;
  locationName: string;
  growthStage: GrowthStage;
  assessedAt: string;
  riskLevel: RiskLevel;
  temperatureCurrent: number;
  relativeHumidityCurrent: number;
  precipitation24h: number;
  weatherSummary: string;
  primaryRecommendation: string;
  evaluation: RuleEvaluationResult;
  dailySnapshot: DailyWeatherSummary[];
  isSampleEntry?: boolean;
}

export interface DocumentedRule {
  id: string;
  name: string;
  targetRisk: RiskLevel;
  sourceRef: string;
  definition: string;
  limitation: string;
}

export interface AdvisoryGuideSection {
  riskLevel: RiskLevel;
  headline: string;
  inspectionFrequency: string;
  actions: string[];
}

export interface RuleTestCaseResult {
  id: string;
  title: string;
  expectedRisk: RiskLevel;
  actualRisk: RiskLevel;
  passed: boolean;
  summary: string;
}

export type LeafDiseaseClass =
  | 'Early Blight'
  | 'Late Blight'
  | 'Healthy'
  | 'Uncertain';

export type PlantVillageLabel =
  | 'Potato___Early_blight'
  | 'Potato___Late_blight'
  | 'Potato___Healthy'
  | 'Uncertain';

export interface LeafDiagnosisResult {
  predictedClass: LeafDiseaseClass;
  plantVillageLabel: PlantVillageLabel;
  pathogen: string;
  confidencePercent: number;
  severity: 'None' | 'Mild' | 'Moderate' | 'Severe';
  observedSymptoms: string[];
  differentialNotes: string;
  recommendedActions: string[];
  weatherCorrelation: string;
  disclaimer: string;
}

export interface LeafScanRecord {
  id: string;
  userId: string;
  farmId: string;
  farmName: string;
  locationName: string;
  growthStage: GrowthStage;
  fileName: string;
  scannedAt: string;
  diagnosis: LeafDiagnosisResult;
}

