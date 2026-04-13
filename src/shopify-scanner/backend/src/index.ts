import express from 'express';
import cors from 'cors';
import { scanRouter } from './routes/scan.js';
import { fixRouter } from './routes/fix.js';

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/scan', scanRouter);
app.use('/api/fix', fixRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Shopify Scanner backend running on http://localhost:${PORT}`);
});
