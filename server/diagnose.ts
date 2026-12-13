import { GoogleGenAI, Type } from '@google/genai';
import type {
  GrowthStage,
  LeafDiagnosisResult,
  LeafDiseaseClass,
  PlantVillageLabel,
  RiskLevel,
} from '../src/types/potatoguard.ts';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add GEMINI_API_KEY in Vercel (Project -> Settings -> Environment Variables) or AI Studio Secrets, then redeploy.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function normalizeClass(value: string): {
  predictedClass: LeafDiseaseClass;
  plantVillageLabel: PlantVillageLabel;
  pathogen: string;
} {
  const lower = value.toLowerCase();
  if (lower.includes('early')) {
    return {
      predictedClass: 'Early Blight',
      plantVillageLabel: 'Potato___Early_blight',
      pathogen: 'Alternaria solani',
    };
  }
  if (lower.includes('late')) {
    return {
      predictedClass: 'Late Blight',
      plantVillageLabel: 'Potato___Late_blight',
      pathogen: 'Phytophthora infestans',
    };
  }
  if (lower.includes('healthy')) {
    return {
      predictedClass: 'Healthy',
      plantVillageLabel: 'Potato___Healthy',
      pathogen: 'None detected',
    };
  }
  return {
    predictedClass: 'Uncertain',
    plantVillageLabel: 'Uncertain',
    pathogen: 'Undetermined',
  };
}

export async function diagnosePotatoLeafImage(input: {
  imageBase64: string;
  mimeType: string;
  farmName: string;
  locationName: string;
  growthStage: GrowthStage;
  weatherRiskLevel?: RiskLevel;
}): Promise<LeafDiagnosisResult> {
  if (!ALLOWED_MIME_TYPES.has(input.mimeType)) {
    throw new Error('Unsupported image format. Upload a JPG, PNG, or WebP leaf photo.');
  }

  // Strip optional data URL prefix if sent
  const cleanBase64 = input.imageBase64.replace(/^data:[^;]+;base64,/, '').trim();
  if (!cleanBase64) {
    throw new Error('Empty image payload.');
  }

  const approxBytes = Math.ceil((cleanBase64.length * 3) / 4);
  if (approxBytes > 5 * 1024 * 1024) {
    throw new Error('Image exceeds the 5 MB upload limit.');
  }

  const ai = getGenAIClient();

  const weatherContext = input.weatherRiskLevel
    ? `Current 7-day Open-Meteo weather risk for ${input.farmName} (${input.locationName}) at growth stage "${input.growthStage}" is ${input.weatherRiskLevel}.`
    : `Farm ${input.farmName} (${input.locationName}) is currently at potato growth stage "${input.growthStage}".`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: input.mimeType,
            data: cleanBase64,
          },
        },
        {
          text:
            `Classify this uploaded image against the PlantVillage Potato Leaf classes: ` +
            `"Early Blight" (Alternaria solani: dark brown concentric bull's-eye target lesions with yellow chlorotic halo), ` +
            `"Late Blight" (Phytophthora infestans: irregular water-soaked dark greenish-brown/black lesions, often near leaf margins/tips, sometimes with pale/white fuzzy sporulation border), ` +
            `"Healthy" (uniform green potato leaf without blight lesions), or ` +
            `"Uncertain" (not a potato leaf, severely blurred, or indeterminate). ` +
            `${weatherContext} Provide concise, grounded agricultural guidance.`,
        },
      ],
    },
    config: {
      systemInstruction:
        'You are an agricultural plant pathology vision classifier specializing in potato foliage diseases (Early Blight, Late Blight, Healthy) aligned with the PlantVillage taxonomy. Be conservative: if the image is not clearly a potato leaf or lacks clear diagnostic features, classify as "Uncertain". Always pair observations with practical preventive guidance.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          predictedClass: {
            type: Type.STRING,
            description: 'Must be one of: Early Blight, Late Blight, Healthy, Uncertain',
          },
          confidencePercent: {
            type: Type.INTEGER,
            description: 'Estimated visual classification confidence from 0 to 100',
          },
          severity: {
            type: Type.STRING,
            description: 'Must be one of: None, Mild, Moderate, Severe',
          },
          observedSymptoms: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2 to 4 concrete visual traits observed in the leaf photo',
          },
          differentialNotes: {
            type: Type.STRING,
            description: 'Brief explanation distinguishing Early Blight vs Late Blight vs Healthy markers',
          },
          recommendedActions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 to 4 practical agronomic recommendations based on the result',
          },
          weatherCorrelation: {
            type: Type.STRING,
            description: 'How the visual result aligns with the farm weather risk and growth stage',
          },
        },
        required: [
          'predictedClass',
          'confidencePercent',
          'severity',
          'observedSymptoms',
          'differentialNotes',
          'recommendedActions',
          'weatherCorrelation',
        ],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Vision model returned an empty response.');
  }

  let parsed: {
    predictedClass: string;
    confidencePercent: number;
    severity: string;
    observedSymptoms: string[];
    differentialNotes: string;
    recommendedActions: string[];
    weatherCorrelation: string;
  };
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Could not parse structured diagnosis from vision model.');
  }

  const normalized = normalizeClass(parsed.predictedClass ?? '');
  const validSeverities = new Set(['None', 'Mild', 'Moderate', 'Severe']);
  const severity = validSeverities.has(parsed.severity)
    ? (parsed.severity as LeafDiagnosisResult['severity'])
    : normalized.predictedClass === 'Healthy'
      ? 'None'
      : 'Moderate';

  return {
    predictedClass: normalized.predictedClass,
    plantVillageLabel: normalized.plantVillageLabel,
    pathogen: normalized.pathogen,
    confidencePercent: Math.max(0, Math.min(100, Math.round(Number(parsed.confidencePercent) || 0))),
    severity,
    observedSymptoms: Array.isArray(parsed.observedSymptoms) ? parsed.observedSymptoms.slice(0, 5) : [],
    differentialNotes: parsed.differentialNotes ?? '',
    recommendedActions: Array.isArray(parsed.recommendedActions)
      ? parsed.recommendedActions.slice(0, 5)
      : [],
    weatherCorrelation: parsed.weatherCorrelation ?? weatherContext,
    disclaimer:
      'AI-assisted visual screening only. Confirm suspected Early or Late Blight with a local agricultural extension officer before applying crop protection treatments.',
  };
}
