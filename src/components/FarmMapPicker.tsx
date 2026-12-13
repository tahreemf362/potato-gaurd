import { useEffect, useRef, useState, type FormEvent } from 'react';
import L from 'leaflet';
import { Crosshair, Layers, Loader2, Search } from 'lucide-react';
import { fetchApproxLocation, searchLocations } from '../lib/api';
import type { FarmProfile, GeocodingResult } from '../types/potatoguard';

interface FarmMapPickerProps {
  latitude: number;
  longitude: number;
  farms: FarmProfile[];
  activeFarmId: string;
  isCreatingNew: boolean;
  onPinMoved: (lat: number, lon: number, resolvedDisplayName?: string) => void;
  onSelectFarmFromMap: (farmId: string) => void;
}

function createPinIcon(isPrimary: boolean): L.DivIcon {
  const fill = isPrimary ? '#0D5224' : '#65A30D';
  const size = isPrimary ? 34 : 26;
  return L.divIcon({
    className: 'potatoguard-map-pin',
    html: `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3" fill="#ffffff"/></svg>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size + 4],
  });
}

function buildFarmPopupNode(farm: FarmProfile): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'text-xs space-y-1';

  const title = document.createElement('div');
  title.className = 'font-bold text-slate-900';
  title.textContent = farm.name;

  const loc = document.createElement('div');
  loc.className = 'text-slate-600';
  loc.textContent = farm.locationName;

  const meta = document.createElement('div');
  meta.className = 'text-slate-500';
  meta.textContent = `${farm.areaAcres} acres · ${farm.growthStage}`;

  wrap.append(title, loc, meta);
  return wrap;
}

export function FarmMapPicker({
  latitude,
  longitude,
  farms,
  activeFarmId,
  isCreatingNew,
  onPinMoved,
  onSelectFarmFromMap,
}: FarmMapPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const activeMarkerRef = useRef<L.Marker | null>(null);
  const otherMarkersRef = useRef<L.LayerGroup | null>(null);

  const onPinMovedRef = useRef(onPinMoved);
  onPinMovedRef.current = onPinMoved;
  const onSelectFarmRef = useRef(onSelectFarmFromMap);
  onSelectFarmRef.current = onSelectFarmFromMap;

  const [mapStyle, setMapStyle] = useState<'street' | 'satellite'>('street');
  const [searchText, setSearchText] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<GeocodingResult[]>([]);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapNotice, setMapNotice] = useState<string | null>(null);
  const [locatingGps, setLocatingGps] = useState(false);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [latitude, longitude],
      zoom: 12,
      zoomControl: true,
    });

    const streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    });
    streetLayer.addTo(map);
    tileLayerRef.current = streetLayer;

    const othersLayer = L.layerGroup().addTo(map);
    otherMarkersRef.current = othersLayer;

    const activeMarker = L.marker([latitude, longitude], {
      icon: createPinIcon(true),
      draggable: true,
      zIndexOffset: 500,
    }).addTo(map);
    activeMarkerRef.current = activeMarker;

    activeMarker.on('dragend', () => {
      const pos = activeMarker.getLatLng();
      onPinMovedRef.current(Number(pos.lat.toFixed(4)), Number(pos.lng.toFixed(4)));
    });

    map.on('click', (ev: L.LeafletMouseEvent) => {
      const lat = Number(ev.latlng.lat.toFixed(4));
      const lng = Number(ev.latlng.lng.toFixed(4));
      activeMarker.setLatLng([lat, lng]);
      onPinMovedRef.current(lat, lng);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      activeMarkerRef.current = null;
      otherMarkersRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch tile layer when Street vs Satellite toggles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const nextLayer =
      mapStyle === 'satellite'
        ? L.tileLayer(
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            {
              attribution: 'Tiles &copy; Esri World Imagery',
              maxZoom: 18,
            }
          )
        : L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19,
          });

    nextLayer.addTo(map);
    tileLayerRef.current = nextLayer;
  }, [mapStyle]);

  // Sync active marker position & view when coordinates change
  useEffect(() => {
    const map = mapRef.current;
    const marker = activeMarkerRef.current;
    if (!map || !marker) return;

    const current = marker.getLatLng();
    if (
      Math.abs(current.lat - latitude) > 0.0001 ||
      Math.abs(current.lng - longitude) > 0.0001
    ) {
      marker.setLatLng([latitude, longitude]);
      map.setView([latitude, longitude], Math.max(map.getZoom(), 11), { animate: true });
    }
  }, [latitude, longitude]);

  // Render secondary pins for all other saved farms
  useEffect(() => {
    const group = otherMarkersRef.current;
    if (!group) return;
    group.clearLayers();

    for (const farm of farms) {
      if (!isCreatingNew && farm.id === activeFarmId) continue;
      const m = L.marker([farm.latitude, farm.longitude], {
        icon: createPinIcon(false),
      });
      m.bindPopup(buildFarmPopupNode(farm));
      m.on('click', () => {
        onSelectFarmRef.current(farm.id);
      });
      m.addTo(group);
    }
  }, [farms, activeFarmId, isCreatingNew]);

  async function handleMapSearch(e: FormEvent) {
    e.preventDefault();
    if (searchText.trim().length < 2) return;
    setMapError(null);
    setSearching(true);
    try {
      const results = await searchLocations(searchText);
      setSearchResults(results);
      if (results.length === 0) {
        setMapError(`No place found for "${searchText}". Try a nearby town or district.`);
      } else {
        const first = results[0];
        mapRef.current?.setView([first.latitude, first.longitude], 13, { animate: true });
        onPinMoved(first.latitude, first.longitude, first.displayName);
      }
    } catch (err) {
      setMapError(err instanceof Error ? err.message : 'Map search failed.');
    } finally {
      setSearching(false);
    }
  }

  function handleSelectSearchMatch(match: GeocodingResult) {
    mapRef.current?.setView([match.latitude, match.longitude], 13, { animate: true });
    onPinMoved(match.latitude, match.longitude, match.displayName);
  }

  async function fallbackToApproxLocation(reason: string) {
    try {
      const approx = await fetchApproxLocation();
      mapRef.current?.setView([approx.latitude, approx.longitude], 12, { animate: true });
      onPinMoved(approx.latitude, approx.longitude, approx.displayName);
      setMapNotice(
        `${reason} Centered near your approximate area (${approx.displayName}) — click or drag the pin on Satellite View to pinpoint your exact farm.`
      );
    } catch {
      setMapError(
        `${reason} Search your city/town above or click directly on the map to pin your farm.`
      );
    } finally {
      setLocatingGps(false);
    }
  }

  function handleUseGps() {
    setMapError(null);
    setMapNotice(null);
    setLocatingGps(true);

    if (!navigator.geolocation) {
      void fallbackToApproxLocation('Browser GPS is unavailable on this device.');
      return;
    }

    const onSuccess = (pos: GeolocationPosition) => {
      const lat = Number(pos.coords.latitude.toFixed(4));
      const lon = Number(pos.coords.longitude.toFixed(4));
      mapRef.current?.setView([lat, lon], 14, { animate: true });
      onPinMoved(lat, lon);
      setLocatingGps(false);
    };

    navigator.geolocation.getCurrentPosition(
      onSuccess,
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          void fallbackToApproxLocation('GPS permission was blocked by browser or preview settings.');
          return;
        }
        navigator.geolocation.getCurrentPosition(
          onSuccess,
          () => {
            void fallbackToApproxLocation('Exact device GPS signal timed out.');
          },
          { enableHighAccuracy: false, timeout: 7000, maximumAge: 300000 }
        );
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 60000 }
    );
  }

  return (
    <div className="space-y-3">
      {/* Map Controls Row */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
        <form onSubmit={handleMapSearch} className="flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 dark:text-[#9BBDA9] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search city, town, or area to jump on map (e.g. Okara, Taxila)"
              aria-label="Search map location"
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#7DA38E] bg-white dark:bg-[#061A14]/80 border border-slate-300 dark:border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] dark:focus:ring-[#97C95C] focus:border-[#0D5224] dark:focus:border-[#97C95C]"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] hover:from-[#7A9E46] hover:to-[#96BC59] disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            {searching && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
            <span>Find on Map</span>
          </button>
        </form>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={locatingGps}
            onClick={handleUseGps}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0D5224] dark:text-[#E5F7CE] bg-[#F2F9E9] dark:bg-[#6E8F3E]/25 hover:bg-[#E4F3D0] dark:hover:bg-[#6E8F3E]/40 border border-[#CBE6AB] dark:border-[#A7D86C]/35 rounded-lg whitespace-nowrap cursor-pointer"
          >
            {locatingGps ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>Use My GPS</span>
          </button>

          <button
            type="button"
            onClick={() => setMapStyle((s) => (s === 'street' ? 'satellite' : 'street'))}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-white bg-white dark:bg-white/[0.08] hover:bg-slate-50 dark:hover:bg-white/[0.15] border border-slate-300 dark:border-white/20 rounded-lg whitespace-nowrap cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#0D5224] dark:text-[#A7D86C]" aria-hidden="true" />
            <span>{mapStyle === 'street' ? 'Satellite View' : 'Street View'}</span>
          </button>
        </div>
      </div>

      {searchResults.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-500 dark:text-[#9BBDA9]">Matches:</span>
          {searchResults.map((match) => (
            <button
              key={match.id}
              type="button"
              onClick={() => handleSelectSearchMatch(match)}
              className="px-2.5 py-1 text-xs bg-slate-50 dark:bg-white/[0.06] hover:bg-[#F2F9E9] dark:hover:bg-white/[0.14] border border-slate-200 dark:border-white/15 rounded text-slate-700 dark:text-[#D6EBDC] cursor-pointer"
            >
              {match.displayName}
            </button>
          ))}
        </div>
      )}

      {mapNotice && (
        <div className="px-3.5 py-2 text-xs text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/35 rounded-lg">
          {mapNotice}
        </div>
      )}

      {mapError && (
        <div
          role="alert"
          className="px-3.5 py-2 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/35 rounded-lg"
        >
          {mapError}
        </div>
      )}

      {/* Map Viewport */}
      <div
        ref={containerRef}
        className="h-[320px] sm:h-[380px] w-full rounded-xl overflow-hidden border border-slate-200 dark:border-white/20 z-0"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#9BBDA9]">
        <span>
          Click anywhere on the map or drag the dark green pin to set the exact farm boundary. Light green pins show your other saved farms.
        </span>
        <span className="font-mono tabular-nums text-slate-700 dark:text-[#D6EBDC]">
          Pin: {latitude.toFixed(4)}, {longitude.toFixed(4)}
        </span>
      </div>
    </div>
  );
}
