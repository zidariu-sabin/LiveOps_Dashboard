import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { AppDataSource } from './data-source';

import authRoutes from './interfaces/http/routes/auth.routes';

dotenv.config();

const app = express();
const port = process?.env?.['PORT'] || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);

app.get('/api/health', (req: express.Request, res: express.Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

AppDataSource.initialize()
  .then(() => {
    console.log('[API] Data Source has been initialized!');
    app.listen(port, () => {
      console.log(`[API] Server running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error('[API] Error during Data Source initialization', err);
  });
