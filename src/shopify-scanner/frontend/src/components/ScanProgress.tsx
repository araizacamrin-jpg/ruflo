interface Props {
  progress: number;
  errorCount: number;
  onCancel: () => void;
}

const STAGES = [
  { label: 'Fetching theme assets', threshold: 15 },
  { label: 'Scanning Liquid templates', threshold: 40 },
  { label: 'Checking JavaScript files', threshold: 60 },
  { label: 'Validating links', threshold: 80 },
  { label: 'Auditing CSS files', threshold: 95 },
  { label: 'Finalizing results', threshold: 100 },
];

function currentStage(progress: number): string {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (progress >= STAGES[i].threshold) return STAGES[i].label;
  }
  return STAGES[0].label;
}

export default function ScanProgress({ progress, errorCount, onCancel }: Props) {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  return (
    <div className="max-w-lg mx-auto text-center">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        {/* Spinner */}
        <div className="flex justify-center mb-6">
          <div className="relative w-20 h-20">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="34" fill="none" stroke="#e5e7eb" strokeWidth="6" />
              <circle
                cx="40" cy="40" r="34" fill="none" stroke="#008060" strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 34}`}
                strokeDashoffset={`${2 * Math.PI * 34 * (1 - clampedProgress / 100)}`}
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-gray-700">
              {clampedProgress}%
            </span>
          </div>
        </div>

        <h2 className="text-lg font-semibold text-gray-900 mb-1">Scanning your store…</h2>
        <p className="text-sm text-gray-500 mb-6">{currentStage(clampedProgress)}</p>

        {/* Progress bar */}
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-shopify-green rounded-full transition-all duration-500"
            style={{ width: `${clampedProgress}%` }}
          />
        </div>

        {/* Stage checklist */}
        <div className="text-left space-y-2 mb-6">
          {STAGES.map((stage) => {
            const done = progress >= stage.threshold;
            const active = !done && progress >= stage.threshold - 25;
            return (
              <div key={stage.label} className="flex items-center gap-2.5 text-sm">
                {done ? (
                  <span className="w-4 h-4 rounded-full bg-shopify-green flex items-center justify-center flex-shrink-0">
                    <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                ) : active ? (
                  <span className="w-4 h-4 rounded-full border-2 border-shopify-green border-t-transparent animate-spin flex-shrink-0" />
                ) : (
                  <span className="w-4 h-4 rounded-full border-2 border-gray-200 flex-shrink-0" />
                )}
                <span className={done ? 'text-gray-500 line-through' : active ? 'text-gray-800 font-medium' : 'text-gray-400'}>
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>

        {errorCount > 0 && (
          <p className="text-xs text-amber-600 mb-4">
            {errorCount} issue{errorCount !== 1 ? 's' : ''} found so far…
          </p>
        )}

        <button
          onClick={onCancel}
          className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
