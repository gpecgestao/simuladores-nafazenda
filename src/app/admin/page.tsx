import { redirect } from 'next/navigation';
import { usuarioAtual } from '@/lib/supabase/server';
import { Painel } from './painel';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Painel de assinaturas · Simuladores NaFazenda', robots: { index: false } };

export default async function PaginaAdmin() {
  const atual = await usuarioAtual();
  if (!atual) redirect('/login?voltar=/admin');
  if (atual.perfil?.tipo !== 'admin') redirect('/');
  const nome = atual.perfil?.nome || atual.user.email || '';
  return <Painel nome={nome} />;
}
