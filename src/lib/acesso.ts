import type { Perfil } from './supabase/server';

export type Simulador = 'recria' | 'engorda';

/**
 * Regra de acesso a cada simulador.
 * Hoje: todo usuário cadastrado usa os dois (fase gratuita).
 * Quando a cobrança entrar, basta trocar a regra aqui — por exemplo,
 * exigir plano 'pago' (e não vencido) para um dos simuladores.
 */
export function podeAcessar(perfil: Perfil | null, _sim: Simulador): boolean {
  if (!perfil) return true; // perfil ainda sendo criado pelo gatilho do banco
  if (perfil.tipo === 'admin') return true;
  return true;
}
