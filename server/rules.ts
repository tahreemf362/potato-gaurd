import type {
  AdvisoryGuideSection,
  DailyWeatherSummary,
  DocumentedRule,
  GrowthStage,
  HourlyWeatherPoint,
  RiskLevel,
  RuleConditionMatch,
  RuleEvaluationResult,
  RuleTestCaseResult,
} from '../src/types/potatoguard.ts';

export const DISCLAIMER_TEXT =
  'Estimated risk only based on published weather rules and Open-Meteo forecasts. It does not confirm infection, guarantee prevention, or replace expert agricultural advice.';

export const DOCUMENTED_RULES: DocumentedRule[] = [
  {
    id: 'hutton-criteria',
    name: 'Hutton Criteria (Medium Risk Baseline)',
    targetRisk: 'Medium',
    sourceRef: 'Dancey, Ph.D. dissertation, Univ. of Dundee, 2018 [1]',
    definition:
      'Two consecutive days with a daily minimum temperature of at least 10.0 °C and at least 6 hours of relative humidity >= 90% on each of the two days.',
    limitation:
      'Calibrated for Great Britain potato crops; local microclimates and cultivar resistance can vary.',
  },
  {
    id: 'thurston-favorable',
    name: 'Thurston Favorable Period (High Risk Escalation)',
    targetRisk: 'High',
    sourceRef: 'Thurston, Knutson & Eide, American Potato Journal, 1958 [2]',
    definition:
      'Hutton Criteria met AND at least one day with >= 10 hours of relative humidity > 90% while temperatures remain between 15.6 °C and 25.0 °C (60–77 °F).',
    limitation:
      'Originated from US field observations; foliar wetness duration can differ under wind or irrigation.',
  },
  {
    id: 'jhulsacast-7day',
    name: 'JHULSACAST 7-Day Moving Sum (High Risk Regional Model)',
    targetRisk: 'High',
    sourceRef: 'Arora, Ahmad & Singh, Potato Journal, 2013 [3]',
    definition:
      '7-day cumulative moving sum reaches >= 90 hours of relative humidity > 85% AND >= 115 hours with temperature between 7.2 °C and 26.6 °C.',
    limitation:
      'Calibrated for Punjab, India; suitable as a regional South Asian indicator subject to local field scouting.',
  },
];

export const ADVISORY_GUIDE: AdvisoryGuideSection[] = [
  {
    riskLevel: 'Low',
    headline: 'Routine Monitoring & Preventive Hygiene',
    inspectionFrequency: 'Weekly field inspection',
    actions: [
      'Conduct routine weekly scouting across lower leaves and shaded field margins.',
      'Remove volunteer potato plants and cover or compost nearby cull piles.',
      'Ensure drainage channels remain clear to prevent standing water after rainfall.',
      'Record planting date and crop growth stage updates as canopy develops.',
    ],
  },
  {
    riskLevel: 'Medium',
    headline: 'Elevated Risk — Active Field Scouting',
    inspectionFrequency: 'Inspect fields every 2–3 days',
    actions: [
      'Inspect fields for early water-soaked leaf lesions or white sporulation on leaf undersides within 2–3 days.',
      'Avoid overhead irrigation late in the afternoon or evening so foliage dries before nightfall.',
      'Prioritize scouting in low-lying, sheltered, or dense-canopy rows where humidity lingers.',
      'Consult a local agricultural extension officer if suspicious lesions are observed.',
    ],
  },
  {
    riskLevel: 'High',
    headline: 'High Weather Favorability — Immediate Inspection & Extension Guidance',
    inspectionFrequency: 'Daily scouting of high-risk plots',
    actions: [
      'Perform immediate field inspection, paying close attention to sheltered edges and dense lower foliage.',
      'Isolate or carefully rogue confirmed infected plants to limit local spore spread.',
      'Improve airflow and surface drainage where feasible and halt unnecessary late-day irrigation.',
      'Seek local agricultural extension advice promptly regarding approved protective management options.',
    ],
  },
];

export const LATE_BLIGHT_EDUCATION = {
  pathogen: 'Phytophthora infestans',
  overview:
    'Late blight is an oomycete disease affecting potato foliage, stems, and tubers. Cool-to-moderate temperatures paired with prolonged high relative humidity (>= 85–90%) and leaf wetness allow rapid sporangia production and foliar spread.',
  symptoms: [
    'Pale-to-dark green water-soaked spots on leaf tips or margins that quickly turn dark brown or purplish-black.',
    'Delicate white cottony mold ring on the underside of leaves around lesion borders during humid mornings.',
    'Dark brown-to-black firm lesions on stems and petioles that can cause stem collapse.',
    'Reddish-brown granular rot beneath the skin of infected tubers.',
  ],
  growthStageContext: [
    {
      stage: 'Emergence' as GrowthStage,
      note: 'Early shoots are exposed to soil-borne or cull-pile inoculum; keep surrounding volunteer tubers cleared.',
    },
    {
      stage: 'Vegetative growth' as GrowthStage,
      note: 'Rapid leaf expansion increases target foliage area; monitor humidity accumulation inside expanding rows.',
    },
    {
      stage: 'Tuber initiation' as GrowthStage,
      note: 'Canopy closure begins to trap moisture inside the microclimate, prolonging high-humidity periods.',
    },
    {
      stage: 'Tuber bulking' as GrowthStage,
      note: 'Dense foliage slows leaf drying after dew or rain, making early lesion detection critical to protect yield formation.',
    },
    {
      stage: 'Maturity' as GrowthStage,
      note: 'Rain can wash spores from senescing vines down into soil cracks toward maturing tubers.',
    },
  ],
};

function getDayLabel(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}

export function aggregateHourlyToDaily(hourly: HourlyWeatherPoint[]): DailyWeatherSummary[] {
  const byDay = new Map<string, HourlyWeatherPoint[]>();
  for (const pt of hourly) {
    const dayKey = pt.time.slice(0, 10);
    const list = byDay.get(dayKey);
    if (list) {
      list.push(pt);
    } else {
      byDay.set(dayKey, [pt]);
    }
  }

  const summaries: DailyWeatherSummary[] = [];
  for (const [date, pts] of Array.from(byDay.entries()).sort(([a], [b]) => a.localeCompare(b))) {
    const temps = pts.map((p) => p.temperature);
    const rhs = pts.map((p) => p.relativeHumidity);
    const minTemp = Math.min(...temps);
    const maxTemp = Math.max(...temps);
    const meanTemp = temps.reduce((s, v) => s + v, 0) / temps.length;
    const meanRh = rhs.reduce((s, v) => s + v, 0) / rhs.length;
    const hoursRh90 = pts.filter((p) => p.relativeHumidity >= 90).length;
    const hoursRh85 = pts.filter((p) => p.relativeHumidity > 85).length;
    const hoursThurstonFavorable = pts.filter(
      (p) => p.relativeHumidity > 90 && p.temperature >= 15.6 && p.temperature <= 25.0
    ).length;
    const hoursJhulsacastTemp = pts.filter(
      (p) => p.temperature >= 7.2 && p.temperature <= 26.6
    ).length;
    const precipitationSum = Number(pts.reduce((s, p) => s + p.precipitation, 0).toFixed(1));
    const huttonDayMet = minTemp >= 10.0 && hoursRh90 >= 6;

    summaries.push({
      date,
      dayLabel: getDayLabel(date),
      minTemp: Number(minTemp.toFixed(1)),
      maxTemp: Number(maxTemp.toFixed(1)),
      meanTemp: Number(meanTemp.toFixed(1)),
      meanRh: Math.round(meanRh),
      hoursRh90,
      hoursRh85,
      hoursThurstonFavorable,
      hoursJhulsacastTemp,
      precipitationSum,
      huttonDayMet,
    });
  }

  return summaries;
}

export function evaluateLateBlightRisk(
  daily: DailyWeatherSummary[],
  growthStage: GrowthStage
): RuleEvaluationResult {
  const windowDays = daily.slice(0, 7);

  let huttonPeriodsFound = 0;
  const huttonPairs: string[] = [];
  for (let i = 0; i < windowDays.length - 1; i++) {
    if (windowDays[i].huttonDayMet && windowDays[i + 1].huttonDayMet) {
      huttonPeriodsFound += 1;
      huttonPairs.push(`${windowDays[i].dayLabel}–${windowDays[i + 1].dayLabel}`);
    }
  }

  const thurstonFavorableDaysList = windowDays.filter((d) => d.hoursThurstonFavorable >= 10);
  const thurstonFavorableDays = thurstonFavorableDaysList.length;

  const jhulsacast7DayRh85Hours = windowDays.reduce((sum, d) => sum + d.hoursRh85, 0);
  const jhulsacast7DayTempHours = windowDays.reduce((sum, d) => sum + d.hoursJhulsacastTemp, 0);

  const huttonMet = huttonPeriodsFound > 0;
  const thurstonMet = huttonMet && thurstonFavorableDays > 0;
  const jhulsacastMet = jhulsacast7DayRh85Hours >= 90 && jhulsacast7DayTempHours >= 115;

  let riskLevel: RiskLevel = 'Low';
  if (thurstonMet || jhulsacastMet) {
    riskLevel = 'High';
  } else if (huttonMet) {
    riskLevel = 'Medium';
  }

  const matchedRules: RuleConditionMatch[] = [
    {
      ruleId: 'hutton-criteria',
      ruleName: 'Hutton Criteria [1]',
      citation: 'Dancey (2018)',
      met: huttonMet,
      detail: huttonMet
        ? `Met on ${huttonPairs.join(', ')} (2 consecutive days with min temp >= 10 °C and >= 6 h RH >= 90%).`
        : 'Not met: no pair of consecutive days satisfied both min temp >= 10 °C and >= 6 hours of RH >= 90%.',
    },
    {
      ruleId: 'thurston-favorable',
      ruleName: 'Thurston Favorable Period [2]',
      citation: 'Thurston, Knutson & Eide (1958)',
      met: thurstonMet,
      detail: thurstonMet
        ? `Met alongside Hutton Criteria on ${thurstonFavorableDaysList.map((d) => d.dayLabel).join(', ')} (>= 10 h RH > 90% at 15.6–25 °C).`
        : thurstonFavorableDays > 0
          ? `${thurstonFavorableDays} day(s) had >= 10 h favorable RH/temp, but Hutton Criteria prerequisite was not met.`
          : 'Not met: fewer than 10 hours/day with RH > 90% in the 15.6–25 °C range.',
    },
    {
      ruleId: 'jhulsacast-7day',
      ruleName: 'JHULSACAST 7-Day Cumulative [3]',
      citation: 'Arora, Ahmad & Singh (2013)',
      met: jhulsacastMet,
      detail: jhulsacastMet
        ? `Met: 7-day totals reached ${jhulsacast7DayRh85Hours} h RH > 85% (>= 90 h) and ${jhulsacast7DayTempHours} h at 7.2–26.6 °C (>= 115 h).`
        : `Not met: 7-day totals are ${jhulsacast7DayRh85Hours}/90 h RH > 85% and ${jhulsacast7DayTempHours}/115 h at 7.2–26.6 °C.`,
    },
  ];

  const rainyDays = windowDays.filter((d) => d.precipitationSum >= 1.0);
  const totalRain = Number(windowDays.reduce((sum, d) => sum + d.precipitationSum, 0).toFixed(1));

  const reasons: string[] = [];
  if (huttonMet) {
    reasons.push(
      `Two consecutive days (${huttonPairs[0]}) satisfied Hutton Criteria (min temp >= 10 °C and >= 6 hours RH >= 90%).`
    );
  } else {
    reasons.push('No two consecutive forecast days met both Hutton Criteria temperature and humidity minimums.');
  }

  if (thurstonMet) {
    reasons.push(
      `Extended favorable period observed (${thurstonFavorableDays} day(s) with >= 10 hours above 90% RH between 15.6–25 °C).`
    );
  }

  if (jhulsacastMet) {
    reasons.push(
      `7-day cumulative humidity (${jhulsacast7DayRh85Hours} h > 85% RH) and mild temperature (${jhulsacast7DayTempHours} h in 7.2–26.6 °C) exceeded JHULSACAST thresholds.`
    );
  }

  if (rainyDays.length > 0) {
    reasons.push(
      `Forecast precipitation (${totalRain} mm across ${rainyDays.length} rainy day(s)) can keep potato foliage wet longer.`
    );
  } else {
    reasons.push('Minimal forecast rainfall reduces prolonged leaf wetness from rain.');
  }

  const stageNote =
    LATE_BLIGHT_EDUCATION.growthStageContext.find((s) => s.stage === growthStage)?.note ?? '';
  const contextualNotes: string[] = [
    `Crop stage (${growthStage}): ${stageNote}`,
  ];

  let plainExplanation = '';
  if (riskLevel === 'High') {
    plainExplanation =
      'Weather conditions over the 7-day forecast window strongly favor late blight development, meeting published High-risk thresholds due to sustained high humidity and moderate temperatures.';
  } else if (riskLevel === 'Medium') {
    plainExplanation =
      'Two consecutive forecast days meet the Hutton Criteria for potato late blight (minimum temperature >= 10 °C with at least 6 hours of relative humidity >= 90% each day).';
  } else {
    plainExplanation =
      'None of the documented Medium or High late blight risk thresholds are met in the current 7-day forecast window, keeping estimated weather risk low.';
  }

  if (rainyDays.length > 0) {
    plainExplanation += ` Forecast rain (${totalRain} mm) may further prolong leaf wetness.`;
  }

  const guide = ADVISORY_GUIDE.find((g) => g.riskLevel === riskLevel) ?? ADVISORY_GUIDE[0];
  const recommendations = [...guide.actions];
  if (growthStage === 'Tuber bulking' || growthStage === 'Tuber initiation') {
    recommendations.push(
      `Because the crop is at ${growthStage.toLowerCase()}, dense foliage slows canopy drying—prioritize inner-row inspection.`
    );
  }

  return {
    riskLevel,
    ruleSetVersion: 'Rule Set v1 (Hutton [1] · Thurston [2] · JHULSACAST [3])',
    huttonPeriodsFound,
    thurstonFavorableDays,
    jhulsacast7DayRh85Hours,
    jhulsacast7DayTempHours,
    reasons,
    contextualNotes,
    matchedRules,
    plainExplanation,
    recommendations,
    disclaimer: DISCLAIMER_TEXT,
  };
}

function buildSyntheticDay(
  date: string,
  temp: number,
  rh: number,
  rain = 0,
  hoursHighRh = 0,
  highRhValue = 92
): DailyWeatherSummary {
  const pts: HourlyWeatherPoint[] = [];
  for (let h = 0; h < 24; h++) {
    pts.push({
      time: `${date}T${String(h).padStart(2, '0')}:00`,
      temperature: temp,
      relativeHumidity: h < hoursHighRh ? highRhValue : rh,
      precipitation: h === 12 ? rain : 0,
    });
  }
  return aggregateHourlyToDaily(pts)[0];
}

export function runRuleConsistencyTests(): RuleTestCaseResult[] {
  const lowDays = [
    buildSyntheticDay('2026-10-01', 28, 52, 0, 0),
    buildSyntheticDay('2026-10-02', 29, 48, 0, 0),
    buildSyntheticDay('2026-10-03', 27, 55, 0, 0),
    buildSyntheticDay('2026-10-04', 26, 60, 0, 0),
    buildSyntheticDay('2026-10-05', 28, 50, 0, 0),
    buildSyntheticDay('2026-10-06', 29, 45, 0, 0),
    buildSyntheticDay('2026-10-07', 27, 52, 0, 0),
  ];
  const lowEval = evaluateLateBlightRisk(lowDays, 'Vegetative growth');

  const mediumDays = [
    buildSyntheticDay('2026-10-01', 12, 70, 1.2, 7, 92),
    buildSyntheticDay('2026-10-02', 13, 72, 2.0, 8, 93),
    buildSyntheticDay('2026-10-03', 22, 60, 0, 2, 91),
    buildSyntheticDay('2026-10-04', 24, 58, 0, 0),
    buildSyntheticDay('2026-10-05', 23, 55, 0, 0),
    buildSyntheticDay('2026-10-06', 25, 52, 0, 0),
    buildSyntheticDay('2026-10-07', 24, 54, 0, 0),
  ];
  const mediumEval = evaluateLateBlightRisk(mediumDays, 'Tuber bulking');

  const thurstonHighDays = [
    buildSyntheticDay('2026-10-01', 18, 70, 3.5, 11, 94),
    buildSyntheticDay('2026-10-02', 19, 72, 2.0, 8, 93),
    buildSyntheticDay('2026-10-03', 20, 68, 0, 4, 91),
    buildSyntheticDay('2026-10-04', 21, 65, 0, 0),
    buildSyntheticDay('2026-10-05', 22, 62, 0, 0),
    buildSyntheticDay('2026-10-06', 21, 64, 0, 0),
    buildSyntheticDay('2026-10-07', 20, 66, 0, 0),
  ];
  const thurstonHighEval = evaluateLateBlightRisk(thurstonHighDays, 'Tuber initiation');

  const jhulsacastHighDays = [
    buildSyntheticDay('2026-10-01', 17, 87, 0.5, 14, 88),
    buildSyntheticDay('2026-10-02', 18, 87, 0.5, 14, 88),
    buildSyntheticDay('2026-10-03', 17, 87, 0.5, 14, 88),
    buildSyntheticDay('2026-10-04', 19, 87, 0.5, 14, 88),
    buildSyntheticDay('2026-10-05', 18, 87, 0.5, 14, 88),
    buildSyntheticDay('2026-10-06', 17, 87, 0.5, 14, 88),
    buildSyntheticDay('2026-10-07', 18, 87, 0.5, 14, 88),
  ];
  const jhulsacastHighEval = evaluateLateBlightRisk(jhulsacastHighDays, 'Tuber bulking');

  return [
    {
      id: 'tc-low',
      title: 'TC-01: Warm & dry 7-day forecast',
      expectedRisk: 'Low',
      actualRisk: lowEval.riskLevel,
      passed: lowEval.riskLevel === 'Low',
      summary: 'No Hutton consecutive days, no Thurston period, JHULSACAST below thresholds.',
    },
    {
      id: 'tc-medium-hutton',
      title: 'TC-02: Two consecutive Hutton days (min >= 10 °C, >= 6 h RH >= 90%)',
      expectedRisk: 'Medium',
      actualRisk: mediumEval.riskLevel,
      passed: mediumEval.riskLevel === 'Medium',
      summary: `Detected ${mediumEval.huttonPeriodsFound} Hutton period(s) without High escalation.`,
    },
    {
      id: 'tc-high-thurston',
      title: 'TC-03: Hutton Criteria + Thurston Favorable Period (>= 10 h RH > 90% at 15.6–25 °C)',
      expectedRisk: 'High',
      actualRisk: thurstonHighEval.riskLevel,
      passed: thurstonHighEval.riskLevel === 'High',
      summary: `Hutton met + ${thurstonHighEval.thurstonFavorableDays} favorable day(s).`,
    },
    {
      id: 'tc-high-jhulsacast',
      title: 'TC-04: JHULSACAST 7-day cumulative (>= 90 h RH > 85% & >= 115 h at 7.2–26.6 °C)',
      expectedRisk: 'High',
      actualRisk: jhulsacastHighEval.riskLevel,
      passed: jhulsacastHighEval.riskLevel === 'High',
      summary: `${jhulsacastHighEval.jhulsacast7DayRh85Hours} h RH > 85%, ${jhulsacastHighEval.jhulsacast7DayTempHours} h mild temp.`,
    },
  ];
}
