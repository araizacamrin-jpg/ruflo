import { useState, useCallback } from 'react';
import type { StoreCredentials } from '../types/index.js';

const SESSION_KEY = 'shopify_scanner_credentials';

function loadFromSession(): StoreCredentials | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as StoreCredentials) : null;
  } catch {
    return null;
  }
}

export function useStore() {
  const [credentials, setCredentials] = useState<StoreCredentials | null>(loadFromSession);

  const saveCredentials = useCallback((creds: StoreCredentials) => {
    // Token is stored in sessionStorage only — cleared when tab closes
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(creds));
    setCredentials(creds);
  }, []);

  const clearCredentials = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    setCredentials(null);
  }, []);

  return { credentials, saveCredentials, clearCredentials };
}
