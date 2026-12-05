import {
  ArrowRight,
  CloudRain,
  Droplets,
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
      ? 'bg-rose-50/70 border-rose-200'
      : evaluation?.riskLevel === 'Medium'
        ? 'bg-amber-50/70 border-amber-200'
        : 'bg-emerald-50/70 border-emerald-200';

  const riskVerdict =
    evaluation?.riskLevel === 'High'
      ? 'Humid blight hours active — scout leaves today'
      : evaluation?.riskLevel === 'Medium'
        ? 'Watch field moisture over the next 48 hours'
        : 'Conditions look safe for potato foliage';

  return (
    <div className="space-y-6">
      {/* Engaging Farm Summary Banner */}
      <section className="bg-gradient-to-r from-[#0D5224] via-[#13652F] to-[#1C7B3B] text-white rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#BEE395]">
            {activeFarm.name} · {activeFarm.locationName} · {activeFarm.growthStage}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
            Welcome back, {farmerName}
          </h1>
          <p className="text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
            Here is today&apos;s quick health snapshot for your potato plot—live weather readings, today&apos;s Late Blight risk, and clear steps to keep foliage healthy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRefreshAssessment}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0D5224] bg-[#BEE395] hover:bg-[#D1F1AD] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{loading ? 'Refreshing...' : 'Refresh Live Check'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('diagnose')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ScanSearch className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Scan Leaf Photo</span>
          </button>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="px-4 py-3 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between gap-4"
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

      {/* 4 Colorful, Easy-to-Read KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-amber-200/80 rounded-xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-amber-900">Field Temperature</span>
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Sun className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {forecast ? `${forecast.current.temperature} °C` : loading ? '—' : 'N/A'}
          </div>
          <div className="mt-1 text-xs text-slate-500">Current outdoor temperature</div>
        </div>

        <div className="bg-white border border-sky-200/80 rounded-xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-sky-900">Air Humidity</span>
            <span className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Droplets className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {forecast ? `${forecast.current.relativeHumidity} %` : loading ? '—' : 'N/A'}
          </div>
          <div className="mt-1 text-xs text-slate-500">90%+ feeds blight spores</div>
        </div>

        <div className="bg-white border border-teal-200/80 rounded-xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-teal-900">Next 24h Rain</span>
            <span className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
              <CloudRain className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {forecast ? `${forecast.current.precipitation24h} mm` : loading ? '—' : 'N/A'}
          </div>
          <div className="mt-1 text-xs text-slate-500">Expected rainfall ahead</div>
        </div>

        <div className={`border rounded-xl p-5 ${riskCardTheme}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800">Today&apos;s Blight Risk</span>
            <ShieldCheck className="w-4 h-4 text-[#0D5224]" aria-hidden="true" />
          </div>
          <div className="mt-2.5">
            {evaluation ? (
              <RiskBadge level={evaluation.riskLevel} size="lg" />
            ) : (
              <span className="text-sm text-slate-500">{loading ? 'Checking...' : 'Not run'}</span>
            )}
          </div>
          <div className="mt-2 text-xs text-slate-700 font-medium">
            {evaluation ? riskVerdict : 'Click Refresh Live Check'}
          </div>
        </div>
      </div>

      {/* Main Content Split: Plain Reasoning + Today's Action Plan | Recent Alerts & Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Why Today's Rating */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 className="text-base font-bold text-slate-900">Why today&apos;s risk looks like this</h2>
              <button
                type="button"
                onClick={() => onNavigate('risk')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D5224] hover:underline whitespace-nowrap cursor-pointer"
              >
                <span>Open rule breakdown</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {evaluation ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-700 leading-relaxed">
                  {evaluation.plainExplanation}
                </p>

                <ul className="space-y-2 text-sm text-slate-700">
                  {evaluation.reasons.map((reason, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#146B31] mt-2 shrink-0" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>

                <div className="px-4 py-2.5 bg-[#F4FAEC] border border-[#CFE6B0] rounded-lg text-xs text-[#0D5224]">
                  Weather-based warning only — upload a photo in Scan Leaf Photo if you spot dark spots on leaves.
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                {loading
                  ? 'Checking local hourly weather and running blight rules...'
                  : 'Click Refresh Live Check above to see today’s risk explanation.'}
              </p>
            )}
          </section>

          {/* What To Do Today */}
          <section className="bg-[#FAFDF7] border border-[#DCECC6] rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 className="text-base font-bold text-[#0D5224]">What to do today</h2>
              <span className="text-xs font-medium text-slate-600">
                Crop stage: {activeFarm.growthStage}
              </span>
            </div>

            {evaluation ? (
              <ol className="space-y-2.5 text-sm text-slate-700">
                {evaluation.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-[#0D5224] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{rec}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-slate-500">
                Clear crop steps for your potato stage will appear once the live check completes.
              </p>
            )}
          </section>
        </div>

        {/* Right Column: Recent Alerts + Quick Jumps */}
        <aside className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-base font-bold text-slate-900">Recent field checks</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="text-xs font-semibold text-[#0D5224] hover:underline whitespace-nowrap cursor-pointer"
                >
                  All history
                </button>
              </div>

              {fallbackAlerts.length === 0 ? (
                <p className="text-sm text-slate-500 py-6">
                  No saved checks yet. Click Refresh Live Check above to record today&apos;s status.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {fallbackAlerts.map((item) => (
                    <div
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-800 font-mono tabular-nums">
                          {formatShortDate(item.assessedAt)}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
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

            <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-500">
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

          <section className="bg-[#F2F9E9] border border-[#CFE6B0] rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0D5224]">Quick Tools</h3>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onNavigate('weather')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-800 bg-white hover:bg-emerald-50 border border-[#DCECC6] rounded-lg transition-colors cursor-pointer"
              >
                <span>See 7-day rain &amp; humidity charts</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#0D5224]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-800 bg-white hover:bg-emerald-50 border border-[#DCECC6] rounded-lg transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0D5224]" aria-hidden="true" />
                  <span>Pin or add another farm on map</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#0D5224]" aria-hidden="true" />
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
