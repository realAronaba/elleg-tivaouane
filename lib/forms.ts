import { z } from 'zod';

export type FormState = {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: Record<string, string>;
  data?: Record<string, string>;
};

export function fail(error: z.ZodError): FormState {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return { status: 'error', message: 'Merci de corriger les points suivants :', fieldErrors };
}

export const txt = (min: number, max: number, label: string) =>
  z
    .string({ error: `${label} est obligatoire.` })
    .trim()
    .min(min, min <= 1 ? `${label} est obligatoire.` : `${label} : au moins ${min} caractères.`)
    .max(max, `${label} : ${max} caractères maximum.`);

export const optTxt = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} : ${max} caractères maximum.`)
    .optional()
    .transform((v) => (v ? v : null));

export const charte = z.literal('on', { error: 'Vous devez accepter la charte de participation.' });

export function formObject(fd: FormData): Record<string, string> {
  const o: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === 'string' && !k.startsWith('$')) o[k] = v;
  return o;
}
