import { Moon, Sun } from 'lucide-react';

interface ThemeToggleButtonProps {
  theme: 'dark' | 'light';
  onToggle: () => void;
  overHero?: boolean;
  compactOnMobile?: boolean;
}

export function ThemeToggleButton({
  theme,
  onToggle,
  overHero = false,
  compactOnMobile = false,
}: ThemeToggleButtonProps) {
  const isDark = theme === 'dark';

  const surfaceClasses =
    overHero && isDark
      ? 'text-white bg-white/14 hover:bg-white/24 border-white/25'
      : 'text-slate-800 dark:text-[#E5F4E8] bg-white dark:bg-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.15] border-slate-300 dark:border-white/20 shadow-xs';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light white theme' : 'Switch to dark green theme'}
      title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
      className={`inline-flex items-center justify-center gap-1.5 ${
        compactOnMobile ? 'w-9 h-9 sm:w-auto sm:h-auto sm:px-3 sm:py-2' : 'px-3 py-2'
      } text-xs font-semibold border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${surfaceClasses}`}
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#A7D86C]" aria-hidden="true" />
          <span className={compactOnMobile ? 'hidden sm:inline' : ''}>Light</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#0D5224]" aria-hidden="true" />
          <span className={compactOnMobile ? 'hidden sm:inline' : ''}>Dark</span>
        </>
      )}
    </button>
  );
}
