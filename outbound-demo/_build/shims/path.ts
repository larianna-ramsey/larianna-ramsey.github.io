const path = {
  dirname: (p: string) => p.replace(/\/[^/]*$/, '') || '.',
  join: (...parts: string[]) => parts.join('/').replace(/\/+/g, '/'),
};
export default path;
export const { dirname, join } = path;
