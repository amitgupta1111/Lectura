import { AlertCircle, CheckCircle2, X } from 'lucide-react';

const AlertBanner = ({ type = 'error', message, onClose }) => {
  if (!message) return null;

  const isSuccess = type === 'success';

  return (
    <div
      className={`flex items-start justify-between gap-3 rounded-xl border-2 border-brutal-black px-4 py-3 text-sm font-semibold text-brutal-black shadow-brutal-sm ${
        isSuccess ? 'bg-brutal-mint' : 'bg-brutal-coral'
      }`}
      role="alert"
    >
      <div className="flex items-start gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.5} />
        ) : (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.5} />
        )}
        <p>{message}</p>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-transparent p-0.5 transition hover:border-brutal-black hover:bg-white/60"
          aria-label="Dismiss alert"
        >
          <X className="h-4 w-4" strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
};

export default AlertBanner;
