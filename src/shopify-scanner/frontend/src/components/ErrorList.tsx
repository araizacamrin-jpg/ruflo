import { useState } from 'react';
import type { StoreError, ErrorCategory, StoreCredentials } from '../types/index.js';
import { CATEGORY_LABELS } from '../types/index.js';
import ErrorCard from './ErrorCard.js';

type Filter = 'all' | ErrorCategory;

interface Props {
  errors: StoreError[];
  credentials: StoreCredentials | null;
  themeId: number;
  onFixed: (errorId: string) => void;
}

const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'theme', label: CATEGORY_LABELS.theme },
  { key: 'javascript', label: CATEGORY_LABELS.javascript },
  { key: 'links', label: CATEGORY_LABELS.links },
  { key: 'css', label: CATEGORY_LABELS.css },
];

export default function ErrorList({ errors, credentials, themeId, onFixed }: Props) {
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = filter === 'all' ? errors : errors.filter((e) => e.category === filter);
  const countFor = (key: Filter) =>
    key === 'all' ? errors.length : errors.filter((e) => e.category === key).length;

  if (errors.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-50 flex items-center justify-center">
          <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">No issues found</h3>
        <p className="text-sm text-gray-500">Your store theme looks clean!</p>
      </div>
    );
  }

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex gap-1 flex-wrap mb-4">
        {FILTERS.map(({ key, label }) => {
          const count = countFor(key);
          const active = filter === key;
          return (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-gray-900 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {label}
              <span className={`ml-1.5 text-xs ${active ? 'text-gray-300' : 'text-gray-400'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Error cards */}
      {filtered.length === 0 ? (
        <p className="text-center text-sm text-gray-400 py-8">No issues in this category.</p>
      ) : (
        <div className="space-y-2">
          {filtered.map((error) => (
            <ErrorCard
              key={error.id}
              error={error}
              credentials={credentials}
              themeId={themeId}
              onFixed={onFixed}
            />
          ))}
        </div>
      )}
    </div>
  );
}
