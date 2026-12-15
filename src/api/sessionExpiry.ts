import type { Middleware } from 'openapi-fetch';

const SESSION_PATH: string = '/api/v1/session';

/**
 * Middleware of the API client: any 401 means the session is over, wherever the call comes from (a read, a write, a refresh).
 * The 401 of a sign-in attempt is not that: it is a wrong password, and the form shows it.
 */
export function sessionExpiryMiddleware(_onExpired: () => void): Middleware {
  return {
    onResponse({ request, response }): undefined {
      if (response.status === 401 && !isSignInAttempt(request)) _onExpired();
      return undefined;
    },
  };
}

function isSignInAttempt(_request: Request): boolean {
  return _request.method === 'POST' && new URL(_request.url).pathname === SESSION_PATH;
}
