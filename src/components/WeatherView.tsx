import { useState, type FormEvent } from 'react';
import { CloudRain, Droplets, Loader2, MapPin, Search, Sun } from 'lucide-react';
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
  onApplyLocationToFarm: (location: GeocodingResult) => Promise<void>;
}

export function WeatherView({
  activeFarm,
  farmForecast,
  onApplyLocationToFarm,
}: WeatherViewProps) {
  const [query, setQuery] = useState(activeFarm.locationName);
  const [searching, setSearching] = useState(false);
  const [geoResults, setGeoResults] = useState<GeocodingResult[]>([]);
  const [selectedForecast, setSelectedForecast] = useState<WeatherForecastData | null>(null);
  const [selectedGeo, setSelectedGeo] = useState<GeocodingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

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
      {/* Vibrant Sky & Forest Header */}
      <section className="bg-gradient-to-r from-[#0C4A6E] via-[#0E5E6F] to-[#0D5224] text-white rounded-2xl p-6 sm:p-7">
        <div className="text-xs font-semibold text-sky-200">
          7-Day Live Forecast · {displayedForecast?.locationLabel ?? activeFarm.locationName}
          {displayedForecast && (
            <span className="font-mono tabular-nums ml-2 opacity-90">
              ({displayedForecast.latitude}°, {displayedForecast.longitude}°)
            </span>
          )}
        </div>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
          7-Day Weather Forecast
        </h1>
        <p className="mt-1.5 text-sm text-sky-100/90 max-w-2xl leading-relaxed">
          See the upcoming week&apos;s heat, moisture, and rainfall at a glance—or search any city below to preview weather and assign it to {activeFarm.name}.
        </p>
      </section>

      {/* 3 Quick Highlight Tiles */}
      {displayedForecast && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 flex items-center gap-3.5">
            <span className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Sun className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <div className="text-xs font-semibold text-amber-900">7-Day Temperature Range</div>
              <div className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                {minWeekTemp}° – {maxWeekTemp}°C
              </div>
            </div>
          </div>

          <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-4 flex items-center gap-3.5">
            <span className="w-10 h-10 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
              <Droplets className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <div className="text-xs font-semibold text-sky-900">Most Humid Day</div>
              <div className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                {peakHumidityDay.dayLabel} · {peakHumidityDay.meanRh}% RH
              </div>
            </div>
          </div>

          <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-4 flex items-center gap-3.5">
            <span className="w-10 h-10 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
              <CloudRain className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <div className="text-xs font-semibold text-teal-900">Total Rain Next 7 Days</div>
              <div className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                {weekTotalRain} mm
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Location Search Bar */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any city or town (e.g. Rawalpindi, Okara, Sahiwal)"
              aria-label="Search location"
              className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] focus:border-[#0D5224]"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-[#0D5224] hover:bg-[#146B31] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {searching && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>Check Weather</span>
          </button>
          {selectedGeo && (
            <button
              type="button"
              disabled={applying}
              onClick={handleSaveToFarm}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0D5224] bg-[#F2F9E9] border border-[#CBE6AB] hover:bg-[#E4F3D0] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{applying ? 'Saving...' : `Apply to ${activeFarm.name}`}</span>
            </button>
          )}
        </form>

        {geoResults.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-slate-500">Matches:</span>
            {geoResults.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleSelectResult(loc)}
                className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                  selectedGeo?.id === loc.id
                    ? 'bg-[#0D5224] text-white border-[#0D5224]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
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
            className="px-3.5 py-2.5 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-lg"
          >
            {error}
          </div>
        )}
      </section>

      {/* 3 Colorful Recharts Bar Charts */}
      {displayedForecast ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Temperature Chart */}
          <section className="bg-white border border-amber-200/80 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Daily Temperature (°C)</h2>
                <p className="text-xs text-slate-500">Blight thrives at 10–26 °C</p>
              </div>
              <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Sun className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value: unknown) => [`${String(value)} °C`, 'Mean Temp']}
                    labelFormatter={(_, payload) => {
                      const p = payload?.[0]?.payload as { date?: string; minTemp?: number; maxTemp?: number } | undefined;
                      return p ? `${p.date} (Min ${p.minTemp} °C / Max ${p.maxTemp} °C)` : '';
                    }}
                  />
                  <Bar dataKey="meanTemp" fill="#EA580C" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Relative Humidity Chart */}
          <section className="bg-white border border-sky-200/80 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Air Humidity (%)</h2>
                <p className="text-xs text-slate-500">90%+ triggers blight risk rules</p>
              </div>
              <span className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <Droplets className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(value: unknown) => [`${String(value)}%`, 'Mean RH']} />
                  <Bar dataKey="humidity" fill="#0284C7" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Precipitation Chart */}
          <section className="bg-white border border-teal-200/80 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Expected Rain (mm)</h2>
                <p className="text-xs text-slate-500">Wet foliage spreads fungal spores</p>
              </div>
              <span className="w-7 h-7 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                <CloudRain className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(value: unknown) => [`${String(value)} mm`, 'Precipitation']} />
                  <Bar dataKey="rain" fill="#0D9488" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          Loading Open-Meteo 7-day forecast charts...
        </div>
      )}

      {/* Plain-English Forecast Summary */}
      {displayedForecast && (
        <section className="bg-[#F4FAEC] border border-[#CFE6B0] rounded-xl p-6">
          <h2 className="text-base font-bold text-[#0D5224] mb-1.5">Weekly Outlook Summary</h2>
          <p className="text-sm text-slate-700 leading-relaxed">{displayedForecast.summaryText}</p>
          <p className="text-xs text-slate-500 mt-3">{displayedForecast.source}</p>
        </section>
      )}
    </div>
  );
}
