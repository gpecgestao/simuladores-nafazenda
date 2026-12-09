import { NextResponse } from 'next/server';
import { usuarioAtual } from './supabase/server';
import { podeAcessar, type Simulador } from './acesso';
import * as sims from './simuladores.generated';
import { META_PIXEL_HTML } from './pixel';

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
.nf-barra a.nf-voltar{color:#fff;font-weight:600;padding:6px 4px;border-radius:0;opacity:.9}.nf-barra a.nf-voltar:hover{background:none;opacity:1;text-decoration:underline;text-underline-offset:4px}
@media (max-width:600px){.nf-barra a.nf-voltar{font-size:13px;padding:5px 12px;border:1px solid rgba(255,255,255,.6);border-radius:999px;opacity:1}.nf-barra a.nf-voltar:hover{text-decoration:none;background:rgba(255,255,255,.1)}.nf-barra .nf-longo{display:none}}
.nf-barra .nf-marca{padding:2px 6px}.nf-barra .nf-marca:hover{background:none}
.nf-barra .nf-dir{display:flex;align-items:center;gap:6px}.nf-barra .nf-nome{opacity:.75;font-weight:500}
@media (max-width:600px){.nf-barra .nf-nome{display:none}}
</style>
<nav class="nf-barra" aria-label="Navegação do sistema">
  <a href="/" class="nf-voltar">← Voltar<span class="nf-longo"> aos simuladores</span></a>
  <a href="/" class="nf-marca" aria-label="NaFazenda.com — início"><img src="/logo-nafazenda.webp" alt="NaFazenda.com" height="30" style="height:30px;width:auto;display:block"></a>
  <span class="nf-dir"><span class="nf-nome">${nomeUsuario}</span>
    <form method="post" action="/auth/sair" style="margin:0"><button type="submit">Sair</button></form></span>
</nav>
<script>window.__SIM_USER=${JSON.stringify(atual.user.id)};window.__SIM_NOME=${JSON.stringify(atual.perfil?.nome || atual.user.email || '').replace(/</g, '\\u003c')};</script>`;

  const html = sims[nome]
    .replace('</head>', '<link rel="icon" href="/favicon.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">' + META_PIXEL_HTML + '</head>')
    .replace('<body>', '<body>' + barra);
  return new NextResponse(html, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-store' },
  });
}
