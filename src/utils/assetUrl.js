/**
 * Resolve a public asset path against Vite's configured base URL
 * so assets load at root ('/') and under subpath deployments ('/Razo_webpage/').
 */
export function assetUrl(path) {
  if (!path || /^(?:[a-z]+:)?\/\//i.test(path) || path.startsWith('data:')) {
    return path;
  }

  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;

  if (normalizedBase !== '/' && normalizedPath.startsWith(normalizedBase.slice(1))) {
    return `/${normalizedPath}`;
  }

  return `${normalizedBase}${normalizedPath}`;
}
