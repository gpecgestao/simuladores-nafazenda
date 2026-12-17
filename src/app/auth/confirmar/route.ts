import { NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { criarClienteServidor } from '@/lib/supabase/server';

// Links dos e-mails de convite e de nova senha caem aqui (?token_hash=...&type=invite|recovery).
// Funciona tanto para o pedido feito pela própria pessoa quanto para o envio pelo painel admin.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const tokenHash = url.searchParams.get('token_hash');
  const tipo = url.searchParams.get('type') as EmailOtpType | null;
  const next = url.searchParams.get('next');

  if (tokenHash && tipo) {
    const supabase = await criarClienteServidor();
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: tipo });
    if (!error) {
      const padrao = tipo === 'invite' ? '/redefinir-senha?novo=1' : tipo === 'recovery' ? '/redefinir-senha' : '/';
      const destino = next && next.startsWith('/') && !next.startsWith('//') ? next : padrao;
      return NextResponse.redirect(new URL(destino, url.origin));
    }
  }
  return NextResponse.redirect(new URL('/login?erro=link', url.origin));
}
