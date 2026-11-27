import { NextResponse } from 'next/server';
import { usuarioAtual } from './supabase/server';
import { podeAcessar, type Simulador } from './acesso';
import * as sims from './simuladores.generated';

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Devolve o HTML do simulador só para usuários logados, com a barra do sistema no topo. */
export async function servirSimulador(nome: Simulador, origem: string) {
  const atual = await usuarioAtual();
  if (!atual) return NextResponse.redirect(new URL(`/login?voltar=/${nome}`, origem));
  if (!podeAcessar(atual.perfil, nome)) return NextResponse.redirect(new URL('/?bloqueado=' + nome, origem));

  const nomeUsuario = esc(atual.perfil?.nome || atual.user.email || '');
  const barra = `
<style>
.nf-barra{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:12px;justify-content:space-between;
  padding:10px 20px;background:#003d17;color:#fff;font:600 14px 'Montserrat',Arial,sans-serif;border-bottom:1px solid rgba(255,255,255,.08)}
.nf-barra a,.nf-barra button{color:#fff;text-decoration:none;font:inherit;background:none;border:0;cursor:pointer;padding:6px 10px;border-radius:999px}
.nf-barra a:hover,.nf-barra button:hover{background:rgba(255,255,255,.1)}
.nf-barra .nf-marca{font-weight:800;letter-spacing:.02em}.nf-barra .nf-marca b{color:#86e321}
.nf-barra .nf-dir{display:flex;align-items:center;gap:6px}.nf-barra .nf-nome{opacity:.75;font-weight:500}
@media (max-width:600px){.nf-barra .nf-nome{display:none}}
</style>
<nav class="nf-barra" aria-label="Navegação do sistema">
  <a href="/">← Início</a>
  <span class="nf-marca">NaFazenda<b>.com</b></span>
  <span class="nf-dir"><span class="nf-nome">${nomeUsuario}</span>
    <form method="post" action="/auth/sair" style="margin:0"><button type="submit">Sair</button></form></span>
</nav>
<script>window.__SIM_USER=${JSON.stringify(atual.user.id)};</script>`;

  const html = sims[nome].replace('<body>', '<body>' + barra);
  return new NextResponse(html, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-store' },
  });
}
