import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Leaf, Search, ShieldAlert } from 'lucide-react';
import type { RiskAssessmentRecord, RiskLevel } from '../types/potatoguard';
import { RiskBadge } from './RiskBadge';

interface HistoryViewProps {
  assessments: RiskAssessmentRecord[];
  activeFarmId: string;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function HistoryView({ assessments, activeFarmId }: HistoryViewProps) {
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');
  const [farmScope, setFarmScope] = useState<'active' | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = assessments.filter((row) => {
    if (farmScope === 'active' && row.farmId !== activeFarmId) return false;
    if (riskFilter !== 'All' && row.riskLevel !== riskFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${row.farmName} ${row.locationName} ${row.weatherSummary} ${row.primaryRecommendation}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const highCount = assessments.filter((a) => a.riskLevel === 'High').length;
  const mediumCount = assessments.filter((a) => a.riskLevel === 'Medium').length;
  const lowCount = assessments.filter((a) => a.riskLevel === 'Low').length;

  return (
    <div className="space-y-6">
      {/* Frosted Header Banner */}
      <section className="pg-glass rounded-2xl p-6 sm:p-7 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-emerald-400/10 blur-3xl"
        />
        <div className="relative space-y-2">
          <div className="text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C]">
            Saved Risk Log · {assessments.length} Total Assessment(s)
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Alert &amp; Risk History
          </h1>
          <div className="flex items-center gap-2.5 text-[#0D5224] dark:text-[#A7D86C]" aria-hidden="true">
            <span className="h-px w-10 bg-emerald-900/15 dark:bg-white/20" />
            <Leaf className="w-3.5 h-3.5" />
            <span className="h-px w-10 bg-emerald-900/15 dark:bg-white/20" />
          </div>
          <p className="text-sm text-slate-600 dark:text-[#D6EBDC] max-w-2xl leading-relaxed">
            Review every High, Medium, and Low blight check saved across your potato farms—filter by alert level, farm plot, or keyword.
          </p>
        </div>
      </section>

      {/* 3 Theme-Adaptive Summary Counts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="pg-glass bg-rose-50/70 dark:bg-rose-500/[0.08] border-rose-200 dark:border-rose-400/30 rounded-xl p-4 flex items-center gap-3.5">
          <span className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-400/15 border border-rose-200 dark:border-rose-300/25 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <div className="text-xs font-semibold text-rose-900 dark:text-rose-200">
              High Risk Alerts
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {highCount}
            </div>
          </div>
        </div>

        <div className="pg-glass bg-amber-50/70 dark:bg-amber-500/[0.08] border-amber-200 dark:border-amber-400/30 rounded-xl p-4 flex items-center gap-3.5">
          <span className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-400/15 border border-amber-200 dark:border-amber-300/25 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <div className="text-xs font-semibold text-amber-900 dark:text-amber-200">
              Medium Risk Alerts
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {mediumCount}
            </div>
          </div>
        </div>

        <div className="pg-glass bg-emerald-50/70 dark:bg-emerald-500/[0.08] border-emerald-200 dark:border-emerald-400/30 rounded-xl p-4 flex items-center gap-3.5">
          <span className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-400/15 border border-emerald-200 dark:border-emerald-300/25 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <div className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
              Low Risk Checks
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {lowCount}
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="pg-glass rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 bg-emerald-950/[0.06] dark:bg-[#061A14]/70 border border-emerald-950/12 dark:border-white/15 rounded-lg">
            {(['All', 'High', 'Medium', 'Low'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setRiskFilter(lvl)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  riskFilter === lvl
                    ? 'bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] text-white shadow-sm'
                    : 'text-slate-600 dark:text-[#C2DEC9] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center p-1 bg-emerald-950/[0.06] dark:bg-[#061A14]/70 border border-emerald-950/12 dark:border-white/15 rounded-lg">
            <button
              type="button"
              onClick={() => setFarmScope('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                farmScope === 'all'
                  ? 'bg-white dark:bg-white/[0.15] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-[#C2DEC9] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All Farms
            </button>
            <button
              type="button"
              onClick={() => setFarmScope('active')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                farmScope === 'active'
                  ? 'bg-white dark:bg-white/[0.15] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-[#C2DEC9] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Current Farm Only
            </button>
          </div>
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="w-4 h-4 text-slate-400 dark:text-[#9BBDA9] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search farm, weather, or advice..."
            aria-label="Filter history"
            className="w-full pl-9 pr-3.5 py-1.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#7DA38E] bg-white dark:bg-[#061A14]/80 border border-slate-300 dark:border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] dark:focus:ring-[#97C95C] focus:border-[#0D5224] dark:focus:border-[#97C95C]"
          />
        </div>
      </div>

      {/* History Table */}
      <section className="pg-glass rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-[#9BBDA9]">
            No risk checks match your current filter. Try switching back to &ldquo;All&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#DCECC6] dark:border-white/15 bg-[#F4FAEC] dark:bg-white/[0.06] text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C]">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Farm &amp; Stage</th>
                  <th className="py-3 px-4">Risk Level</th>
                  <th className="py-3 px-4">Weather Observed</th>
                  <th className="py-3 px-4">Action Taken / Advice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10 text-xs sm:text-sm">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FAFDF7] dark:hover:bg-white/[0.04] align-top">
                    <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700 dark:text-[#C2DEC9] whitespace-nowrap">
                      {formatDate(row.assessedAt)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-900 dark:text-white whitespace-nowrap">
                      <div className="font-semibold">{row.farmName}</div>
                      <div className="text-xs text-slate-500 dark:text-[#9BBDA9]">
                        {row.growthStage}
                        {row.isSampleEntry ? ' · Sample' : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <RiskBadge level={row.riskLevel} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-[#D6EBDC] max-w-xs">
                      {row.weatherSummary}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-[#D6EBDC] max-w-sm">
                      {row.primaryRecommendation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-4 py-3 border-t border-slate-100 dark:border-white/10 text-xs text-slate-500 dark:text-[#9BBDA9] bg-[#FAFDF7] dark:bg-white/[0.03]">
          Live checks use hourly Open-Meteo forecasts; sample rows show baseline examples.
        </div>
      </section>
    </div>
  );
}
