import { ShopifyClient, type ThemeAsset } from './shopifyClient.js';
import { v4 as uuidv4 } from 'uuid';
import type { StoreError } from '../types.js';

// Matches href values pointing to Shopify resource paths
const HREF_RE = /href=['"](\/(products|collections|pages|blogs)\/([a-zA-Z0-9_-]+))['"]/g;

export async function checkLinks(
  client: ShopifyClient,
  themeId: number,
  allAssets: ThemeAsset[]
): Promise<StoreError[]> {
  const errors: StoreError[] = [];

  // Build sets of valid handles from the store
  const [pages, customCollections, smartCollections, products] = await Promise.all([
    client.getPages().catch(() => []),
    client.getCustomCollections().catch(() => []),
    client.getSmartCollections().catch(() => []),
    client.getProducts().catch(() => []),
  ]);

  const validHandles: Record<string, Set<string>> = {
    pages: new Set(pages.map((p) => p.handle)),
    collections: new Set([
      ...customCollections.map((c) => c.handle),
      ...smartCollections.map((c) => c.handle),
    ]),
    products: new Set(products.filter((p) => p.status === 'active').map((p) => p.handle)),
    blogs: new Set(), // Blogs require separate API call — skip for now
  };

  const liquidAssets = allAssets.filter(
    (a) => a.key.endsWith('.liquid') && (a.key.startsWith('templates/') || a.key.startsWith('sections/'))
  );

  for (const asset of liquidAssets) {
    let assetData;
    try {
      assetData = await client.getAssetContent(themeId, asset.key);
    } catch {
      continue;
    }

    const content = assetData.value ?? '';
    if (!content) continue;

    const re = new RegExp(HREF_RE.source, HREF_RE.flags);
    let match: RegExpExecArray | null;
    while ((match = re.exec(content)) !== null) {
      const fullPath = match[1];
      const resourceType = match[2] as keyof typeof validHandles;
      const handle = match[3];

      const knownHandles = validHandles[resourceType];
      if (!knownHandles || knownHandles.size === 0) continue; // can't validate — skip

      if (!knownHandles.has(handle)) {
        const line = content.slice(0, match.index).split('\n').length;
        errors.push({
          id: uuidv4(),
          category: 'links',
          severity: 'warning',
          file: asset.key,
          line,
          message: `Potentially broken link: href="${fullPath}" — handle '${handle}' not found in ${resourceType}`,
          fixAvailable: false,
        });
      }
    }
  }

  return errors;
}
