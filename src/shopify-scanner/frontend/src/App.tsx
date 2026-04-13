import { useState } from 'react';
import { useStore } from './hooks/useStore.js';
import { useScan } from './hooks/useScan.js';
import SetupScreen from './components/SetupScreen.js';
import Dashboard from './components/Dashboard.js';
import ScanProgress from './components/ScanProgress.js';
import ErrorList from './components/ErrorList.js';
import type { StoreCredentials } from './types/index.js';

type View = 'setup' | 'scanning' | 'results';

export default function App() {
  const { credentials, saveCredentials, clearCredentials } = useStore();
  const { state, startScanSession, reset, removeError } = useScan();
  const [view, setView] = useState<View>(credentials ? 'setup' : 'setup');

  const handleStartScan = async (creds: StoreCredentials) => {
    saveCredentials(creds);
    setView('scanning');
    await startScanSession(creds.store, creds.token);
    setView('results');
  };

  const handleReset = () => {
    reset();
    setView('setup');
  };

  const handleRescan = async () => {
    if (!credentials) return;
    setView('scanning');
    reset();
    await startScanSession(credentials.store, credentials.token);
    setView('results');
  };

  const handleDisconnect = () => {
    clearCredentials();
    reset();
    setView('setup');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-shopify-green flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current">
                <path d="M15.337 23.979l7.216-1.561S19.687 7.22 19.666 7.044a.327.327 0 00-.32-.275c-.146 0-2.929-.058-2.929-.058s-1.947-1.888-2.163-2.105v19.373zM14.104 7.044c-.073-.02-2.292-.714-2.292-.714s-1.519-1.556-1.682-1.718c-.057-.057-.131-.088-.21-.098L8.663 23.979l6.674-1.444-1.233-15.491z" />
                <path d="M12.24 4.761c-.016 0-.033.005-.049.007C11.88 3.339 10.926 2 9.329 2c-.042 0-.084.004-.126.006C8.842 1.402 8.262 1 7.62 1 2.854 1.001 0 7.147 0 11.956c0 3.265 1.699 4.993 3.276 4.993.89 0 1.648-.491 2.286-1.344.211.79.837 1.344 1.642 1.344.703 0 1.332-.427 1.797-1.145.355 1.24 1.155 2.013 2.167 2.013 2.034 0 3.667-2.675 3.667-6.344C14.835 6.869 13.861 4.761 12.24 4.761z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Shopify Store Scanner</h1>
              <p className="text-xs text-gray-500">Detect & fix errors in your theme</p>
            </div>
          </div>
          {credentials && view !== 'setup' && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">
                <span className="font-medium">{credentials.store}</span>.myshopify.com
              </span>
              <button
                onClick={handleDisconnect}
                className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
              >
                Disconnect
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {view === 'setup' && (
          <SetupScreen
            initialCredentials={credentials}
            onStartScan={handleStartScan}
          />
        )}
        {view === 'scanning' && (
          <ScanProgress
            progress={state.progress}
            errorCount={state.errors.length}
            onCancel={handleReset}
          />
        )}
        {view === 'results' && (
          <Dashboard
            errors={state.errors}
            store={credentials?.store ?? ''}
            onRescan={handleRescan}
            onError={removeError}
            credentials={credentials}
          />
        )}
      </main>
    </div>
  );
}
