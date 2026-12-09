import type { Perfil } from './supabase/server';

export type Simulador = 'recria' | 'engorda';

const futuro = (d: string | null) => !d || new Date(d).getTime() > Date.now();

/** Assinatura paga e dentro da validade. */
export function assinaturaAtiva(perfil: Perfil | null): boolean {
  return !!perfil && perfil.plano === 'pago' && futuro(perfil.plano_expira_em);
}

/** Acesso gratuito (cadastro com palavra-chave) dentro do prazo de 3 ou 12 meses. */
export function gratuitoAtivo(perfil: Perfil | null): boolean {
  return !!perfil && perfil.acesso_gratuito && futuro(perfil.acesso_gratuito_ate);
}

/**
 * Regra de acesso aos simuladores:
 * - admin: sempre;
 * - cadastro com palavra-chave: gratuito por 3 ou 12 meses (perfis.acesso_gratuito_ate);
 * - assinatura ativa (Lastlink ou liberação manual no painel).
 */
export function podeAcessar(perfil: Perfil | null, _sim?: Simulador): boolean {
  if (!perfil) return false;
  if (perfil.tipo === 'admin') return true;
  return gratuitoAtivo(perfil) || assinaturaAtiva(perfil);
}

export type SituacaoAcesso =
  | { acesso: true; gratuitoTerminaEm: string | null }
  | { acesso: false; motivo: 'gratuito_vencido' | 'assinatura_vencida' | 'sem_assinatura'; terminouEm: string | null };

/** Situação para a tela inicial: libera, avisa que o gratuito está acabando ou pede a renovação. */
export function situacaoAcesso(perfil: Perfil | null): SituacaoAcesso {
  if (perfil && podeAcessar(perfil)) {
    const soGratuito = perfil.tipo !== 'admin' && gratuitoAtivo(perfil) && !assinaturaAtiva(perfil);
    return { acesso: true, gratuitoTerminaEm: soGratuito ? perfil.acesso_gratuito_ate : null };
  }
  if (perfil?.acesso_gratuito && perfil.acesso_gratuito_ate) {
    const pago = perfil.plano_expira_em && perfil.plano_expira_em > perfil.acesso_gratuito_ate;
    return pago
      ? { acesso: false, motivo: 'assinatura_vencida', terminouEm: perfil.plano_expira_em }
      : { acesso: false, motivo: 'gratuito_vencido', terminouEm: perfil.acesso_gratuito_ate };
  }
  if (perfil?.plano_expira_em) return { acesso: false, motivo: 'assinatura_vencida', terminouEm: perfil.plano_expira_em };
  return { acesso: false, motivo: 'sem_assinatura', terminouEm: null };
}
