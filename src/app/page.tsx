import { redirect } from 'next/navigation';
import { usuarioAtual } from '@/lib/supabase/server';
import { podeAcessar } from '@/lib/acesso';
import { Inicio } from './inicio';

export const dynamic = 'force-dynamic';

export default async function PaginaInicial() {
  const atual = await usuarioAtual();
  if (!atual) redirect('/login');
  const nome = atual.perfil?.nome || (atual.user.user_metadata?.nome as string) || atual.user.email || '';
  const acesso = podeAcessar(atual.perfil);
  // se já foi assinante, mostra quando o acesso terminou
  const expirouEm = !acesso && atual.perfil?.plano_expira_em ? atual.perfil.plano_expira_em : null;
  return (
    <Inicio
      nome={nome}
      email={atual.user.email ?? ''}
      ehAdmin={atual.perfil?.tipo === 'admin'}
      acesso={acesso}
      expirouEm={expirouEm}
    />
  );
}
