import { Moon, ShieldCheck, Sun, Trash2 } from 'lucide-react';
import type { AppStep } from '../types/contract';

interface HeaderProps {
  currentStep: AppStep;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onResetSession: () => void;
  onNavigateStep: (step: AppStep) => void;
  hasConsent: boolean;
  hasResult: boolean;
}

const STEP_ITEMS: { key: AppStep; label: string; number: string }[] = [
  { key: 'brand', label: 'Giới thiệu', number: '01' },
  { key: 'compliance', label: 'Tuân thủ', number: '02' },
  { key: 'input', label: 'Nhập hợp đồng', number: '03' },
  { key: 'results', label: 'Kết quả', number: '04' },
];

export function Header({
  currentStep,
  theme,
  onToggleTheme,
  onResetSession,
  onNavigateStep,
  hasConsent,
  hasResult,
}: HeaderProps) {
  const canJumpTo = (step: AppStep): boolean => {
    if (step === 'brand' || step === 'compliance') return true;
    if (step === 'input') return hasConsent;
    if (step === 'results') return hasConsent && hasResult;
    return false;
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        <button
          type="button"
          onClick={() => onNavigateStep('brand')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-900 text-white dark:bg-blue-600">
            <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
            LegalGuard SV
          </span>
        </button>

        <nav
          aria-label="Tiến trình rà soát"
          className="hidden md:flex items-center gap-6 text-sm"
        >
          {STEP_ITEMS.map((item) => {
            const isActive = currentStep === item.key;
            const enabled = canJumpTo(item.key);
            return (
              <button
                key={item.key}
                type="button"
                disabled={!enabled}
                onClick={() => enabled && onNavigateStep(item.key)}
                className={`whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded ${
                  isActive
                    ? 'font-semibold text-blue-800 underline decoration-2 underline-offset-8 dark:text-blue-400'
                    : enabled
                      ? 'font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                      : 'cursor-not-allowed font-normal text-slate-400 dark:text-slate-600'
                }`}
              >
                <span className="font-mono text-xs mr-1.5 opacity-70 tabular-nums">
                  {item.number}.
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối'}
            title={theme === 'dark' ? 'Chế độ Sáng' : 'Chế độ Tối'}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span className="hidden sm:inline">Sáng</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-slate-700" aria-hidden="true" />
                <span className="hidden sm:inline">Tối</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetSession}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-800 transition-colors duration-150 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/50 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Xóa phiên làm việc</span>
          </button>
        </div>
      </div>
    </header>
  );
}
