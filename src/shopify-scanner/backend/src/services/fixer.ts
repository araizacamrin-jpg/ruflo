import { ShopifyClient } from './shopifyClient.js';

export interface FixRequest {
  store: string;
  token: string;
  themeId: number;
  assetKey: string;
  fixedContent: string;
}

export interface FixResult {
  success: boolean;
  backupKey: string;
  message: string;
}

export async function applyFix(request: FixRequest): Promise<FixResult> {
  const client = new ShopifyClient({ store: request.store, token: request.token });

  // Fetch original content to back up
  let originalContent: string;
  try {
    const asset = await client.getAssetContent(request.themeId, request.assetKey);
    originalContent = asset.value ?? '';
  } catch (e) {
    throw new Error(`Could not fetch original asset for backup: ${(e as Error).message}`);
  }

  // Write backup
  const backupKey = `${request.assetKey}.bak`;
  try {
    await client.updateAsset(request.themeId, backupKey, originalContent);
  } catch (e) {
    throw new Error(`Could not create backup at '${backupKey}': ${(e as Error).message}`);
  }

  // Apply fix
  try {
    await client.updateAsset(request.themeId, request.assetKey, request.fixedContent);
  } catch (e) {
    throw new Error(`Could not write fixed content to '${request.assetKey}': ${(e as Error).message}`);
  }

  return {
    success: true,
    backupKey,
    message: `Fix applied. Original backed up to '${backupKey}'.`,
  };
}
