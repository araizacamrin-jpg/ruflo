import { useState } from 'react';
import type { StoreError } from '../types/index.js';
import { SEVERITY_COLORS, CATEGORY_LABELS, CATEGORY_COLORS } from '../types/index.js';
import FixPanel from './FixPanel.js';

interface Props {
  error: StoreError;
  credentials: { store: string; token: string; themeId?: number } | null;
  themeId: number;
  onFixed: (errorId: string) => void;
}

export default function ErrorCard({ error, credentials, themeId, onFixed }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [showFix, setShowFix] = useState(false);

  return (
    <>
      <div className={`bg-white rounded-lg border ${expanded ? 'border-gray-300' : 'border-gray-200'} overflow-hidden transition-all`}>
        {/* Card header */}
        <button
          onClick={() => setExpanded((v) => !v)}
          className="w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-gray-50 transition-colors"
        >
          {/* Severity badge */}
          <span className={`mt-0.5 flex-shrink-0 px-2 py-0.5 text-xs font-semibold rounded border ${SEVERITY_COLORS[error.severity]}`}>
            {error.severity.toUpperCase()}
          </span>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className={`px-1.5 py-0.5 text-xs rounded border ${CATEGORY_COLORS[error.category]}`}>
                {CATEGORY_LABELS[error.category]}
              </span>
              {error.fixAvailable && (
                <span className="px-1.5 py-0.5 text-xs rounded border bg-green-50 text-green-700 border-green-200">
                  Auto-fix available
                </span>
              )}
            </div>
            <p className="text-sm text-gray-800 truncate">{error.message}</p>
            <p className="text-xs text-gray-400 mt-0.5 font-mono truncate">
              {error.file}{error.line ? `:${error.line}` : ''}
            </p>
          </div>

          {/* Chevron */}
          <svg
            className={`w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5 transition-transform ${expanded ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Expanded detail */}
        {expanded && (
          <div className="border-t border-gray-100 px-4 py-3 space-y-3">
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">File</p>
              <code className="text-xs bg-gray-50 border border-gray-200 rounded px-2 py-1 block text-gray-700">
                {error.file}{error.line ? ` — line ${error.line}` : ''}
              </code>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Issue</p>
              <p className="text-sm text-gray-700">{error.message}</p>
            </div>
            {error.fixAvailable && (
              <button
                onClick={() => setShowFix(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-shopify-green hover:bg-shopify-green-dark text-white text-xs font-medium rounded-lg transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Review &amp; Apply Fix
              </button>
            )}
          </div>
        )}
      </div>

      {showFix && credentials && (
        <FixPanel
          error={error}
          store={credentials.store}
          token={credentials.token}
          themeId={themeId}
          onClose={() => setShowFix(false)}
          onFixed={() => { setShowFix(false); onFixed(error.id); }}
        />
      )}
    </>
  );
}
