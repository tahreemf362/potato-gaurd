import { useState } from 'react';
import {
  ArrowRight,
  CloudSun,
  Leaf,
  Menu,
  ScanSearch,
  ShieldCheck,
  Sprout,
  X,
} from 'lucide-react';

interface LandingViewProps {
  onOpenAuth: (mode: 'login' | 'register') => void;
}

const HERO_IMG = '/assets/aistudio/image_543cd837.png';
const DEW_IMG = '/src/assets/images/potato_leaf_dew_1796500540733.jpg';
const INSPECT_IMG = '/src/assets/images/farmer_inspecting_leaf_1796500541721.jpg';
const HARVEST_IMG = '/src/assets/images/potato_harvest_crate_1796500541517.jpg';

export function LandingView({ onOpenAuth }: LandingViewProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#E9F6D4] text-slate-800 sm:p-4 lg:p-7">
      {/* Main White Stage Container inspired by reference theme */}
      <div className="max-w-[1340px] mx-auto bg-white sm:rounded-2xl shadow-sm border border-[#D8EAC0] overflow-hidden">
        {/* Top Bar Contract: Brand — Nav Links — Primary CTA */}
        <header className="relative z-30 flex items-center justify-between gap-4 px-5 sm:px-10 py-4 bg-white border-b border-slate-100">
          <a
            href="#home"
            className="flex items-center gap-2.5 text-[#0D5224] whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-[#0D5224] text-white flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight">PotatoGuard AI</span>
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
            aria-label="Primary navigation"
          >
            <a
              href="#home"
              className="hover:text-[#0D5224] transition-colors whitespace-nowrap shrink-0"
            >
              Home
            </a>
            <a
              href="#features"
              className="hover:text-[#0D5224] transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#workflow"
              className="hover:text-[#0D5224] transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#rules"
              className="hover:text-[#0D5224] transition-colors whitespace-nowrap shrink-0"
            >
              Science
            </a>
            <a
              href="#about"
              className="hover:text-[#0D5224] transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold text-[#0D5224] hover:bg-[#F2F9E9] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0D5224] hover:bg-[#146B31] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get Started
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 text-slate-700 border border-slate-200 rounded-md"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#F7FBF1] border-b border-[#DCECC6] px-5 py-4 space-y-2 text-sm font-medium text-slate-700">
            <a
              href="#home"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 hover:text-[#0D5224]"
            >
              Home
            </a>
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 hover:text-[#0D5224]"
            >
              Features
            </a>
            <a
              href="#workflow"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 hover:text-[#0D5224]"
            >
              How It Works
            </a>
            <a
              href="#rules"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 hover:text-[#0D5224]"
            >
              Science
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 hover:text-[#0D5224]"
            >
              About
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth('login');
              }}
              className="block w-full text-left py-1.5 font-semibold text-[#0D5224]"
            >
              Log In to Farm Account
            </button>
          </div>
        )}

        {/* Hero Section matching reference split + organic sage wave & botanical leaves */}
        <section
          id="home"
          className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch bg-white overflow-hidden"
        >
          {/* Left Hero Photography with Bold On-Image Typography & Organic Botanical Divider */}
          <div className="relative lg:col-span-7 min-h-[380px] sm:min-h-[450px] lg:min-h-[580px] bg-[#E9F6D4] overflow-hidden">
            <img
              src={HERO_IMG}
              alt="Farmers carrying freshly harvested potatoes through sunlit green potato rows"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[center_48%]"
            />

            {/* Measured Top-Left Contrast Scrim + Bold Overlay Typography in Open Sky */}
            <div className="absolute inset-x-0 top-0 pt-6 px-6 pb-16 sm:pt-8 sm:px-9 lg:pr-44 bg-gradient-to-b from-[#062912]/80 via-[#062912]/45 to-transparent pointer-events-none">
              <p className="text-xs font-semibold text-[#BEE395] tracking-wide">
                PotatoGuard AI · Smart Field Protection
              </p>
              <p className="mt-1.5 font-display text-2xl sm:text-3xl xl:text-[2.4rem] font-bold text-white leading-[1.08] tracking-tight text-balance max-w-lg drop-shadow-sm">
                Healthy Fields. Zero Blight Surprises.
              </p>
              <p className="mt-2 text-xs sm:text-sm font-medium text-[#E9F6D4] max-w-md leading-snug drop-shadow-sm">
                Real-time microclimate alerts &amp; instant AI leaf scans for every harvest.
              </p>
            </div>

            {/* Desktop Right-Edge Organic Sage Wave & Botanical Leaves */}
            <svg
              viewBox="0 0 180 600"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="hidden lg:block absolute top-0 right-0 h-full w-36 xl:w-44 pointer-events-none"
            >
              {/* Soft sage outer curve */}
              <path
                d="M118,0 C68,95 142,185 88,295 C42,390 128,495 82,600 L180,600 L180,0 Z"
                fill="#BEE395"
              />
              {/* Crisp white inner wave */}
              <path
                d="M142,0 C95,95 162,190 112,298 C68,392 148,498 108,600 L180,600 L180,0 Z"
                fill="#FFFFFF"
              />
              {/* Top botanical leaf accents */}
              <path
                d="M74,0 C44,38 42,76 76,104 C98,74 102,32 74,0 Z"
                fill="#7CC544"
                opacity="0.92"
              />
              <path
                d="M116,0 C96,30 100,66 130,86 C144,54 140,20 116,0 Z"
                fill="#0D5224"
              />
              {/* Bottom botanical leaf accents */}
              <path
                d="M78,600 C36,535 46,455 104,412 C134,475 128,552 78,600 Z"
                fill="#9AD962"
              />
              <path
                d="M52,600 C30,552 38,505 70,478 C84,522 78,568 52,600 Z"
                fill="#0D5224"
              />
            </svg>

            {/* Mobile Bottom-Edge Organic Sage Wave */}
            <svg
              viewBox="0 0 600 72"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="lg:hidden absolute bottom-0 left-0 w-full h-12 pointer-events-none"
            >
              <path
                d="M0,28 C140,66 280,2 440,36 C520,52 565,36 600,22 L600,72 L0,72 Z"
                fill="#BEE395"
              />
              <path
                d="M0,44 C150,74 295,18 455,48 C530,62 572,48 600,38 L600,72 L0,72 Z"
                fill="#FFFFFF"
              />
            </svg>
          </div>

          {/* Right Hero Copy & Primary CTA */}
          <div className="lg:col-span-5 flex flex-col justify-center px-6 py-10 sm:px-10 lg:pl-6 lg:pr-12 xl:pr-16 bg-white">
            <div className="text-xs font-semibold text-[#146B31] tracking-wide mb-3">
              Potato Crop Intelligence · Weather Risk &amp; Leaf Vision
            </div>

            <h1 className="text-[2.2rem] sm:text-[2.7rem] xl:text-[3.2rem] font-bold text-[#0D5224] leading-[1.08] tracking-tight text-balance">
              Guard every potato harvest before blight takes hold
            </h1>

            <p className="mt-5 text-sm sm:text-base text-slate-600 leading-relaxed">
              Late Blight can turn thriving green foliage dark overnight after cool, misty weather. PotatoGuard AI watches live temperature, dew, and humidity over your exact farm boundary so you gain critical days to protect your crop.
            </p>

            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Snap a photo of any suspect leaf for instant Early &amp; Late Blight screening, paired with growth-stage advice and a complete alert log across all your fields.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0D5224] hover:bg-[#146B31] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-5 py-3 text-sm font-semibold text-[#0D5224] bg-[#F2F9E9] hover:bg-[#E4F3D0] border border-[#CBE6AB] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Demo Field
              </button>
            </div>

            {/* Clean unboxed footer icons row inspired by reference */}
            <div className="mt-9 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CloudSun className="w-4 h-4 text-[#0D5224]" aria-hidden="true" />
                <span>Live 7-Day Field Forecasts</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#0D5224]" aria-hidden="true" />
                <span>Audited Blight Criteria</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ScanSearch className="w-4 h-4 text-[#0D5224]" aria-hidden="true" />
                <span>Instant Leaf Diagnosis</span>
              </span>
            </div>
          </div>
        </section>

        {/* Full-Width 4-Column Capability Strip below Hero Split */}
        <section className="grid grid-cols-2 lg:grid-cols-4 border-t border-[#E4F0D5] bg-[#FAFDF7] divide-y lg:divide-y-0 lg:divide-x divide-[#E4F0D5]">
          <div className="px-6 py-5 sm:px-8">
            <div className="text-lg sm:text-xl font-bold text-[#0D5224] tabular-nums">
              3 Models
            </div>
            <div className="mt-0.5 text-xs sm:text-sm font-medium text-slate-700">
              Hutton, Thurston &amp; JHULSACAST rules
            </div>
          </div>
          <div className="px-6 py-5 sm:px-8">
            <div className="text-lg sm:text-xl font-bold text-[#0D5224] tabular-nums">
              168 Hours
            </div>
            <div className="mt-0.5 text-xs sm:text-sm font-medium text-slate-700">
              Hourly temperature, rain &amp; 90% RH horizon
            </div>
          </div>
          <div className="px-6 py-5 sm:px-8">
            <div className="text-lg sm:text-xl font-bold text-[#0D5224] tabular-nums">
              3 Classes
            </div>
            <div className="mt-0.5 text-xs sm:text-sm font-medium text-slate-700">
              Early Blight, Late Blight &amp; Healthy leaf check
            </div>
          </div>
          <div className="px-6 py-5 sm:px-8">
            <div className="text-lg sm:text-xl font-bold text-[#0D5224] tabular-nums">
              Satellite Map
            </div>
            <div className="mt-0.5 text-xs sm:text-sm font-medium text-slate-700">
              Pin exact farm boundaries anywhere
            </div>
          </div>
        </section>

        {/* Feature Storytelling Section with Engaging Agricultural Photography */}
        <section id="features" className="px-6 sm:px-10 lg:px-14 py-14 sm:py-16 bg-[#F8FCF3] border-t border-[#E4F0D5]">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0D5224] tracking-tight text-balance">
              01. From morning dew to harvest crate—every signal in one workspace
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Healthy potato yields depend on catching weather risk early and confirming leaf symptoms fast. PotatoGuard AI brings field meteorology, visual disease screening, and multi-plot farm records together cleanly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="bg-white border border-[#DCECC6] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#E9F6D4] overflow-hidden">
                <img
                  src={DEW_IMG}
                  alt="Morning dew droplets resting on green potato leaves in sunrise light"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="text-xs font-medium text-slate-500">01 · Microclimate Watch</div>
                <h3 className="mt-1.5 text-lg font-bold text-[#0D5224] text-balance">
                  Catch silent blight hours while dew settles
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  Cool nights and lingering humidity trigger fungal spores days before brown lesions appear. Track hourly temperature, rainfall, and 90%+ humidity streaks tailored to your exact field pin.
                </p>
              </div>
            </article>

            <article className="bg-white border border-[#DCECC6] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#E9F6D4] overflow-hidden">
                <img
                  src={INSPECT_IMG}
                  alt="Agronomist hands inspecting a fresh green potato leaf in the field"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="text-xs font-medium text-slate-500">02 · Leaf Vision Screening</div>
                <h3 className="mt-1.5 text-lg font-bold text-[#0D5224] text-balance">
                  Snap a suspicious leaf, get clear answers fast
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  Unsure whether dark rings are Early Blight, Late Blight, or harmless stress? Upload a close-up photo from the field to receive structured PlantVillage class screening, symptom cues, and protective next steps.
                </p>
              </div>
            </article>

            <article className="bg-white border border-[#DCECC6] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#E9F6D4] overflow-hidden">
                <img
                  src={HARVEST_IMG}
                  alt="Freshly harvested golden potatoes in a rustic wooden crate beside green plants"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="text-xs font-medium text-slate-500">03 · Farm &amp; Harvest Records</div>
                <h3 className="mt-1.5 text-lg font-bold text-[#0D5224] text-balance">
                  Guide every plot from emergence to harvest
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  Save multiple potato plots on interactive street or satellite maps, update growth stages from Emergence to Maturity, and maintain a searchable history of weather risk alerts and leaf checks.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* How It Works — Farmer Daily Workflow */}
        <section id="workflow" className="px-6 sm:px-10 lg:px-14 py-14 bg-white border-t border-slate-100">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0D5224] tracking-tight text-balance">
              02. Built for busy mornings in the field
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              No steep learning curve or scattered spreadsheets—go from account creation to your first field risk reading in three calm steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2 border-t border-slate-100">
            <div className="pt-6 space-y-2">
              <div className="font-mono text-sm font-bold text-[#146B31] tabular-nums">01</div>
              <h3 className="text-base font-bold text-slate-900">
                Pin your exact potato field
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Search your town, toggle Satellite View, or tap GPS to drop your marker right over your acreage and record planting date and crop growth stage.
              </p>
            </div>

            <div className="pt-6 space-y-2">
              <div className="font-mono text-sm font-bold text-[#146B31] tabular-nums">02</div>
              <h3 className="text-base font-bold text-slate-900">
                Review live blight pressure
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                See today’s Low, Medium, or High risk rating alongside 7-day temperature and humidity charts before deciding on field scouting or preventive sprays.
              </p>
            </div>

            <div className="pt-6 space-y-2">
              <div className="font-mono text-sm font-bold text-[#146B31] tabular-nums">03</div>
              <h3 className="text-base font-bold text-slate-900">
                Verify suspect leaves anytime
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Upload a leaf photo right from your phone when weather turns damp to cross-check visual spots against current field conditions.
              </p>
            </div>
          </div>
        </section>

        {/* Scientific Rules & Account Conversion Banner */}
        <section id="rules" className="px-6 sm:px-10 lg:px-14 py-14 bg-[#FAFDF7] border-t border-[#E4F0D5]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0D5224] tracking-tight text-balance">
                03. Transparent science you can verify yourself
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Every risk warning shows the exact hours of humidity, temperature range, and consecutive wet days observed over your farm—so farmers, agronomists, and students can trust every decision.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-xl border border-[#DCECC6] bg-white">
                  <div className="text-xs font-semibold text-[#0D5224]">Hutton Criteria [1]</div>
                  <div className="mt-1 text-sm font-bold text-slate-900 tabular-nums">2 Consecutive Days</div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Min temp &ge; 10 °C and &ge; 6 h/day with relative humidity &ge; 90%.
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-[#DCECC6] bg-white">
                  <div className="text-xs font-semibold text-[#0D5224]">Thurston Period [2]</div>
                  <div className="mt-1 text-sm font-bold text-slate-900 tabular-nums">&ge; 10 Hours Favorable</div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    RH &gt; 90% at 15.6–25.0 °C paired with consecutive wet days.
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-[#DCECC6] bg-white">
                  <div className="text-xs font-semibold text-[#0D5224]">JHULSACAST [3]</div>
                  <div className="mt-1 text-sm font-bold text-slate-900 tabular-nums">7-Day Moving Sum</div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    &ge; 90 h RH &gt; 85% and &ge; 115 h inside 7.2–26.6 °C growth window.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#0D5224] text-white rounded-2xl p-7 sm:p-9 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#BEE395]">
                <Sprout className="w-4 h-4" aria-hidden="true" />
                <span>Free for Farmers, Agronomists &amp; Students</span>
              </div>
              <h3 className="text-2xl font-bold leading-snug text-balance">
                Bring calmer mornings to your potato season
              </h3>
              <p className="text-sm text-emerald-100/90 leading-relaxed">
                Register your own farm boundary in under a minute, or sign straight into the Rawalpindi &amp; Chakwal demo fields to explore live weather charts and leaf scans.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="px-5 py-2.5 text-sm font-semibold text-[#0D5224] bg-[#BEE395] hover:bg-[#CFF0AA] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  Start Monitoring Free
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="px-5 py-2.5 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  Sign In / Demo
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* About & Quiet Footer */}
        <footer
          id="about"
          className="px-6 sm:px-10 lg:px-14 py-8 bg-[#F4FAEC] border-t border-[#DCECC6] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-600"
        >
          <div>
            <span className="font-bold text-[#0D5224]">PotatoGuard AI</span> · Built for potato farmers, agricultural workers, students, and researchers (PMAS-Arid Agriculture University, Rawalpindi).
          </div>
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="font-semibold text-[#0D5224] hover:underline cursor-pointer"
            >
              Farmer Login
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="font-semibold text-[#0D5224] hover:underline cursor-pointer"
            >
              Register Farm
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
