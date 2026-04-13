import { useState, useCallback, useRef } from 'react';
import { startScan, getScanStatus } from '../services/api.js';
import type { StoreError, ScanStatusValue } from '../types/index.js';

const POLL_INTERVAL_MS = 1500;

export interface ScanState {
  status: ScanStatusValue;
  progress: number;
  errors: StoreError[];
  errorMessage: string | null;
  scanId: string | null;
  themeId: number;
}

const INITIAL_STATE: ScanState = {
  status: 'idle',
  progress: 0,
  errors: [],
  errorMessage: null,
  scanId: null,
  themeId: 0,
};

export function useScan() {
  const [state, setState] = useState<ScanState>(INITIAL_STATE);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = () => {
    if (pollRef.current !== null) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  const startScanSession = useCallback(async (store: string, token: string) => {
    setState({ ...INITIAL_STATE, status: 'running' });
    stopPolling();

    let scanId: string;
    try {
      scanId = await startScan(store, token);
    } catch (e) {
      setState((prev) => ({
        ...prev,
        status: 'error',
        errorMessage: (e as Error).message,
      }));
      return;
    }

    setState((prev) => ({ ...prev, scanId }));

    // Poll until complete
    pollRef.current = setInterval(async () => {
      try {
        const status = await getScanStatus(scanId);
        setState((prev) => ({
          ...prev,
          progress: status.progress,
          errors: status.errors,
          status: (status.status === 'running' ? 'running' : status.status) as ScanStatusValue,
          errorMessage: status.errorMessage ?? null,
        }));

        if (status.status !== 'running') {
          stopPolling();
        }
      } catch {
        stopPolling();
        setState((prev) => ({
          ...prev,
          status: 'error',
          errorMessage: 'Lost connection to scanner backend',
        }));
      }
    }, POLL_INTERVAL_MS);
  }, []);

  const reset = useCallback(() => {
    stopPolling();
    setState(INITIAL_STATE);
  }, []);

  const removeError = useCallback((errorId: string) => {
    setState((prev) => ({
      ...prev,
      errors: prev.errors.filter((e) => e.id !== errorId),
    }));
  }, []);

  return { state, startScanSession, reset, removeError };
}
