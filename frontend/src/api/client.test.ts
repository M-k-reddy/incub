import { ApiError, createApiClient } from './client';

const jsonResponse = (status: number, body?: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('createApiClient', () => {
  it('prefixes the base URL and sends JSON with the bearer token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { ok: true }));
    const api = createApiClient({ baseUrl: 'http://api.test/api', getToken: () => 'tkn', fetch: fetchMock });

    await api.post('/events/e1/book', { tickets: 2 });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://api.test/api/events/e1/book');
    expect(init.method).toBe('POST');
    expect(init.body).toBe(JSON.stringify({ tickets: 2 }));
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer tkn');
    expect(new Headers(init.headers).get('Content-Type')).toBe('application/json');
  });

  it('omits the Authorization header without a token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, {}));
    const api = createApiClient({ baseUrl: '', getToken: () => null, fetch: fetchMock });
    await api.get('/events');
    expect(new Headers(fetchMock.mock.calls[0][1].headers).has('Authorization')).toBe(false);
  });

  it('encodes query parameters and skips empty ones', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, {}));
    const api = createApiClient({ baseUrl: '', getToken: () => null, fetch: fetchMock });
    await api.get('/events/search', { name: 'jazz night', venue: '', category: undefined });
    expect(fetchMock.mock.calls[0][0]).toBe('/events/search?name=jazz+night');
  });

  it('returns undefined for 204 No Content', async () => {
    const api = createApiClient({ baseUrl: '', getToken: () => null, fetch: vi.fn().mockResolvedValue(new Response(null, { status: 204 })) });
    await expect(api.del('/events/e1')).resolves.toBeUndefined();
  });

  it('throws ApiError carrying the API error code and message', async () => {
    const body = { error: { code: 'SOLD_OUT', message: 'This event is sold out' } };
    const api = createApiClient({ baseUrl: '', getToken: () => null, fetch: vi.fn().mockResolvedValue(jsonResponse(409, body)) });

    const error = await api.post('/events/e1/book', { tickets: 1 }).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 409, code: 'SOLD_OUT', message: 'This event is sold out' });
  });

  it('calls onUnauthorized on 401 so the session can be cleared', async () => {
    const onUnauthorized = vi.fn();
    const body = { error: { code: 'UNAUTHORIZED', message: 'Token expired' } };
    const api = createApiClient({ baseUrl: '', getToken: () => 't', onUnauthorized, fetch: vi.fn().mockResolvedValue(jsonResponse(401, body)) });
    await expect(api.get('/bookings/me')).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('turns a network failure into a friendly ApiError', async () => {
    const api = createApiClient({ baseUrl: '', getToken: () => null, fetch: vi.fn().mockRejectedValue(new TypeError('Failed to fetch')) });
    await expect(api.get('/events')).rejects.toMatchObject({ code: 'NETWORK_ERROR', status: 0 });
  });
});
