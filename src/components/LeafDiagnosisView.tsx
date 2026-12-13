import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Code2,
  HelpCircle,
  ImagePlus,
  Leaf,
  Loader2,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { diagnoseLeafImage, fetchLeafScans } from '../lib/api';
import type {
  FarmProfile,
  LeafDiagnosisResult,
  LeafDiseaseClass,
  LeafScanRecord,
  RuleEvaluationResult,
} from '../types/potatoguard';

interface LeafDiagnosisViewProps {
  activeFarm: FarmProfile;
  evaluation: RuleEvaluationResult | null;
}

function DiseaseBadge({ label }: { label: LeafDiseaseClass }) {
  const map: Record<
    LeafDiseaseClass,
    { classes: string; Icon: typeof CheckCircle2 }
  > = {
    Healthy: {
      classes:
        'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-400/35',
      Icon: CheckCircle2,
    },
    'Early Blight': {
      classes:
        'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-400/35',
      Icon: AlertTriangle,
    },
    'Late Blight': {
      classes:
        'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-400/35',
      Icon: ShieldAlert,
    },
    Uncertain: {
      classes:
        'bg-slate-100 text-slate-700 border-slate-300 dark:bg-white/10 dark:text-[#D6EBDC] dark:border-white/20',
      Icon: HelpCircle,
    },
  };
  const { classes, Icon } = map[label];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold border rounded-md whitespace-nowrap shrink-0 ${classes}`}
    >
      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function LeafDiagnosisView({ activeFarm, evaluation }: LeafDiagnosisViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [subTab, setSubTab] = useState<'scanner' | 'pipeline'>('scanner');

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [fileName, setFileName] = useState<string>('');
  const [dragging, setDragging] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LeafDiagnosisResult | null>(null);
  const [scans, setScans] = useState<LeafScanRecord[]>([]);
  const [loadingScans, setLoadingScans] = useState(false);

  useEffect(() => {
    setLoadingScans(true);
    fetchLeafScans()
      .then(setScans)
      .catch(() => {
        // Non-blocking
      })
      .finally(() => setLoadingScans(false));
  }, []);

  function processFile(file: File) {
    setError(null);
    setResult(null);
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setError('Unsupported file format. Please upload a JPG, PNG, or WebP potato leaf photo.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image is larger than 5 MB. Please choose a smaller photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        setError('Could not read image file.');
        return;
      }
      setPreviewUrl(dataUrl);
      setImageBase64(dataUrl);
      setMimeType(file.type);
      setFileName(file.name);
    };
    reader.readAsDataURL(file);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }

  function handleClear() {
    setPreviewUrl(null);
    setImageBase64(null);
    setFileName('');
    setResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleAnalyze() {
    if (!imageBase64) return;
    setError(null);
    setAnalyzing(true);
    try {
      const res = await diagnoseLeafImage({
        farmId: activeFarm.id,
        imageBase64,
        mimeType,
        fileName,
        weatherRiskLevel: evaluation?.riskLevel,
      });
      setResult(res.diagnosis);
      setScans((prev) => [res.scan, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Leaf analysis failed.');
    } finally {
      setAnalyzing(false);
    }
  }

  const resultPanelStyle =
    result?.predictedClass === 'Late Blight'
      ? 'bg-rose-50/80 border-rose-200 dark:bg-rose-500/[0.12] dark:border-rose-400/35'
      : result?.predictedClass === 'Early Blight'
        ? 'bg-amber-50/80 border-amber-200 dark:bg-amber-500/[0.12] dark:border-amber-400/35'
        : result?.predictedClass === 'Healthy'
          ? 'bg-emerald-50/80 border-emerald-200 dark:bg-emerald-500/[0.12] dark:border-emerald-400/35'
          : 'bg-slate-50 border-slate-200 dark:bg-white/[0.06] dark:border-white/20';

  return (
    <div className="space-y-6">
      {/* Frosted Leaf Vision Banner */}
      <section className="pg-glass rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-emerald-400/10 blur-3xl"
        />
        <div className="space-y-2 relative">
          <div className="text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C]">
            PlantVillage Leaf Check · Linked with {activeFarm.name}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Scan Potato Leaf Photo
          </h1>
          <div className="flex items-center gap-2.5 text-[#0D5224] dark:text-[#A7D86C]" aria-hidden="true">
            <span className="h-px w-10 bg-emerald-900/15 dark:bg-white/20" />
            <Leaf className="w-3.5 h-3.5" />
            <span className="h-px w-10 bg-emerald-900/15 dark:bg-white/20" />
          </div>
          <p className="text-sm text-slate-600 dark:text-[#D6EBDC] max-w-2xl leading-relaxed">
            Upload a close-up leaf photo from your field to check for Early Blight, Late Blight, or Healthy foliage—plus instant care steps.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto items-center p-1 bg-emerald-950/[0.06] dark:bg-[#061A14]/70 border border-emerald-950/12 dark:border-white/15 rounded-xl self-start shrink-0 relative gap-1 sm:gap-0">
          <button
            type="button"
            onClick={() => setSubTab('scanner')}
            className={`px-3 sm:px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap text-center cursor-pointer ${
              subTab === 'scanner'
                ? 'bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] text-white shadow-sm'
                : 'text-slate-700 dark:text-[#D6EBDC] hover:bg-white/60 dark:hover:bg-white/[0.08]'
            }`}
          >
            Scan Leaf Photo
          </button>
          <button
            type="button"
            onClick={() => setSubTab('pipeline')}
            className={`px-3 sm:px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap text-center cursor-pointer ${
              subTab === 'pipeline'
                ? 'bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] text-white shadow-sm'
                : 'text-slate-700 dark:text-[#D6EBDC] hover:bg-white/60 dark:hover:bg-white/[0.08]'
            }`}
          >
            Kaggle Model
          </button>
        </div>
      </section>

      {subTab === 'scanner' ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Upload Panel */}
            <section className="pg-glass rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  1. Choose a leaf photo
                </h2>
                <span className="text-xs text-slate-500 dark:text-[#9BBDA9]">
                  JPG, PNG, WebP · Max 5 MB
                </span>
              </div>

              {!previewUrl ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
                    dragging
                      ? 'border-[#0D5224] bg-[#E9F6D4] dark:border-[#A7D86C] dark:bg-[#6E8F3E]/20'
                      : 'border-[#9AD962] bg-[#FAFDF7] hover:border-[#0D5224] hover:bg-[#F2F9E9] dark:border-white/25 dark:bg-[#061A14]/55 dark:hover:border-[#A7D86C]/70 dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="w-12 h-12 rounded-full bg-[#0D5224] dark:bg-[#6E8F3E]/25 border border-transparent dark:border-[#A7D86C]/40 text-[#BEE395] flex items-center justify-center mx-auto mb-3">
                    <ImagePlus className="w-6 h-6" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-bold text-[#0D5224] dark:text-white">
                    Click to pick a potato leaf photo or drop it here
                  </p>
                  <p className="text-xs text-slate-600 dark:text-[#9BBDA9] mt-1.5">
                    Detects Early Blight, Late Blight, and Healthy potato leaves
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="border border-[#DCECC6] dark:border-white/15 rounded-xl overflow-hidden bg-[#FAFDF7] dark:bg-[#061A14]/70">
                    <img
                      src={previewUrl}
                      alt={`Uploaded potato leaf preview (${fileName})`}
                      className="w-full max-h-72 object-contain mx-auto"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-600 dark:text-[#B6D5C4]">
                    <span className="truncate font-mono">{fileName}</span>
                    <button
                      type="button"
                      onClick={handleClear}
                      className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300 hover:underline whitespace-nowrap cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Upload potato leaf image"
              />

              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-[#C2DEC9] bg-[#F8FCF3] dark:bg-white/[0.05] border border-[#E4F0D5] dark:border-white/12 rounded-lg px-3.5 py-2.5">
                <Camera className="w-4 h-4 text-[#0D5224] dark:text-[#A7D86C] shrink-0" aria-hidden="true" />
                <span>Tip: Hold the leaf in bright daylight with spots clearly in focus.</span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="px-4 py-3 text-sm text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/35 rounded-lg"
                >
                  {error}
                </div>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={!imageBase64 || analyzing}
                  onClick={handleAnalyze}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] hover:from-[#7A9E46] hover:to-[#96BC59] disabled:opacity-50 rounded-lg shadow-sm transition-all whitespace-nowrap cursor-pointer"
                >
                  {analyzing ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{analyzing ? 'Checking leaf...' : 'Check Leaf Health'}</span>
                </button>

                {previewUrl && (
                  <button
                    type="button"
                    disabled={analyzing}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-white bg-white dark:bg-white/[0.08] border border-slate-300 dark:border-white/20 hover:bg-slate-50 dark:hover:bg-white/[0.15] rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    Try Another Photo
                  </button>
                )}
              </div>
            </section>

            {/* Diagnosis Result Panel */}
            <section className="pg-glass rounded-xl p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                2. Leaf Analysis Results
              </h2>

              {analyzing && (
                <div className="py-12 text-center text-sm text-slate-600 dark:text-[#D6EBDC] space-y-2">
                  <Loader2 className="w-6 h-6 animate-spin text-[#0D5224] dark:text-[#A7D86C] mx-auto" aria-hidden="true" />
                  <p>Inspecting leaf spots and checking today&apos;s farm weather...</p>
                </div>
              )}

              {!analyzing && !result && (
                <div className="space-y-4 py-4">
                  <p className="text-sm text-slate-600 dark:text-[#D6EBDC]">
                    Once you upload a leaf and click{' '}
                    <strong className="text-[#0D5224] dark:text-[#A7D86C]">Check Leaf Health</strong>,
                    you will see the matching class, confidence score, and clear field advice right here.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded-lg bg-amber-50/80 dark:bg-amber-500/[0.08] border border-amber-200 dark:border-amber-400/25 text-xs">
                      <div className="font-bold text-amber-900 dark:text-amber-200">Early Blight</div>
                      <div className="mt-1 text-amber-800/90 dark:text-[#C2DEC9]">
                        Bull&apos;s-eye brown target rings
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-rose-50/80 dark:bg-rose-500/[0.08] border border-rose-200 dark:border-rose-400/25 text-xs">
                      <div className="font-bold text-rose-900 dark:text-rose-200">Late Blight</div>
                      <div className="mt-1 text-rose-800/90 dark:text-[#C2DEC9]">
                        Dark wet patches on edges
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-emerald-50/80 dark:bg-emerald-500/[0.08] border border-emerald-200 dark:border-emerald-400/25 text-xs">
                      <div className="font-bold text-emerald-900 dark:text-emerald-200">Healthy Leaf</div>
                      <div className="mt-1 text-emerald-800/90 dark:text-[#C2DEC9]">
                        Clean green potato foliage
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!analyzing && result && (
                <div className="space-y-4">
                  <div className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${resultPanelStyle}`}>
                    <div className="space-y-1">
                      <DiseaseBadge label={result.predictedClass} />
                      <div className="text-xs text-slate-600 dark:text-[#D6EBDC] font-mono">
                        {result.plantVillageLabel} · {result.pathogen}
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="text-xl font-bold text-slate-900 dark:text-white font-mono">
                        {result.confidencePercent}%
                      </div>
                      <div className="text-xs text-slate-600 dark:text-[#D6EBDC]">
                        Severity:{' '}
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {result.severity}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C] uppercase tracking-wider mb-1.5">
                      Signs Spotted on Leaf
                    </h3>
                    <ul className="space-y-1.5 text-sm text-slate-700 dark:text-[#D6EBDC]">
                      {result.observedSymptoms.map((sym, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="text-[#0D5224] dark:text-[#A7D86C] font-bold leading-5 shrink-0"
                          >
                            •
                          </span>
                          <span>{sym}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#FAFDF7] dark:bg-[#6E8F3E]/15 border border-[#DCECC6] dark:border-[#A7D86C]/30 space-y-1">
                    <div className="text-xs font-bold text-[#0D5224] dark:text-[#A7D86C]">
                      Weather Connection
                    </div>
                    <p className="text-xs text-slate-700 dark:text-[#D6EBDC] leading-relaxed">
                      {result.weatherCorrelation}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-[#9BBDA9] leading-relaxed">
                      {result.differentialNotes}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C] uppercase tracking-wider mb-1.5">
                      Next Steps
                    </h3>
                    <ol className="space-y-2 text-sm text-slate-700 dark:text-[#D6EBDC]">
                      {result.recommendedActions.map((act, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-[#0D5224] dark:bg-[#6E8F3E]/30 border border-transparent dark:border-[#A7D86C]/40 text-white dark:text-[#E5F7CE] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                            {i + 1}
                          </span>
                          <span>{act}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-[#061A14]/65 border border-slate-200 dark:border-white/12 rounded-lg text-xs text-slate-600 dark:text-[#B6D5C4]">
                    {result.disclaimer}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Persistent Scan History */}
          <section className="pg-glass rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-white/10 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Your Past Leaf Scans
              </h2>
              <span className="text-xs text-slate-500 dark:text-[#9BBDA9] tabular-nums">
                {scans.length} scan(s)
              </span>
            </div>

            {loadingScans ? (
              <div className="p-6 text-sm text-slate-500 dark:text-[#9BBDA9]">
                Loading previous leaf scans...
              </div>
            ) : scans.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-[#9BBDA9]">
                No leaf photos scanned yet. Upload a potato leaf above to save your first check.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#DCECC6] dark:border-white/15 bg-[#F4FAEC] dark:bg-white/[0.06] text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C]">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Farm &amp; Photo</th>
                      <th className="py-3 px-4">Result</th>
                      <th className="py-3 px-4">Confidence</th>
                      <th className="py-3 px-4">Key Observation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/10 text-xs">
                    {scans.map((s) => (
                      <tr key={s.id} className="hover:bg-[#FAFDF7] dark:hover:bg-white/[0.04] align-top">
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-[#C2DEC9] whitespace-nowrap">
                          {new Date(s.scannedAt).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {s.farmName}
                          </div>
                          <div className="text-slate-500 dark:text-[#9BBDA9] font-mono truncate max-w-[180px]">
                            {s.fileName}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <DiseaseBadge label={s.diagnosis.predictedClass} />
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-800 dark:text-[#D6EBDC]">
                          {s.diagnosis.confidencePercent}% ({s.diagnosis.severity})
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-[#C2DEC9] max-w-sm">
                          {s.diagnosis.observedSymptoms[0] ?? s.diagnosis.differentialNotes}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : (
        <section className="pg-glass rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-[#0D5224] dark:text-[#A7D86C]" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              How Our Potato Leaf Classifier Is Trained (Kaggle PlantVillage)
            </h2>
          </div>

          <p className="text-sm text-slate-700 dark:text-[#D6EBDC] leading-relaxed">
            The repository includes{' '}
            <span className="font-mono text-xs bg-[#F2F9E9] dark:bg-white/[0.08] border border-[#DCECC6] dark:border-white/15 text-[#0D5224] dark:text-[#A7D86C] px-1.5 py-0.5 rounded">
              ml/train_potato_classifier.py
            </span>{' '}
            for training a MobileNetV2 neural network on the Kaggle PlantVillage potato leaf dataset, while the live web scanner evaluates uploaded leaf images directly on the server.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-amber-50/75 dark:bg-amber-500/[0.08] border border-amber-200 dark:border-amber-400/25 rounded-xl p-4">
              <div className="text-xs font-semibold text-amber-800 dark:text-amber-200 uppercase tracking-wider">
                Class 0
              </div>
              <div className="mt-1 font-bold text-slate-900 dark:text-white">
                Potato___Early_blight
              </div>
              <p className="mt-1.5 text-xs text-slate-700 dark:text-[#C2DEC9] leading-relaxed">
                Alternaria solani — dark brown concentric bull&apos;s-eye rings with yellow borders on older lower leaves.
              </p>
            </div>
            <div className="bg-rose-50/75 dark:bg-rose-500/[0.08] border border-rose-200 dark:border-rose-400/25 rounded-xl p-4">
              <div className="text-xs font-semibold text-rose-800 dark:text-rose-200 uppercase tracking-wider">
                Class 1
              </div>
              <div className="mt-1 font-bold text-slate-900 dark:text-white">
                Potato___Late_blight
              </div>
              <p className="mt-1.5 text-xs text-slate-700 dark:text-[#C2DEC9] leading-relaxed">
                Phytophthora infestans — irregular dark water-soaked patches along leaf margins with white underside mold.
              </p>
            </div>
            <div className="bg-emerald-50/75 dark:bg-emerald-500/[0.08] border border-emerald-200 dark:border-emerald-400/25 rounded-xl p-4">
              <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-200 uppercase tracking-wider">
                Class 2
              </div>
              <div className="mt-1 font-bold text-slate-900 dark:text-white">
                Potato___Healthy
              </div>
              <p className="mt-1.5 text-xs text-slate-700 dark:text-[#C2DEC9] leading-relaxed">
                Uniform vibrant green potato foliage with zero necrotic lesions or blight halos.
              </p>
            </div>
          </div>

          <div className="bg-[#072219] dark:bg-[#04120D] border border-emerald-950/20 dark:border-white/15 text-[#E5F7CE] rounded-xl p-4 font-mono text-xs overflow-x-auto space-y-1.5">
            <div className="text-[#A7D86C]"># 1. Download Kaggle PlantVillage Dataset</div>
            <div>kaggle datasets download -d arjuntejaswi/plant-village -p data/ --unzip</div>
            <div className="text-[#A7D86C] pt-2"># 2. Train pretrained MobileNetV2 &amp; export TFLite model</div>
            <div>python ml/train_potato_classifier.py --data_dir data/potato_dataset --epochs 12 --fine_tune_epochs 6</div>
          </div>
        </section>
      )}
    </div>
  );
}
