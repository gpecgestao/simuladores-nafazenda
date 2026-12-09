/* eslint-disable @next/next/no-img-element */
import { Marca } from './marca';
import { LINK_ASSINATURA } from '@/lib/assinatura';
import type { SituacaoAcesso } from '@/lib/acesso';
import { PopupRenovacao } from './popup-renovacao';

type Props = { nome: string; email?: string; ehAdmin?: boolean; situacao: SituacaoAcesso };

const DIAS_AVISO = 15;

export function Inicio({ nome, email = '', ehAdmin = false, situacao }: Props) {
  const primeiro = nome.split(' ')[0];
  const acesso = situacao.acesso;
  // aviso nos últimos dias do acesso gratuito
  const terminaEm = situacao.acesso ? situacao.gratuitoTerminaEm : null;
  const diasRestantes = terminaEm ? Math.ceil((new Date(terminaEm).getTime() - Date.now()) / 86400000) : null;
  const avisarFim = diasRestantes !== null && diasRestantes <= DIAS_AVISO;
  const destino = (rota: string) => (acesso ? rota : LINK_ASSINATURA);
  const textoBotao = (txt: string) => (acesso ? txt : 'Assinar para usar');
  return (
    <>
      <header className="topo">
        <div className="topo-in">
          <Marca altura={42} />
          <div className="topo-dir">
            {ehAdmin && <a className="admin-link" href="/admin">Assinaturas</a>}
            <span className="quem">{nome}</span>
            <form method="post" action="/auth/sair">
              <button className="btn-sair" type="submit">Sair</button>
            </form>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="hero-in">
          <div className="eyebrow">Simuladores</div>
          <h1>{primeiro ? `Olá, ${primeiro}!` : 'Olá!'} O que vamos simular hoje?</h1>
          <p className="lead">Escolha o simulador e monte até 5 cenários com os números da sua fazenda.</p>

          {!situacao.acesso && (
            <>
              <PopupRenovacao motivo={situacao.motivo} terminouEm={situacao.terminouEm} email={email} />
              <div className="assine" role="status">
                <div>
                  <strong>{situacao.motivo === 'gratuito_vencido'
                    ? `Seu acesso gratuito terminou${situacao.terminouEm ? ` em ${new Date(situacao.terminouEm).toLocaleDateString('pt-BR')}` : ''}.`
                    : situacao.motivo === 'assinatura_vencida'
                      ? `Sua assinatura terminou${situacao.terminouEm ? ` em ${new Date(situacao.terminouEm).toLocaleDateString('pt-BR')}` : ''}.`
                      : 'Sua conta ainda não tem uma assinatura ativa.'}</strong>
                  <p>Renove para usar os simuladores. Use o mesmo e-mail desta conta{email ? <> (<b>{email}</b>)</> : null} na compra: o acesso libera sozinho em poucos minutos.</p>
                </div>
                <a className="assine-btn" href={LINK_ASSINATURA}>{situacao.motivo === 'sem_assinatura' ? 'Assinar' : 'Renovar'} os simuladores →</a>
              </div>
            </>
          )}

          {avisarFim && terminaEm && (
            <div className="assine" role="status">
              <div>
                <strong>{diasRestantes! <= 1 ? 'Seu acesso gratuito termina hoje.' : `Seu acesso gratuito termina em ${diasRestantes} dias.`}</strong>
                <p>Ele vale até {new Date(terminaEm).toLocaleDateString('pt-BR')}. Renove agora para não perder o acesso aos simuladores.</p>
              </div>
              <a className="assine-btn" href={LINK_ASSINATURA}>Renovar meu acesso →</a>
            </div>
          )}

          <div className="cards">
            <a className="sim-card" href={destino('/recria')}>
              <div className="sim-arte arte-clara"><img src="/card-recria-2.webp" alt="Ilustração de um garrote Nelore ao lado da palavra RECRIA" /></div>
              <div className="sim-corpo">
                <span className="sim-tag">Recria</span>
                <h2>Simular Recria</h2>
                <p>Compare até 5 cenários de suplementação e o efeito no ciclo completo: recria mais confinamento.</p>
                <ul>
                  <li>Resultado por cabeça e por hectare, contra a referência que você escolher</li>
                  <li>Quanto custa e quanto paga o ganho adicional</li>
                  <li>Caminhos: custo do suplemento × preço de venda</li>
                </ul>
                <span className="sim-botao">{textoBotao('Simular recria')} <span className="seta" aria-hidden="true">→</span></span>
              </div>
            </a>

            <a className="sim-card" href={destino('/engorda')}>
              <div className="sim-arte arte-clara"><img src="/card-engorda-2.webp" alt="Ilustração de um boi Nelore ao lado da palavra ENGORDA" /></div>
              <div className="sim-corpo">
                <span className="sim-tag">Engorda</span>
                <h2>Simular Engorda</h2>
                <p>Compare até 5 cenários de engorda a pasto, lado a lado.</p>
                <ul>
                  <li>R$ por cabeça, por hectare, por dia e retorno ao mês</li>
                  <li>Lotação, custo da arroba e preço de equilíbrio</li>
                  <li>Sensibilidade e mapa de preço do boi × GMD</li>
                </ul>
                <span className="sim-botao">{textoBotao('Simular engorda')} <span className="seta" aria-hidden="true">→</span></span>
              </div>
            </a>
          </div>
        </div>
      </section>

      <footer className="base">
        <span><strong>Modelo de planejamento, não previsão.</strong> Confira as premissas com a realidade da sua fazenda.</span>
        <span>© NaFazenda.com · Matheus Moretti</span>
      </footer>
    </>
  );
}
