/**
 * OutBound portfolio demo: runs the app's own backend (backend/src/app.ts) inside the
 * browser and answers the frontend's /api requests from it, so no server is needed.
 * Each visitor's data is saved in their own browser (localStorage).
 */
import { Buffer } from 'buffer';
(globalThis as any).Buffer ??= Buffer;

async function start() {
  const [{ createApp }, { Db }] = await Promise.all([import('@backend/app.js'), import('@backend/db.js')]);
  const db = new Db('db.json');
  const app: any = createApp(db, { live: null, images: null });
  const realFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const path = url.startsWith(location.origin) ? url.slice(location.origin.length) : url;
    if (!path.startsWith('/api/')) return realFetch(input, init);
    const headers: Record<string, string> = {};
    new Headers(init.headers).forEach((v, k) => { headers[k] = v; });
    let body: unknown;
    if (typeof init.body === 'string') { try { body = JSON.parse(init.body); } catch { body = init.body; } }
    const out = await app.handle((init.method ?? 'GET').toUpperCase(), path, headers, body);
    if (out.status >= 300 && out.status < 400) return realFetch(out.headers.location ?? '', {});
    return new Response(out.status === 204 ? null : out.body, { status: out.status, headers: out.headers });
  };

  // Images that point at the API (photos) have nothing to show in the demo
  await import('@frontend/main.tsx');
}
start();
