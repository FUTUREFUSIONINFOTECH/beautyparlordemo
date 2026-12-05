/**
 * Set VITE_API_BASE_URL to the deployed Express API origin in the hosting
 * environment (for example: https://your-api.example.com).
 * Leave it empty for local development when Vite proxies /api to Express.
 */
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || ''
).replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath;
}

export async function readApiResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === 'object' && payload && 'error' in payload
        ? String((payload as {error: unknown}).error)
        : typeof payload === 'string' && payload
          ? payload
          : `API request failed (${response.status} ${response.statusText})`;
    throw new Error(message);
  }

  return payload as T;
}
