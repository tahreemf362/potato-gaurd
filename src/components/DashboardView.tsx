import {
  ArrowRight,
  CloudRain,
  Droplets,
  Leaf,
  MapPin,
  RefreshCw,
  ScanSearch,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import type {
  FarmProfile,
  RiskAssessmentRecord,
  RuleEvaluationResult,
  WeatherForecastData,
} from '../types/potatoguard';
import { RiskBadge } from './RiskBadge';

export type WorkspaceTab =
  | 'dashboard'
  | 'weather'
  | 'risk'
  | 'diagnose'
  | 'profile'
  | 'history';

interface DashboardViewProps {
  farmerName: string;
  activeFarm: FarmProfile;
  forecast: WeatherForecastData | null;
  evaluation: RuleEvaluationResult | null;
  assessments: RiskAssessmentRecord[];
  loading: boolean;
  error: string | null;
  onRefreshAssessment: () => void;
  onNavigate: (tab: WorkspaceTab) => void;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
}

export function DashboardView({
  farmerName,
  activeFarm,
  forecast,
  evaluation,
  assessments,
  loading,
  error,
  onRefreshAssessment,
  onNavigate,
}: DashboardViewProps) {
  const recentForFarm = assessments
    .filter((a) => a.farmId === activeFarm.id)
    .slice(0, 5);

  const fallbackAlerts = recentForFarm.length > 0 ? recentForFarm : assessments.slice(0, 5);

  const riskCardTheme =
    evaluation?.riskLevel === 'High'
      ? 'bg-rose-50/80 border-rose-200 dark:bg-rose-500/[0.10] dark:border-rose-400/35'
      : evaluation?.riskLevel === 'Medium'
        ? 'bg-amber-50/80 border-amber-200 dark:bg-amber-500/[0.10] dark:border-amber-400/35'
        : 'bg-emerald-50/80 border-emerald-200 dark:bg-emerald-500/[0.10] dark:border-emerald-400/35';

  const riskVerdict =
    evaluation?.riskLevel === 'High'
      ? 'Humid blight hours active — scout leaves today'
      : evaluation?.riskLevel === 'Medium'
        ? 'Watch field moisture over the next 48 hours'
        : 'Conditions look safe for potato foliage';

  return (
    <div className="space-y-6">
      {/* Frosted Farm Summary Banner */}
      <section className="pg-glass rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-emerald-400/10 blur-3xl"
        />
        <div className="space-y-2 relative">
          <div className="text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C] tracking-wide">
            {activeFarm.name} · {activeFarm.locationName} · {activeFarm.growthStage}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            Welcome back, {farmerName}
          </h1>
          <div className="flex items-center gap-2.5 text-[#0D5224] dark:text-[#A7D86C]" aria-hidden="true">
            <span className="h-px w-10 bg-emerald-900/15 dark:bg-white/20" />
            <Leaf className="w-3.5 h-3.5" />
            <span className="h-px w-10 bg-emerald-900/15 dark:bg-white/20" />
          </div>
          <p className="text-sm text-slate-600 dark:text-[#D6EBDC] max-w-2xl leading-relaxed">
            Here is today&apos;s health snapshot for your potato plot—live weather readings, Late Blight risk rules, and clear steps to keep foliage healthy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 relative">
          <button
            type="button"
            onClick={onRefreshAssessment}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] hover:from-[#7A9E46] hover:to-[#96BC59] disabled:opacity-60 rounded-lg shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{loading ? 'Refreshing...' : 'Refresh Live Check'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('diagnose')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0D5224] dark:text-white bg-[#F2F9E9] hover:bg-[#E4F3D0] dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-[#CBE6AB] dark:border-white/20 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ScanSearch className="w-3.5 h-3.5 text-[#0D5224] dark:text-[#A7D86C]" aria-hidden="true" />
            <span>Scan Leaf Photo</span>
          </button>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="px-4 py-3 text-sm text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/35 rounded-xl flex items-center justify-between gap-4"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={onRefreshAssessment}
            className="text-xs font-semibold underline whitespace-nowrap cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 4 Theme-Aware KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="pg-glass border-amber-200/90 dark:border-amber-400/25 bg-amber-50/55 dark:bg-amber-500/[0.06] rounded-xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-amber-900 dark:text-amber-200">
              Field Temperature
            </span>
            <span className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-400/15 border border-amber-200 dark:border-amber-300/25 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Sun className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {forecast ? `${forecast.current.temperature} °C` : loading ? '—' : 'N/A'}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-[#9BBDA9]">
            Current outdoor temperature
          </div>
        </div>

        <div className="pg-glass border-sky-200/90 dark:border-sky-400/25 bg-sky-50/55 dark:bg-sky-500/[0.06] rounded-xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-sky-900 dark:text-sky-200">
              Air Humidity
            </span>
            <span className="w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-400/15 border border-sky-200 dark:border-sky-300/25 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
              <Droplets className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {forecast ? `${forecast.current.relativeHumidity} %` : loading ? '—' : 'N/A'}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-[#9BBDA9]">
            90%+ feeds blight spores
          </div>
        </div>

        <div className="pg-glass border-teal-200/90 dark:border-teal-400/25 bg-teal-50/55 dark:bg-teal-500/[0.06] rounded-xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-teal-900 dark:text-teal-200">
              Next 24h Rain
            </span>
            <span className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-400/15 border border-teal-200 dark:border-teal-300/25 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
              <CloudRain className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {forecast ? `${forecast.current.precipitation24h} mm` : loading ? '—' : 'N/A'}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-[#9BBDA9]">
            Expected rainfall ahead
          </div>
        </div>

        <div className={`pg-glass rounded-xl p-5 ${riskCardTheme}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800 dark:text-[#E5F7CE]">
              Today&apos;s Blight Risk
            </span>
            <span className="w-8 h-8 rounded-full bg-white/80 dark:bg-white/[0.08] border border-emerald-900/15 dark:border-white/15 text-[#0D5224] dark:text-[#A7D86C] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-2.5">
            {evaluation ? (
              <RiskBadge level={evaluation.riskLevel} size="lg" />
            ) : (
              <span className="text-sm text-slate-500 dark:text-[#9BBDA9]">
                {loading ? 'Checking...' : 'Not run'}
              </span>
            )}
          </div>
          <div className="mt-2 text-xs text-slate-700 dark:text-[#D6EBDC] font-medium">
            {evaluation ? riskVerdict : 'Click Refresh Live Check'}
          </div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="pg-glass rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Why today&apos;s risk looks like this
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('risk')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C] hover:underline whitespace-nowrap cursor-pointer"
              >
                <span>Open rule breakdown</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {evaluation ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-700 dark:text-[#D6EBDC] leading-relaxed">
                  {evaluation.plainExplanation}
                </p>

                <ul className="space-y-2 text-sm text-slate-700 dark:text-[#D6EBDC]">
                  {evaluation.reasons.map((reason, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="text-[#0D5224] dark:text-[#A7D86C] font-bold leading-5 shrink-0"
                      >
                        •
                      </span>
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>

                <div className="px-4 py-2.5 bg-[#F4FAEC] dark:bg-[#6E8F3E]/15 border border-[#CFE6B0] dark:border-[#A7D86C]/30 rounded-lg text-xs text-[#0D5224] dark:text-[#D6EBDC]">
                  Weather-based warning only — upload a photo in Scan Leaf Photo if you spot dark spots on leaves.
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-[#9BBDA9]">
                {loading
                  ? 'Checking local hourly weather and running blight rules...'
                  : 'Click Refresh Live Check above to see today’s risk explanation.'}
              </p>
            )}
          </section>

          <section className="pg-glass-soft rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 className="text-base font-bold text-[#0D5224] dark:text-white">
                What to do today
              </h2>
              <span className="text-xs font-medium text-slate-600 dark:text-[#A7D86C]">
                Crop stage: {activeFarm.growthStage}
              </span>
            </div>

            {evaluation ? (
              <ol className="space-y-3 text-sm text-slate-700 dark:text-[#D6EBDC]">
                {evaluation.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-[#0D5224] dark:bg-[#6E8F3E]/30 border border-transparent dark:border-[#A7D86C]/40 text-white dark:text-[#E5F7CE] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{rec}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-slate-500 dark:text-[#9BBDA9]">
                Clear crop steps for your potato stage will appear once the live check completes.
              </p>
            )}
          </section>
        </div>

        {/* Right Column */}
        <aside className="space-y-6">
          <section className="pg-glass rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Recent field checks
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C] hover:underline whitespace-nowrap cursor-pointer"
                >
                  All history
                </button>
              </div>

              {fallbackAlerts.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-[#9BBDA9] py-6">
                  No saved checks yet. Click Refresh Live Check above to record today&apos;s status.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-white/10">
                  {fallbackAlerts.map((item) => (
                    <div
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 dark:text-white font-mono tabular-nums">
                          {formatShortDate(item.assessedAt)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-[#9BBDA9] truncate">
                          {item.farmName}
                          {item.isSampleEntry ? ' · Sample' : ''}
                        </div>
                      </div>
                      <RiskBadge level={item.riskLevel} size="sm" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/10 text-xs text-slate-500 dark:text-[#9BBDA9]">
              Updated{' '}
              {forecast
                ? new Date(forecast.fetchedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : 'pending'}{' '}
              via Open-Meteo
            </div>
          </section>

          <section className="pg-glass-soft rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0D5224] dark:text-white">Quick Tools</h3>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onNavigate('weather')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:text-white bg-white dark:bg-white/[0.06] hover:bg-emerald-50 dark:hover:bg-white/[0.12] border border-[#DCECC6] dark:border-white/14 rounded-lg transition-colors cursor-pointer"
              >
                <span>See 7-day rain &amp; humidity charts</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#0D5224] dark:text-[#A7D86C]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:text-white bg-white dark:bg-white/[0.06] hover:bg-emerald-50 dark:hover:bg-white/[0.12] border border-[#DCECC6] dark:border-white/14 rounded-lg transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0D5224] dark:text-[#A7D86C]" aria-hidden="true" />
                  <span>Pin or add another farm on map</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#0D5224] dark:text-[#A7D86C]" aria-hidden="true" />
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
