import { useEffect, useState, type FormEvent } from 'react';
import {
  CloudSun,
  Loader2,
  MapPin,
  Plus,
  Sprout,
  Trash2,
} from 'lucide-react';
import { fetchWeather, reverseGeocode, searchLocations } from '../lib/api';
import {
  GROWTH_STAGES,
  type FarmProfile,
  type GeocodingResult,
  type GrowthStage,
  type WeatherForecastData,
} from '../types/potatoguard';
import { FarmMapPicker } from './FarmMapPicker';

interface FarmProfileViewProps {
  farms: FarmProfile[];
  activeFarm: FarmProfile;
  farmForecast: WeatherForecastData | null;
  canDelete: boolean;
  startInCreateMode?: boolean;
  onConsumeCreateFlag?: () => void;
  onSelectFarm: (farmId: string) => void;
  onSaveFarm: (patch: {
    name: string;
    locationName: string;
    latitude: number;
    longitude: number;
    areaAcres: number;
    plantingDate: string;
    growthStage: GrowthStage;
  }) => Promise<void>;
  onCreateFarm: (input: {
    name: string;
    locationName: string;
    latitude: number;
    longitude: number;
    areaAcres: number;
    plantingDate: string;
    growthStage: GrowthStage;
  }) => Promise<void>;
  onDeleteFarm: (farmId: string) => Promise<void>;
}

export function FarmProfileView({
  farms,
  activeFarm,
  farmForecast,
  canDelete,
  startInCreateMode = false,
  onConsumeCreateFlag,
  onSelectFarm,
  onSaveFarm,
  onCreateFarm,
  onDeleteFarm,
}: FarmProfileViewProps) {
  const [creatingNew, setCreatingNew] = useState(false);
  const [name, setName] = useState(activeFarm.name);
  const [locationName, setLocationName] = useState(activeFarm.locationName);
  const [latitude, setLatitude] = useState(activeFarm.latitude);
  const [longitude, setLongitude] = useState(activeFarm.longitude);
  const [areaAcres, setAreaAcres] = useState(String(activeFarm.areaAcres));
  const [plantingDate, setPlantingDate] = useState(activeFarm.plantingDate);
  const [growthStage, setGrowthStage] = useState<GrowthStage>(activeFarm.growthStage);

  const [geoMatches, setGeoMatches] = useState<GeocodingResult[]>([]);
  const [geocoding, setGeocoding] = useState(false);
  const [pinPreviewWeather, setPinPreviewWeather] = useState<WeatherForecastData | null>(null);
  const [loadingPinInfo, setLoadingPinInfo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (startInCreateMode) {
      startCreateNew();
      onConsumeCreateFlag?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startInCreateMode]);

  useEffect(() => {
    if (!creatingNew) {
      setName(activeFarm.name);
      setLocationName(activeFarm.locationName);
      setLatitude(activeFarm.latitude);
      setLongitude(activeFarm.longitude);
      setAreaAcres(String(activeFarm.areaAcres));
      setPlantingDate(activeFarm.plantingDate);
      setGrowthStage(activeFarm.growthStage);
      setGeoMatches([]);
      setPinPreviewWeather(null);
      setError(null);
    }
  }, [activeFarm, creatingNew]);

  function startCreateNew() {
    setCreatingNew(true);
    setName('');
    setLocationName(activeFarm.locationName);
    setLatitude(activeFarm.latitude);
    setLongitude(activeFarm.longitude);
    setAreaAcres('2.0');
    setPlantingDate(new Date().toISOString().slice(0, 10));
    setGrowthStage('Emergence');
    setGeoMatches([]);
    setPinPreviewWeather(null);
    setMessage(null);
    setError(null);
  }

  function handleCancel() {
    setCreatingNew(false);
    setName(activeFarm.name);
    setLocationName(activeFarm.locationName);
    setLatitude(activeFarm.latitude);
    setLongitude(activeFarm.longitude);
    setAreaAcres(String(activeFarm.areaAcres));
    setPlantingDate(activeFarm.plantingDate);
    setGrowthStage(activeFarm.growthStage);
    setGeoMatches([]);
    setPinPreviewWeather(null);
    setError(null);
    setMessage(null);
  }

  async function handlePinMoved(lat: number, lon: number, resolvedDisplayName?: string) {
    setLatitude(lat);
    setLongitude(lon);
    setError(null);
    setLoadingPinInfo(true);

    try {
      let label = resolvedDisplayName;
      if (!label) {
        const rev = await reverseGeocode(lat, lon);
        label = rev.displayName;
      }
      setLocationName(label);
      const weather = await fetchWeather(lat, lon, label);
      setPinPreviewWeather(weather);
    } catch {
      // Keep coordinates updated even if weather preview temporarily fails
    } finally {
      setLoadingPinInfo(false);
    }
  }

  async function handleLookupLocation() {
    if (locationName.trim().length < 2) {
      setError('Enter at least 2 characters in Location to resolve coordinates.');
      return;
    }
    setError(null);
    setGeocoding(true);
    try {
      const results = await searchLocations(locationName);
      setGeoMatches(results);
      if (results.length === 0) {
        setError(`No matching place found for "${locationName}".`);
      } else {
        await handlePinMoved(results[0].latitude, results[0].longitude, results[0].displayName);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Geocoding lookup failed.');
    } finally {
      setGeocoding(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const parsedArea = Number(areaAcres);
    if (!Number.isFinite(parsedArea) || parsedArea <= 0) {
      setError('Please enter a valid positive farm area in acres.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        locationName: locationName.trim(),
        latitude,
        longitude,
        areaAcres: parsedArea,
        plantingDate,
        growthStage,
      };
      if (creatingNew) {
        await onCreateFarm(payload);
        setCreatingNew(false);
        setPinPreviewWeather(null);
        setMessage('New farm added and live weather assessment updated.');
      } else {
        await onSaveFarm(payload);
        setPinPreviewWeather(null);
        setMessage('Farm and crop profile updated. Live risk assessment refreshed.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save farm profile.');
    } finally {
      setSaving(false);
    }
  }

  const displayedWeather = pinPreviewWeather ?? (!creatingNew ? farmForecast : null);

  return (
    <div className="space-y-6">
      {/* Engaging Farm & Map Header Banner */}
      <section className="bg-gradient-to-r from-[#0D5224] via-[#156B34] to-[#1D7E42] text-white rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#BEE395]">
            {farms.length} Saved Potato Farm(s) · Interactive Street &amp; Satellite Map
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {creatingNew ? 'Add a New Potato Farm' : 'My Farms & Field Map'}
          </h1>
          <p className="text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
            Pick a saved farm below or add any new field—search your town, toggle Satellite View, or drag the green pin to get exact local weather and crop alerts.
          </p>
        </div>

        <button
          type="button"
          onClick={creatingNew ? handleCancel : startCreateNew}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            creatingNew
              ? 'text-white bg-white/15 border border-white/30 hover:bg-white/25'
              : 'text-[#0D5224] bg-[#BEE395] hover:bg-[#D1F1AD]'
          }`}
        >
          {!creatingNew && <Plus className="w-4 h-4" aria-hidden="true" />}
          <span>{creatingNew ? 'Back to Saved Farms' : 'Add New Farm'}</span>
        </button>
      </section>

      {/* Saved Farms Selector Strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">
            Your Potato Fields ({farms.length})
          </h2>
          <span className="text-xs text-slate-500">
            Click any card to view or update its location and growth stage
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {farms.map((farm) => {
            const isSelected = !creatingNew && farm.id === activeFarm.id;
            return (
              <button
                key={farm.id}
                type="button"
                onClick={() => {
                  setCreatingNew(false);
                  onSelectFarm(farm.id);
                }}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#F2F9E9] border-2 border-[#0D5224]'
                    : 'bg-[#FAFDF7] border-slate-200 hover:bg-[#F2F9E9]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[#0D5224] truncate">{farm.name}</span>
                  <span className="text-xs font-mono font-semibold tabular-nums text-slate-700 shrink-0">
                    {farm.areaAcres} acres
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-600 truncate">{farm.locationName}</div>
                <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 truncate text-[#146B31] font-medium">
                    <Sprout className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{farm.growthStage}</span>
                  </span>
                  <span className="font-mono tabular-nums shrink-0">
                    {farm.latitude.toFixed(2)}, {farm.longitude.toFixed(2)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {message && (
        <div className="px-4 py-3 text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl">
          {message}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="px-4 py-3 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl"
        >
          {error}
        </div>
      )}

      {/* Interactive Farm Map + Exact Farm Info Snapshot */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              1. Pin Your Exact Farm on the Map
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Search a town, switch to Satellite View, or drag the dark green pin right onto your potato field
            </p>
          </div>
          {loadingPinInfo && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#0D5224] font-medium">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>Fetching live weather for pin...</span>
            </span>
          )}
        </div>

        <FarmMapPicker
          latitude={latitude}
          longitude={longitude}
          farms={farms}
          activeFarmId={activeFarm.id}
          isCreatingNew={creatingNew}
          onPinMoved={(lat, lon, resolvedName) => {
            void handlePinMoved(lat, lon, resolvedName);
          }}
          onSelectFarmFromMap={(id) => {
            setCreatingNew(false);
            onSelectFarm(id);
          }}
        />

        {/* Exact Farm Location & Live Weather Preview Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 bg-[#F4FAEC] border border-[#DCECC6] rounded-xl">
            <div className="text-slate-500 font-medium">Pinned Place</div>
            <div className="mt-1 font-bold text-[#0D5224] truncate">
              {locationName || 'Click map to resolve'}
            </div>
            <div className="mt-0.5 font-mono tabular-nums text-slate-500">
              {latitude.toFixed(4)}° N, {longitude.toFixed(4)}° E
            </div>
          </div>

          <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl">
            <div className="text-amber-900 font-medium">Live Air Temperature</div>
            <div className="mt-1 text-base font-bold text-slate-900 font-mono tabular-nums">
              {displayedWeather ? `${displayedWeather.current.temperature} °C` : '—'}
            </div>
            <div className="text-slate-600">At exact field pin</div>
          </div>

          <div className="p-3.5 bg-sky-50/70 border border-sky-200 rounded-xl">
            <div className="text-sky-900 font-medium">Humidity &amp; 24h Rain</div>
            <div className="mt-1 text-base font-bold text-slate-900 font-mono tabular-nums">
              {displayedWeather
                ? `${displayedWeather.current.relativeHumidity}% · ${displayedWeather.current.precipitation24h} mm`
                : '—'}
            </div>
            <div className="text-slate-600">Live Open-Meteo feed</div>
          </div>

          <div className="p-3.5 bg-teal-50/70 border border-teal-200 rounded-xl">
            <div className="text-teal-900 font-medium">7-Day Outlook</div>
            <div className="mt-1 text-slate-700 leading-relaxed line-clamp-2">
              {displayedWeather ? (
                <span className="inline-flex items-start gap-1">
                  <CloudSun className="w-3.5 h-3.5 text-[#0D5224] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{displayedWeather.summaryText}</span>
                </span>
              ) : (
                'Click the map to preview local forecast.'
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Farm & Potato Crop Details Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              {creatingNew ? '2. New Farm Name & Size' : '2. Farm Name & Size'}
            </h2>

            <div>
              <label
                htmlFor="farm-name"
                className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5"
              >
                Farm Name
              </label>
              <input
                id="farm-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Okara North Plot"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] focus:border-[#0D5224]"
              />
            </div>

            <div>
              <label
                htmlFor="farm-location"
                className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5"
              >
                Location Name
              </label>
              <div className="flex gap-2">
                <input
                  id="farm-location"
                  type="text"
                  required
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  placeholder="Rawalpindi, Pakistan"
                  className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] focus:border-[#0D5224]"
                />
                <button
                  type="button"
                  disabled={geocoding}
                  onClick={handleLookupLocation}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0D5224] bg-[#F2F9E9] hover:bg-[#E4F3D0] border border-[#CBE6AB] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {geocoding ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>Find Coords</span>
                </button>
              </div>
              <p className="mt-1.5 text-xs text-slate-500 font-mono tabular-nums">
                Pinned coordinates: {latitude.toFixed(4)}° N, {longitude.toFixed(4)}° E
              </p>

              {geoMatches.length > 1 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {geoMatches.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        void handlePinMoved(m.latitude, m.longitude, m.displayName);
                      }}
                      className="px-2 py-1 text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-slate-700 cursor-pointer"
                    >
                      {m.displayName}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="farm-area"
                className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5"
              >
                Field Area (Acres)
              </label>
              <input
                id="farm-area"
                type="number"
                step="0.1"
                min="0.1"
                required
                value={areaAcres}
                onChange={(e) => setAreaAcres(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] focus:border-[#0D5224]"
              />
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">3. Potato Crop &amp; Growth Stage</h2>

            <div>
              <label
                htmlFor="crop-planting-date"
                className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5"
              >
                Planting Date
              </label>
              <input
                id="crop-planting-date"
                type="date"
                required
                value={plantingDate}
                onChange={(e) => setPlantingDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] focus:border-[#0D5224]"
              />
            </div>

            <div>
              <label
                htmlFor="crop-growth-stage"
                className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5"
              >
                Current Growth Stage
              </label>
              <select
                id="crop-growth-stage"
                value={growthStage}
                onChange={(e) => setGrowthStage(e.target.value as GrowthStage)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] focus:border-[#0D5224]"
              >
                {GROWTH_STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Advice adjusts automatically across crop stages: Emergence &rarr; Vegetative growth &rarr; Tuber initiation &rarr; Tuber bulking &rarr; Maturity.
              </p>
            </div>
          </section>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0D5224] hover:bg-[#146B31] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{creatingNew ? 'Save New Farm & Check Risk' : 'Save Farm Changes'}</span>
            </button>

            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap cursor-pointer"
            >
              Reset
            </button>
          </div>

          {!creatingNew && canDelete && (
            <button
              type="button"
              onClick={() => onDeleteFarm(activeFarm.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 rounded-lg whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Delete Farm</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
