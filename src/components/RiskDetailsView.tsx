import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, FlaskConical, ShieldAlert, ShieldCheck } from 'lucide-react';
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
      {/* Engaging Header Banner */}
      <section className="bg-gradient-to-r from-[#0D5224] via-[#176130] to-[#28723E] text-white rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#BEE395]">
            {activeFarm.name} · {activeFarm.locationName} · {activeFarm.growthStage}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Blight Risk Rules &amp; Science
          </h1>
          <p className="text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
            See exactly which weather rules triggered today&apos;s rating, check daily humid-hour counts, and learn what symptoms to look for in the field.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center p-1 bg-white/15 border border-white/20 rounded-xl self-start shrink-0">
          <button
            type="button"
            onClick={() => setActiveSubTab('assessment')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeSubTab === 'assessment'
                ? 'bg-[#BEE395] text-[#0D5224]'
                : 'text-white hover:bg-white/10'
            }`}
          >
            Today&apos;s Breakdown
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('rules')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeSubTab === 'rules'
                ? 'bg-[#BEE395] text-[#0D5224]'
                : 'text-white hover:bg-white/10'
            }`}
          >
            Symptoms &amp; Rules Guide
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('tests')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeSubTab === 'tests'
                ? 'bg-[#BEE395] text-[#0D5224]'
                : 'text-white hover:bg-white/10'
            }`}
          >
            Rule Accuracy Tests
          </button>
        </div>
      </section>

      {activeSubTab === 'assessment' && (
        <div className="space-y-6">
          {/* Top 3 Rule Status Cards — Instant Visual Summary */}
          {evaluation && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {evaluation.matchedRules.map((rule) => (
                <div
                  key={rule.ruleId}
                  className={`rounded-xl border p-5 ${
                    rule.met
                      ? 'bg-amber-50/80 border-amber-200'
                      : 'bg-emerald-50/60 border-emerald-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">{rule.ruleName}</span>
                    {rule.met ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 whitespace-nowrap">
                        <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                        <span>Triggered</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 whitespace-nowrap">
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                        <span>Clear</span>
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-slate-700 leading-relaxed">{rule.detail}</p>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column: Current Estimate + 7-Day Hourly Table */}
            <div className="space-y-6">
              <section className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">Overall Blight Risk</div>
                    <div className="mt-2">
                      {evaluation ? (
                        <RiskBadge level={evaluation.riskLevel} size="lg" />
                      ) : (
                        <span className="text-sm text-slate-500">Pending assessment</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <div>Growth stage</div>
                    <div className="mt-0.5 font-bold text-slate-900">{activeFarm.growthStage}</div>
                  </div>
                </div>
                {evaluation && (
                  <p className="mt-4 text-sm text-slate-700 leading-relaxed">
                    {evaluation.plainExplanation}
                  </p>
                )}
              </section>

              <section className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-base font-bold text-slate-900 mb-1">Daily Weather Counts Used</h2>
                <p className="text-xs text-slate-500 mb-4">
                  A Hutton day is met when min temp &ge; 10 °C and humidity stays &ge; 90% for 6+ hours.
                </p>
                {forecast && forecast.daily.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#DCECC6] bg-[#F4FAEC] text-xs font-semibold text-[#0D5224]">
                          <th className="py-2.5 px-3">Day</th>
                          <th className="py-2.5 px-2 text-right">Min Temp</th>
                          <th className="py-2.5 px-2 text-right">90%+ RH</th>
                          <th className="py-2.5 px-2 text-right">Rain</th>
                          <th className="py-2.5 px-3 text-right">Hutton</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 tabular-nums font-mono text-xs">
                        {forecast.daily.map((d) => (
                          <tr key={d.date} className="hover:bg-[#FAFDF7]">
                            <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                              {d.dayLabel} <span className="text-slate-400 font-normal">{d.date.slice(5)}</span>
                            </td>
                            <td className="py-2.5 px-2 text-right text-slate-700">
                              {d.minTemp.toFixed(1)} °C
                            </td>
                            <td className="py-2.5 px-2 text-right text-slate-700">{d.hoursRh90} h</td>
                            <td className="py-2.5 px-2 text-right text-slate-700">
                              {d.precipitationSum.toFixed(1)} mm
                            </td>
                            <td className="py-2.5 px-3 text-right font-sans font-bold">
                              {d.huttonDayMet ? (
                                <span className="text-amber-700">Met</span>
                              ) : (
                                <span className="text-emerald-700">Safe</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No daily weather data loaded yet.</p>
                )}
                {evaluation && (
                  <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600 flex flex-wrap gap-x-5 gap-y-1 tabular-nums">
                    <span>7-day RH &gt; 85%: <strong>{evaluation.jhulsacast7DayRh85Hours} h</strong> / 90 h</span>
                    <span>7.2–26.6 °C hours: <strong>{evaluation.jhulsacast7DayTempHours} h</strong> / 115 h</span>
                  </div>
                )}
              </section>
            </div>

            {/* Right Column: Action Steps & Context */}
            <div className="space-y-6">
              <section className="bg-[#FAFDF7] border border-[#DCECC6] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#0D5224]">Recommended Field Steps</h2>
                {evaluation ? (
                  <ol className="space-y-2.5 text-sm text-slate-700">
                    {evaluation.recommendations.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-[#0D5224] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {idx + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-sm text-slate-500">Guidance loads with assessment.</p>
                )}

                {evaluation && evaluation.contextualNotes.length > 0 && (
                  <div className="pt-3 border-t border-[#DCECC6] space-y-1.5">
                    {evaluation.contextualNotes.map((note, i) => (
                      <p key={i} className="text-xs text-slate-600 leading-relaxed">
                        {note}
                      </p>
                    ))}
                  </div>
                )}

                <div className="px-4 py-3 bg-white border border-[#CFE6B0] rounded-lg text-xs text-[#0D5224] leading-relaxed">
                  <span className="font-semibold">Note:</span>{' '}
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
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-4 h-4 text-[#0D5224]" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900">
                How Each Scientific Rule Works
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#DCECC6] bg-[#F4FAEC] text-xs font-semibold text-[#0D5224]">
                    <th className="py-2.5 px-3">Rule</th>
                    <th className="py-2.5 px-3">Raises Risk To</th>
                    <th className="py-2.5 px-3">Weather Condition</th>
                    <th className="py-2.5 px-3">Reference &amp; Scope</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {advisory.rules.map((r) => (
                    <tr key={r.id} className="align-top hover:bg-[#FAFDF7]">
                      <td className="py-3 px-3 font-bold text-slate-900">{r.name}</td>
                      <td className="py-3 px-3">
                        <RiskBadge level={r.targetRisk} size="sm" />
                      </td>
                      <td className="py-3 px-3 leading-relaxed">{r.definition}</td>
                      <td className="py-3 px-3 leading-relaxed">
                        <div className="font-medium text-slate-800">{r.sourceRef}</div>
                        <div className="text-slate-500 mt-1">{r.limitation}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-[#FAFDF7] border border-[#DCECC6] rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0D5224]">
              Field Guide: What Late Blight Looks Like ({advisory.education.pathogen})
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">{advisory.education.overview}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="bg-white border border-rose-200 rounded-xl p-4">
                <h3 className="text-xs font-bold text-rose-900 uppercase tracking-wider mb-2.5">
                  Warning Symptoms on Leaves
                </h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  {advisory.education.symptoms.map((sym, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0" />
                      <span>{sym}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-white border border-emerald-200 rounded-xl p-4">
                <h3 className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2.5">
                  Risk by Crop Growth Stage
                </h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  {advisory.education.growthStageContext.map((item) => (
                    <li key={item.stage}>
                      <span className="font-semibold text-[#0D5224]">{item.stage}:</span>{' '}
                      <span className="text-slate-600">{item.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeSubTab === 'tests' && advisory && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#0D5224]" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900">
                Built-In Rule Verification Suite
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>
                {advisory.testSuite.filter((t) => t.passed).length}/{advisory.testSuite.length} Scenarios Passed
              </span>
            </span>
          </div>
          <p className="text-sm text-slate-600">
            These fixed weather checks confirm the app always outputs the exact expected risk level across Low, Medium, and High scenarios.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#DCECC6] bg-[#F4FAEC] text-xs font-semibold text-[#0D5224]">
                  <th className="py-2.5 px-3">Scenario</th>
                  <th className="py-2.5 px-3">Expected</th>
                  <th className="py-2.5 px-3">Actual</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {advisory.testSuite.map((tc) => (
                  <tr key={tc.id} className="hover:bg-[#FAFDF7]">
                    <td className="py-3 px-3 font-semibold text-slate-900">{tc.title}</td>
                    <td className="py-3 px-3">
                      <RiskBadge level={tc.expectedRisk} size="sm" />
                    </td>
                    <td className="py-3 px-3">
                      <RiskBadge level={tc.actualRisk} size="sm" />
                    </td>
                    <td className="py-3 px-3 font-bold text-emerald-700">
                      {tc.passed ? 'PASS' : 'FAIL'}
                    </td>
                    <td className="py-3 px-3 text-slate-600">{tc.summary}</td>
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
