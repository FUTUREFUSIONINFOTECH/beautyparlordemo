const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || ''
).replace(/\/+$/, '');

export function resolveImageUrl(value?: string | null): string {
  if (!value) return '';

  const raw = value.trim();

  if (!raw) return '';

  // External URLs, Base64 and Blob URLs
  if (/^(https?:)?\/\//i.test(raw) || /^(data|blob):/i.test(raw)) {
    return raw;
  }

  // Remove leading slash
  const relativePath = raw.replace(/^\/+/, '');

  // Use backend for uploaded images/API assets
  if (API_BASE_URL) {
    return `${API_BASE_URL}/${relativePath}`;
  }

  return `/${relativePath}`;
}