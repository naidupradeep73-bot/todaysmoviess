import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { CATALOG, PLATFORMS } from './src/data/catalog.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json());

  // API endpoints for multi-OTT catalog, search, and server mirrors
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, app: 'todaysmovie', platforms: PLATFORMS.length, titles: CATALOG.length });
  });

  app.get('/api/platforms', (_req, res) => {
    res.json({ platforms: PLATFORMS });
  });

  app.get('/api/catalog', (req, res) => {
    const platform = typeof req.query.platform === 'string' ? req.query.platform : 'All';
    const region = typeof req.query.region === 'string' ? req.query.region : 'All';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    let items = CATALOG;
    if (platform && platform !== 'All') {
      items = items.filter((item) => item.platform === platform);
    }
    if (region && region !== 'All') {
      items = items.filter((item) => item.region === region);
    }
    if (q) {
      items = items.filter((item) =>
        [item.title, item.platform, item.region, item.director, ...item.genres, ...item.languages, ...item.cast]
          .join(' ')
          .toLowerCase()
          .includes(q)
      );
    }

    res.json({ items, total: items.length });
  });

  app.get('/api/stream/:id', (req, res) => {
    const media = CATALOG.find((item) => item.id === req.params.id);
    if (!media) {
      res.status(404).json({ error: 'Title not found' });
      return;
    }
    res.json({
      id: media.id,
      title: media.title,
      platform: media.platform,
      servers: media.servers,
      subtitles: media.subtitles,
    });
  });

  app.get('/api/download-zip', (_req, res) => {
    const zipPath = path.resolve(__dirname, 'todaysmovie.zip');
    if (!fs.existsSync(zipPath)) {
      res.status(404).json({ error: 'Project archive not found' });
      return;
    }
    res.download(zipPath, 'todaysmovie.zip');
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`todaysmovie server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start todaysmovie server:', err);
  process.exit(1);
});
