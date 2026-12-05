import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Leaf, Loader2 } from 'lucide-react';
import { loginFarmer, registerFarmer, type AuthResponse } from '../lib/api';

interface AuthViewProps {
  initialMode?: 'login' | 'register';
  onBackHome: () => void;
  onAuthenticated: (auth: AuthResponse) => void;
}

export function AuthView({
  initialMode = 'login',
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
    <div className="min-h-screen bg-[#E9F6D4] sm:p-4 lg:p-8 flex items-center justify-center">
      <div className="w-full max-w-5xl bg-white sm:rounded-2xl shadow-sm border border-[#D8EAC0] overflow-hidden grid grid-cols-1 lg:grid-cols-2 min-h-[600px]">
        {/* Left Botanical Panel matching Proposal Mockup 1 & Reference Theme */}
        <div className="relative bg-[#0D5224] text-white px-7 py-10 sm:px-12 sm:py-14 flex flex-col justify-between overflow-hidden">
          <div className="relative z-10">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#BEE395] hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Home</span>
            </button>
          </div>

          <div className="relative z-10 max-w-md my-10">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                <Leaf className="w-5 h-5 text-[#BEE395]" aria-hidden="true" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                PotatoGuard AI
              </h1>
            </div>

            <p className="text-base sm:text-lg text-emerald-100/95 leading-relaxed mb-8 text-balance">
              Weather-based potato disease early warning and leaf health advisory.
            </p>

            <ul className="space-y-3.5 text-sm text-emerald-100/90">
              <li className="flex items-center gap-3">
                <Check className="w-4 h-4 text-[#BEE395] shrink-0" aria-hidden="true" />
                <span>7-day Open-Meteo local weather forecasts</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-4 h-4 text-[#BEE395] shrink-0" aria-hidden="true" />
                <span>Late blight risk via Hutton &amp; JHULSACAST rules</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-4 h-4 text-[#BEE395] shrink-0" aria-hidden="true" />
                <span>AI leaf photo screening &amp; preventive guidance</span>
              </li>
            </ul>
          </div>

          <div className="relative z-10 pt-6 border-t border-white/15 text-xs text-emerald-200/80">
            PMAS-Arid Agriculture University · Farmer &amp; Student Workspace
          </div>

          {/* Subtle botanical leaf silhouette accent */}
          <svg
            viewBox="0 0 160 200"
            aria-hidden="true"
            className="hidden sm:block absolute -bottom-8 -right-6 w-44 h-52 opacity-20 pointer-events-none"
          >
            <path
              d="M40,200 C10,130 32,48 110,12 C142,76 122,162 40,200 Z"
              fill="#BEE395"
            />
          </svg>
        </div>

        {/* Right Form Panel */}
        <div className="flex items-center justify-center px-6 py-10 sm:px-12 bg-white">
          <div className="w-full max-w-md">
            <div className="mb-7">
              <h2 className="text-2xl font-bold text-[#0D5224] tracking-tight">
                {mode === 'login' ? 'Welcome back' : 'Create farmer account'}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {mode === 'login'
                  ? 'Log in to your farm account'
                  : 'Register your farm location to monitor potato blight risk'}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 px-4 py-3 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-lg"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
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
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] focus:border-[#0D5224]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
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
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] focus:border-[#0D5224]"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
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
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] focus:border-[#0D5224]"
                />
              </div>

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-city"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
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
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5224] focus:border-[#0D5224]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0D5224] hover:bg-[#146B31] disabled:opacity-60 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{mode === 'login' ? 'Log in' : 'Create account'}</span>
              </button>
            </form>

            <div className="mt-5 pt-5 border-t border-slate-200 space-y-3">
              <div className="text-sm text-slate-600 flex items-center justify-between gap-2">
                <span>{mode === 'login' ? 'New farmer?' : 'Already registered?'}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'login' ? 'register' : 'login');
                    setError(null);
                  }}
                  className="font-semibold text-[#0D5224] hover:underline cursor-pointer"
                >
                  {mode === 'login' ? 'Create an account' : 'Sign in instead'}
                </button>
              </div>

              <div className="p-3.5 bg-[#F7FBF1] border border-[#DCECC6] rounded-lg flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-600">
                  <div className="font-semibold text-slate-800">Sample Farmer Account</div>
                  <div className="font-mono mt-0.5">farmer@example.com</div>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleDemoLogin}
                  className="px-3 py-1.5 text-xs font-semibold text-[#0D5224] bg-white border border-[#CBE6AB] hover:bg-[#E9F6D4] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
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
