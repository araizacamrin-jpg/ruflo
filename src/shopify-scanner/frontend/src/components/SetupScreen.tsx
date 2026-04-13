import { useState, type FormEvent } from 'react';
import type { StoreCredentials } from '../types/index.js';

interface Props {
  initialCredentials: StoreCredentials | null;
  onStartScan: (creds: StoreCredentials) => Promise<void>;
}

export default function SetupScreen({ initialCredentials, onStartScan }: Props) {
  const [store, setStore] = useState(initialCredentials?.store ?? '');
  const [token, setToken] = useState(initialCredentials?.token ?? '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedStore = store.trim().replace(/\.myshopify\.com$/, '');
    if (!trimmedStore) { setError('Please enter your store subdomain'); return; }
    if (!/^[a-zA-Z0-9-]+$/.test(trimmedStore)) { setError('Store subdomain can only contain letters, numbers, and hyphens'); return; }
    if (!token.trim()) { setError('Please enter your Admin API access token'); return; }

    setLoading(true);
    try {
      await onStartScan({ store: trimmedStore, token: token.trim() });
    } catch (e) {
      setError((e as Error).message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Connect Your Store</h2>
        <p className="text-gray-500">
          Enter your Shopify store details to scan for errors and automatically apply fixes.
        </p>
      </div>

      <form onSubmit={(e) => { void handleSubmit(e); }} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-5">
        {/* Store URL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="store">
            Store Subdomain
          </label>
          <div className="flex rounded-lg border border-gray-300 overflow-hidden focus-within:ring-2 focus-within:ring-shopify-green focus-within:border-shopify-green">
            <input
              id="store"
              type="text"
              value={store}
              onChange={(e) => setStore(e.target.value)}
              placeholder="your-store"
              className="flex-1 px-3 py-2.5 text-sm outline-none bg-white"
              disabled={loading}
              autoComplete="off"
            />
            <span className="px-3 py-2.5 bg-gray-50 text-gray-500 text-sm border-l border-gray-300">
              .myshopify.com
            </span>
          </div>
        </div>

        {/* Admin API Token */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="token">
            Admin API Access Token
          </label>
          <input
            id="token"
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="shpat_xxxxxxxxxxxxxxxxxxxx"
            className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-shopify-green focus:border-shopify-green"
            disabled={loading}
            autoComplete="off"
          />
          <p className="mt-1.5 text-xs text-gray-400">
            Requires <code className="bg-gray-100 px-1 rounded">read_themes</code>,{' '}
            <code className="bg-gray-100 px-1 rounded">write_themes</code>,{' '}
            <code className="bg-gray-100 px-1 rounded">read_content</code> scopes.
            Your token is never stored beyond this session.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-shopify-green hover:bg-shopify-green-dark text-white font-medium rounded-lg text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Connecting…' : 'Start Scan'}
        </button>
      </form>

      {/* Help */}
      <div className="mt-6 bg-blue-50 border border-blue-100 rounded-xl p-4">
        <p className="text-xs font-medium text-blue-800 mb-2">How to get your Admin API token</p>
        <ol className="text-xs text-blue-700 space-y-1 list-decimal list-inside">
          <li>Go to <strong>Shopify Admin → Settings → Apps and sales channels</strong></li>
          <li>Click <strong>Develop apps</strong> → <strong>Create an app</strong></li>
          <li>Under <strong>Configuration</strong>, grant the required API scopes</li>
          <li>Click <strong>Install app</strong> and copy the <strong>Admin API access token</strong></li>
        </ol>
      </div>
    </div>
  );
}
