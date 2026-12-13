import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Leaf, Loader2 } from 'lucide-react';
import { loginFarmer, registerFarmer, type AuthResponse } from '../lib/api';
import { ThemeToggleButton } from './ThemeToggleButton';

interface AuthViewProps {
  initialMode?: 'login' | 'register';
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onBackHome: () => void;
  onAuthenticated: (auth: AuthResponse) => void;
}

const HERO_IMG = '/src/assets/images/potato_farm_sunrise_hero_1797168822920.jpg';

export function AuthView({
  initialMode = 'login',
  theme,
  onToggleTheme,
  onBackHome,
  onAuthenticated,
}: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
  }, [initialMode]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await loginFarmer(email, password);
        onAuthenticated(res);
      } else {
        const res = await registerFarmer({ name, email, password, city });
        onAuthenticated(res);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setError(null);
    setLoading(true);
    try {
      const res = await loginFarmer('farmer@example.com', 'PotatoGuard2026!');
      onAuthenticated(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in to sample account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen pg-forest-bg text-slate-900 dark:text-[#F1F8F2] sm:p-4 lg:p-8 flex flex-col items-center justify-center relative">
      <div className="w-full max-w-5xl flex justify-end px-4 sm:px-0 py-3 sm:py-0 sm:mb-3">
        <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />
      </div>

      <div className="w-full max-w-5xl pg-glass sm:rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 min-h-[600px]">
        {/* Left Atmospheric Botanical Panel */}
        <div className="relative text-white px-7 py-10 sm:px-12 sm:py-14 flex flex-col justify-between overflow-hidden border-b lg:border-b-0 lg:border-r border-emerald-950/10 dark:border-white/12">
          <img
            src={HERO_IMG}
            alt="Sunlit potato farm rows and harvest crate"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#061D16]/88 via-[#08261D]/82 to-[#051812]/94"
          />

          <div className="relative z-10">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A7D86C] hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Home</span>
            </button>
          </div>

          <div className="relative z-10 max-w-md my-10">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                <Leaf className="w-5 h-5 text-[#A7D86C]" aria-hidden="true" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                PotatoGuard AI
              </h1>
            </div>

            <div className="mb-5 flex items-center gap-3 max-w-[140px]" aria-hidden="true">
              <span className="h-px flex-1 bg-white/25" />
              <Leaf className="w-3.5 h-3.5 text-[#A7D86C]" />
              <span className="h-px flex-1 bg-white/25" />
            </div>

            <p className="text-base sm:text-lg text-[#D6EBDC] leading-relaxed mb-8 text-balance">
              Weather-based potato disease early warning and leaf health advisory.
            </p>

            <ul className="space-y-3.5 text-sm text-[#C2DEC9]">
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 text-[#A7D86C]" aria-hidden="true" />
                </span>
                <span>7-day Open-Meteo local weather forecasts</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 text-[#A7D86C]" aria-hidden="true" />
                </span>
                <span>Late blight risk via Hutton &amp; JHULSACAST rules</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 text-[#A7D86C]" aria-hidden="true" />
                </span>
                <span>AI leaf photo screening &amp; preventive guidance</span>
              </li>
            </ul>
          </div>

          <div className="relative z-10 pt-6 border-t border-white/15 text-xs text-[#9BBDA9]">
            PMAS-Arid Agriculture University · Farmer &amp; Student Workspace
          </div>
        </div>

        {/* Right Theme-Adaptive Form Panel */}
        <div className="flex items-center justify-center px-6 py-10 sm:px-12 bg-white/85 dark:bg-[#082119]/75">
          <div className="w-full max-w-md">
            <div className="mb-7">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                {mode === 'login' ? 'Welcome back' : 'Create farmer account'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-[#B6D5C4] mt-1">
                {mode === 'login'
                  ? 'Log in to your farm account'
                  : 'Register your farm location to monitor potato blight risk'}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 px-4 py-3 text-sm text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/35 rounded-xl"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-[#D6EBDC] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Areesha Tahir"
                    className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#7DA38E] bg-white dark:bg-[#061A14]/80 border border-slate-300 dark:border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D5224] dark:focus:ring-[#97C95C] focus:border-[#0D5224] dark:focus:border-[#97C95C]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-[#D6EBDC] mb-1.5"
                >
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="farmer@example.com"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#7DA38E] bg-white dark:bg-[#061A14]/80 border border-slate-300 dark:border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D5224] dark:focus:ring-[#97C95C] focus:border-[#0D5224] dark:focus:border-[#97C95C]"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-[#D6EBDC] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#7DA38E] bg-white dark:bg-[#061A14]/80 border border-slate-300 dark:border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D5224] dark:focus:ring-[#97C95C] focus:border-[#0D5224] dark:focus:border-[#97C95C]"
                />
              </div>

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-city"
                    className="block text-xs font-semibold text-slate-700 dark:text-[#D6EBDC] mb-1.5"
                  >
                    Farm City / Place
                  </label>
                  <input
                    id="auth-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Rawalpindi, Pakistan"
                    className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#7DA38E] bg-white dark:bg-[#061A14]/80 border border-slate-300 dark:border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D5224] dark:focus:ring-[#97C95C] focus:border-[#0D5224] dark:focus:border-[#97C95C]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-gradient-to-r from-[#6E8F3E] to-[#87AB4E] hover:from-[#7A9E46] hover:to-[#96BC59] disabled:opacity-60 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{mode === 'login' ? 'Log in' : 'Create account'}</span>
              </button>
            </form>

            <div className="mt-5 pt-5 border-t border-slate-200 dark:border-white/12 space-y-3">
              <div className="text-sm text-slate-600 dark:text-[#B6D5C4] flex items-center justify-between gap-2">
                <span>{mode === 'login' ? 'New farmer?' : 'Already registered?'}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'login' ? 'register' : 'login');
                    setError(null);
                  }}
                  className="font-semibold text-[#0D5224] dark:text-[#A7D86C] hover:underline cursor-pointer"
                >
                  {mode === 'login' ? 'Create an account' : 'Sign in instead'}
                </button>
              </div>

              <div className="p-3.5 bg-[#FAFDF7] dark:bg-white/[0.06] border border-[#DCECC6] dark:border-white/15 rounded-xl flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-600 dark:text-[#B6D5C4]">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Sample Farmer Account
                  </div>
                  <div className="font-mono mt-0.5 text-[#0D5224] dark:text-[#A7D86C]">
                    farmer@example.com
                  </div>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleDemoLogin}
                  className="px-3.5 py-1.5 text-xs font-semibold text-[#0D5224] dark:text-white bg-white dark:bg-white/[0.1] hover:bg-emerald-50 dark:hover:bg-white/[0.18] border border-[#CBE6AB] dark:border-white/20 rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  Demo Sign In
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
