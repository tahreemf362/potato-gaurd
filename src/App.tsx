import { useCallback, useEffect, useState } from 'react';
import {
  CloudSun,
  History,
  LayoutDashboard,
  Leaf,
  LogOut,
  MapPin,
  Menu,
  Plus,
  ScanSearch,
  ShieldAlert,
  Sprout,
  X,
} from 'lucide-react';
import { AuthView } from './components/AuthView';
import { DashboardView, type WorkspaceTab } from './components/DashboardView';
import { FarmProfileView } from './components/FarmProfileView';
import { HistoryView } from './components/HistoryView';
import { LandingView } from './components/LandingView';
import { LeafDiagnosisView } from './components/LeafDiagnosisView';
import { RiskDetailsView } from './components/RiskDetailsView';
import { WeatherView } from './components/WeatherView';
import {
  createFarm,
  deleteFarm,
  fetchAssessments,
  runFarmAssessment,
  setAuthToken,
  updateFarm,
  type AuthResponse,
} from './lib/api';
import type {
  FarmProfile,
  GeocodingResult,
  GrowthStage,
  RiskAssessmentRecord,
  RuleEvaluationResult,
  UserPublic,
  WeatherForecastData,
} from './types/potatoguard';

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  Icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'weather', label: '7-Day Weather', Icon: CloudSun },
  { id: 'risk', label: 'Blight Risk Rules', Icon: ShieldAlert },
  { id: 'diagnose', label: 'Scan Leaf Photo', Icon: ScanSearch },
  { id: 'profile', label: 'My Farms & Map', Icon: Sprout },
  { id: 'history', label: 'Alert History', Icon: History },
];

export default function App() {
  const [guestScreen, setGuestScreen] = useState<'home' | 'auth'>('home');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const [user, setUser] = useState<UserPublic | null>(null);
  const [farms, setFarms] = useState<FarmProfile[]>([]);
  const [activeFarmId, setActiveFarmId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [openCreateFarmFlag, setOpenCreateFarmFlag] = useState(false);

  const [forecast, setForecast] = useState<WeatherForecastData | null>(null);
  const [evaluation, setEvaluation] = useState<RuleEvaluationResult | null>(null);
  const [assessments, setAssessments] = useState<RiskAssessmentRecord[]>([]);
  const [assessing, setAssessing] = useState(false);
  const [assessError, setAssessError] = useState<string | null>(null);

  const activeFarm = farms.find((f) => f.id === activeFarmId) ?? farms[0] ?? null;

  const loadFarmData = useCallback(async (farmId: string) => {
    setAssessing(true);
    setAssessError(null);
    try {
      const [result, history] = await Promise.all([
        runFarmAssessment(farmId),
        fetchAssessments(),
      ]);
      setForecast(result.forecast);
      setEvaluation(result.evaluation);
      setAssessments(history);
    } catch (err) {
      setAssessError(
        err instanceof Error
          ? err.message
          : 'Unable to fetch live Open-Meteo weather forecast.'
      );
      try {
        const history = await fetchAssessments();
        setAssessments(history);
      } catch {
        // Ignore secondary failure
      }
    } finally {
      setAssessing(false);
    }
  }, []);

  useEffect(() => {
    if (user && activeFarmId) {
      void loadFarmData(activeFarmId);
    }
  }, [user, activeFarmId, loadFarmData]);

  function handleAuthenticated(auth: AuthResponse) {
    setUser(auth.user);
    setFarms(auth.farms);
    setActiveFarmId(auth.farms[0]?.id ?? '');
    setActiveTab('dashboard');
  }

  function handleLogout() {
    setAuthToken(null);
    setUser(null);
    setFarms([]);
    setActiveFarmId('');
    setForecast(null);
    setEvaluation(null);
    setAssessments([]);
    setGuestScreen('home');
  }

  async function handleSaveFarm(patch: {
    name: string;
    locationName: string;
    latitude: number;
    longitude: number;
    areaAcres: number;
    plantingDate: string;
    growthStage: GrowthStage;
  }) {
    if (!activeFarm) return;
    const updated = await updateFarm(activeFarm.id, patch);
    setFarms((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
    await loadFarmData(updated.id);
  }

  async function handleCreateFarm(input: {
    name: string;
    locationName: string;
    latitude: number;
    longitude: number;
    areaAcres: number;
    plantingDate: string;
    growthStage: GrowthStage;
  }) {
    const created = await createFarm(input);
    setFarms((prev) => [...prev, created]);
    setActiveFarmId(created.id);
  }

  async function handleDeleteFarm(farmId: string) {
    await deleteFarm(farmId);
    const remaining = farms.filter((f) => f.id !== farmId);
    setFarms(remaining);
    if (remaining[0]) {
      setActiveFarmId(remaining[0].id);
    }
  }

  async function handleApplyWeatherLocation(loc: GeocodingResult) {
    if (!activeFarm) return;
    const updated = await updateFarm(activeFarm.id, {
      locationName: loc.displayName,
      latitude: loc.latitude,
      longitude: loc.longitude,
    });
    setFarms((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
    await loadFarmData(updated.id);
  }

  if (!user || !activeFarm) {
    if (guestScreen === 'home') {
      return (
        <LandingView
          onOpenAuth={(mode) => {
            setAuthMode(mode);
            setGuestScreen('auth');
          }}
        />
      );
    }
    return (
      <AuthView
        initialMode={authMode}
        onBackHome={() => setGuestScreen('home')}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F8FCF3] text-slate-900">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#EFF7E2] border-r border-[#DCECC6]">
        <div className="px-5 py-5 flex items-center gap-2.5 border-b border-[#DCECC6]">
          <div className="w-8 h-8 rounded-lg bg-[#0D5224] flex items-center justify-center text-white shrink-0">
            <Leaf className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="text-base font-bold text-[#0D5224] tracking-tight whitespace-nowrap">
            PotatoGuard AI
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1.5" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors text-left whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#0D5224] text-white font-semibold shadow-sm'
                    : 'text-slate-700 hover:bg-white/80 hover:text-[#0D5224]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-[#BEE395]' : 'text-[#146B31]'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#DCECC6] space-y-3">
          <div className="text-xs text-slate-600">
            <div className="font-semibold text-slate-800 truncate">{user.name}</div>
            <div className="truncate text-slate-500">{user.email}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#0D5224] bg-white border border-[#CBE6AB] hover:bg-[#F7FBF1] rounded-lg cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-full bg-[#EFF7E2] h-full flex flex-col border-r border-[#DCECC6] z-10">
            <div className="px-5 py-4 flex items-center justify-between border-b border-[#DCECC6]">
              <div className="flex items-center gap-2">
                <Leaf className="w-4 h-4 text-[#0D5224]" aria-hidden="true" />
                <span className="text-base font-bold text-[#0D5224]">PotatoGuard AI</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="p-1.5 text-slate-600 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1.5">
              {NAV_ITEMS.map(({ id, label, Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setActiveTab(id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl text-left whitespace-nowrap ${
                      active
                        ? 'bg-[#0D5224] text-white font-semibold'
                        : 'text-slate-700 hover:bg-white/80 hover:text-[#0D5224]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${active ? 'text-[#BEE395]' : 'text-[#146B31]'}`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#DCECC6]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#0D5224] bg-white border border-[#CBE6AB] rounded-lg"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Log out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        {/* Top Header with Farm Selector (Mockups 2-6) */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#14532D] shrink-0" aria-hidden="true" />
              <span className="truncate">{activeFarm.locationName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="farm-selector" className="text-xs font-medium text-slate-500 hidden sm:inline">
              Farm:
            </label>
            <select
              id="farm-selector"
              value={activeFarm.id}
              onChange={(e) => setActiveFarmId(e.target.value)}
              className="px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] max-w-[160px] sm:max-w-xs"
            >
              {farms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setOpenCreateFarmFlag(true);
                setActiveTab('profile');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#0D5224] hover:bg-[#146B31] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Add Farm</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 max-w-6xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              farmerName={user.name}
              activeFarm={activeFarm}
              forecast={forecast}
              evaluation={evaluation}
              assessments={assessments}
              loading={assessing}
              error={assessError}
              onRefreshAssessment={() => void loadFarmData(activeFarm.id)}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'weather' && (
            <WeatherView
              activeFarm={activeFarm}
              farmForecast={forecast}
              onApplyLocationToFarm={handleApplyWeatherLocation}
            />
          )}

          {activeTab === 'risk' && (
            <RiskDetailsView
              activeFarm={activeFarm}
              forecast={forecast}
              evaluation={evaluation}
            />
          )}

          {activeTab === 'diagnose' && (
            <LeafDiagnosisView
              activeFarm={activeFarm}
              evaluation={evaluation}
            />
          )}

          {activeTab === 'profile' && (
            <FarmProfileView
              farms={farms}
              activeFarm={activeFarm}
              farmForecast={forecast}
              canDelete={farms.length > 1}
              startInCreateMode={openCreateFarmFlag}
              onConsumeCreateFlag={() => setOpenCreateFarmFlag(false)}
              onSelectFarm={setActiveFarmId}
              onSaveFarm={handleSaveFarm}
              onCreateFarm={handleCreateFarm}
              onDeleteFarm={handleDeleteFarm}
            />
          )}

          {activeTab === 'history' && (
            <HistoryView assessments={assessments} activeFarmId={activeFarm.id} />
          )}
        </main>
      </div>
    </div>
  );
}
