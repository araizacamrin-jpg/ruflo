import type { ScanStatus, FixResult } from '../types/index.js';

const BASE = '/api';

export async function startScan(store: string, token: string): Promise<string> {
  const res = await fetch(`${BASE}/scan/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ store, token }),
  });
  if (!res.ok) {
    const err = (await res.json()) as { error?: string };
    throw new Error(err.error ?? 'Failed to start scan');
  }
  const data = (await res.json()) as { scanId: string };
  return data.scanId;
}

export async function getScanStatus(scanId: string): Promise<ScanStatus> {
  const res = await fetch(`${BASE}/scan/status/${scanId}`);
  if (!res.ok) {
    throw new Error('Failed to fetch scan status');
  }
  return res.json() as Promise<ScanStatus>;
}

export async function applyFix(
  store: string,
  token: string,
  themeId: number,
  assetKey: string,
  fixedContent: string
): Promise<FixResult> {
  const res = await fetch(`${BASE}/fix/apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ store, token, themeId, assetKey, fixedContent }),
  });
  if (!res.ok) {
    const err = (await res.json()) as { error?: string };
    throw new Error(err.error ?? 'Failed to apply fix');
  }
  return res.json() as Promise<FixResult>;
}
