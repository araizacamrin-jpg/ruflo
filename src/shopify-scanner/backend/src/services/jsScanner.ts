import { ShopifyClient, type ThemeAsset } from './shopifyClient.js';
import { v4 as uuidv4 } from 'uuid';
import type { StoreError } from '../types.js';

interface RiskyPattern {
  pattern: RegExp;
  message: string;
  severity: 'critical' | 'warning' | 'info';
  fixable: boolean;
  fix?: (match: string) => string;
}

const RISKY_PATTERNS: RiskyPattern[] = [
  {
    pattern: /\bdocument\.write\s*\(/g,
    message: 'document.write() can cause rendering issues and is a security risk',
    severity: 'warning',
    fixable: false,
  },
  {
    pattern: /\beval\s*\(/g,
    message: 'eval() is a security risk and may be blocked by CSP policies',
    severity: 'critical',
    fixable: false,
  },
  {
    pattern: /innerHTML\s*=\s*(?!['"`])/g,
    message: 'Unsafe innerHTML assignment may cause XSS vulnerabilities',
    severity: 'warning',
    fixable: false,
  },
  {
    pattern: /console\.(log|warn|error|debug)\s*\(/g,
    message: 'console statement left in production code',
    severity: 'info',
    fixable: false,
  },
  {
    pattern: /debugger\s*;/g,
    message: 'debugger statement left in production code',
    severity: 'warning',
    fixable: true,
    fix: () => '/* debugger removed */',
  },
];

function checkJsSyntax(content: string): string | null {
  try {
    // Use Function constructor to catch basic syntax errors
    new Function(content);
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}

function getLineNumber(content: string, index: number): number {
  return content.slice(0, index).split('\n').length;
}

export async function scanJavaScript(
  client: ShopifyClient,
  themeId: number,
  allAssets: ThemeAsset[]
): Promise<StoreError[]> {
  const errors: StoreError[] = [];

  const jsAssets = allAssets.filter(
    (a) => a.key.endsWith('.js') && !a.key.includes('.min.')
  );

  for (const asset of jsAssets) {
    let assetData;
    try {
      assetData = await client.getAssetContent(themeId, asset.key);
    } catch {
      continue;
    }

    const content = assetData.value ?? '';
    if (!content) continue;

    // Syntax check
    const syntaxError = checkJsSyntax(content);
    if (syntaxError) {
      errors.push({
        id: uuidv4(),
        category: 'javascript',
        severity: 'critical',
        file: asset.key,
        message: `JavaScript syntax error: ${syntaxError}`,
        fixAvailable: false,
      });
    }

    // Risky pattern checks
    for (const { pattern, message, severity, fixable, fix } of RISKY_PATTERNS) {
      const re = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g');
      let match: RegExpExecArray | null;
      while ((match = re.exec(content)) !== null) {
        const line = getLineNumber(content, match.index);
        const fixedContent = fix
          ? content.slice(0, match.index) + fix(match[0]) + content.slice(match.index + match[0].length)
          : undefined;

        errors.push({
          id: uuidv4(),
          category: 'javascript',
          severity,
          file: asset.key,
          line,
          message,
          fixAvailable: fixable,
          originalContent: fixable ? content : undefined,
          fixedContent: fixable ? fixedContent : undefined,
        });
      }
    }
  }

  return errors;
}
