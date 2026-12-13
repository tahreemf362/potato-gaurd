import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Leaf,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { fetchAdvisoryReference, type AdvisoryPayload } from '../lib/api';
import type {
  FarmProfile,
  RuleEvaluationResult,
  WeatherForecastData,
} from '../types/potatoguard';
import { RiskBadge } from './RiskBadge';

interface RiskDetailsViewProps {
  activeFarm: FarmProfile;
  forecast: WeatherForecastData | null;
  evaluation: RuleEvaluationResult | null;
}

export function RiskDetailsView({
  activeFarm,
  forecast,
  evaluation,
}: RiskDetailsViewProps) {
  const [advisory, setAdvisory] = useState<AdvisoryPayload | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'assessment' | 'rules' | 'tests'>('assessment');

  useEffect(() => {
    fetchAdvisoryReference()
      .then(setAdvisory)
      .catch(() => {
        // Non-blocking secondary reference load
      });
  }, []);

  return (
    <div className="space-y-6">
      {/* Frosted Header Banner */}
      <section className="pg-glass rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-emerald-400/10 blur-3xl"
        />
        <div className="space-y-2 relative">
          <div className="text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C]">
            {activeFarm.name} · {activeFarm.locationName} · {activeFarm.growthStage}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Blight Risk Rules &amp; Science
          </h1>
          <div className="flex items-center gap-2.5 text-[#0D5224] dark:text-[#A7D86C]" aria-hidden="true">
            <span className="h-px w-10 bg-emerald-900/15 dark:bg-white/20" />
            <Leaf className="w-3.5 h-3.5" />
            <span className="h-px w-10 bg-emerald-900/15 dark:bg-white/20" />
          </div>
          <p className="text-sm text-slate-600 dark:text-[#D6EBDC] max-w-2xl leading-relaxed">
            See exactly which weather rules triggered today&apos;s rating, check daily humid-hour counts, and review field symptoms to watch for.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center p-1 bg-emerald-950/[0.06] dark:bg-[#061A14]/70 border border-emerald-950/12 dark:border-white/15 rounded-xl self-start shrink-0 relative">
          <button
            type="button"
            onClick={() => setActiveSubTab('assessment')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeSubTab === 'assessment'
                ? 'bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] text-white shadow-sm'
                : 'text-slate-700 dark:text-[#D6EBDC] hover:bg-white/60 dark:hover:bg-white/[0.08]'
            }`}
          >
            Today&apos;s Breakdown
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('rules')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeSubTab === 'rules'
                ? 'bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] text-white shadow-sm'
                : 'text-slate-700 dark:text-[#D6EBDC] hover:bg-white/60 dark:hover:bg-white/[0.08]'
            }`}
          >
            Symptoms &amp; Rules Guide
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('tests')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeSubTab === 'tests'
                ? 'bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] text-white shadow-sm'
                : 'text-slate-700 dark:text-[#D6EBDC] hover:bg-white/60 dark:hover:bg-white/[0.08]'
            }`}
          >
            Rule Accuracy Tests
          </button>
        </div>
      </section>

      {activeSubTab === 'assessment' && (
        <div className="space-y-6">
          {evaluation && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {evaluation.matchedRules.map((rule) => (
                <div
                  key={rule.ruleId}
                  className={`pg-glass rounded-xl p-5 ${
                    rule.met
                      ? 'bg-amber-50/80 border-amber-200 dark:bg-amber-500/[0.08] dark:border-amber-400/30'
                      : 'bg-emerald-50/70 border-emerald-200 dark:bg-emerald-500/[0.08] dark:border-emerald-400/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {rule.ruleName}
                    </span>
                    {rule.met ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 dark:text-amber-300 whitespace-nowrap">
                        <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                        <span>Triggered</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 dark:text-emerald-300 whitespace-nowrap">
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                        <span>Clear</span>
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-slate-700 dark:text-[#D6EBDC] leading-relaxed">
                    {rule.detail}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              <section className="pg-glass rounded-xl p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C]">
                      Overall Blight Risk
                    </div>
                    <div className="mt-2">
                      {evaluation ? (
                        <RiskBadge level={evaluation.riskLevel} size="lg" />
                      ) : (
                        <span className="text-sm text-slate-500 dark:text-[#9BBDA9]">
                          Pending assessment
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-500 dark:text-[#9BBDA9]">
                    <div>Growth stage</div>
                    <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                      {activeFarm.growthStage}
                    </div>
                  </div>
                </div>
                {evaluation && (
                  <p className="mt-4 text-sm text-slate-700 dark:text-[#D6EBDC] leading-relaxed">
                    {evaluation.plainExplanation}
                  </p>
                )}
              </section>

              <section className="pg-glass rounded-xl p-6">
                <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                  Daily Weather Counts Used
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#9BBDA9] mb-4">
                  A Hutton day is met when min temp &ge; 10 °C and humidity stays &ge; 90% for 6+ hours.
                </p>
                {forecast && forecast.daily.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#DCECC6] dark:border-white/15 bg-[#F4FAEC] dark:bg-white/[0.06] text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C]">
                          <th className="py-2.5 px-3">Day</th>
                          <th className="py-2.5 px-2 text-right">Min Temp</th>
                          <th className="py-2.5 px-2 text-right">90%+ RH</th>
                          <th className="py-2.5 px-2 text-right">Rain</th>
                          <th className="py-2.5 px-3 text-right">Hutton</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/10 tabular-nums font-mono text-xs">
                        {forecast.daily.map((d) => (
                          <tr key={d.date} className="hover:bg-[#FAFDF7] dark:hover:bg-white/[0.04]">
                            <td className="py-2.5 px-3 font-sans font-semibold text-slate-900 dark:text-white">
                              {d.dayLabel}{' '}
                              <span className="text-slate-400 dark:text-[#9BBDA9] font-normal">
                                {d.date.slice(5)}
                              </span>
                            </td>
                            <td className="py-2.5 px-2 text-right text-slate-700 dark:text-[#D6EBDC]">
                              {d.minTemp.toFixed(1)} °C
                            </td>
                            <td className="py-2.5 px-2 text-right text-slate-700 dark:text-[#D6EBDC]">
                              {d.hoursRh90} h
                            </td>
                            <td className="py-2.5 px-2 text-right text-slate-700 dark:text-[#D6EBDC]">
                              {d.precipitationSum.toFixed(1)} mm
                            </td>
                            <td className="py-2.5 px-3 text-right font-sans font-bold">
                              {d.huttonDayMet ? (
                                <span className="text-amber-700 dark:text-amber-300">Met</span>
                              ) : (
                                <span className="text-emerald-700 dark:text-emerald-300">Safe</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-[#9BBDA9]">
                    No daily weather data loaded yet.
                  </p>
                )}
                {evaluation && (
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/10 text-xs text-slate-600 dark:text-[#B6D5C4] flex flex-wrap gap-x-5 gap-y-1 tabular-nums">
                    <span>
                      7-day RH &gt; 85%:{' '}
                      <strong className="text-slate-900 dark:text-white">
                        {evaluation.jhulsacast7DayRh85Hours} h
                      </strong>{' '}
                      / 90 h
                    </span>
                    <span>
                      7.2–26.6 °C hours:{' '}
                      <strong className="text-slate-900 dark:text-white">
                        {evaluation.jhulsacast7DayTempHours} h
                      </strong>{' '}
                      / 115 h
                    </span>
                  </div>
                )}
              </section>
            </div>

            <div className="space-y-6">
              <section className="pg-glass-soft rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#0D5224] dark:text-white">
                  Recommended Field Steps
                </h2>
                {evaluation ? (
                  <ol className="space-y-3 text-sm text-slate-700 dark:text-[#D6EBDC]">
                    {evaluation.recommendations.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-[#0D5224] dark:bg-[#6E8F3E]/30 border border-transparent dark:border-[#A7D86C]/40 text-white dark:text-[#E5F7CE] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-[#9BBDA9]">
                    Guidance loads with assessment.
                  </p>
                )}

                {evaluation && evaluation.contextualNotes.length > 0 && (
                  <div className="pt-3 border-t border-[#DCECC6] dark:border-white/10 space-y-1.5">
                    {evaluation.contextualNotes.map((note, i) => (
                      <p key={i} className="text-xs text-slate-600 dark:text-[#B6D5C4] leading-relaxed">
                        {note}
                      </p>
                    ))}
                  </div>
                )}

                <div className="px-4 py-3 bg-white dark:bg-[#061A14]/65 border border-[#CFE6B0] dark:border-white/15 rounded-lg text-xs text-slate-700 dark:text-[#D6EBDC] leading-relaxed">
                  <span className="font-semibold text-[#0D5224] dark:text-[#A7D86C]">Note:</span>{' '}
                  {evaluation?.disclaimer ??
                    'This is a weather-based warning only. Upload a leaf photo in Scan Leaf Photo to inspect visible spots.'}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'rules' && advisory && (
        <div className="space-y-6">
          <section className="pg-glass rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-4 h-4 text-[#0D5224] dark:text-[#A7D86C]" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                How Each Scientific Rule Works
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#DCECC6] dark:border-white/15 bg-[#F4FAEC] dark:bg-white/[0.06] text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C]">
                    <th className="py-2.5 px-3">Rule</th>
                    <th className="py-2.5 px-3">Raises Risk To</th>
                    <th className="py-2.5 px-3">Weather Condition</th>
                    <th className="py-2.5 px-3">Reference &amp; Scope</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10 text-xs text-slate-700 dark:text-[#D6EBDC]">
                  {advisory.rules.map((r) => (
                    <tr key={r.id} className="align-top hover:bg-[#FAFDF7] dark:hover:bg-white/[0.04]">
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{r.name}</td>
                      <td className="py-3 px-3">
                        <RiskBadge level={r.targetRisk} size="sm" />
                      </td>
                      <td className="py-3 px-3 leading-relaxed">{r.definition}</td>
                      <td className="py-3 px-3 leading-relaxed">
                        <div className="font-medium text-slate-900 dark:text-white">{r.sourceRef}</div>
                        <div className="text-slate-500 dark:text-[#9BBDA9] mt-1">{r.limitation}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="pg-glass-soft rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0D5224] dark:text-white">
              Field Guide: What Late Blight Looks Like ({advisory.education.pathogen})
            </h2>
            <p className="text-sm text-slate-700 dark:text-[#D6EBDC] leading-relaxed">
              {advisory.education.overview}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="bg-rose-50/75 dark:bg-rose-500/[0.08] border border-rose-200 dark:border-rose-400/30 rounded-xl p-4">
                <h3 className="text-xs font-bold text-rose-900 dark:text-rose-200 uppercase tracking-wider mb-2.5">
                  Warning Symptoms on Leaves
                </h3>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-[#D6EBDC]">
                  {advisory.education.symptoms.map((sym, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="text-rose-600 dark:text-rose-300 font-bold leading-5 shrink-0"
                      >
                        •
                      </span>
                      <span>{sym}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-emerald-50/75 dark:bg-emerald-500/[0.08] border border-emerald-200 dark:border-emerald-400/30 rounded-xl p-4">
                <h3 className="text-xs font-bold text-emerald-900 dark:text-emerald-200 uppercase tracking-wider mb-2.5">
                  Risk by Crop Growth Stage
                </h3>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-[#D6EBDC]">
                  {advisory.education.growthStageContext.map((item) => (
                    <li key={item.stage}>
                      <span className="font-semibold text-[#0D5224] dark:text-[#A7D86C]">
                        {item.stage}:
                      </span>{' '}
                      <span className="text-slate-600 dark:text-[#C2DEC9]">{item.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeSubTab === 'tests' && advisory && (
        <section className="pg-glass rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#0D5224] dark:text-[#A7D86C]" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Built-In Rule Verification Suite
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>
                {advisory.testSuite.filter((t) => t.passed).length}/{advisory.testSuite.length} Scenarios Passed
              </span>
            </span>
          </div>
          <p className="text-sm text-slate-600 dark:text-[#D6EBDC]">
            These fixed weather checks confirm the engine always outputs the exact expected risk level across Low, Medium, and High scenarios.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#DCECC6] dark:border-white/15 bg-[#F4FAEC] dark:bg-white/[0.06] text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C]">
                  <th className="py-2.5 px-3">Scenario</th>
                  <th className="py-2.5 px-3">Expected</th>
                  <th className="py-2.5 px-3">Actual</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10 text-xs">
                {advisory.testSuite.map((tc) => (
                  <tr key={tc.id} className="hover:bg-[#FAFDF7] dark:hover:bg-white/[0.04]">
                    <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                      {tc.title}
                    </td>
                    <td className="py-3 px-3">
                      <RiskBadge level={tc.expectedRisk} size="sm" />
                    </td>
                    <td className="py-3 px-3">
                      <RiskBadge level={tc.actualRisk} size="sm" />
                    </td>
                    <td className="py-3 px-3 font-bold text-emerald-700 dark:text-emerald-300">
                      {tc.passed ? 'PASS' : 'FAIL'}
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-[#C2DEC9]">{tc.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
