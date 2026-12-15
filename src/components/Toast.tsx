import { Check } from 'lucide-react';

interface ToastProps {
  message: string | null;
  detail?: string | null;
}

export function Toast({ message, detail }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="instagram-toast"
      className="fixed bottom-5 sm:bottom-7 inset-x-4 z-[60] flex justify-center pointer-events-none"
    >
      <div className="liquid-glass-sheet pointer-events-auto max-w-md w-full sm:w-auto rounded-full px-5 py-3 flex items-center gap-3">
        <span className="w-7 h-7 rounded-full bg-[#E61919] text-white flex items-center justify-center shrink-0">
          <Check className="w-4 h-4 stroke-[2.4]" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-semibold text-[#111113] leading-snug">
            {message}
          </p>
          {detail && (
            <p className="text-[11px] text-[#111113]/60 truncate max-w-[320px]">
              {detail}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
