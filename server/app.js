import express from 'express';
import cors from 'cors';
import * as cli from './arduinoCli.js';
import { validateSketchPayload } from './validation.js';

export function createApp(services = cli) {
  const app = express();
  app.use(cors({ origin: false }));
  app.use(express.json({ limit: '2mb' }));

  app.use((req, res, next) => {
    const host = req.hostname;
    if (host !== 'localhost' && host !== '127.0.0.1') {
      return res.status(403).json({ ok: false, error: 'Accès interdit' });
    }
    next();
  });

  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'arduinokids-server' });
  });

  app.get('/boards', async (_req, res) => {
    try {
      const boards = await services.listBoards();
      res.json({ ok: true, boards });
    } catch (error) {
      res.status(500).json({ ok: false, error: error.message });
    }
  });

  app.post('/compile', async (req, res) => {
    try {
      validateSketchPayload(req.body);
      const { sketch, fqbn } = req.body;
      const result = await services.compileSketch({ sketch, fqbn });
      res.json({ ok: true, ...result });
    } catch (error) {
      const isClientError = /invalide|requis|volumineux/.test(error.message);
      res.status(isClientError ? 400 : 500).json({ ok: false, error: error.message });
    }
  });

  app.post('/upload', async (req, res) => {
    try {
      validateSketchPayload(req.body, true);
      const { sketch, fqbn, port } = req.body;
      const result = await services.uploadSketch({ sketch, fqbn, port });
      res.json({ ok: true, ...result });
    } catch (error) {
      const isClientError = /invalide|requis|volumineux/.test(error.message);
      res.status(isClientError ? 400 : 500).json({ ok: false, error: error.message });
    }
  });

  return app;
}
