import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { AppDataSource } from './data-source';

dotenv.config();

const app = express();
const port = process?.env?.['PORT'] || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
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
