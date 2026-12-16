import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createGameRouter } from './server/routes/gameRoutes';
import { isSupabaseConfigured } from './server/supabase';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const isProd =
    process.env.NODE_ENV === 'production' || process.argv.includes('--prod');
  const port = Number(process.env.PORT || 3000);

  app.use(express.json({ limit: '1mb' }));

  // Mount backend API routes
  app.use('/api', createGameRouter());

  if (!isProd) {
    // Development mode: attach Vite middleware so frontend & backend share one port
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production mode: serve built static bundle from dist/
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtml = path.join(distDir, 'index.html');

    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res
          .status(500)
          .send('dist/index.html not found. Run "npm run build" first.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    const dbStatus = isSupabaseConfigured()
      ? 'Supabase configured'
      : 'Supabase NOT configured (set SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY in .env)';
    console.log(
      `[丸丸大排檔] Full-stack server running at http://localhost:${port} (${
        isProd ? 'production' : 'development'
      }) | ${dbStatus}`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
