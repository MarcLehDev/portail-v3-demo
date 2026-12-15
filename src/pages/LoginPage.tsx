import type { JSX } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useSearchParams } from 'react-router';
import { BASE_URL } from '../app/basePath';
import { Logo } from '../components/Logo';
import { useSignIn } from '../api/session';
import { loginSchema, type LoginValues } from './loginSchema';

const DEFAULT_VALUES: LoginValues = { password: '', code: '', trustedDevice: false };

/** The form's state and its submit handler: validates, signs in, then opens the page the API names. */
function useLoginForm(): { form: UseFormReturn<LoginValues>; submit: () => Promise<void>; refusal: string | null } {
  const navigate = useNavigate();
  const returnUrl: string | null = useSearchParams()[0].get('ReturnUrl');
  const signIn = useSignIn();
  const form = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: DEFAULT_VALUES });
  const submit = form.handleSubmit(async (_values: LoginValues): Promise<void> => {
    const redirectTo: string = await signIn.mutateAsync({ ..._values, ...(returnUrl ? { returnUrl } : {}) }).catch(() => '');
    if (redirectTo) await navigate(redirectTo);
  });
  return { form, submit, refusal: signIn.error?.message ?? null };
}

/** Sign-in screen: password, then a six-digit code or a recovery code; the box keeps the device signed in longer. */
export function LoginPage(): JSX.Element {
  const { form, submit, refusal } = useLoginForm();
  const errors = form.formState.errors;
  return (
    <main className="connexion" aria-label="Connexion">
      <a className="brand" href={BASE_URL}>
        <Logo />
        <span className="brand-name">PORTAIL-MLDEV</span>
      </a>
      <h1>Connexion</h1>
      {refusal && <p className="form-erreur" role="alert">{refusal}</p>}
      <form className="form-login" autoComplete="off" noValidate onSubmit={submit}>
        <label htmlFor="MotDePasse">Mot de passe</label>
        <input id="MotDePasse" type="password" autoComplete="current-password" maxLength={256} {...form.register('password')} />
        {errors.password && <span className="form-erreur">{errors.password.message}</span>}
        <label htmlFor="Code">Code d’authentification ou code de secours</label>
        <input id="Code" type="text" autoComplete="one-time-code" maxLength={256} {...form.register('code')} />
        {errors.code && <span className="form-erreur">{errors.code.message}</span>}
        <TrustedDeviceChoice register={form.register} />
        <button type="submit" className="btn" disabled={form.formState.isSubmitting}>Se connecter</button>
      </form>
    </main>
  );
}

function TrustedDeviceChoice({ register }: { register: UseFormReturn<LoginValues>['register'] }): JSX.Element {
  return (
    <label className="choix-confiance" htmlFor="Confiance">
      <input id="Confiance" type="checkbox" {...register('trustedDevice')} />
      <span>
        Rester connecté sur cet appareil
        <small>Sans la case : déconnexion après 20 h d’inactivité ou 24 h. Avec : 30 jours d’inactivité ou 90 jours au total.</small>
      </span>
    </label>
  );
}
