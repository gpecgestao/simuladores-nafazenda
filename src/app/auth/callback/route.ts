import { NextResponse } from 'next/server';
import { criarClienteServidor } from '@/lib/supabase/server';
import { destinoSeguro } from '@/lib/destino-seguro';

// Link de confirmação de e-mail e de recuperação de senha caem aqui
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const destino = destinoSeguro(url.searchParams.get('next'));
  if (code) {
    const supabase = await criarClienteServidor();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(destino, url.origin));
  }
  return NextResponse.redirect(new URL('/login?erro=link', url.origin));
}
