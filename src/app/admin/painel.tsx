'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { criarClienteNavegador } from '@/lib/supabase/client';
import { Marca } from '../marca';

type Assinante = {
  email: string;
  nome: string | null;
  telefone: string | null;
  tem_conta: boolean;
  conta_confirmada: boolean;
  ultimo_login: string | null;
  status: 'ativa' | 'cancelada' | 'expirada' | 'reembolsada' | 'estornada' | 'gratuito' | 'gratuito_vencido';
  plano: 'gratuito' | 'pago';
  acesso_ate: string | null;
  ultimo_pagamento_em: string | null;
  ultimo_evento: string | null;
  ultimo_evento_em: string | null;
  plano_nome: string | null;
  recorrencia_meses: number | null;
  origem: 'lastlink' | 'manual' | 'palavra-chave';
  desde: string | null;
};

type Resumo = {
  ativos: number;
  cancelados_com_acesso: number;
  sem_acesso: number;
  sem_conta: number;
  gratuitos_ativos: number;
  gratuitos_vencem_30d: number;
  gratuitos_vencidos: number;
  novos_30d: number;
  renovacoes_30d: number;
  cancelamentos_30d: number;
  reembolsos_30d: number;
  receita_30d: number;
};

type Evento = {
  evento: string;
  resultado: string | null;
  is_test: boolean;
  recebido_em: string;
  valor: number | null;
  detalhe: string | null;
};

type Filtro = 'todos' | 'ativos' | 'gratuitos' | 'vencendo' | 'cancelados' | 'sem_acesso' | 'sem_conta';

const NOMES_EVENTO: Record<string, string> = {
  Purchase_Order_Confirmed: 'Compra confirmada',
  Recurrent_Payment: 'Renovação paga',
  Subscription_Canceled: 'Assinatura cancelada',
  Subscription_Expired: 'Assinatura expirada',
  Subscription_Renewal_Pending: 'Renovação pendente',
  Payment_Refund: 'Reembolso',
  Payment_Chargeback: 'Estorno',
  Refund_Requested: 'Reembolso solicitado',
  Refund_Period_Over: 'Fim do prazo de reembolso',
  Product_Access_Started: 'Acesso iniciado',
  Product_Access_Ended: 'Acesso encerrado',
  Subscription_Product_Access: 'Acesso alterado',
  Purchase_Request_Confirmed: 'Fatura criada',
  Purchase_Request_Expired: 'Pedido expirado',
  Purchase_Request_Canceled: 'Pedido cancelado',
  Abandoned_Cart: 'Carrinho abandonado',
  Painel_Liberar: 'Liberado no painel',
  Painel_Bloquear: 'Bloqueado no painel',
  Painel_Email: 'E-mail de acesso enviado',
  'Cadastro com palavra-chave': 'Cadastro com palavra-chave',
  'Liberado no painel': 'Liberado no painel',
  'Bloqueado no painel': 'Bloqueado no painel',
};

const nomeEvento = (e: string | null) => (e ? NOMES_EVENTO[e] ?? e : '—');

const data = (s: string | null) => {
  if (!s) return '—';
  const d = new Date(s);
  if (d.getFullYear() > 2100) return 'Sem prazo';
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};
const dataHora = (s: string | null) =>
  s ? new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
const reais = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const temAcesso = (a: Assinante) => a.status === 'ativa' || a.status === 'cancelada' || a.status === 'gratuito';
const venceEm30 = (a: Assinante) => a.status === 'gratuito' && !!a.acesso_ate
  && new Date(a.acesso_ate).getTime() - Date.now() <= 30 * 86400000;
const ORIGEM: Record<Assinante['origem'], string> = { lastlink: 'Lastlink', manual: 'Manual', 'palavra-chave': 'Palavra-chave' };

const STATUS: Record<Assinante['status'], { rotulo: string; classe: string }> = {
  ativa: { rotulo: 'Ativa', classe: 'ok' },
  cancelada: { rotulo: 'Cancelada', classe: 'aviso' },
  expirada: { rotulo: 'Expirada', classe: 'off' },
  reembolsada: { rotulo: 'Reembolsada', classe: 'ruim' },
  estornada: { rotulo: 'Estornada', classe: 'ruim' },
  gratuito: { rotulo: 'Gratuito', classe: 'gratis' },
  gratuito_vencido: { rotulo: 'Gratuito vencido', classe: 'off' },
};

const ERROS: Record<string, string> = {
  apenas_admin: 'Só administradores podem fazer isso.',
  nao_autenticado: 'Sua sessão expirou. Entre de novo.',
  email_invalido: 'E-mail inválido.',
  sem_assinatura: 'Esse e-mail não tem assinatura ativa. Libere o acesso antes de enviar o convite.',
  limite_envio: 'Muitos envios seguidos para esse e-mail. Aguarde um minuto e tente de novo.',
  data_no_passado: 'Escolha uma data futura.',
};
const traduzirErro = (m: string) => {
  const chave = Object.keys(ERROS).find((k) => m.includes(k));
  return chave ? ERROS[chave] : 'Não foi possível concluir. Tente novamente.';
};

export function Painel({ nome }: { nome: string }) {
  const supabase = useMemo(() => criarClienteNavegador(), []);
  const [lista, setLista] = useState<Assinante[]>([]);
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState('');
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [toast, setToast] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null);
  const [historico, setHistorico] = useState<{ a: Assinante; eventos: Evento[] | null } | null>(null);
  const [liberar, setLiberar] = useState<{ email: string; nome: string } | null>(null);

  const avisar = (tipo: 'ok' | 'erro', texto: string) => {
    setToast({ tipo, texto });
    window.setTimeout(() => setToast(null), 5000);
  };

  const carregar = useCallback(async () => {
    setErroCarga('');
    const [r1, r2] = await Promise.all([supabase.rpc('admin_assinantes'), supabase.rpc('admin_resumo')]);
    if (r1.error || r2.error) {
      setErroCarga(traduzirErro((r1.error || r2.error)!.message));
    } else {
      setLista((r1.data as Assinante[]) ?? []);
      setResumo(r2.data as Resumo);
    }
    setCarregando(false);
  }, [supabase]);

  useEffect(() => { carregar(); }, [carregar]);

  const contagem = useMemo(() => ({
    todos: lista.length,
    ativos: lista.filter((a) => a.status === 'ativa').length,
    gratuitos: lista.filter((a) => a.status === 'gratuito').length,
    vencendo: lista.filter(venceEm30).length,
    cancelados: lista.filter((a) => a.status === 'cancelada').length,
    sem_acesso: lista.filter((a) => !temAcesso(a)).length,
    sem_conta: lista.filter((a) => temAcesso(a) && !a.tem_conta).length,
  }), [lista]);

  const visiveis = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return lista.filter((a) => {
      if (filtro === 'ativos' && a.status !== 'ativa') return false;
      if (filtro === 'gratuitos' && a.status !== 'gratuito') return false;
      if (filtro === 'vencendo' && !venceEm30(a)) return false;
      if (filtro === 'cancelados' && a.status !== 'cancelada') return false;
      if (filtro === 'sem_acesso' && temAcesso(a)) return false;
      if (filtro === 'sem_conta' && (!temAcesso(a) || a.tem_conta)) return false;
      if (!q) return true;
      return [a.email, a.nome, a.telefone].some((v) => v?.toLowerCase().includes(q));
    });
  }, [lista, busca, filtro]);

  async function reenviar(a: Assinante) {
    setOcupado(a.email + ':email');
    const { data, error } = await supabase.functions.invoke('admin-acesso', {
      body: { email: a.email, nome: a.nome ?? undefined },
    });
    setOcupado(null);
    if (error) {
      let codigo = error.message;
      try {
        const corpo = await (error as { context?: Response }).context?.json();
        if (corpo?.erro) codigo = corpo.erro;
      } catch { /* resposta sem corpo */ }
      avisar('erro', traduzirErro(codigo));
      return;
    }
    avisar('ok', data?.enviado === 'convite'
      ? `Convite enviado para ${a.email}. A pessoa cria a senha pelo link.`
      : `Link para criar nova senha enviado para ${a.email}.`);
    carregar();
  }

  async function bloquear(a: Assinante) {
    const quem = a.nome ? `${a.nome} (${a.email})` : a.email;
    const aviso = a.origem === 'palavra-chave'
      ? '\n\nO acesso gratuito dessa pessoa termina agora.'
      : a.origem === 'lastlink'
      ? '\n\nSe a Lastlink cobrar uma nova renovação, o acesso volta sozinho. Para parar de cobrar, cancele a assinatura na Lastlink.'
      : '';
    if (!window.confirm(`Bloquear o acesso de ${quem} agora?${aviso}`)) return;
    setOcupado(a.email + ':acesso');
    const { error } = await supabase.rpc('admin_definir_acesso', { p_email: a.email, p_liberar: false });
    setOcupado(null);
    if (error) { avisar('erro', traduzirErro(error.message)); return; }
    avisar('ok', `Acesso de ${a.email} bloqueado.`);
    carregar();
  }

  async function abrirHistorico(a: Assinante) {
    setHistorico({ a, eventos: null });
    const { data, error } = await supabase.rpc('admin_historico', { p_email: a.email });
    if (error) { setHistorico(null); avisar('erro', traduzirErro(error.message)); return; }
    setHistorico({ a, eventos: (data as Evento[]) ?? [] });
  }

  function exportar() {
    const cab = ['Nome', 'E-mail', 'Telefone', 'Status', 'Acesso até', 'Último pagamento', 'Plano', 'Origem', 'Conta criada', 'Último login', 'Assinante desde'];
    const linhas = visiveis.map((a) => [
      a.nome ?? '', a.email, a.telefone ?? '', STATUS[a.status].rotulo, data(a.acesso_ate), data(a.ultimo_pagamento_em),
      a.plano_nome ?? '', ORIGEM[a.origem], a.tem_conta ? 'Sim' : 'Não',
      data(a.ultimo_login), data(a.desde),
    ]);
    const csv = [cab, ...linhas]
      .map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';'))
      .join('\r\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `assinantes-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const FILTROS: { id: Filtro; rotulo: string }[] = [
    { id: 'todos', rotulo: 'Todos' },
    { id: 'ativos', rotulo: 'Assinantes ativos' },
    { id: 'gratuitos', rotulo: 'Gratuitos' },
    { id: 'vencendo', rotulo: 'Gratuito vence em 30 dias' },
    { id: 'cancelados', rotulo: 'Cancelados' },
    { id: 'sem_acesso', rotulo: 'Sem acesso' },
    { id: 'sem_conta', rotulo: 'Pagaram e não criaram conta' },
  ];

  return (
    <>
      <header className="topo">
        <div className="topo-in">
          <div className="adm-topo-esq">
            <a href="/" aria-label="Voltar ao início"><Marca altura={38} /></a>
            <span className="adm-selo">Admin</span>
          </div>
          <div className="topo-dir">
            <a className="btn-sair" href="/">← Simuladores</a>
            <span className="quem">{nome}</span>
            <form method="post" action="/auth/sair"><button className="btn-sair" type="submit">Sair</button></form>
          </div>
        </div>
      </header>

      <main className="adm">
        <div className="adm-cab">
          <div>
            <h1>Assinaturas</h1>
            <p>Assinantes da Lastlink, acessos manuais e quem tem acesso gratuito pela palavra-chave (3 ou 12 meses). Os números de movimento são dos últimos 30 dias.</p>
          </div>
          <div className="adm-acoes-cab">
            <button className="adm-btn" type="button" onClick={exportar} disabled={!visiveis.length}>Exportar planilha</button>
            <button className="adm-btn primario" type="button" onClick={() => setLiberar({ email: '', nome: '' })}>+ Liberar acesso</button>
          </div>
        </div>

        {resumo && (
          <section className="adm-numeros" aria-label="Resumo">
            <Numero rotulo="Assinantes ativos" valor={resumo.ativos} destaque />
            <Numero rotulo="Acesso gratuito ativo" valor={resumo.gratuitos_ativos} sub={`${resumo.gratuitos_vencidos} já vencido(s)`} />
            <Numero rotulo="Gratuito vence em 30 dias" valor={resumo.gratuitos_vencem_30d} alerta={resumo.gratuitos_vencem_30d > 0} />
            <Numero rotulo="Cancelados, ainda com acesso" valor={resumo.cancelados_com_acesso} />
            <Numero rotulo="Pagaram e não criaram conta" valor={resumo.sem_conta} alerta={resumo.sem_conta > 0} />
            <Numero rotulo="Novas assinaturas" valor={resumo.novos_30d} sub="30 dias" />
            <Numero rotulo="Renovações" valor={resumo.renovacoes_30d} sub="30 dias" />
            <Numero rotulo="Cancelamentos" valor={resumo.cancelamentos_30d} sub={`30 dias · ${resumo.reembolsos_30d} reembolso(s)/estorno(s)`} />
            <Numero rotulo="Faturamento bruto" valor={reais(Number(resumo.receita_30d))} sub="30 dias" />
          </section>
        )}

        <section className="adm-barra">
          <input
            className="adm-busca" type="search" placeholder="Buscar por nome, e-mail ou telefone"
            value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar assinante"
          />
          <div className="adm-filtros" role="tablist" aria-label="Filtrar">
            {FILTROS.map((f) => (
              <button key={f.id} type="button" role="tab" aria-selected={filtro === f.id} onClick={() => setFiltro(f.id)}>
                {f.rotulo} <span className="n">{contagem[f.id]}</span>
              </button>
            ))}
          </div>
        </section>

        {erroCarga && <div className="aviso erro" role="alert">{erroCarga} <button className="link" onClick={carregar}>Tentar de novo</button></div>}

        {carregando ? (
          <p className="adm-vazio">Carregando…</p>
        ) : !visiveis.length ? (
          <p className="adm-vazio">
            {lista.length ? 'Ninguém encontrado com esse filtro.' : 'Ainda não há assinantes. Assim que a primeira compra for confirmada na Lastlink, ela aparece aqui.'}
          </p>
        ) : (
          <div className="adm-tabela" role="table" aria-label="Assinantes">
            <div className="adm-linha adm-th" role="row">
              <span role="columnheader">Assinante</span>
              <span role="columnheader">Status</span>
              <span role="columnheader">Acesso até</span>
              <span role="columnheader">Conta no site</span>
              <span role="columnheader">Último evento</span>
              <span role="columnheader"><span className="sr">Ações</span></span>
            </div>
            {visiveis.map((a) => (
              <div className="adm-linha" role="row" key={a.email}>
                <span role="cell" className="adm-quem">
                  <strong>{a.nome || '(sem nome)'}</strong>
                  <span>{a.email}</span>
                  {a.telefone && <span className="fraco">{a.telefone}</span>}
                </span>
                <span role="cell">
                  <span className={`adm-status ${STATUS[a.status].classe}`}>{STATUS[a.status].rotulo}</span>
                  <span className="fraco bloco">{a.origem === 'lastlink' ? a.plano_nome || 'Lastlink' : a.plano_nome || ORIGEM[a.origem]}</span>
                </span>
                <span role="cell">
                  <span className="rot">Acesso até </span>{data(a.acesso_ate)}
                  {a.ultimo_pagamento_em && <span className="fraco bloco">Pago em {data(a.ultimo_pagamento_em)}</span>}
                </span>
                <span role="cell">
                  <span className="rot">Conta: </span>
                  {!a.tem_conta ? (
                    <span className="adm-sem-conta">Não criou</span>
                  ) : !a.conta_confirmada ? (
                    'Criada, e-mail não confirmado'
                  ) : (
                    <>Ativa<span className="fraco bloco">Último login {data(a.ultimo_login)}</span></>
                  )}
                </span>
                <span role="cell">
                  <span className="rot">Último evento: </span>{nomeEvento(a.ultimo_evento)}
                  <span className="fraco bloco">{dataHora(a.ultimo_evento_em)}</span>
                </span>
                <span role="cell" className="adm-acoes">
                  <button type="button" className="adm-btn peq" onClick={() => reenviar(a)} disabled={!!ocupado}
                    title={a.tem_conta ? 'Envia o link para criar uma nova senha' : 'Envia o convite para criar a conta'}>
                    {ocupado === a.email + ':email' ? 'Enviando…' : a.tem_conta ? 'Enviar link de senha' : 'Enviar convite'}
                  </button>
                  <button type="button" className="adm-btn peq" onClick={() => abrirHistorico(a)}>Histórico</button>
                  {temAcesso(a) ? (
                    <button type="button" className="adm-btn peq perigo" onClick={() => bloquear(a)} disabled={!!ocupado}>
                      {ocupado === a.email + ':acesso' ? 'Bloqueando…' : 'Bloquear'}
                    </button>
                  ) : (
                    <button type="button" className="adm-btn peq" onClick={() => setLiberar({ email: a.email, nome: a.nome ?? '' })}>Liberar</button>
                  )}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>

      {historico && (
        <Modal titulo={`Histórico de ${historico.a.nome || historico.a.email}`} onFechar={() => setHistorico(null)}>
          <p className="fraco" style={{ marginTop: 0 }}>{historico.a.email}</p>
          {historico.eventos === null ? (
            <p>Carregando…</p>
          ) : !historico.eventos.length ? (
            <p>Nenhum evento registrado.</p>
          ) : (
            <ol className="adm-hist">
              {historico.eventos.map((e, i) => (
                <li key={i} className={e.is_test ? 'teste' : ''}>
                  <span className="quando">{dataHora(e.recebido_em)}</span>
                  <span className="o-que">
                    <strong>{nomeEvento(e.evento)}</strong>
                    {e.is_test && <span className="adm-status off">Teste</span>}
                    {e.valor != null && <span> · {reais(Number(e.valor))}</span>}
                    {e.detalhe && <span className="fraco bloco">{e.detalhe}</span>}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Modal>
      )}

      {liberar && (
        <ModalLiberar
          inicial={liberar}
          onFechar={() => setLiberar(null)}
          onFeito={(msg) => { setLiberar(null); avisar('ok', msg); carregar(); }}
          onErro={(m) => avisar('erro', traduzirErro(m))}
        />
      )}

      {toast && (
        <div className={`adm-toast ${toast.tipo}`} role={toast.tipo === 'erro' ? 'alert' : 'status'}>{toast.texto}</div>
      )}
    </>
  );
}

function Numero({ rotulo, valor, sub, destaque, alerta }: { rotulo: string; valor: number | string; sub?: string; destaque?: boolean; alerta?: boolean }) {
  return (
    <div className={`adm-num${destaque ? ' destaque' : ''}${alerta ? ' alerta' : ''}`}>
      <span className="valor">{valor}</span>
      <span className="rotulo">{rotulo}</span>
      {sub && <span className="sub">{sub}</span>}
    </div>
  );
}

function Modal({ titulo, onFechar, children }: { titulo: string; onFechar: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onFechar(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onFechar]);
  return (
    <div className="adm-fundo" onClick={onFechar}>
      <div className="adm-modal" role="dialog" aria-modal="true" aria-label={titulo} onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal-cab">
          <h2>{titulo}</h2>
          <button type="button" className="adm-fechar" onClick={onFechar} aria-label="Fechar">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ModalLiberar({ inicial, onFechar, onFeito, onErro }: {
  inicial: { email: string; nome: string };
  onFechar: () => void;
  onFeito: (msg: string) => void;
  onErro: (m: string) => void;
}) {
  const supabase = useMemo(() => criarClienteNavegador(), []);
  const [email, setEmail] = useState(inicial.email);
  const [nome, setNome] = useState(inicial.nome);
  const [semPrazo, setSemPrazo] = useState(false);
  const [ate, setAte] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });
  const [enviarEmail, setEnviarEmail] = useState(true);
  const [salvando, setSalvando] = useState(false);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    const fim = semPrazo ? null : new Date(`${ate}T23:59:59-03:00`).toISOString();
    const { error } = await supabase.rpc('admin_definir_acesso', { p_email: email, p_liberar: true, p_ate: fim });
    if (error) { setSalvando(false); onErro(error.message); return; }

    let extra = '';
    if (enviarEmail) {
      const { data, error: erroEnvio } = await supabase.functions.invoke('admin-acesso', { body: { email, nome: nome || undefined } });
      if (erroEnvio) extra = ' Mas o e-mail não foi enviado; use o botão de reenviar.';
      else extra = data?.enviado === 'convite' ? ' Convite enviado.' : ' Link de senha enviado.';
    }
    setSalvando(false);
    onFeito(`Acesso liberado para ${email.trim().toLowerCase()}.${extra}`);
  }

  return (
    <Modal titulo="Liberar acesso" onFechar={onFechar}>
      <p className="fraco" style={{ marginTop: 0 }}>Para cortesia, parceiro ou suporte. Não gera cobrança na Lastlink.</p>
      <form onSubmit={salvar}>
        <div className="campo">
          <label htmlFor="lib-email">E-mail</label>
          <input id="lib-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} readOnly={!!inicial.email} />
        </div>
        <div className="campo">
          <label htmlFor="lib-nome">Nome <span className="opcional">(opcional, aparece no convite)</span></label>
          <input id="lib-nome" value={nome} onChange={(e) => setNome(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="lib-ate">Acesso até</label>
          <input id="lib-ate" type="date" required={!semPrazo} disabled={semPrazo} value={ate}
            min={new Date().toISOString().slice(0, 10)} onChange={(e) => setAte(e.target.value)} />
          <label className="adm-check"><input type="checkbox" checked={semPrazo} onChange={(e) => setSemPrazo(e.target.checked)} /> Sem prazo</label>
        </div>
        <label className="adm-check" style={{ marginBottom: 18 }}>
          <input type="checkbox" checked={enviarEmail} onChange={(e) => setEnviarEmail(e.target.checked)} />
          Enviar e-mail de acesso agora (convite ou link de senha)
        </label>
        <button className="btn-primario" disabled={salvando}>{salvando ? 'Liberando…' : 'Liberar acesso'}</button>
      </form>
    </Modal>
  );
}
