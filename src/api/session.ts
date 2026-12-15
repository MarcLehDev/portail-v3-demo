import { useMutation, type UseMutationResult } from '@tanstack/react-query';
import { api } from './client';
import { CSRF_HEADER } from './antiforgery';
import type { components } from './schema';

/** Credentials of the sign-in form, as the API expects them. */
export type SignInInput = components['schemas']['SignInRequest'];

const TOO_MANY_ATTEMPTS: string = 'Trop de tentatives. Réessayez dans quelques minutes.';

/** A sign-in the API refused; the status tells why (401 wrong credentials, 423 locked, 429 rate limited). */
export class SignInError extends Error {
  public readonly status: number;

  public constructor(_status: number) {
    super(signInMessage(_status));
    this.status = _status;
  }
}

/** Text shown under the form for a refused sign-in. A 401 never says whether the password or the code was wrong. */
export function signInMessage(_status: number): string {
  if (_status === 401) return 'Identifiants ou code invalides.';
  if (_status === 423 || _status === 429) return TOO_MANY_ATTEMPTS;
  return 'Connexion impossible pour le moment. Réessayez dans un instant.';
}

/** Signs in and returns the local path to open next; throws a SignInError when the API refuses. */
export async function signIn(_input: SignInInput): Promise<string> {
  const result = await api.POST('/api/v1/session', { params: { header: CSRF_HEADER }, body: _input });
  if (!result.response.ok || !result.data) throw new SignInError(result.response.status);
  return result.data.redirectTo;
}

/** Mutation behind the sign-in form. */
export function useSignIn(): UseMutationResult<string, SignInError, SignInInput> {
  return useMutation<string, SignInError, SignInInput>({ mutationFn: signIn });
}
