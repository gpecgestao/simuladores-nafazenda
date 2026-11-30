/* eslint-disable @next/next/no-img-element */
import { Marca } from './marca';

export function Inicio({ nome }: { nome: string }) {
  const primeiro = nome.split(' ')[0];
  return (
    <>
      <header className="topo">
        <div className="topo-in">
          <Marca altura={42} />
          <div className="topo-dir">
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

          <div className="cards">
            <a className="sim-card" href="/recria">
              <div className="sim-arte"><img src="/card-recria.webp" alt="Rebanho de garrotes Nelore pastando ao entardecer" style={{ objectPosition: 'center 58%' }} /></div>
              <div className="sim-corpo">
                <span className="sim-tag">Recria nas águas</span>
                <h2>Simular Recria</h2>
                <p>Compare até 5 cenários de suplementação e o efeito no ciclo completo: recria mais confinamento.</p>
                <ul>
                  <li>Resultado por cabeça e por hectare, contra a referência que você escolher</li>
                  <li>Quanto custa e quanto paga o ganho adicional</li>
                  <li>Caminhos: custo do suplemento × preço do magro</li>
                </ul>
                <span className="sim-botao">Simular recria <span className="seta" aria-hidden="true">→</span></span>
              </div>
            </a>

            <a className="sim-card" href="/engorda">
              <div className="sim-arte"><img src="/card-engorda.webp" alt="Gado no cocho recebendo suplemento, com outros animais no pasto ao fundo" style={{ objectPosition: 'center 62%' }} /></div>
              <div className="sim-corpo">
                <span className="sim-tag">Engorda nas águas</span>
                <h2>Simular Engorda</h2>
                <p>Compare até 5 cenários de engorda a pasto, lado a lado.</p>
                <ul>
                  <li>R$ por cabeça, por hectare, por dia e retorno ao mês</li>
                  <li>Lotação, custo da arroba e preço de equilíbrio</li>
                  <li>Sensibilidade e mapa de preço do boi × GMD</li>
                </ul>
                <span className="sim-botao">Simular engorda <span className="seta" aria-hidden="true">→</span></span>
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
