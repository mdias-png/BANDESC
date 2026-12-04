import { z } from 'zod';

export const CDU_MIN = 1;
export const CDU_MAX = 10000;

export const cduAmountSchema = z.preprocess(
  (value) => {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) return Number.NaN;
      return Number(trimmed);
    }
    return value;
  },
  z
    .number({
      error: 'Informe um valor numérico inteiro para CDU.',
    })
    .refine((val) => Number.isFinite(val) && Number.isInteger(val), {
      message: 'O valor em CDU deve ser um número inteiro (sem centavos).',
    })
    .min(CDU_MIN, {
      message: `O valor em CDU deve ser de pelo menos ${CDU_MIN} CDU.`,
    })
    .max(CDU_MAX, {
      message: `O valor em CDU não pode ultrapassar ${CDU_MAX.toLocaleString('pt-BR')} CDU por operação.`,
    })
);

export const optionalCduAmountSchema = z.preprocess(
  (value) => {
    if (value === '' || value === null || value === undefined) return 0;
    if (typeof value === 'string') return Number(value.trim());
    return value;
  },
  z
    .number({
      error: 'Informe um valor numérico inteiro para CDU.',
    })
    .refine((val) => Number.isFinite(val) && Number.isInteger(val), {
      message: 'O valor em CDU deve ser um número inteiro (sem centavos).',
    })
    .min(0, {
      message: 'O valor em CDU não pode ser negativo.',
    })
    .max(CDU_MAX, {
      message: `O valor em CDU não pode ultrapassar ${CDU_MAX.toLocaleString('pt-BR')} CDU.`,
    })
);

export const issueCreditSchema = z.object({
  eventId: z
    .string({ error: 'Preencha o ID único do evento.' })
    .trim()
    .min(1, 'Preencha o ID único do evento e o motivo da emissão.'),
  action: z
    .string({ error: 'Preencha o motivo da emissão.' })
    .trim()
    .min(1, 'Preencha o ID único do evento e o motivo da emissão.'),
  amount: cduAmountSchema,
});

export const createReserveSchema = z.object({
  goal: z
    .string({ error: 'Informe o nome da sua meta de reserva.' })
    .trim()
    .min(1, 'Informe o nome da sua meta de reserva.'),
  amount: cduAmountSchema,
});

export const createInitiativeGoalSchema = z.preprocess(
  (value) => (typeof value === 'string' ? Number(value.trim()) : value),
  z
    .number({ error: 'Informe uma meta inteira em CDU.' })
    .refine((val) => Number.isFinite(val) && Number.isInteger(val), {
      message: 'A meta de patrocínio deve ser um número inteiro em CDU.',
    })
    .min(60, 'A meta de patrocínio deve ficar entre 60 e 600 CDU.')
    .max(600, 'A meta de patrocínio deve ficar entre 60 e 600 CDU.')
);

/**
 * Valida URL de foto de perfil aceitando exclusivamente HTTPS.
 * Aceita vazio/null para remoção da foto.
 * @param {string | null | undefined} rawUrl
 * @returns {{ ok: true, value: string | null } | { ok: false, error: string }}
 */
export function validatePhotoUrl(rawUrl) {
  if (rawUrl === null || rawUrl === undefined) {
    return { ok: true, value: null };
  }

  const trimmed = String(rawUrl).trim();
  if (!trimmed) {
    return { ok: true, value: null };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return {
        ok: false,
        error: 'URL de imagem inválida: apenas links seguros com https:// são permitidos.',
      };
    }
    if (!parsed.hostname) {
      return {
        ok: false,
        error: 'Informe uma URL válida começando com https://.',
      };
    }
    return { ok: true, value: parsed.toString() };
  } catch {
    return {
      ok: false,
      error: 'Informe uma URL válida começando com https://.',
    };
  }
}

/**
 * Verifica rapidamente se uma URL de foto é segura para renderização em <img src>.
 * @param {string | null | undefined} rawUrl
 * @returns {boolean}
 */
export function isSafePhotoUrl(rawUrl) {
  if (!rawUrl || !String(rawUrl).trim()) return false;
  return validatePhotoUrl(rawUrl).ok;
}
