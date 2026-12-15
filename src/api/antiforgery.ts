import type { Middleware } from 'openapi-fetch';

const TOKEN_PATH: string = '/api/v1/antiforgery';
const SESSION_PATH: string = '/api/v1/session';
const TOKEN_HEADER: string = 'X-CSRF-TOKEN';
const STALE_TOKEN_TYPE: string = 'urn:portail:antiforgery';

/**
 * The contract lists X-CSRF-TOKEN as a header of every write, so the typed client asks for it at each call site.
 * Pass this value as `params.header`: the middleware replaces it with the real token.
 */
export const CSRF_HEADER: { 'X-CSRF-TOKEN': string } = { 'X-CSRF-TOKEN': '' };

/**
 * Middleware of the API client: puts the antiforgery token on every write, silently.
 * The token is fetched once and kept; a write refused for a stale token is sent again once with a new one, and the user sees nothing.
 * The BFF binds the token to the identity, so signing in or out drops the kept token.
 */
export function antiforgeryMiddleware(): Middleware {
  let token: Promise<string> | null = null;
  const copies: WeakMap<Request, Request> = new WeakMap();
  const current = (): Promise<string> => (token ??= fetchToken());
  const sendAgain = async (_copy: Request): Promise<Response> => {
    token = null;
    _copy.headers.set(TOKEN_HEADER, await current());
    return globalThis.fetch(_copy);
  };
  return {
    async onRequest({ request }): Promise<Request | undefined> {
      if (!isWrite(request)) return undefined;
      copies.set(request, request.clone());
      request.headers.set(TOKEN_HEADER, await current());
      return request;
    },
    async onResponse({ request, response }): Promise<Response | undefined> {
      const copy: Request | undefined = copies.get(request);
      if (!copy) return undefined;
      const answer: Response = (await isStaleToken(response)) ? await sendAgain(copy) : response;
      if (answer.ok && changesSession(request)) token = null;
      return answer === response ? undefined : answer;
    },
  };
}

function isWrite(_request: Request): boolean {
  return !['GET', 'HEAD', 'OPTIONS'].includes(_request.method);
}

function changesSession(_request: Request): boolean {
  return new URL(_request.url).pathname === SESSION_PATH && _request.method !== 'GET';
}

async function fetchToken(): Promise<string> {
  const response: Response = await globalThis.fetch(new Request(new URL(TOKEN_PATH, window.location.origin), { credentials: 'same-origin' }));
  if (!response.ok) throw new Error(`Jeton antiforgery indisponible (${response.status}).`);
  return ((await response.json()) as { token: string }).token;
}

/** True for the BFF's 403 problem that names a missing or stale token; any other refusal is left alone. */
async function isStaleToken(_response: Response): Promise<boolean> {
  if (_response.status !== 403) return false;
  const problem: { type?: string } | null = await _response.clone().json().catch(() => null);
  return problem?.type === STALE_TOKEN_TYPE;
}
