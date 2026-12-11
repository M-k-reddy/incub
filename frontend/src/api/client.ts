/** Mirrors the backend's error envelope: { error: { code, message } }. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Query = Record<string, string | number | undefined | null>;

export type ApiClientOptions = {
  baseUrl: string;
  getToken: () => string | null;
  /** Called on any 401 so the app can drop an expired session. */
  onUnauthorized?: () => void;
  fetch?: typeof fetch;
};

export type ApiClient = ReturnType<typeof createApiClient>;

function toQueryString(query?: Query): string {
  if (!query) return '';
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

/** Thin fetch wrapper: one place for base URL, auth header, JSON and error mapping. */
export function createApiClient({ baseUrl, getToken, onUnauthorized, fetch: fetchImpl = fetch }: ApiClientOptions) {
  async function request<T>(method: string, path: string, body?: unknown, query?: Query): Promise<T> {
    const headers = new Headers({ Accept: 'application/json' });
    if (body !== undefined) headers.set('Content-Type', 'application/json');
    const token = getToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);

    let response: Response;
    try {
      response = await fetchImpl(`${baseUrl}${path}${toQueryString(query)}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new ApiError(0, 'NETWORK_ERROR', "Can't reach the server. Check that the API is running.");
    }

    if (response.status === 204) return undefined as T;
    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      if (response.status === 401) onUnauthorized?.();
      const code = payload?.error?.code ?? 'UNKNOWN_ERROR';
      const message = payload?.error?.message ?? `Request failed (${response.status})`;
      throw new ApiError(response.status, code, message);
    }
    return payload as T;
  }

  return {
    get: <T>(path: string, query?: Query) => request<T>('GET', path, undefined, query),
    post: <T>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
    put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
    del: <T = void>(path: string) => request<T>('DELETE', path),
  };
}
