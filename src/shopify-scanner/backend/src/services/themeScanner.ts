import { ShopifyClient, type ThemeAsset } from './shopifyClient.js';
import { v4 as uuidv4 } from 'uuid';
import type { StoreError } from '../types.js';

const LIQUID_TAG_RE = /\{%-?\s*(render|include|section|layout)\s+['"]([^'"]+)['"]/g;
const UNCLOSED_TAG_RE = /\{%-?\s*(\w+)[^%]*?%\}/g;
const LIQUID_BLOCK_TAGS = new Set([
  'if', 'unless', 'for', 'case', 'capture', 'form', 'paginate',
  'raw', 'tablerow', 'with', 'highlight', 'schema'
]);
const LIQUID_BLOCK_END_TAGS = new Set([
  'endif', 'endunless', 'endfor', 'endcase', 'endcapture', 'endform',
  'endpaginate', 'endraw', 'endtablerow', 'endwith', 'endhighlight', 'endschema'
]);

function extractSnippetName(tag: string, type: string): string {
  if (type === 'section') return `sections/${tag}.liquid`;
  return `snippets/${tag}.liquid`;
}

function checkLiquidBalance(content: string): Array<{ line: number; message: string }> {
  const errors: Array<{ line: number; message: string }> = [];
  const lines = content.split('\n');
  const stack: Array<{ tag: string; line: number }> = [];

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    let match: RegExpExecArray | null;
    const tagRe = /\{%-?\s*(\w+)/g;

    while ((match = tagRe.exec(line)) !== null) {
      const tag = match[1].toLowerCase();
      if (LIQUID_BLOCK_TAGS.has(tag)) {
        stack.push({ tag, line: lineNum });
      } else if (LIQUID_BLOCK_END_TAGS.has(tag)) {
        const expected = `end${stack[stack.length - 1]?.tag ?? ''}`;
        if (stack.length === 0 || tag !== expected) {
          errors.push({ line: lineNum, message: `Unexpected ${tag} — no matching opening tag` });
        } else {
          stack.pop();
        }
      }
    }
  });

  stack.forEach(({ tag, line }) => {
    errors.push({ line, message: `Unclosed {% ${tag} %} block — missing end${tag}` });
  });

  return errors;
}

function checkSchemaJson(content: string, fileName: string): Array<{ line: number; message: string }> {
  const errors: Array<{ line: number; message: string }> = [];
  const schemaMatch = /\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/g.exec(content);
  if (!schemaMatch) return errors;

  try {
    JSON.parse(schemaMatch[1]);
  } catch (e) {
    const lineOffset = content.slice(0, schemaMatch.index).split('\n').length;
    errors.push({
      line: lineOffset,
      message: `Invalid JSON in {% schema %} block: ${(e as Error).message}`,
    });
  }
  return errors;
}

export async function scanTheme(
  client: ShopifyClient,
  themeId: number,
  allAssets: ThemeAsset[]
): Promise<StoreError[]> {
  const errors: StoreError[] = [];
  const assetKeys = new Set(allAssets.map((a) => a.key));

  const liquidAssets = allAssets.filter((a) => a.key.endsWith('.liquid'));

  for (const asset of liquidAssets) {
    let assetData;
    try {
      assetData = await client.getAssetContent(themeId, asset.key);
    } catch {
      continue;
    }

    const content = assetData.value ?? '';
    if (!content) continue;

    // Check Liquid block balance
    const balanceErrors = checkLiquidBalance(content);
    balanceErrors.forEach(({ line, message }) => {
      errors.push({
        id: uuidv4(),
        category: 'theme',
        severity: 'critical',
        file: asset.key,
        line,
        message,
        fixAvailable: false,
      });
    });

    // Check for missing snippet/section references
    let refMatch: RegExpExecArray | null;
    const refRe = new RegExp(LIQUID_TAG_RE.source, 'g');
    while ((refMatch = refRe.exec(content)) !== null) {
      const type = refMatch[1];
      const refName = refMatch[2];
      const targetKey = extractSnippetName(refName, type);

      if (!assetKeys.has(targetKey)) {
        const line = content.slice(0, refMatch.index).split('\n').length;
        errors.push({
          id: uuidv4(),
          category: 'theme',
          severity: 'warning',
          file: asset.key,
          line,
          message: `Missing reference: {% ${type} '${refName}' %} — file '${targetKey}' not found in theme`,
          fixAvailable: false,
        });
      }
    }

    // Check schema JSON validity (sections only)
    if (asset.key.startsWith('sections/')) {
      const schemaErrors = checkSchemaJson(content, asset.key);
      schemaErrors.forEach(({ line, message }) => {
        errors.push({
          id: uuidv4(),
          category: 'theme',
          severity: 'critical',
          file: asset.key,
          line,
          message,
          fixAvailable: false,
        });
      });
    }
  }

  return errors;
}
