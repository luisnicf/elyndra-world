/**
 * Resolves a public asset path cleanly across:
 * - Local Vite dev server (BASE_URL = "/")
 * - GitHub Pages project subpath (BASE_URL = "/elyndra-world/")
 * - Capacitor Android WebView (BASE_URL = "./")
 */
export function assetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  const rawBase =
    (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || './';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  return `${normalizedBase}${clean}`;
}
