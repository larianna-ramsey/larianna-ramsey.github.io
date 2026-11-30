/**
 * A tiny stand-in for Express that runs in the browser.
 * It supports exactly what OutBound's backend/src/app.ts uses: get/post/put/delete/use,
 * ":param" routes, middleware with next(err), error handlers, and the req/res helpers below.
 */
type Next = (err?: unknown) => void;
type Fn = (req: any, res: any, next: Next) => unknown;
interface Layer { method: string | null; match: ((path: string) => Record<string, string> | null) | null; fns: Fn[] }

export interface DemoResponse { status: number; headers: Record<string, string>; body: string }

function compile(path: string | RegExp): (p: string) => Record<string, string> | null {
  if (path instanceof RegExp) return (p) => (path.test(p) ? {} : null);
  const keys: string[] = [];
  const src = path
    .replace(/[.+*?^${}()|[\]\\]/g, '\\$&')
    .replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; });
  const re = new RegExp(`^${src}/?$`);
  return (p) => {
    const m = re.exec(p);
    if (!m) return null;
    const params: Record<string, string> = {};
    keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
    return params;
  };
}

class App {
  private layers: Layer[] = [];
  private errorFns: Fn[] = [];
  private add(method: string | null, path: string | RegExp | null, fns: Fn[]) {
    this.layers.push({ method, match: path === null ? null : compile(path), fns });
    return this;
  }
  use(...fns: any[]) {
    for (const fn of fns) {
      if (typeof fn !== 'function') continue;
      if (fn.length === 4) this.errorFns.push((err: any, req: any, res: any, next: any) => fn(err, req, res, next));
      else this.add(null, null, [fn]);
    }
    return this;
  }
  get(path: string | RegExp, ...fns: Fn[]) { return this.add('GET', path, fns); }
  post(path: string | RegExp, ...fns: Fn[]) { return this.add('POST', path, fns); }
  put(path: string | RegExp, ...fns: Fn[]) { return this.add('PUT', path, fns); }
  patch(path: string | RegExp, ...fns: Fn[]) { return this.add('PATCH', path, fns); }
  delete(path: string | RegExp, ...fns: Fn[]) { return this.add('DELETE', path, fns); }
  listen() { return this; }

  /** Run one request through the app. */
  handle(method: string, url: string, headers: Record<string, string>, body: unknown): Promise<DemoResponse> {
    const u = new URL(url, 'http://demo.local');
    const lower: Record<string, string> = {};
    for (const [k, v] of Object.entries(headers)) lower[k.toLowerCase()] = v;
    return new Promise((resolve) => {
      const out: DemoResponse = { status: 200, headers: {}, body: '' };
      const res: any = {
        headersSent: false,
        status(c: number) { out.status = c; return res; },
        set(k: string, v: string) { out.headers[k.toLowerCase()] = v; return res; },
        type(t: string) { out.headers['content-type'] = t.includes('/') ? t : `text/${t}`; return res; },
        attachment() { return res; },
        json(o: unknown) { out.headers['content-type'] ??= 'application/json'; return res.send(JSON.stringify(o)); },
        send(b: unknown) { out.body = typeof b === 'string' ? b : JSON.stringify(b); return res.end(); },
        redirect(code: number, loc: string) { out.status = code; out.headers.location = loc; return res.end(); },
        end() { if (!res.headersSent) { res.headersSent = true; resolve(out); } return res; },
      };
      const req: any = {
        method, url: u.pathname + u.search, path: u.pathname, params: {},
        query: Object.fromEntries(u.searchParams), body, headers: lower,
        header: (n: string) => lower[n.toLowerCase()], get: (n: string) => lower[n.toLowerCase()],
      };
      const queue: { fn: Fn; params: Record<string, string> }[] = [];
      for (const l of this.layers) {
        if (l.method && l.method !== method) continue;
        const params = l.match ? l.match(u.pathname) : {};
        if (!params) continue;
        for (const fn of l.fns) queue.push({ fn, params });
      }
      let i = 0, errorIndex = 0;
      const fail = (err: unknown) => {
        const fn = this.errorFns[errorIndex++];
        if (!fn) { console.error(err); res.status(500).json({ error: 'Something went wrong' }); return; }
        try { fn(err, req, res, fail); } catch (e) { fail(e); }
      };
      const next: Next = (err) => {
        if (res.headersSent) return;
        if (err) return fail(err);
        const step = queue[i++];
        if (!step) { res.status(404).json({ error: 'Not found' }); return; }
        req.params = step.params;
        try {
          const r = step.fn(req, res, next);
          if (r && typeof (r as Promise<unknown>).catch === 'function') (r as Promise<unknown>).catch(fail);
        } catch (e) { fail(e); }
      };
      next();
    });
  }
}

function express() { return new App(); }
express.json = () => (_req: unknown, _res: unknown, next: Next) => next();
express.static = () => (_req: unknown, _res: unknown, next: Next) => next();
export default express;
export type Request = any;
export type Response = any;
export type NextFunction = Next;
export type Express = App;
