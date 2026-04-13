export type Severity = 'critical' | 'warning' | 'info';
export type ErrorCategory = 'theme' | 'javascript' | 'links' | 'css';
export type ScanStatusValue = 'running' | 'complete' | 'error';

export interface StoreError {
  id: string;
  category: ErrorCategory;
  severity: Severity;
  file: string;
  line?: number;
  message: string;
  fixAvailable: boolean;
  originalContent?: string;
  fixedContent?: string;
}

export interface ScanSession {
  scanId: string;
  store: string;
  token: string;
  themeId: number;
  status: ScanStatusValue;
  progress: number;
  errors: StoreError[];
  errorMessage?: string;
  startedAt: string;
}
