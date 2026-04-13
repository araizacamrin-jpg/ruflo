export type Severity = 'critical' | 'warning' | 'info';
export type ErrorCategory = 'theme' | 'javascript' | 'links' | 'css';
export type ScanStatusValue = 'idle' | 'running' | 'complete' | 'error';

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

export interface ScanStatus {
  scanId: string;
  status: 'running' | 'complete' | 'error';
  progress: number;
  errors: StoreError[];
  errorMessage?: string;
}

export interface StoreCredentials {
  store: string;
  token: string;
  themeId?: number;
}

export interface FixResult {
  success: boolean;
  backupKey: string;
  message: string;
}

export const CATEGORY_LABELS: Record<ErrorCategory, string> = {
  theme: 'Theme / Liquid',
  javascript: 'JavaScript',
  links: 'Broken Links',
  css: 'CSS / Layout',
};

export const SEVERITY_COLORS: Record<Severity, string> = {
  critical: 'bg-red-100 text-red-800 border-red-200',
  warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  info: 'bg-blue-100 text-blue-800 border-blue-200',
};

export const CATEGORY_COLORS: Record<ErrorCategory, string> = {
  theme: 'text-purple-700 bg-purple-50 border-purple-200',
  javascript: 'text-orange-700 bg-orange-50 border-orange-200',
  links: 'text-red-700 bg-red-50 border-red-200',
  css: 'text-blue-700 bg-blue-50 border-blue-200',
};
