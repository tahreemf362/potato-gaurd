import { useState, type FormEvent } from 'react';
import { CloudRain, Droplets, Leaf, Loader2, MapPin, Search, Sun } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchWeather, searchLocations } from '../lib/api';
import type { FarmProfile, GeocodingResult, WeatherForecastData } from '../types/potatoguard';

interface WeatherViewProps {
  activeFarm: FarmProfile;
  farmForecast: WeatherForecastData | null;
  theme: 'dark' | 'light';
  onApplyLocationToFarm: (location: GeocodingResult) => Promise<void>;
}

export function WeatherView({
  activeFarm,
  farmForecast,
  theme,
  onApplyLocationToFarm,
}: WeatherViewProps) {
  const [query, setQuery] = useState(activeFarm.locationName);
  const [searching, setSearching] = useState(false);
  const [geoResults, setGeoResults] = useState<GeocodingResult[]>([]);
  const [selectedForecast, setSelectedForecast] = useState<WeatherForecastData | null>(null);
  const [selectedGeo, setSelectedGeo] = useState<GeocodingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

  const isDark = theme === 'dark';
  const gridStroke = isDark ? 'rgba(255,255,255,0.1)' : '#E2E8F0';
  const tickColor = isDark ? '#B6D5C4' : '#64748B';
  const tooltipStyle = isDark
    ? {
        backgroundColor: '#09241B',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: '10px',
        color: '#F1F8F2',
        fontSize: '12px',
      }
    : {
        backgroundColor: '#FFFFFF',
        border: '1px solid #CBD5E1',
        borderRadius: '10px',
        color: '#0F172A',
        fontSize: '12px',
      };

  const displayedForecast = selectedForecast ?? farmForecast;

  async function handleSearch(e: FormEvent) {
    e.preventDefault();
    if (query.trim().length < 2) return;
    setError(null);
    setSearching(true);
    try {
      const matches = await searchLocations(query);
      setGeoResults(matches);
      if (matches.length === 0) {
        setError(`No locations found matching "${query}". Try a nearby city name.`);
      } else {
        const first = matches[0];
        setSelectedGeo(first);
        const weather = await fetchWeather(first.latitude, first.longitude, first.displayName);
        setSelectedForecast(weather);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Location search failed.');
    } finally {
      setSearching(false);
    }
  }

  async function handleSelectResult(loc: GeocodingResult) {
    setError(null);
    setSearching(true);
    setSelectedGeo(loc);
    try {
      const weather = await fetchWeather(loc.latitude, loc.longitude, loc.displayName);
      setSelectedForecast(weather);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch forecast for location.');
    } finally {
      setSearching(false);
    }
  }

  async function handleSaveToFarm() {
    if (!selectedGeo) return;
    setApplying(true);
    try {
      await onApplyLocationToFarm(selectedGeo);
      setSelectedForecast(null);
      setSelectedGeo(null);
      setGeoResults([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update farm location.');
    } finally {
      setApplying(false);
    }
  }

  const daily = displayedForecast?.daily ?? [];
  const chartData = daily.map((d) => ({
    day: d.dayLabel,
    date: d.date,
    meanTemp: d.meanTemp,
    minTemp: d.minTemp,
    maxTemp: d.maxTemp,
    humidity: d.meanRh,
    rain: d.precipitationSum,
  }));

  const weekTotalRain = daily.reduce((acc, d) => acc + d.precipitationSum, 0).toFixed(1);
  const peakHumidityDay = daily.reduce(
    (best, d) => (d.meanRh > best.meanRh ? d : best),
    daily[0] ?? { dayLabel: '—', meanRh: 0 }
  );
  const minWeekTemp = daily.length ? Math.min(...daily.map((d) => d.minTemp)).toFixed(1) : '—';
  const maxWeekTemp = daily.length ? Math.max(...daily.map((d) => d.maxTemp)).toFixed(1) : '—';

  return (
    <div className="space-y-6">
      {/* Frosted Header */}
      <section className="pg-glass rounded-2xl p-6 sm:p-7 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full bg-teal-400/10 blur-3xl"
        />
        <div className="relative space-y-2">
          <div className="text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C]">
            7-Day Live Forecast · {displayedForecast?.locationLabel ?? activeFarm.locationName}
            {displayedForecast && (
              <span className="font-mono tabular-nums ml-2 text-slate-500 dark:text-[#B6D5C4]">
                ({displayedForecast.latitude}°, {displayedForecast.longitude}°)
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            7-Day Weather Forecast
          </h1>
          <div className="flex items-center gap-2.5 text-[#0D5224] dark:text-[#A7D86C]" aria-hidden="true">
            <span className="h-px w-10 bg-emerald-900/15 dark:bg-white/20" />
            <Leaf className="w-3.5 h-3.5" />
            <span className="h-px w-10 bg-emerald-900/15 dark:bg-white/20" />
          </div>
          <p className="text-sm text-slate-600 dark:text-[#D6EBDC] max-w-2xl leading-relaxed">
            Inspect the upcoming week&apos;s heat, moisture, and rainfall at a glance—or search any city below to preview weather and assign it to {activeFarm.name}.
          </p>
        </div>
      </section>

      {/* 3 Quick Highlight Tiles */}
      {displayedForecast && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="pg-glass border-amber-200/90 dark:border-amber-400/25 bg-amber-50/60 dark:bg-amber-500/[0.06] rounded-xl p-4 flex items-center gap-3.5">
            <span className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-400/15 border border-amber-200 dark:border-amber-300/25 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Sun className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <div className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                7-Day Temperature Range
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {minWeekTemp}° – {maxWeekTemp}°C
              </div>
            </div>
          </div>

          <div className="pg-glass border-sky-200/90 dark:border-sky-400/25 bg-sky-50/60 dark:bg-sky-500/[0.06] rounded-xl p-4 flex items-center gap-3.5">
            <span className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-400/15 border border-sky-200 dark:border-sky-300/25 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
              <Droplets className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <div className="text-xs font-semibold text-sky-900 dark:text-sky-200">
                Most Humid Day
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {peakHumidityDay.dayLabel} · {peakHumidityDay.meanRh}% RH
              </div>
            </div>
          </div>

          <div className="pg-glass border-teal-200/90 dark:border-teal-400/25 bg-teal-50/60 dark:bg-teal-500/[0.06] rounded-xl p-4 flex items-center gap-3.5">
            <span className="w-10 h-10 rounded-full bg-teal-100 dark:bg-teal-400/15 border border-teal-200 dark:border-teal-300/25 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
              <CloudRain className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <div className="text-xs font-semibold text-teal-900 dark:text-teal-200">
                Total Rain Next 7 Days
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {weekTotalRain} mm
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Location Search Bar */}
      <section className="pg-glass rounded-xl p-5 space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 dark:text-[#9BBDA9] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any city or town (e.g. Rawalpindi, Okara, Sahiwal)"
              aria-label="Search location"
              className="w-full pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#7DA38E] bg-white dark:bg-[#061A14]/80 border border-slate-300 dark:border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] dark:focus:ring-[#97C95C] focus:border-[#0D5224] dark:focus:border-[#97C95C]"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] hover:from-[#7A9E46] hover:to-[#96BC59] disabled:opacity-60 rounded-lg shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            {searching && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>Check Weather</span>
          </button>
          {selectedGeo && (
            <button
              type="button"
              disabled={applying}
              onClick={handleSaveToFarm}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0D5224] dark:text-white bg-[#F2F9E9] hover:bg-[#E4F3D0] dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-[#CBE6AB] dark:border-white/20 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#0D5224] dark:text-[#A7D86C]" aria-hidden="true" />
              <span>{applying ? 'Saving...' : `Apply to ${activeFarm.name}`}</span>
            </button>
          )}
        </form>

        {geoResults.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-slate-500 dark:text-[#9BBDA9]">Matches:</span>
            {geoResults.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleSelectResult(loc)}
                className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                  selectedGeo?.id === loc.id
                    ? 'bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] text-white border-transparent'
                    : 'bg-slate-50 dark:bg-white/[0.06] text-slate-700 dark:text-[#D6EBDC] border-slate-200 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/[0.12]'
                }`}
              >
                {loc.displayName}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="px-3.5 py-2.5 text-sm text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/35 rounded-lg"
          >
            {error}
          </div>
        )}
      </section>

      {/* 3 Theme-Adaptive Recharts Bar Charts */}
      {displayedForecast ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <section className="pg-glass border-amber-200/90 dark:border-amber-400/25 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Daily Temperature (°C)
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#9BBDA9]">
                  Blight thrives at 10–26 °C
                </p>
              </div>
              <span className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-400/15 border border-amber-200 dark:border-amber-300/25 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <Sun className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: tickColor }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: isDark ? '#F1F8F2' : '#0F172A' }}
                    labelStyle={{ color: isDark ? '#A7D86C' : '#0D5224', marginBottom: '2px' }}
                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(13,82,36,0.05)' }}
                    formatter={(value: unknown) => [`${String(value)} °C`, 'Mean Temp']}
                    labelFormatter={(_, payload) => {
                      const p = payload?.[0]?.payload as { date?: string; minTemp?: number; maxTemp?: number } | undefined;
                      return p ? `${p.date} (Min ${p.minTemp} °C / Max ${p.maxTemp} °C)` : '';
                    }}
                  />
                  <Bar dataKey="meanTemp" fill={isDark ? '#F59E0B' : '#EA580C'} radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="pg-glass border-sky-200/90 dark:border-sky-400/25 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Air Humidity (%)
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#9BBDA9]">
                  90%+ triggers blight risk rules
                </p>
              </div>
              <span className="w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-400/15 border border-sky-200 dark:border-sky-300/25 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
                <Droplets className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: tickColor }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: isDark ? '#F1F8F2' : '#0F172A' }}
                    labelStyle={{ color: isDark ? '#A7D86C' : '#0D5224', marginBottom: '2px' }}
                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(13,82,36,0.05)' }}
                    formatter={(value: unknown) => [`${String(value)}%`, 'Mean RH']}
                  />
                  <Bar dataKey="humidity" fill={isDark ? '#38BDF8' : '#0284C7'} radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="pg-glass border-teal-200/90 dark:border-teal-400/25 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Expected Rain (mm)
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#9BBDA9]">
                  Wet foliage spreads fungal spores
                </p>
              </div>
              <span className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-400/15 border border-teal-200 dark:border-teal-300/25 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                <CloudRain className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: tickColor }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: isDark ? '#F1F8F2' : '#0F172A' }}
                    labelStyle={{ color: isDark ? '#A7D86C' : '#0D5224', marginBottom: '2px' }}
                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(13,82,36,0.05)' }}
                    formatter={(value: unknown) => [`${String(value)} mm`, 'Precipitation']}
                  />
                  <Bar dataKey="rain" fill={isDark ? '#2DD4BF' : '#0D9488'} radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      ) : (
        <div className="pg-glass rounded-xl p-10 text-center text-sm text-slate-500 dark:text-[#9BBDA9]">
          Loading Open-Meteo 7-day forecast charts...
        </div>
      )}

      {displayedForecast && (
        <section className="pg-glass-soft rounded-xl p-6">
          <h2 className="text-base font-bold text-[#0D5224] dark:text-white mb-1.5">
            Weekly Outlook Summary
          </h2>
          <p className="text-sm text-slate-700 dark:text-[#D6EBDC] leading-relaxed">
            {displayedForecast.summaryText}
          </p>
          <p className="text-xs text-slate-500 dark:text-[#9BBDA9] mt-3">
            {displayedForecast.source}
          </p>
        </section>
      )}
    </div>
  );
}
