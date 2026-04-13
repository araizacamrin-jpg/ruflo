import { Router, type Request, type Response } from 'express';
import { applyFix } from '../services/fixer.js';

export const fixRouter = Router();

fixRouter.post('/apply', (req: Request, res: Response) => {
  const { store, token, themeId, assetKey, fixedContent } = req.body as {
    store?: string;
    token?: string;
    themeId?: number;
    assetKey?: string;
    fixedContent?: string;
  };

  if (!store || !token || !themeId || !assetKey || fixedContent === undefined) {
    res.status(400).json({ error: 'store, token, themeId, assetKey, and fixedContent are required' });
    return;
  }

  // Validate store subdomain
  if (!/^[a-zA-Z0-9-]+$/.test(store)) {
    res.status(400).json({ error: 'Invalid store subdomain' });
    return;
  }

  void applyFix({ store, token, themeId, assetKey, fixedContent })
    .then((result) => res.json(result))
    .catch((e: Error) => res.status(500).json({ error: e.message }));
});
