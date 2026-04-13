import { Router, type Request, type Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { ShopifyClient } from '../services/shopifyClient.js';
import { scanTheme } from '../services/themeScanner.js';
import { scanJavaScript } from '../services/jsScanner.js';
import { checkLinks } from '../services/linkChecker.js';
import { scanCSS } from '../services/cssChecker.js';
import type { ScanSession } from '../types.js';

export const scanRouter = Router();

// In-memory store for active scans (sufficient for local single-user tool)
const sessions = new Map<string, ScanSession>();

scanRouter.post('/start', (req: Request, res: Response) => {
  const { store, token } = req.body as { store?: string; token?: string };

  if (!store || !token) {
    res.status(400).json({ error: 'store and token are required' });
    return;
  }

  // Basic store subdomain validation
  if (!/^[a-zA-Z0-9-]+$/.test(store)) {
    res.status(400).json({ error: 'Invalid store subdomain' });
    return;
  }

  const scanId = uuidv4();
  const session: ScanSession = {
    scanId,
    store,
    token,
    themeId: 0,
    status: 'running',
    progress: 0,
    errors: [],
    startedAt: new Date().toISOString(),
  };
  sessions.set(scanId, session);

  // Run scan asynchronously
  void runScan(session);

  res.json({ scanId });
});

scanRouter.get('/status/:id', (req: Request, res: Response) => {
  const session = sessions.get(req.params.id);
  if (!session) {
    res.status(404).json({ error: 'Scan not found' });
    return;
  }
  res.json({
    scanId: session.scanId,
    status: session.status,
    progress: session.progress,
    errors: session.errors,
    errorMessage: session.errorMessage,
  });
});

async function runScan(session: ScanSession): Promise<void> {
  try {
    const client = new ShopifyClient({ store: session.store, token: session.token });

    // Step 1: Get main theme
    session.progress = 5;
    const theme = await client.getMainTheme();
    session.themeId = theme.id;

    // Step 2: Fetch all asset keys (single call, cheap)
    session.progress = 15;
    const allAssets = await client.getThemeAssets(theme.id);

    // Step 3: Run scanners in parallel (25% each)
    session.progress = 20;

    const [themeErrors, jsErrors, linkErrors, cssErrors] = await Promise.all([
      scanTheme(client, theme.id, allAssets).then((r) => { session.progress = 40; return r; }),
      scanJavaScript(client, theme.id, allAssets).then((r) => { session.progress = 60; return r; }),
      checkLinks(client, theme.id, allAssets).then((r) => { session.progress = 80; return r; }),
      scanCSS(client, theme.id, allAssets).then((r) => { session.progress = 90; return r; }),
    ]);

    session.errors = [...themeErrors, ...jsErrors, ...linkErrors, ...cssErrors];
    session.progress = 100;
    session.status = 'complete';
  } catch (e) {
    session.status = 'error';
    session.errorMessage = (e as Error).message;
  }
}
