import { CheckCircle, X } from 'lucide-react';

interface ToastContainerProps {
  message?: string;
  onDismiss: () => void;
}

export function ToastContainer({ message, onDismiss }: ToastContainerProps) {
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 sm:left-auto sm:max-w-sm">
      {message && (
        <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-emerald-700 bg-emerald-950 py-2 pl-4 pr-2 text-sm text-slate-50 shadow-xl">
          <CheckCircle size={18} className="shrink-0 text-emerald-300" aria-hidden="true" />
          <span className="flex-1">{message}</span>
          <button type="button" aria-label="Dismiss notification" onClick={onDismiss}
            className="rounded-lg p-3 text-slate-300 hover:text-white">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
