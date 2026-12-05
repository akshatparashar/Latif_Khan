import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Dev only: run the Vercel functions in /api through Vite, so `npm run dev`
// serves the whole site + backend. Production runs them on Vercel.
function vercelApi(): Plugin {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        if (!url.pathname.startsWith('/api/')) return next();
        const name = url.pathname.slice(5).replace(/[^a-z-]/g, '');
        try {
          const mod = await server.ssrLoadModule(`/api/${name}.ts`);
          let raw = '';
          for await (const chunk of req) raw += chunk;
          const vreq = Object.assign(req, {
            body: raw && (req.headers['content-type'] ?? '').includes('json') ? JSON.parse(raw) : {},
            query: Object.fromEntries(url.searchParams),
          });
          const vres = Object.assign(res, {
            status(code: number) { res.statusCode = code; return vres; },
            json(data: unknown) { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); return vres; },
          });
          await mod.default(vreq, vres);
        } catch (err) {
          console.error(err);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'Local API error' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Let the local /api functions read .env / .env.local (ADMIN_PASSWORD etc.), like Vercel does.
  for (const [k, v] of Object.entries(loadEnv(mode, process.cwd(), ''))) process.env[k] ??= v;
  return {
    plugins: [react(), vercelApi()],
    server: { port: 3000 },
  };
});
