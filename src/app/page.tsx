import { redirect } from 'next/navigation';
import { usuarioAtual } from '@/lib/supabase/server';
import { situacaoAcesso } from '@/lib/acesso';
import { Inicio } from './inicio';

export const dynamic = 'force-dynamic';

export default async function PaginaInicial() {
  const atual = await usuarioAtual();
  if (!atual) redirect('/login');
  const nome = atual.perfil?.nome || (atual.user.user_metadata?.nome as string) || atual.user.email || '';
  return (
    <Inicio
      nome={nome}
      email={atual.user.email ?? ''}
      ehAdmin={atual.perfil?.tipo === 'admin'}
      situacao={situacaoAcesso(atual.perfil)}
    />
  );
}
