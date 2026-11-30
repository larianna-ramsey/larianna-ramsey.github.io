// The backend's JSON-file database, saved to this visitor's localStorage instead of disk.
const KEY = (p: string) => `outbound-demo:${p}`;
const fs = {
  existsSync: (p: string) => localStorage.getItem(KEY(p)) !== null,
  readFileSync: (p: string) => { const v = localStorage.getItem(KEY(p)); if (v === null) throw new Error(`No file ${p}`); return v; },
  writeFileSync: (p: string, data: string) => { try { localStorage.setItem(KEY(p), data); } catch { /* storage full or blocked: keep going in memory */ } },
  renameSync: (from: string, to: string) => {
    const v = localStorage.getItem(KEY(from));
    if (v !== null) { try { localStorage.setItem(KEY(to), v); } catch { /* ignore */ } localStorage.removeItem(KEY(from)); }
  },
  mkdirSync: () => undefined,
};
export default fs;
