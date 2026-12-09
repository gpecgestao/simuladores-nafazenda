/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { Marca } from '../marca';
import { LINK_ASSINATURA_MENSAL, LINK_ASSINATURA_ANUAL } from '@/lib/assinatura';
import { Calculadora, GaleriaAnalises } from './interativos';
import './vendas.css';

const DESCRICAO = 'Compare até 5 estratégias de recria e engorda com os números da sua fazenda e veja o resultado por cabeça e por hectare antes de investir. A partir de R$ 19,90 por mês.';

export const metadata: Metadata = {
  title: 'Simulador de Pecuária a Pasto · NaFazenda.com',
  description: DESCRICAO,
  alternates: { canonical: '/assine' },
  openGraph: {
    type: 'website', locale: 'pt_BR', siteName: 'NaFazenda.com', url: '/assine',
    title: 'Simulador de Pecuária a Pasto · NaFazenda.com', description: DESCRICAO,
    images: [{ url: '/og-simuladores.png', width: 1200, height: 630, alt: 'Simuladores de Recria e Engorda NaFazenda.com' }],
  },
  twitter: { card: 'summary_large_image', title: 'Simulador de Pecuária a Pasto · NaFazenda.com', description: DESCRICAO, images: ['/og-simuladores.png'] },
};

// Exemplo do treinamento, recria vendendo o garrote magro (números do próprio simulador)
const EXEMPLO = [
  { nome: 'Sal mineral', sigla: 'SM', gmd: 0.60, custo: 344.11, cor: '#c9ccc4' },
  { nome: 'Proteinado', sigla: 'SPR 1g', gmd: 0.75, custo: 327.28, cor: '#7fb4e6' },
  { nome: 'Proteico-energético', sigla: 'SPE 3g', gmd: 0.85, custo: 332.96, cor: '#f2c84b' },
  { nome: 'Proteico-energético', sigla: 'SPE 5g', gmd: 0.85, custo: 347.80, cor: '#e8892e' },
  { nome: 'A mais intensiva', sigla: 'RIP', gmd: 1.00, custo: 358.19, cor: '#9a4a2a' },
];
const custoMin = 320, custoMax = 360;
const moeda = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ordem = [...EXEMPLO].sort((a, b) => a.custo - b.custo).map((e) => e.sigla);

const PERGUNTAS = [
  'Qual suplementação dá o melhor retorno, e não só o maior ganho de peso?',
  'Quanto custa produzir uma arroba na sua fazenda?',
  'O ganho de peso extra está pagando o que você investe no cocho?',
  'Qual é o resultado por cabeça e por hectare de cada estratégia?',
  'Vale a pena intensificar e colocar mais animais por hectare?',
  'A que preço do boi a estratégia se paga?',
  'Como a decisão na recria muda o resultado do confinamento?',
];

const FAQ = [
  ['O que é o Simulador de Pecuária a Pasto?', 'Uma ferramenta de planejamento do NaFazenda.com para comparar estratégias de recria e engorda. Você informa os números da sua fazenda e vê, lado a lado, os indicadores produtivos e econômicos de cada estratégia.'],
  ['A assinatura dá acesso aos dois simuladores?', 'Sim. Qualquer um dos planos libera o Simulador de Recria e o Simulador de Engorda.'],
  ['Posso usar os dados da minha própria fazenda?', 'Sim, essa é a ideia. Peso de entrada, valores de compra e venda, acúmulo e custo do pasto, consumo e preço do suplemento, ganho de peso esperado: tudo é preenchido por você.'],
  ['Quantas estratégias posso comparar?', 'Até 5 cenários em cada simulação, com uma delas como referência para as comparações.'],
  ['Dá para comparar suplementos de fornecedores diferentes?', 'Sim. Cada cenário tem o seu consumo, preço e ganho esperado. O simulador ainda mostra até quanto vale pagar em cada suplemento para empatar com a sua referência.'],
  ['O confinamento entra na conta?', 'Sim. No Simulador de Recria você pode incluir o confinamento depois da recria e ver o ciclo completo. O Simulador de Engorda avalia estratégias a pasto e com mais cocho.'],
  ['Consigo salvar os resultados?', 'Sim. Você exporta a simulação em PDF, com a marca NaFazenda, para guardar ou mandar para sócios, equipe e consultores.'],
  ['Preciso saber mexer em planilha?', 'Não. Os campos já estão prontos e todas as contas são feitas pelo simulador. Você só preenche os números.'],
  ['Como recebo o acesso?', 'Depois da compra, crie sua conta em simuladores.nafazenda.com com o mesmo e-mail usado no pagamento. O acesso é liberado automaticamente em poucos minutos.'],
  ['Posso cancelar?', 'Sim. Na assinatura mensal, você cancela quando quiser e mantém o acesso até o fim do mês já pago.'],
  ['O simulador garante o resultado?', 'Não. É uma ferramenta de planejamento, não de previsão. Os resultados dependem das premissas que você informa e das condições reais da fazenda e do mercado.'],
];

export default function PaginaVendas() {
  return (
    <div className="v">
      <a className="v-pular" href="#conteudo">Pular para o conteúdo</a>

      <header className="v-topo">
        <div className="v-largura v-topo-in">
          <a href="/assine" aria-label="NaFazenda.com, início"><Marca altura={40} /></a>
          <nav className="v-nav" aria-label="Seções">
            <a href="#simuladores">Simuladores</a>
            <a href="#como-funciona">Como funciona</a>
            <a href="#planos">Planos</a>
            <a href="#duvidas">Dúvidas</a>
          </nav>
          <div className="v-topo-acoes">
            <a className="v-entrar" href="/login">Entrar</a>
            <a className="v-btn v-btn-lima v-btn-peq" href="#planos">Assinar</a>
          </div>
        </div>
      </header>

      <main id="conteudo">
        {/* 1. Apresentação */}
        <section className="v-hero">
          <svg className="v-curvas" viewBox="0 0 1200 600" preserveAspectRatio="none" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, i) => (
              <path key={i} d={`M-50 ${120 + i * 34} C 250 ${60 + i * 34}, 520 ${200 + i * 30}, 800 ${110 + i * 32} S 1150 ${70 + i * 36}, 1260 ${130 + i * 33}`} />
            ))}
          </svg>
          <div className="v-largura v-hero-in">
            <div className="v-hero-cab">
              <p className="v-selo">Simulador de Pecuária a Pasto</p>
              <h1>Descubra qual estratégia de recria e engorda deixa mais dinheiro na sua fazenda, antes de colocar no pasto.</h1>
            </div>
            <figure className="v-hero-tela">
              <div className="v-janela">
                <div className="v-janela-barra" aria-hidden="true"><span /><span /><span /></div>
                <img src="/vendas/recria-topo.webp" width={1600} height={1000}
                  alt="Simulador de Recria com cinco estratégias preenchidas: dados do animal, pasto e desempenho de cada estratégia" />
              </div>
              <img className="v-hero-flutua" src="/vendas/recria-resultado.webp" width={900} height={1782}
                alt="Resultado do Simulador de Recria: custo da arroba final de cada estratégia, com a melhor destacada" />
            </figure>
            <div className="v-hero-texto">
              <p className="v-hero-sub">
                Monte até 5 estratégias com os números da sua propriedade e compare custo da arroba,
                resultado por cabeça e por hectare, lotação e retorno de cada uma.
              </p>
              <div className="v-hero-cta">
                <a className="v-btn v-btn-lima" href="#planos">Quero simular minhas estratégias</a>
                <p className="v-hero-preco">A partir de <strong>R$ 19,90</strong> por mês</p>
              </div>
              <ul className="v-hero-lista">
                <li>Simulador de Recria e Simulador de Engorda</li>
                <li>Até 5 cenários lado a lado</li>
                <li>Resultado por cabeça e por hectare</li>
                <li>Exportação em PDF</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 2. Identificação */}
        <section className="v-secao v-perguntas">
          <div className="v-largura v-duas">
            <div>
              <h2>Você sabe qual estratégia realmente deixa mais dinheiro na sua fazenda?</h2>
              <p className="v-texto">
                O suplemento, a lotação, o ganho de peso, o preço de compra, o custo do pasto e o preço de venda:
                cada uma dessas escolhas mexe no resultado. Na hora de decidir, você consegue responder com segurança?
              </p>
            </div>
            <ol className="v-lista-perguntas">
              {PERGUNTAS.map((p) => <li key={p}>{p}</li>)}
            </ol>
          </div>
        </section>

        {/* 3. Implicação, com o exemplo real */}
        <section className="v-secao v-prova">
          <div className="v-largura">
            <div className="v-prova-cab">
              <h2>O boi pode ganhar mais peso e a sua fazenda ganhar menos dinheiro.</h2>
              <p className="v-texto">
                Este é o exemplo do treinamento, feito no próprio simulador: cinco estratégias de recria com o
                garrote vendido magro. A que mais engorda é a última no custo da arroba. A que vence ganha 0,75 kg por dia.
              </p>
            </div>
            <div className="v-grafico" role="table" aria-label="Ganho de peso e custo da arroba final por estratégia">
              <div className="v-grafico-linha v-grafico-cab" role="row">
                <span role="columnheader">Estratégia</span>
                <span role="columnheader">Ganho de peso (kg/dia)</span>
                <span role="columnheader">Custo da @ final (R$)</span>
              </div>
              {EXEMPLO.map((e) => {
                const pos = ordem.indexOf(e.sigla) + 1;
                return (
                  <div className={`v-grafico-linha${pos === 1 ? ' vence' : ''}${e.sigla === 'RIP' ? ' engana' : ''}`} role="row" key={e.sigla}>
                    <span role="cell" className="v-grafico-nome"><i style={{ background: e.cor }} />{e.sigla}<small>{e.nome}</small></span>
                    <span role="cell" className="v-barra">
                      <b style={{ width: `${e.gmd * 100}%` }} />
                      <em>{e.gmd.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</em>
                    </span>
                    <span role="cell" className="v-barra v-barra-custo">
                      <b style={{ width: `${((e.custo - custoMin) / (custoMax - custoMin)) * 100}%` }} />
                      <em>{moeda(e.custo)} <span className="v-pos">{pos}º</span></em>
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="v-prova-rodape">
              <p><strong>Maior ganho de peso não é sinônimo de maior lucro.</strong> O custo da arroba, a lotação, o tempo de
                permanência e o resultado por hectare precisam entrar na conta. Num lote de centenas de animais,
                pequenas diferenças viram milhares de reais.</p>
              <a className="v-btn v-btn-verde" href="#planos">Quero planejar melhor minha produção</a>
            </div>
            <p className="v-nota">Exemplo ilustrativo do treinamento. Os resultados mudam conforme os números de cada propriedade.</p>
          </div>
        </section>

        {/* 4 e 5. Solução e simuladores */}
        <section className="v-secao v-solucao" id="simuladores">
          <div className="v-largura">
            <div className="v-centro">
              <h2>Dois simuladores para as decisões que mais pesam no seu resultado.</h2>
              <p className="v-texto">
                Você informa os dados da fazenda, monta os cenários e vê os resultados produtivos e econômicos de cada
                estratégia num só lugar. Menos decisão no achismo, mais clareza sobre os números da sua operação.
              </p>
            </div>

            <article className="v-sim">
              <div className="v-sim-texto">
                <p className="v-sim-tag">Recria</p>
                <h3>Quanto custa e quanto devolve cada estratégia de suplementação.</h3>
                <p>Compare estratégias nutricionais na recria e veja o efeito no ciclo completo, incluindo o confinamento depois da recria.</p>
                <ul className="v-checks">
                  <li>Até 5 estratégias, do sal mineral às mais intensivas</li>
                  <li>Resultado por cabeça e por hectare, contra a referência que você escolher</li>
                  <li>Quanto custa o ganho adicional e quanto ele paga</li>
                  <li>Folga do adicional: quanto o ganho pode cair antes de dar prejuízo</li>
                  <li>Até quanto vale pagar em cada suplemento</li>
                  <li>Recria vendendo o garrote magro ou terminado no confinamento</li>
                </ul>
              </div>
              <div className="v-sim-telas">
                <img className="v-tela" src="/vendas/recria-ate-quanto.webp" width={760} height={899} loading="lazy"
                  alt="Até quanto vale pagar no suplemento: preço máximo de cada estratégia para empatar com a referência" />
                <img className="v-tela v-tela-sobre" src="/vendas/recria-risco.webp" width={1200} height={703} loading="lazy"
                  alt="Gráfico de folga do ganho adicional de cada estratégia" />
              </div>
            </article>

            <article className="v-sim v-sim-inverte">
              <div className="v-sim-texto">
                <p className="v-sim-tag">Engorda</p>
                <h3>Qual estratégia termina o boi com o melhor resultado.</h3>
                <p>Monte cenários de engorda lado a lado, do pasto com sal mineral à terminação intensiva a pasto, com os custos e as condições da sua propriedade.</p>
                <ul className="v-checks">
                  <li>Até 5 cenários de engorda comparados</li>
                  <li>Dias até o abate, arrobas produzidas e lotação de cada estratégia</li>
                  <li>Custo da arroba produzida e da arroba final</li>
                  <li>Resultado por cabeça, por hectare, por dia e retorno ao mês</li>
                  <li>Preço de equilíbrio e até quanto vale pagar no cocho</li>
                  <li>Mapa de caminhos: custo do cocho × preço do boi gordo</li>
                </ul>
              </div>
              <div className="v-sim-telas">
                <img className="v-tela" src="/vendas/engorda-desempenho.webp" width={900} height={868} loading="lazy"
                  alt="Desempenho na engorda: dias de engorda, peso de abate, arrobas produzidas e lotação por estratégia" />
              </div>
            </article>

            <div className="v-centro v-cta-meio">
              <a className="v-btn v-btn-verde" href="#planos">Quero ter acesso aos simuladores</a>
            </div>
          </div>
        </section>

        {/* Análises (galeria) */}
        <section className="v-secao v-analises">
          <div className="v-largura">
            <div className="v-analises-cab">
              <h2>O que aparece em cada simulação</h2>
              <p className="v-texto">Além do resultado de cada estratégia, o simulador mostra por que ela ganha ou perde.</p>
            </div>
            <GaleriaAnalises />
          </div>
        </section>

        {/* 6. Como funciona */}
        <section className="v-secao" id="como-funciona">
          <div className="v-largura">
            <h2 className="v-h2-solo">Simule antes de investir. Leva poucos minutos.</h2>
            <ol className="v-passos">
              <li><h3>Escolha o simulador</h3><p>Recria ou engorda, conforme a decisão que você tem pela frente.</p></li>
              <li><h3>Informe os dados da fazenda</h3><p>Peso dos animais, valores de compra e venda, pasto, suplemento e desempenho esperado.</p></li>
              <li><h3>Monte as estratégias</h3><p>Até 5 cenários, um deles como referência para comparar os outros.</p></li>
              <li><h3>Compare os resultados</h3><p>Custo da arroba, resultado por cabeça e por hectare, e a classificação de cada estratégia.</p></li>
              <li><h3>Salve em PDF</h3><p>Guarde a análise ou compartilhe com sócios, equipe e consultores.</p></li>
            </ol>
            <p className="v-nota v-nota-centro">Sem montar planilha e sem escrever fórmula: você só preenche os números.</p>
          </div>
        </section>

        {/* 7. Aplicações */}
        <section className="v-secao v-momentos">
          <div className="v-largura">
            <h2 className="v-h2-solo">Quando usar o simulador</h2>
            <div className="v-momentos-grade">
              <div><h3>Antes de comprar um suplemento</h3><p>Compare produtos, preços e desempenhos esperados e saiba o preço máximo que cada um pode custar.</p></div>
              <div><h3>Antes de intensificar</h3><p>Veja se mais investimento por animal se paga no desempenho e no resultado por hectare.</p></div>
              <div><h3>Antes de comprar um lote</h3><p>Simule o preço de compra, o ágio, os custos da operação e diferentes preços de venda.</p></div>
              <div><h3>No planejamento da safra</h3><p>Compare recria e engorda considerando o acúmulo, a eficiência de pastejo e o custo do pasto.</p></div>
              <div><h3>Ao definir a estratégia nutricional</h3><p>Descubra se o ganho de peso adicional compensa o custo do cocho, e com quanta folga.</p></div>
              <div><h3>Quando o preço do boi mudar</h3><p>Atualize os valores e veja se a estratégia vencedora continua a mesma.</p></div>
            </div>
          </div>
        </section>

        {/* 8. Objeção */}
        <section className="v-realidade">
          <div className="v-largura v-realidade-in">
            <h2>Cada fazenda tem uma realidade. A sua análise precisa respeitar isso.</h2>
            <div className="v-realidade-texto">
              <p>A estratégia que funciona no vizinho pode não funcionar na sua fazenda. O preço de compra é outro, o custo da alimentação é outro, o pasto é outro.</p>
              <p>Por isso o simulador não entrega receita pronta. Ele faz as contas com as suas informações e com as alternativas que você tem de verdade.</p>
              <p>Ele não substitui a experiência do produtor nem o acompanhamento técnico. Ele coloca os números na mão de quem decide.</p>
            </div>
          </div>
        </section>

        {/* 9. Para quem */}
        <section className="v-secao v-quem">
          <div className="v-largura v-duas">
            <h2>Para quem leva a gestão da pecuária a sério</h2>
            <ul className="v-quem-lista">
              <li>Pecuaristas que fazem recria e engorda</li>
              <li>Gestores e administradores de fazendas</li>
              <li>Médicos-veterinários e zootecnistas</li>
              <li>Consultores e assistência técnica</li>
              <li>Profissionais de nutrição de bovinos de corte</li>
              <li>Estudantes e profissionais das ciências agrárias</li>
            </ul>
          </div>
        </section>

        {/* 10. Ancoragem de valor */}
        <section className="v-secao v-valor">
          <div className="v-largura v-duas v-duas-valor">
            <div>
              <h2>Quanto pode custar uma decisão mal planejada?</h2>
              <p className="v-texto">
                Uma diferença de R$ 20 por animal entre duas estratégias parece pouco. Mexa nos números do seu lote
                e veja o tamanho dela antes de investir.
              </p>
              <p className="v-texto">Por menos de R$ 20 por mês, você descobre essa diferença antes de colocar o dinheiro no cocho.</p>
            </div>
            <Calculadora />
          </div>
        </section>

        {/* 11. Planos */}
        <section className="v-secao v-planos" id="planos">
          <div className="v-largura">
            <div className="v-centro">
              <h2>Escolha seu plano e comece a simular hoje</h2>
              <p className="v-texto">Os dois planos liberam o Simulador de Recria e o Simulador de Engorda.</p>
            </div>
            <div className="v-planos-grade">
              <div className="v-plano">
                <h3>Assinatura mensal</h3>
                <p className="v-preco"><strong>R$ 19,90</strong><span>/mês</span></p>
                <p className="v-preco-nota">Cancele quando quiser.</p>
                <ul className="v-checks">
                  <li>Simulador de Recria</li>
                  <li>Simulador de Engorda</li>
                  <li>Até 5 cenários por simulação</li>
                  <li>Indicadores produtivos e econômicos</li>
                  <li>Exportação em PDF</li>
                </ul>
                <a className="v-btn v-btn-contorno" href={LINK_ASSINATURA_MENSAL}>Assinar plano mensal</a>
              </div>
              <div className="v-plano v-plano-destaque">
                <p className="v-plano-selo">Melhor escolha</p>
                <h3>Assinatura anual</h3>
                <p className="v-preco-de">De R$ 238,80</p>
                <p className="v-preco"><strong>R$ 197,00</strong><span>/ano</span></p>
                <p className="v-preco-nota">À vista, o equivalente a R$ 16,42 por mês.</p>
                <p className="v-economia">Você economiza R$ 41,80 (17,5%)</p>
                <ul className="v-checks">
                  <li>12 meses de acesso</li>
                  <li>Simulador de Recria</li>
                  <li>Simulador de Engorda</li>
                  <li>Até 5 cenários por simulação</li>
                  <li>Indicadores produtivos e econômicos</li>
                  <li>Exportação em PDF</li>
                </ul>
                <a className="v-btn v-btn-lima" href={LINK_ASSINATURA_ANUAL}>Assinar plano anual</a>
              </div>
            </div>
            <p className="v-nota v-nota-centro">
              Depois da compra, crie sua conta com o mesmo e-mail do pagamento em simuladores.nafazenda.com. O acesso é liberado em poucos minutos.
            </p>
          </div>
        </section>

        {/* 12. Dúvidas */}
        <section className="v-secao v-faq" id="duvidas">
          <div className="v-largura v-duas v-duas-faq">
            <h2>Perguntas frequentes</h2>
            <div className="v-faq-lista">
              {FAQ.map(([p, r]) => (
                <details key={p}>
                  <summary>{p}</summary>
                  <p>{r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 13. Fechamento */}
        <section className="v-fim">
          <svg className="v-curvas" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
            {Array.from({ length: 10 }).map((_, i) => (
              <path key={i} d={`M-50 ${60 + i * 34} C 300 ${10 + i * 34}, 600 ${130 + i * 30}, 900 ${50 + i * 32} S 1150 ${40 + i * 36}, 1260 ${80 + i * 33}`} />
            ))}
          </svg>
          <div className="v-largura v-fim-in">
            <h2>A próxima decisão da sua fazenda pode ser tomada com muito mais clareza.</h2>
            <p>Antes de escolher um suplemento, comprar um lote, aumentar a lotação ou mudar a estratégia, faça as contas.</p>
            <a className="v-btn v-btn-lima" href="#planos">Começar a simular por R$ 19,90/mês</a>
            <p className="v-fim-login">Já é assinante? <a href="/login">Entre na sua conta</a></p>
          </div>
        </section>
      </main>

      <footer className="v-rodape">
        <div className="v-largura v-rodape-in">
          <Marca variante="escura" altura={34} />
          <p><strong>Modelo de planejamento, não previsão.</strong> Confira as premissas com a realidade da sua fazenda.</p>
          <p>© NaFazenda.com · Matheus Moretti</p>
        </div>
      </footer>

      {/* barra fixa no celular */}
      <div className="v-barra-cel">
        <span>A partir de <strong>R$ 19,90</strong>/mês</span>
        <a className="v-btn v-btn-lima v-btn-peq" href="#planos">Ver planos</a>
      </div>

    </div>
  );
}
