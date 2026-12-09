import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function criarClienteServidor() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (lista) => {
          try {
            lista.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // chamado de um Server Component: o middleware cuida de renovar a sessão
          }
        },
      },
    },
  );
}

export type Perfil = {
  id: string;
  nome: string | null;
  email: string | null;
  tipo: 'aluno' | 'cliente' | 'admin';
  plano: 'gratuito' | 'pago';
  plano_expira_em: string | null;
  acesso_gratuito: boolean;
  acesso_gratuito_ate: string | null;
};

/** Usuário logado + perfil (ou null se não houver sessão). */
export async function usuarioAtual() {
  const supabase = await criarClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: perfil } = await supabase.from('perfis').select('*').eq('id', user.id).maybeSingle();
  return { user, perfil: (perfil as Perfil | null) };
}
