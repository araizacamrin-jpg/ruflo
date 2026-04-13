import { ShopifyClient, type ThemeAsset } from './shopifyClient.js';
import { v4 as uuidv4 } from 'uuid';
import type { StoreError } from '../types.js';

function countBraces(content: string): { open: number; close: number } {
  // Strip string literals and comments to avoid false positives
  const stripped = content
    .replace(/\/\*[\s\S]*?\*\//g, '')   // block comments
    .replace(/\/\/.*$/gm, '')            // line comments
    .replace(/"[^"]*"|'[^']*'/g, '""'); // strings

  const open = (stripped.match(/\{/g) ?? []).length;
  const close = (stripped.match(/\}/g) ?? []).length;
  return { open, close };
}

interface VendorIssue {
  pattern: RegExp;
  message: string;
}

const VENDOR_ISSUES: VendorIssue[] = [
  {
    pattern: /zoom\s*:\s*\d/g,
    message: 'Non-standard "zoom" property — use "transform: scale()" instead',
  },
  {
    pattern: /filter\s*:\s*alpha\(/gi,
    message: 'IE-only filter:alpha() — not supported in modern browsers',
  },
  {
    pattern: /behavior\s*:\s*url/gi,
    message: 'IE-only "behavior" property — remove for modern browsers',
  },
];

export async function scanCSS(
  client: ShopifyClient,
  themeId: number,
  allAssets: ThemeAsset[]
): Promise<StoreError[]> {
  const errors: StoreError[] = [];

  const cssAssets = allAssets.filter(
    (a) => (a.key.endsWith('.css') || a.key.endsWith('.scss')) && !a.key.includes('.min.')
  );

  for (const asset of cssAssets) {
    let assetData;
    try {
      assetData = await client.getAssetContent(themeId, asset.key);
    } catch {
      continue;
    }

    const content = assetData.value ?? '';
    if (!content) continue;

    // Check for unclosed braces
    const { open, close } = countBraces(content);
    if (open !== close) {
      errors.push({
        id: uuidv4(),
        category: 'css',
        severity: 'critical',
        file: asset.key,
        message: `Mismatched braces: ${open} opening '{' vs ${close} closing '}' — malformed CSS`,
        fixAvailable: false,
      });
    }

    // Check for !important overuse (more than 10 in one file is a code smell)
    const importantCount = (content.match(/!important/g) ?? []).length;
    if (importantCount > 10) {
      errors.push({
        id: uuidv4(),
        category: 'css',
        severity: 'info',
        file: asset.key,
        message: `Excessive use of !important (${importantCount} occurrences) — consider refactoring specificity`,
        fixAvailable: false,
      });
    }

    // Vendor / deprecated property checks
    for (const { pattern, message } of VENDOR_ISSUES) {
      const re = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g');
      let match: RegExpExecArray | null;
      while ((match = re.exec(content)) !== null) {
        const line = content.slice(0, match.index).split('\n').length;
        errors.push({
          id: uuidv4(),
          category: 'css',
          severity: 'warning',
          file: asset.key,
          line,
          message,
          fixAvailable: false,
        });
      }
    }
  }

  return errors;
}
