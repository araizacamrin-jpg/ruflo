import type { StoreError, ErrorCategory, StoreCredentials } from '../types/index.js';
import { CATEGORY_LABELS } from '../types/index.js';
import ErrorList from './ErrorList.js';

interface Props {
  errors: StoreError[];
  store: string;
  credentials: StoreCredentials | null;
  onRescan: () => void;
  onError: (id: string) => void;
}

interface CategoryStat {
  key: ErrorCategory;
  critical: number;
  warning: number;
  info: number;
  total: number;
}

function buildStats(errors: StoreError[]): CategoryStat[] {
  const cats: ErrorCategory[] = ['theme', 'javascript', 'links', 'css'];
  return cats.map((key) => {
    const catErrors = errors.filter((e) => e.category === key);
    return {
      key,
      critical: catErrors.filter((e) => e.severity === 'critical').length,
      warning: catErrors.filter((e) => e.severity === 'warning').length,
      info: catErrors.filter((e) => e.severity === 'info').length,
      total: catErrors.length,
    };
  });
}

const CATEGORY_ICONS: Record<ErrorCategory, JSX.Element> = {
  theme: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1 1 .03 2.698-1.399 2.698H4.197c-1.429 0-2.4-1.698-1.4-2.698L4 15.5" />
    </svg>
  ),
  javascript: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
    </svg>
  ),
  links: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
    </svg>
  ),
  css: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.098 19.902a3.75 3.75 0 005.304 0l6.401-6.402M6.75 21A3.75 3.75 0 013 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 003.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88" />
    </svg>
  ),
};

export default function Dashboard({ errors, store, credentials, onRescan, onError }: Props) {
  const stats = buildStats(errors);
  const criticalCount = errors.filter((e) => e.severity === 'critical').length;
  const fixableCount = errors.filter((e) => e.fixAvailable).length;
  const themeId = credentials?.themeId ?? 0;

  return (
    <div className="space-y-6">
      {/* Summary bar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Scan Results</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {errors.length === 0
              ? 'No issues found — your store looks great!'
              : `${errors.length} issue${errors.length !== 1 ? 's' : ''} found${criticalCount > 0 ? ` (${criticalCount} critical)` : ''}${fixableCount > 0 ? ` · ${fixableCount} auto-fixable` : ''}`}
          </p>
        </div>
        <button
          onClick={onRescan}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-sm font-medium text-gray-700 rounded-lg transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Re-scan
        </button>
      </div>

      {/* Category cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map((stat) => (
          <div key={stat.key} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3 text-gray-600">
              {CATEGORY_ICONS[stat.key]}
              <span className="text-xs font-medium">{CATEGORY_LABELS[stat.key]}</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-2">{stat.total}</div>
            <div className="space-y-0.5">
              {stat.critical > 0 && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-red-600">Critical</span>
                  <span className="font-medium text-red-700">{stat.critical}</span>
                </div>
              )}
              {stat.warning > 0 && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-yellow-600">Warning</span>
                  <span className="font-medium text-yellow-700">{stat.warning}</span>
                </div>
              )}
              {stat.info > 0 && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-blue-600">Info</span>
                  <span className="font-medium text-blue-700">{stat.info}</span>
                </div>
              )}
              {stat.total === 0 && (
                <span className="text-xs text-green-600">Clean</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Error list */}
      <ErrorList
        errors={errors}
        credentials={credentials}
        themeId={themeId}
        onFixed={onError}
      />
    </div>
  );
}
