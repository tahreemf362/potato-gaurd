import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CloudSun,
  Droplets,
  Leaf,
  MapPin,
  Menu,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  X,
} from 'lucide-react';
import { ThemeToggleButton } from './ThemeToggleButton';

interface LandingViewProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

type DiseaseKey = 'healthy' | 'early' | 'late';
type StageKey = 'emergence' | 'vegetative' | 'initiation' | 'bulking' | 'maturity';

const HERO_IMG = '/src/assets/images/potato_farm_sunrise_hero_1797168822920.jpg';
const SOIL_POTATOES_IMG = '/src/assets/images/fresh_potato_harvest_soil_1797168821618.jpg';
const BLOSSOM_CANOPY_IMG = '/src/assets/images/potato_field_blossoms_1797168823323.jpg';
const BASKET_POTATOES_IMG = '/src/assets/images/golden_potatoes_basket_1797168823471.jpg';
const DEW_IMG = '/src/assets/images/potato_leaf_dew_1796500540733.jpg';
const INSPECT_IMG = '/src/assets/images/farmer_inspecting_leaf_1796500541721.jpg';
const HARVEST_IMG = '/src/assets/images/potato_harvest_crate_1796500541517.jpg';

const LEAF_HEALTHY_IMG = '/src/assets/images/leaf_healthy_potato_1797169720153.jpg';
const LEAF_EARLY_IMG = '/src/assets/images/leaf_early_blight_1797169719310.jpg';
const LEAF_LATE_IMG = '/src/assets/images/leaf_late_blight_1797169719645.jpg';

const POTATO_GALLERY = [
  {
    src: SOIL_POTATOES_IMG,
    alt: 'Freshly dug golden-russet potatoes resting on rich dark soil beside green potato leaves',
    title: 'Freshly Dug Tubers',
    caption: 'Healthy tuber skin & soil moisture balance',
  },
  {
    src: BLOSSOM_CANOPY_IMG,
    alt: 'Lush green potato plant canopy with white potato flowers in morning sunlight',
    title: 'Flowering Canopy',
    caption: 'Tuber initiation stage when protection matters most',
  },
  {
    src: DEW_IMG,
    alt: 'Morning dew droplets resting on green potato leaves',
    title: 'Dew & Leaf Watch',
    caption: 'Tracking 90%+ humid hours before blight spots form',
  },
  {
    src: BASKET_POTATOES_IMG,
    alt: 'Woven farm baskets overflowing with freshly harvested golden and red potatoes',
    title: 'Clean Field Harvest',
    caption: 'Healthy golden & red potato yields protected to maturity',
  },
];

const DISEASE_COMPARISON: Record<
  DiseaseKey,
  {
    key: DiseaseKey;
    label: string;
    shortTitle: string;
    plantVillageClass: string;
    pathogen: string;
    statusLabel: string;
    badgeClasses: string;
    StatusIcon: typeof CheckCircle2;
    image: string;
    alt: string;
    summary: string;
    signs: string[];
    weatherTrigger: string;
    actionTip: string;
  }
> = {
  healthy: {
    key: 'healthy',
    label: 'Healthy Leaf',
    shortTitle: 'Healthy',
    plantVillageClass: 'Potato___Healthy',
    pathogen: 'Clean potato foliage (Solanum tuberosum)',
    statusLabel: 'SAFE FOLIAGE',
    badgeClasses:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-400/35',
    StatusIcon: CheckCircle2,
    image: LEAF_HEALTHY_IMG,
    alt: 'Healthy vibrant green potato compound leaf with serrated margins and clean veins',
    summary:
      'Uniform deep-green compound leaflets with crisp serrated edges and zero dark lesions, concentric rings, or chlorotic halos.',
    signs: [
      'Even green leaf color from stem to leaflet tip',
      'No brown concentric bull’s-eye spots on older lower leaves',
      'No water-soaked dark edges or pale mold on leaf undersides',
    ],
    weatherTrigger:
      'Keep checking 7-day humidity forecasts—blight spores germinate rapidly once 90%+ RH persists across cool nights.',
    actionTip: 'Maintain routine morning field walks and monitor hourly dew alerts.',
  },
  early: {
    key: 'early',
    label: 'Early Blight',
    shortTitle: 'Early Blight',
    plantVillageClass: 'Potato___Early_blight',
    pathogen: 'Alternaria solani (fungal target-spot pathogen)',
    statusLabel: 'MODERATE WATCH',
    badgeClasses:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-400/35',
    StatusIcon: AlertTriangle,
    image: LEAF_EARLY_IMG,
    alt: 'Potato leaf showing Early Blight brown concentric bullseye target rings with yellow border',
    summary:
      'Starts on older, lower leaves as dry dark-brown spots marked by distinct concentric bull’s-eye target rings and a narrow yellow halo.',
    signs: [
      'Circular dark brown lesions with crisp concentric target rings',
      'Narrow yellowing halo framing each brown spot',
      'Usually appears on older lower leaves before moving upward',
    ],
    weatherTrigger:
      'Favored by warm days (20–29 °C) alternating with heavy morning dew or sprinkler irrigation.',
    actionTip: 'Prune heavily spotted lower leaves, irrigate early in the day, and confirm via leaf scan.',
  },
  late: {
    key: 'late',
    label: 'Late Blight',
    shortTitle: 'Late Blight',
    plantVillageClass: 'Potato___Late_blight',
    pathogen: 'Phytophthora infestans (fast-spreading oomycete)',
    statusLabel: 'URGENT BLIGHT RISK',
    badgeClasses:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-400/35',
    StatusIcon: ShieldAlert,
    image: LEAF_LATE_IMG,
    alt: 'Potato leaf showing Late Blight dark water-soaked necrotic blotches spreading from the leaf edge',
    summary:
      'Rapidly expanding, irregular dark brown-to-black water-soaked blotches along leaf tips and margins that can defoliate fields within days.',
    signs: [
      'Irregular wet dark blotches starting at leaf margins or tips',
      'Pale green-yellow border separating dying tissue from green leaf',
      'White cottony mold visible on leaf undersides in damp mornings',
    ],
    weatherTrigger:
      'Triggered by Hutton & JHULSACAST conditions: 10–25 °C temperatures with 90%+ air humidity and wet foliage.',
    actionTip: 'Scout immediately across low-lying rows and consult your agronomist for rapid protection.',
  },
};

const GROWTH_STAGE_TIMELINE: Array<{
  key: StageKey;
  step: string;
  label: string;
  daysWindow: string;
  riskLabel: string;
  riskColor: string;
  headline: string;
  description: string;
  actions: string[];
}> = [
  {
    key: 'emergence',
    step: '01',
    label: 'Emergence',
    daysWindow: 'Days 1–20',
    riskLabel: 'Low–Moderate',
    riskColor: 'text-emerald-700 dark:text-emerald-300',
    headline: 'Sprouts break soil and form initial green stems',
    description:
      'Early sprouts carry fewer leaves, but infected seed tubers or cool rainy soil can introduce spores right at emergence.',
    actions: [
      'Inspect emerging rows for dark stem lesions or weak shoots',
      'Ensure ridges drain cleanly after heavy spring rain',
      'Pin your field boundary early to log baseline weather',
    ],
  },
  {
    key: 'vegetative',
    step: '02',
    label: 'Vegetative',
    daysWindow: 'Days 21–40',
    riskLabel: 'Moderate',
    riskColor: 'text-amber-700 dark:text-amber-300',
    headline: 'Dense foliage closes the canopy between potato rows',
    description:
      'As compound leaves expand and overlap, morning dew lingers longer inside the lower canopy—creating ideal microclimate humidity.',
    actions: [
      'Watch 7-day 90%+ humidity hours closely as rows close',
      'Avoid overhead watering late in the evening',
      'Check shaded lower leaflets after cool, misty nights',
    ],
  },
  {
    key: 'initiation',
    step: '03',
    label: 'Tuber Initiation',
    daysWindow: 'Days 41–60',
    riskLabel: 'High Sensitivity',
    riskColor: 'text-rose-700 dark:text-rose-300',
    headline: 'Plants bloom and tiny underground tubers begin forming',
    description:
      'Foliage loss during flowering directly cuts the number of tubers set per hill. Both Early and Late Blight pressure climbs sharply.',
    actions: [
      'Run daily blight checks whenever Hutton days trigger',
      'Scan any suspect leaf spots immediately in Leaf Vision AI',
      'Keep field drainage furrows clear during wet spells',
    ],
  },
  {
    key: 'bulking',
    step: '04',
    label: 'Tuber Bulking',
    daysWindow: 'Days 61–90',
    riskLabel: 'Peak Yield Alert',
    riskColor: 'text-rose-700 dark:text-rose-300',
    headline: 'Leaves pump starch rapidly into growing potatoes',
    description:
      'Healthy green leaf area drives final potato size and tonnage. Spores washed from infected leaves into wet soil can also rot tubers.',
    actions: [
      'Maintain firm soil hilling over shallow tubers to block spores',
      'Scout low-lying or shaded field corners every 48 hours',
      'Review 7-day rain peaks before scheduling field operations',
    ],
  },
  {
    key: 'maturity',
    step: '05',
    label: 'Maturity',
    daysWindow: 'Days 91–115+',
    riskLabel: 'Harvest Prep',
    riskColor: 'text-amber-700 dark:text-amber-300',
    headline: 'Vines yellow naturally as potato skins set for digging',
    description:
      'Before harvest, ensure blighted foliage is completely dry so surface spores do not contaminate freshly dug tubers in storage crates.',
    actions: [
      'Verify vines are dry before mechanical or hand digging',
      'Inspect sample tubers for dark sunken skin patches',
      'Store clean, dry potatoes in well-ventilated crates',
    ],
  },
];

export function LandingView({ theme, onToggleTheme, onOpenAuth }: LandingViewProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedDisease, setSelectedDisease] = useState<DiseaseKey>('late');
  const [selectedStage, setSelectedStage] = useState<StageKey>('initiation');

  const activeDisease = DISEASE_COMPARISON[selectedDisease];
  const ActiveDiseaseIcon = activeDisease.StatusIcon;
  const activeStage =
    GROWTH_STAGE_TIMELINE.find((s) => s.key === selectedStage) ?? GROWTH_STAGE_TIMELINE[2];

  return (
    <div className="min-h-screen overflow-x-clip pg-forest-bg text-slate-900 dark:text-[#F1F8F2] transition-colors duration-200">
      {/* Prominent Full-Width Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#051B14]/94 backdrop-blur-xl border-b border-[#0D5224]/15 dark:border-[#A7D86C]/20 shadow-[0_4px_24px_rgba(13,82,36,0.08)] dark:shadow-[0_6px_28px_rgba(0,0,0,0.45)]">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#home"
            className="flex items-center gap-2.5 text-slate-900 dark:text-white whitespace-nowrap shrink-0 min-w-0"
          >
            <span className="w-9 h-9 rounded-xl bg-[#0D5224] dark:bg-[#A7D86C]/20 border border-[#0D5224] dark:border-[#A7D86C]/40 text-white dark:text-[#A7D86C] flex items-center justify-center shrink-0 shadow-xs">
              <Leaf className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="text-[15px] sm:text-lg font-bold tracking-tight">
              PotatoGuard AI
            </span>
          </a>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-700 dark:text-[#D6EBDC]"
            aria-label="Primary navigation"
          >
            <a
              href="#gallery"
              className="py-1 border-b-2 border-transparent hover:border-[#0D5224] dark:hover:border-[#A7D86C] hover:text-[#0D5224] dark:hover:text-[#A7D86C] transition-colors whitespace-nowrap shrink-0"
            >
              Potato Fields
            </a>
            <a
              href="#spot-disease"
              className="py-1 border-b-2 border-transparent hover:border-[#0D5224] dark:hover:border-[#A7D86C] hover:text-[#0D5224] dark:hover:text-[#A7D86C] transition-colors whitespace-nowrap shrink-0"
            >
              Spot Disease
            </a>
            <a
              href="#growth-stages"
              className="py-1 border-b-2 border-transparent hover:border-[#0D5224] dark:hover:border-[#A7D86C] hover:text-[#0D5224] dark:hover:text-[#A7D86C] transition-colors whitespace-nowrap shrink-0"
            >
              Crop Stages
            </a>
            <a
              href="#features"
              className="py-1 border-b-2 border-transparent hover:border-[#0D5224] dark:hover:border-[#A7D86C] hover:text-[#0D5224] dark:hover:text-[#A7D86C] transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#rules"
              className="py-1 border-b-2 border-transparent hover:border-[#0D5224] dark:hover:border-[#A7D86C] hover:text-[#0D5224] dark:hover:text-[#A7D86C] transition-colors whitespace-nowrap shrink-0"
            >
              Science
            </a>
          </nav>

          {/* Zone 3: Primary Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hidden md:inline-flex px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-[#E5F4E8] hover:text-[#0D5224] dark:hover:text-white hover:bg-emerald-950/[0.05] dark:hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="hidden min-[360px]:inline-flex px-3 sm:px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#0D5224] to-[#1D7339] dark:from-[#6E8F3E] dark:to-[#87AB4E] hover:from-[#12682F] hover:to-[#238644] dark:hover:from-[#7A9E46] dark:hover:to-[#96BC59] rounded-lg shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get Started
            </button>
            <ThemeToggleButton theme={theme} onToggle={onToggleTheme} compactOnMobile />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="lg:hidden w-9 h-9 inline-flex items-center justify-center text-slate-800 dark:text-white bg-slate-100 dark:bg-white/10 border border-slate-300 dark:border-white/20 rounded-lg cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Full-Width Mobile Dropdown Panel */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-white/12 bg-white/98 dark:bg-[#051B14]/98 backdrop-blur-xl px-4 py-4 shadow-xl">
            <nav className="space-y-1 text-sm font-semibold text-slate-800 dark:text-[#E5F4E8]" aria-label="Mobile navigation">
              <a
                href="#gallery"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between min-h-[44px] px-3 rounded-xl hover:bg-emerald-50 dark:hover:bg-white/[0.08] hover:text-[#0D5224] dark:hover:text-[#A7D86C]"
              >
                <span>Potato Fields</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              </a>
              <a
                href="#spot-disease"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between min-h-[44px] px-3 rounded-xl hover:bg-emerald-50 dark:hover:bg-white/[0.08] hover:text-[#0D5224] dark:hover:text-[#A7D86C]"
              >
                <span>Spot Disease</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              </a>
              <a
                href="#growth-stages"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between min-h-[44px] px-3 rounded-xl hover:bg-emerald-50 dark:hover:bg-white/[0.08] hover:text-[#0D5224] dark:hover:text-[#A7D86C]"
              >
                <span>Crop Stages</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between min-h-[44px] px-3 rounded-xl hover:bg-emerald-50 dark:hover:bg-white/[0.08] hover:text-[#0D5224] dark:hover:text-[#A7D86C]"
              >
                <span>Features</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              </a>
              <a
                href="#rules"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between min-h-[44px] px-3 rounded-xl hover:bg-emerald-50 dark:hover:bg-white/[0.08] hover:text-[#0D5224] dark:hover:text-[#A7D86C]"
              >
                <span>Science</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              </a>
            </nav>

            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/12 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('login');
                }}
                className="min-h-[44px] px-4 py-2.5 text-xs font-semibold text-[#0D5224] dark:text-white bg-emerald-50 dark:bg-white/10 border border-[#CBE6AB] dark:border-white/20 rounded-xl text-center cursor-pointer"
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('register');
                }}
                className="min-h-[44px] px-4 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-[#0D5224] to-[#1D7339] dark:from-[#6E8F3E] dark:to-[#87AB4E] rounded-xl text-center shadow-sm cursor-pointer"
              >
                Create Free Account
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Stage: Bright White Daylight Veil in Light Mode, Deep Forest Emerald in Dark Mode */}
      <div className="relative overflow-hidden bg-white dark:bg-[#061A14] border-b border-slate-200 dark:border-white/10">
        <img
          src={HERO_IMG}
          alt="Sunlit green potato farm rows with a wooden crate of freshly harvested golden potatoes"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-white/92 via-white/75 to-white dark:from-[#04140F]/82 dark:via-[#072219]/65 dark:to-[#061A14]/88"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-white/96 via-white/82 to-white/40 dark:from-[#04140F]/84 dark:via-[#072219]/48 dark:to-[#04140F]/72"
        />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-8 pt-8 sm:pt-12 pb-12 sm:pb-18">
          {/* Hero Content Split */}
          <section
            id="home"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
          >
            <div className="lg:col-span-8 max-w-2xl">
              <div className="text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C] tracking-wider uppercase mb-3">
                PotatoGuard AI · Smart Potato Farm Protection
              </div>

              <h1 className="font-display text-[2rem] min-[400px]:text-4xl sm:text-5xl lg:text-[3.65rem] font-bold leading-[1.06] tracking-tight text-slate-900 dark:text-white text-balance">
                Guard Every Potato Harvest{' '}
                <span className="text-[#156B34] dark:text-[#A7D86C]">Before Blight Strikes</span>
              </h1>

              <div className="my-5 flex items-center gap-3 max-w-xs" aria-hidden="true">
                <span className="h-px flex-1 bg-slate-300 dark:bg-white/25" />
                <Leaf className="w-4 h-4 text-[#0D5224] dark:text-[#A7D86C]" />
                <span className="h-px flex-1 bg-slate-300 dark:bg-white/25" />
              </div>

              <p className="text-sm sm:text-base text-slate-700 dark:text-[#E2F2E6] leading-relaxed max-w-xl font-medium dark:font-normal">
                Built specifically for potato growers. PotatoGuard AI watches live temperature, dew, and humidity over your potato plots and pairs 7-day Late Blight alerts with instant leaf photo screening.
              </p>

              <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] hover:from-[#7A9E46] hover:to-[#96BC59] rounded-xl shadow-md transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Create Free Account</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center justify-center px-5 py-3.5 sm:py-3 text-sm font-semibold text-[#0D5224] dark:text-white bg-white/95 hover:bg-emerald-50 dark:bg-white/[0.12] dark:hover:bg-white/[0.2] border border-slate-300 dark:border-white/25 backdrop-blur-md rounded-xl shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Demo Field
                </button>
              </div>
            </div>

            {/* Right Vertical Frosted Glass Highlight Stack */}
            <div className="lg:col-span-4 flex lg:justify-end">
              <div className="w-full lg:w-64 rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 divide-y sm:divide-y-0 sm:divide-x lg:divide-x-0 lg:divide-y divide-slate-200 dark:divide-white/15 bg-white/92 dark:bg-[#08241B]/72 backdrop-blur-xl border border-slate-200/90 dark:border-white/18 shadow-lg dark:shadow-xl">
                <div className="flex flex-row sm:flex-col lg:flex-row items-center gap-3.5 sm:gap-2.5 lg:gap-3.5 pb-3.5 sm:pb-0 sm:pr-3 lg:pr-0 lg:pb-4 text-left sm:text-center lg:text-left">
                  <span className="w-11 h-11 rounded-full bg-[#F2F9E9] dark:bg-white/[0.08] border border-[#CFE6B0] dark:border-white/20 flex items-center justify-center text-[#0D5224] dark:text-[#A7D86C] shrink-0">
                    <CloudSun className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-xs font-bold tracking-wide text-slate-900 dark:text-white uppercase">
                      Live Weather
                    </div>
                    <div className="text-xs text-slate-600 dark:text-[#C2DEC9]">
                      168h field forecast
                    </div>
                  </div>
                </div>

                <div className="flex flex-row sm:flex-col lg:flex-row items-center gap-3.5 sm:gap-2.5 lg:gap-3.5 py-3.5 sm:py-0 sm:px-3 lg:px-0 lg:py-4 text-left sm:text-center lg:text-left">
                  <span className="w-11 h-11 rounded-full bg-[#F2F9E9] dark:bg-white/[0.08] border border-[#CFE6B0] dark:border-white/20 flex items-center justify-center text-[#0D5224] dark:text-[#A7D86C] shrink-0">
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-xs font-bold tracking-wide text-slate-900 dark:text-white uppercase">
                      3 Blight Rules
                    </div>
                    <div className="text-xs text-slate-600 dark:text-[#C2DEC9]">
                      Hutton · JHULSACAST
                    </div>
                  </div>
                </div>

                <div className="flex flex-row sm:flex-col lg:flex-row items-center gap-3.5 sm:gap-2.5 lg:gap-3.5 pt-3.5 sm:pt-0 sm:pl-3 lg:pl-0 lg:pt-4 text-left sm:text-center lg:text-left">
                  <span className="w-11 h-11 rounded-full bg-[#F2F9E9] dark:bg-white/[0.08] border border-[#CFE6B0] dark:border-white/20 flex items-center justify-center text-[#0D5224] dark:text-[#A7D86C] shrink-0">
                    <ScanSearch className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-xs font-bold tracking-wide text-slate-900 dark:text-white uppercase">
                      Leaf Vision AI
                    </div>
                    <div className="text-xs text-slate-600 dark:text-[#C2DEC9]">
                      Instant photo check
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-12">
        {/* Potato Farm & Crop Visual Showcase Strip */}
        <section id="gallery" className="pg-glass rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C] uppercase tracking-wider">
              Dedicated to Potato Farming
            </div>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Inside Every Stage of Your Potato Crop
            </h2>
            <div className="mt-2.5 flex items-center justify-center gap-3 max-w-[180px] mx-auto" aria-hidden="true">
              <span className="h-px flex-1 bg-slate-200 dark:bg-white/20" />
              <Leaf className="w-3.5 h-3.5 text-[#0D5224] dark:text-[#A7D86C]" />
              <span className="h-px flex-1 bg-slate-200 dark:bg-white/20" />
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-[#C2DEC9]">
              From flowering rows and morning dew on potato leaves to freshly dug golden tubers and harvest baskets.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {POTATO_GALLERY.map((item) => (
              <figure key={item.title} className="group space-y-2.5">
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gradient-to-br from-emerald-50 to-lime-50 dark:from-[#09241B] dark:to-[#0E3428] border border-slate-200 dark:border-white/15">
                  <img
                    src={item.src}
                    alt={item.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="px-0.5">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-[#B6D5C4] mt-0.5 leading-relaxed">
                    {item.caption}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="pt-5 border-t border-slate-200 dark:border-white/12 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-3.5 sm:px-5 sm:py-4 rounded-xl bg-slate-50/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 text-center">
              <div className="text-base sm:text-xl font-bold text-[#0D5224] dark:text-[#A7D86C] tabular-nums">
                3 Models
              </div>
              <div className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-[#D6EBDC]">
                Hutton, Thurston &amp; JHULSACAST rules
              </div>
            </div>
            <div className="p-3.5 sm:px-5 sm:py-4 rounded-xl bg-slate-50/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 text-center">
              <div className="text-base sm:text-xl font-bold text-[#0D5224] dark:text-[#A7D86C] tabular-nums">
                168 Hours
              </div>
              <div className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-[#D6EBDC]">
                Hourly temperature, rain &amp; 90% RH horizon
              </div>
            </div>
            <div className="p-3.5 sm:px-5 sm:py-4 rounded-xl bg-slate-50/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 text-center">
              <div className="text-base sm:text-xl font-bold text-[#0D5224] dark:text-[#A7D86C] tabular-nums">
                3 Classes
              </div>
              <div className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-[#D6EBDC]">
                Early Blight, Late Blight &amp; Healthy leaf check
              </div>
            </div>
            <div className="p-3.5 sm:px-5 sm:py-4 rounded-xl bg-slate-50/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 text-center">
              <div className="text-base sm:text-xl font-bold text-[#0D5224] dark:text-[#A7D86C] tabular-nums">
                Satellite Map
              </div>
              <div className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-[#D6EBDC]">
                Pin exact potato farm boundaries anywhere
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Feature #2: "Spot the Disease" Leaf Comparison */}
        <section id="spot-disease" className="pg-glass rounded-2xl p-6 sm:p-10 space-y-7">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C] uppercase tracking-wider">
                Interactive Leaf Field Guide
              </div>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight text-balance">
                Spot the Disease Before It Spreads
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-[#B6D5C4] leading-relaxed">
                Compare Healthy potato leaves against Early Blight and Late Blight—then upload your own field photo inside Leaf Vision AI for instant screening.
              </p>
            </div>

            {/* Interactive Segmented Disease Tabs */}
            <div
              role="tablist"
              aria-label="Select potato leaf condition to inspect"
              className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto items-center p-1 bg-emerald-950/[0.06] dark:bg-[#061A14]/75 border border-slate-200 dark:border-white/15 rounded-xl self-start shrink-0 gap-1 sm:gap-0"
            >
              {(['healthy', 'early', 'late'] as const).map((key) => {
                const item = DISEASE_COMPARISON[key];
                const isActive = selectedDisease === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedDisease(key)}
                    className={`px-2 sm:px-3.5 py-2.5 sm:py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap text-center cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] text-white shadow-sm'
                        : 'text-slate-700 dark:text-[#D6EBDC] hover:bg-white/70 dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    <span className="sm:hidden">{item.shortTitle}</span>
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Featured Leaf Photo + Quick 3-Up Visual Switcher */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-4">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-50 to-lime-50 dark:from-[#09241B] dark:to-[#0E3428] border border-slate-200 dark:border-white/15">
                <img
                  src={activeDisease.image}
                  alt={activeDisease.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                {(['healthy', 'early', 'late'] as const).map((key) => {
                  const thumb = DISEASE_COMPARISON[key];
                  const active = selectedDisease === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedDisease(key)}
                      className={`text-left rounded-xl overflow-hidden border transition-all cursor-pointer ${
                        active
                          ? 'border-2 border-[#0D5224] dark:border-[#A7D86C] bg-[#F2F9E9] dark:bg-[#6E8F3E]/20'
                          : 'border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] opacity-80 hover:opacity-100'
                      }`}
                    >
                      <div className="aspect-[4/3] bg-slate-100 dark:bg-[#09241B] overflow-hidden">
                        <img
                          src={thumb.image}
                          alt={thumb.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {thumb.shortTitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Diagnostic Breakdown Card */}
            <div className="lg:col-span-6 pg-glass-soft rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold border rounded-md whitespace-nowrap ${activeDisease.badgeClasses}`}
                  >
                    <ActiveDiseaseIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{activeDisease.statusLabel}</span>
                  </span>
                  <span className="text-xs font-mono text-slate-500 dark:text-[#9BBDA9]">
                    {activeDisease.plantVillageClass}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {activeDisease.label}
                  </h3>
                  <div className="mt-1 text-xs font-medium text-[#0D5224] dark:text-[#A7D86C]">
                    {activeDisease.pathogen}
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-[#D6EBDC] leading-relaxed">
                  {activeDisease.summary}
                </p>

                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-[#9BBDA9] uppercase tracking-wider mb-2">
                    Key Signs to Check on the Leaf
                  </div>
                  <ul className="space-y-2 text-sm text-slate-700 dark:text-[#D6EBDC]">
                    {activeDisease.signs.map((sign) => (
                      <li key={sign} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="text-[#0D5224] dark:text-[#A7D86C] font-bold leading-5 shrink-0"
                        >
                          •
                        </span>
                        <span>{sign}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-white/85 dark:bg-white/[0.05] border border-slate-200 dark:border-white/12 space-y-1">
                  <div className="text-xs font-bold text-[#0D5224] dark:text-[#A7D86C]">
                    Weather &amp; Action Tip
                  </div>
                  <p className="text-xs text-slate-600 dark:text-[#C2DEC9] leading-relaxed">
                    {activeDisease.weatherTrigger} {activeDisease.actionTip}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 dark:border-white/12">
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] hover:from-[#7A9E46] hover:to-[#96BC59] rounded-xl shadow-sm transition-all whitespace-nowrap cursor-pointer"
                >
                  <ScanSearch className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Scan Your Own Leaf Photo</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Feature #3: Clickable Potato Growth Stage Timeline */}
        <section id="growth-stages" className="pg-glass-soft rounded-2xl p-6 sm:p-10 space-y-7">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C] uppercase tracking-wider">
              Season-Long Protection
            </div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight text-balance">
              Clickable Potato Growth Stage Timeline
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-[#B6D5C4] leading-relaxed">
              Click any crop stage below to see how blight danger shifts from emergence to harvest—and what field care matters most that week.
            </p>
          </div>

          {/* 5-Stage Interactive Step Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
            {GROWTH_STAGE_TIMELINE.map((stage) => {
              const active = selectedStage === stage.key;
              return (
                <button
                  key={stage.key}
                  type="button"
                  onClick={() => setSelectedStage(stage.key)}
                  className={`text-left p-3.5 sm:p-4 rounded-xl border transition-all cursor-pointer last:col-span-2 sm:last:col-span-1 ${
                    active
                      ? 'bg-gradient-to-br from-[#6E8F3E] to-[#87AB4E] text-white border-transparent shadow-md'
                      : 'bg-white/85 dark:bg-white/[0.05] text-slate-900 dark:text-white border-slate-200 dark:border-white/14 hover:bg-white dark:hover:bg-white/[0.09]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-bold tabular-nums ${
                        active ? 'text-[#E5F7CE]' : 'text-[#0D5224] dark:text-[#A7D86C]'
                      }`}
                    >
                      {stage.step}
                    </span>
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        active ? 'text-white/90' : 'text-slate-500 dark:text-[#9BBDA9]'
                      }`}
                    >
                      {stage.daysWindow}
                    </span>
                  </div>
                  <div className="mt-2 text-sm font-bold truncate">{stage.label}</div>
                </button>
              );
            })}
          </div>

          {/* Selected Stage Detail Card */}
          <div className="pg-glass rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-mono font-semibold text-[#0D5224] dark:text-[#A7D86C] tabular-nums">
                  Stage {activeStage.step} · {activeStage.daysWindow}
                </span>
                <span aria-hidden="true" className="text-slate-400 dark:text-white/30">
                  |
                </span>
                <span className={`font-bold ${activeStage.riskColor}`}>
                  Blight Sensitivity: {activeStage.riskLabel}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {activeStage.label}: {activeStage.headline}
              </h3>

              <p className="text-sm text-slate-600 dark:text-[#D6EBDC] leading-relaxed">
                {activeStage.description}
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] hover:from-[#7A9E46] hover:to-[#96BC59] rounded-xl shadow-sm transition-all whitespace-nowrap cursor-pointer"
                >
                  <Sprout className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Track Your Farm&apos;s Growth Stage</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-white/12 pt-5 lg:pt-0 lg:pl-7">
              <div className="text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C] uppercase tracking-wider">
                Priority Care Checklist
              </div>
              <ol className="space-y-3 text-sm text-slate-700 dark:text-[#D6EBDC]">
                {activeStage.actions.map((act, idx) => (
                  <li key={act} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-[#0D5224] dark:bg-[#6E8F3E]/35 border border-transparent dark:border-[#A7D86C]/40 text-white dark:text-[#E5F7CE] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{act}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Feature Storytelling Section */}
        <section id="features" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight text-balance">
                01. From morning dew to harvest crate
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-[#B6D5C4] leading-relaxed">
                Catch silent blight hours early, confirm suspicious leaf spots fast, and track every potato field in one calm workspace.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="pg-glass rounded-2xl overflow-hidden flex flex-col">
              <div className="relative aspect-[4/3] bg-slate-100 dark:bg-[#09241B] overflow-hidden">
                <img
                  src={DEW_IMG}
                  alt="Morning dew droplets resting on green potato leaves in sunrise light"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="hidden dark:block absolute inset-0 bg-gradient-to-t from-[#0B2C22] via-transparent to-transparent" />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="w-10 h-10 rounded-full bg-[#F2F9E9] dark:bg-white/[0.08] border border-[#CFE6B0] dark:border-white/20 flex items-center justify-center text-[#0D5224] dark:text-[#A7D86C] shrink-0">
                      <Droplets className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="text-xs font-medium text-slate-500 dark:text-[#9BBDA9]">
                        01 · Microclimate Watch
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Catch Silent Blight Hours
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-[#C2DEC9] leading-relaxed">
                    Cool nights and lingering humidity trigger fungal spores days before spots appear. Track hourly temperature, rainfall, and 90%+ humidity streaks at your exact field pin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="w-full py-2.5 text-xs font-semibold text-[#0D5224] dark:text-white bg-[#F2F9E9] hover:bg-[#E4F3D0] dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-[#CBE6AB] dark:border-white/20 rounded-xl transition-colors cursor-pointer"
                >
                  Open Live Weather View
                </button>
              </div>
            </article>

            <article className="pg-glass rounded-2xl overflow-hidden flex flex-col">
              <div className="relative aspect-[4/3] bg-slate-100 dark:bg-[#09241B] overflow-hidden">
                <img
                  src={INSPECT_IMG}
                  alt="Agronomist hands inspecting a fresh green potato leaf in the field"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="hidden dark:block absolute inset-0 bg-gradient-to-t from-[#0B2C22] via-transparent to-transparent" />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="w-10 h-10 rounded-full bg-[#F2F9E9] dark:bg-white/[0.08] border border-[#CFE6B0] dark:border-white/20 flex items-center justify-center text-[#0D5224] dark:text-[#A7D86C] shrink-0">
                      <ScanSearch className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="text-xs font-medium text-slate-500 dark:text-[#9BBDA9]">
                        02 · Leaf Vision AI
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Instant Leaf Diagnosis
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-[#C2DEC9] leading-relaxed">
                    Unsure whether dark rings are Early Blight, Late Blight, or healthy stress? Upload a close-up photo to get structured PlantVillage screening, symptom cues, and care steps.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="w-full py-2.5 text-xs font-semibold text-[#0D5224] dark:text-white bg-[#F2F9E9] hover:bg-[#E4F3D0] dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-[#CBE6AB] dark:border-white/20 rounded-xl transition-colors cursor-pointer"
                >
                  Try Leaf Scanner
                </button>
              </div>
            </article>

            <article className="pg-glass rounded-2xl overflow-hidden flex flex-col">
              <div className="relative aspect-[4/3] bg-slate-100 dark:bg-[#09241B] overflow-hidden">
                <img
                  src={HARVEST_IMG}
                  alt="Freshly harvested golden potatoes in a rustic wooden crate beside green plants"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="hidden dark:block absolute inset-0 bg-gradient-to-t from-[#0B2C22] via-transparent to-transparent" />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="w-10 h-10 rounded-full bg-[#F2F9E9] dark:bg-white/[0.08] border border-[#CFE6B0] dark:border-white/20 flex items-center justify-center text-[#0D5224] dark:text-[#A7D86C] shrink-0">
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="text-xs font-medium text-slate-500 dark:text-[#9BBDA9]">
                        03 · Farm &amp; Harvest Log
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Guide Every Plot Safely
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-[#C2DEC9] leading-relaxed">
                    Save multiple potato plots on interactive street or satellite maps, adjust growth stages from Emergence to Maturity, and keep a searchable record of alerts and scans.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="w-full py-2.5 text-xs font-semibold text-[#0D5224] dark:text-white bg-[#F2F9E9] hover:bg-[#E4F3D0] dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-[#CBE6AB] dark:border-white/20 rounded-xl transition-colors cursor-pointer"
                >
                  Pin Your Farm Free
                </button>
              </div>
            </article>
          </div>
        </section>

        {/* How It Works — 3 Steps */}
        <section id="workflow" className="pg-glass-soft rounded-2xl p-6 sm:p-10 space-y-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight text-balance">
              02. Built for busy mornings in the field
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-[#B6D5C4] leading-relaxed">
              No steep learning curve or scattered spreadsheets—go from sign-up to your first field risk reading in three simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-200 dark:border-white/12">
            <div className="space-y-2">
              <div className="font-mono text-sm font-bold text-[#0D5224] dark:text-[#A7D86C] tabular-nums">
                01
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Pin your exact potato field
              </h3>
              <p className="text-sm text-slate-600 dark:text-[#C2DEC9] leading-relaxed">
                Search your town, switch to Satellite View, or tap GPS to drop your marker right over your acreage and record crop growth stage.
              </p>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-sm font-bold text-[#0D5224] dark:text-[#A7D86C] tabular-nums">
                02
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Review live blight pressure
              </h3>
              <p className="text-sm text-slate-600 dark:text-[#C2DEC9] leading-relaxed">
                See today&apos;s Low, Medium, or High risk rating alongside 7-day temperature and humidity charts before deciding on field scouting.
              </p>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-sm font-bold text-[#0D5224] dark:text-[#A7D86C] tabular-nums">
                03
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Verify suspect leaves anytime
              </h3>
              <p className="text-sm text-slate-600 dark:text-[#C2DEC9] leading-relaxed">
                Upload a leaf photo right from your phone when weather turns damp to cross-check visual spots against field humidity.
              </p>
            </div>
          </div>
        </section>

        {/* Scientific Rules Showcase Panel */}
        <section id="rules" className="pg-glass rounded-2xl p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0D5224] dark:text-[#A7D86C]">
                <Sprout className="w-4 h-4" aria-hidden="true" />
                <span>Transparent Agronomic Criteria</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight text-balance">
                Three Published Rules. Delivered Clearly.
              </h2>
              <div className="flex items-center gap-3 max-w-[140px]" aria-hidden="true">
                <span className="h-px flex-1 bg-slate-200 dark:bg-white/20" />
                <Leaf className="w-3.5 h-3.5 text-[#0D5224] dark:text-[#A7D86C]" />
                <span className="h-px flex-1 bg-slate-200 dark:bg-white/20" />
              </div>
              <p className="text-sm text-slate-600 dark:text-[#C2DEC9] leading-relaxed">
                Every risk warning displays the exact humid hours, temperature bounds, and consecutive wet days observed over your plot—plus a ready demo account for instant testing.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] hover:from-[#7A9E46] hover:to-[#96BC59] rounded-xl transition-all whitespace-nowrap cursor-pointer"
                >
                  Start Monitoring Free
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="px-5 py-2.5 text-sm font-semibold text-[#0D5224] dark:text-white bg-[#F2F9E9] hover:bg-[#E4F3D0] dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-[#CBE6AB] dark:border-white/25 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  Sign In / Demo
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 border border-slate-200 dark:border-white/12 rounded-2xl p-5 bg-[#FAFDF7] dark:bg-white/[0.03]">
              <div className="text-center space-y-2.5 p-2">
                <div className="w-16 h-16 rounded-full mx-auto bg-white dark:bg-white/[0.08] border border-[#CFE6B0] dark:border-white/20 flex items-center justify-center font-display text-lg font-bold text-[#0D5224] dark:text-[#A7D86C] tabular-nums">
                  48h
                </div>
                <div className="text-xs font-bold tracking-wide text-slate-900 dark:text-white uppercase">
                  Hutton Criteria
                </div>
                <p className="text-xs text-slate-600 dark:text-[#B6D5C4] leading-relaxed">
                  2 consecutive days with min temp &ge; 10 °C and &ge; 6h RH &ge; 90%.
                </p>
              </div>

              <div className="text-center space-y-2.5 p-2">
                <div className="w-16 h-16 rounded-full mx-auto bg-white dark:bg-white/[0.08] border border-[#CFE6B0] dark:border-white/20 flex items-center justify-center font-display text-lg font-bold text-[#0D5224] dark:text-[#A7D86C] tabular-nums">
                  10h+
                </div>
                <div className="text-xs font-bold tracking-wide text-slate-900 dark:text-white uppercase">
                  Thurston Period
                </div>
                <p className="text-xs text-slate-600 dark:text-[#B6D5C4] leading-relaxed">
                  Prolonged RH &gt; 90% inside 15.6–25.0 °C across wet days.
                </p>
              </div>

              <div className="text-center space-y-2.5 p-2">
                <div className="w-16 h-16 rounded-full mx-auto bg-white dark:bg-white/[0.08] border border-[#CFE6B0] dark:border-white/20 flex items-center justify-center font-display text-lg font-bold text-[#0D5224] dark:text-[#A7D86C] tabular-nums">
                  7d
                </div>
                <div className="text-xs font-bold tracking-wide text-slate-900 dark:text-white uppercase">
                  JHULSACAST
                </div>
                <p className="text-xs text-slate-600 dark:text-[#B6D5C4] leading-relaxed">
                  &ge; 90h RH &gt; 85% and &ge; 115h inside 7.2–26.6 °C window.
                </p>
              </div>
            </div>
          </div>
        </section>

      </div>

      {/* Professional Full-Width Architectural Footer */}
      <footer
        id="about"
        className="border-t border-slate-200 dark:border-white/12 bg-slate-50/95 dark:bg-[#04140F]/95 transition-colors duration-200"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Brand & Mission */}
            <div className="sm:col-span-2 lg:col-span-4 space-y-4">
              <a
                href="#home"
                className="inline-flex items-center gap-2.5 text-slate-900 dark:text-white"
              >
                <span className="w-9 h-9 rounded-xl bg-[#0D5224] dark:bg-[#A7D86C]/20 border border-[#0D5224] dark:border-[#A7D86C]/40 text-white dark:text-[#A7D86C] flex items-center justify-center shrink-0">
                  <Leaf className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-lg font-bold tracking-tight">PotatoGuard AI</span>
              </a>

              <p className="text-sm text-slate-600 dark:text-[#B6D5C4] leading-relaxed max-w-sm">
                Early-warning potato blight intelligence and instant leaf health screening built to protect field foliage and harvest tonnage across changing weather.
              </p>

              <div className="pt-1 text-xs text-slate-500 dark:text-[#9BBDA9] leading-relaxed">
                Agronomic research foundation ·{' '}
                <span className="font-semibold text-slate-700 dark:text-[#D6EBDC]">
                  PMAS-Arid Agriculture University, Rawalpindi
                </span>
              </div>
            </div>

            {/* Platform Sections */}
            <div className="lg:col-span-3 space-y-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Platform
              </h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-[#B6D5C4]">
                <li>
                  <a
                    href="#gallery"
                    className="inline-flex items-center py-0.5 hover:text-[#0D5224] dark:hover:text-[#A7D86C] transition-colors"
                  >
                    Potato Field Gallery
                  </a>
                </li>
                <li>
                  <a
                    href="#spot-disease"
                    className="inline-flex items-center py-0.5 hover:text-[#0D5224] dark:hover:text-[#A7D86C] transition-colors"
                  >
                    Spot the Disease Guide
                  </a>
                </li>
                <li>
                  <a
                    href="#growth-stages"
                    className="inline-flex items-center py-0.5 hover:text-[#0D5224] dark:hover:text-[#A7D86C] transition-colors"
                  >
                    Crop Growth Stage Timeline
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    className="inline-flex items-center py-0.5 hover:text-[#0D5224] dark:hover:text-[#A7D86C] transition-colors"
                  >
                    Core Capabilities
                  </a>
                </li>
                <li>
                  <a
                    href="#rules"
                    className="inline-flex items-center py-0.5 hover:text-[#0D5224] dark:hover:text-[#A7D86C] transition-colors"
                  >
                    Scientific Risk Criteria
                  </a>
                </li>
              </ul>
            </div>

            {/* Agronomic Models & Data */}
            <div className="lg:col-span-3 space-y-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Models &amp; Data
              </h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-[#B6D5C4]">
                <li>Hutton Criteria (48h Humid Streak)</li>
                <li>Thurston Infection Period</li>
                <li>JHULSACAST 7-Day Blight Rule</li>
                <li>Open-Meteo 168h Hourly Feed</li>
                <li>PlantVillage 3-Class Leaf Screening</li>
              </ul>
            </div>

            {/* Grower Access */}
            <div className="lg:col-span-2 space-y-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Grower Portal
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="py-0.5 font-medium text-slate-700 dark:text-[#D6EBDC] hover:text-[#0D5224] dark:hover:text-[#A7D86C] transition-colors cursor-pointer text-left"
                  >
                    Farmer Sign In
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="py-0.5 font-medium text-slate-700 dark:text-[#D6EBDC] hover:text-[#0D5224] dark:hover:text-[#A7D86C] transition-colors cursor-pointer text-left"
                  >
                    Register Potato Farm
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="py-0.5 font-medium text-slate-700 dark:text-[#D6EBDC] hover:text-[#0D5224] dark:hover:text-[#A7D86C] transition-colors cursor-pointer text-left"
                  >
                    Explore Demo Field
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="py-0.5 font-medium text-[#0D5224] dark:text-[#A7D86C] hover:underline transition-colors cursor-pointer text-left"
                  >
                    {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright & Advisory Strip */}
          <div className="mt-10 pt-6 border-t border-slate-200 dark:border-white/12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-[#9BBDA9]">
            <div>
              &copy; {new Date().getFullYear()} PotatoGuard AI · Smart Potato Farm Protection
            </div>
            <div>
              Field decision support · Consult a local agronomist before chemical spraying
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
