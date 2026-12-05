import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Search, ShieldAlert } from 'lucide-react';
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
      {/* Engaging Header Banner */}
      <section className="bg-gradient-to-r from-[#0D5224] to-[#1F6A3B] text-white rounded-2xl p-6 sm:p-7">
        <div className="text-xs font-semibold text-[#BEE395]">
          Saved Risk Log · {assessments.length} Total Assessment(s)
        </div>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
          Alert &amp; Risk History
        </h1>
        <p className="mt-1.5 text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
          Review every High, Medium, and Low blight check saved across your potato farms—filter by alert level, farm plot, or keyword.
        </p>
      </section>

      {/* 3 Colorful Summary Counts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-4 flex items-center gap-3.5">
          <span className="w-10 h-10 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <div className="text-xs font-semibold text-rose-900">High Risk Alerts</div>
            <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">{highCount}</div>
          </div>
        </div>

        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 flex items-center gap-3.5">
          <span className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <div className="text-xs font-semibold text-amber-900">Medium Risk Alerts</div>
            <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">{mediumCount}</div>
          </div>
        </div>

        <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 flex items-center gap-3.5">
          <span className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <div className="text-xs font-semibold text-emerald-900">Low Risk Checks</div>
            <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">{lowCount}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
            {(['All', 'High', 'Medium', 'Low'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setRiskFilter(lvl)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  riskFilter === lvl
                    ? 'bg-[#0D5224] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setFarmScope('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                farmScope === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Farms
            </button>
            <button
              type="button"
              onClick={() => setFarmScope('active')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                farmScope === 'active'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Current Farm Only
            </button>
          </div>
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search farm, weather, or advice..."
            aria-label="Filter history"
            className="w-full pl-9 pr-3.5 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] focus:border-[#0D5224]"
          />
        </div>
      </div>

      {/* History Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No risk checks match your current filter. Try switching back to &ldquo;All&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#DCECC6] bg-[#F4FAEC] text-xs font-semibold text-[#0D5224]">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Farm &amp; Stage</th>
                  <th className="py-3 px-4">Risk Level</th>
                  <th className="py-3 px-4">Weather Observed</th>
                  <th className="py-3 px-4">Action Taken / Advice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FAFDF7] align-top">
                    <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {formatDate(row.assessedAt)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-800 whitespace-nowrap">
                      <div className="font-semibold">{row.farmName}</div>
                      <div className="text-xs text-slate-500">
                        {row.growthStage}
                        {row.isSampleEntry ? ' · Sample' : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <RiskBadge level={row.riskLevel} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-xs">{row.weatherSummary}</td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-sm">
                      {row.primaryRecommendation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-4 py-3 border-t border-slate-100 text-xs text-slate-500 bg-[#FAFDF7]">
          Live checks use hourly Open-Meteo forecasts; sample rows show baseline examples.
        </div>
      </section>
    </div>
  );
}
