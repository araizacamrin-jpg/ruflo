import { useState } from 'react';
import { applyFix } from '../services/api.js';
import type { StoreError } from '../types/index.js';

interface Props {
  error: StoreError;
  store: string;
  token: string;
  themeId: number;
  onClose: () => void;
  onFixed: () => void;
}

function DiffView({ original, fixed }: { original: string; fixed: string }) {
  const origLines = original.split('\n');
  const fixLines = fixed.split('\n');
  const maxLen = Math.max(origLines.length, fixLines.length);

  return (
    <div className="grid grid-cols-2 gap-2 text-xs font-mono overflow-x-auto">
      <div>
        <div className="bg-red-50 border border-red-200 rounded-t px-2 py-1 text-red-700 font-semibold">Before</div>
        <div className="bg-red-50 border border-red-200 border-t-0 rounded-b p-2 overflow-y-auto max-h-48">
          {Array.from({ length: maxLen }, (_, i) => (
            <div key={i} className={`whitespace-pre-wrap ${origLines[i] !== fixLines[i] ? 'bg-red-100' : ''}`}>
              <span className="select-none text-red-300 mr-2">{i + 1}</span>
              {origLines[i] ?? ''}
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className="bg-green-50 border border-green-200 rounded-t px-2 py-1 text-green-700 font-semibold">After</div>
        <div className="bg-green-50 border border-green-200 border-t-0 rounded-b p-2 overflow-y-auto max-h-48">
          {Array.from({ length: maxLen }, (_, i) => (
            <div key={i} className={`whitespace-pre-wrap ${origLines[i] !== fixLines[i] ? 'bg-green-100' : ''}`}>
              <span className="select-none text-green-300 mr-2">{i + 1}</span>
              {fixLines[i] ?? ''}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function FixPanel({ error, store, token, themeId, onClose, onFixed }: Props) {
  const [applying, setApplying] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleApply = async () => {
    if (!error.fixedContent) return;
    setApplying(true);
    try {
      const res = await applyFix(store, token, themeId, error.file, error.fixedContent);
      setResult({ success: true, message: res.message });
      setTimeout(onFixed, 1500);
    } catch (e) {
      setResult({ success: false, message: (e as Error).message });
      setApplying(false);
    }
  };

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div>
            <h3 className="font-semibold text-gray-900">Review Fix</h3>
            <p className="text-xs text-gray-500 font-mono mt-0.5">{error.file}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
            <strong>Issue:</strong> {error.message}
          </div>

          {error.originalContent !== undefined && error.fixedContent !== undefined && (
            <DiffView original={error.originalContent} fixed={error.fixedContent} />
          )}

          <div className="bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 text-xs text-blue-700">
            A backup of the original file will be saved as <code className="font-mono">{error.file}.bak</code> before applying.
          </div>

          {result && (
            <div className={`rounded-lg px-4 py-3 text-sm ${result.success ? 'bg-green-50 border border-green-200 text-green-800' : 'bg-red-50 border border-red-200 text-red-800'}`}>
              {result.message}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-gray-100">
          <button
            onClick={onClose}
            disabled={applying}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={() => { void handleApply(); }}
            disabled={applying || result?.success === true}
            className="px-4 py-2 bg-shopify-green hover:bg-shopify-green-dark text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {applying ? 'Applying…' : 'Confirm Fix'}
          </button>
        </div>
      </div>
    </div>
  );
}
