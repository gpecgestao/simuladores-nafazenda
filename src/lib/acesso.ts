import type { Perfil } from './supabase/server';

export type Simulador = 'recria' | 'engorda';

/** Assinatura paga e dentro da validade. */
export function assinaturaAtiva(perfil: Perfil | null): boolean {
  if (!perfil || perfil.plano !== 'pago') return false;
  return !perfil.plano_expira_em || new Date(perfil.plano_expira_em).getTime() > Date.now();
}

/**
 * Regra de acesso aos simuladores (desde 09/12/2026):
 * - admin: sempre;
 * - quem se cadastrou com palavra-chave: acesso gratuito;
 * - os demais: precisam de assinatura ativa (Lastlink ou liberação manual no painel).
 */
export function podeAcessar(perfil: Perfil | null, _sim?: Simulador): boolean {
  if (!perfil) return false;
  if (perfil.tipo === 'admin') return true;
  if (perfil.acesso_gratuito) return true;
  return assinaturaAtiva(perfil);
}
