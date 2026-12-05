import {API_BASE_URL} from './api';

// Vite rewrites these imported files to their final hashed production URLs.
// This keeps local generated images working after deployment under /beautyparlordemo/.
const bundledImages = import.meta.glob('../assets/images/*', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const bundledImageByName = new Map(
  Object.entries(bundledImages).map(([path, url]) => [
    path.split('/').pop()?.toLowerCase() || '',
    url,
  ]),
);

export function resolveImageUrl(value?: string | null): string | undefined {
  if (!value) return undefined;
  const raw = value.trim();
  if (!raw) return undefined;

  // Keep absolute, data and blob URLs unchanged.
  if (/^(https?:)?\\/\\//i.test(raw) || /^(data|blob):/i.test(raw)) return raw;

  // Resolve source image paths against Vite's bundled assets. This covers
  // legacy values such as /src/assets/images/product.jpg returned by the API.
  const withoutQuery = raw.split(/[?#]/, 1)[0];
  const filename = decodeURIComponent(withoutQuery.split('/').pop() || '').toLowerCase();
  const bundled = bundledImageByName.get(filename);
  if (bundled) return bundled;

  // Uploaded images (e.g. /uploads/products/abc.jpg) must be served by Express.
  const normalized = raw.startsWith('/') ? raw : `/${raw}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalized}` : normalized;
}
