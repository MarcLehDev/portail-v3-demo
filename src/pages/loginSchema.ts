import { z } from 'zod';

const TOTP_CODE: RegExp = /^\d{6}$/;
const RECOVERY_CODE: RegExp = /^[A-Za-z0-9]{10}$/;

/** True for a six-digit TOTP code or a ten-character recovery code; dashes and spaces are ignored, as the BFF ignores them. */
function isValidCode(_code: string): boolean {
  const compact: string = _code.replace(/[\s-]/g, '');
  return TOTP_CODE.test(compact) || RECOVERY_CODE.test(compact);
}

/**
 * Validation of the sign-in form, before anything leaves the browser (the BFF validates again).
 * Messages are shown under the field, in French.
 */
export const loginSchema = z.object({
  password: z.string().min(1, 'Saisissez votre mot de passe.'),
  code: z.string().refine(isValidCode, 'Saisissez le code à 6 chiffres ou un code de secours.'),
  trustedDevice: z.boolean(),
});

/** What the form holds once validated. */
export type LoginValues = z.infer<typeof loginSchema>;
