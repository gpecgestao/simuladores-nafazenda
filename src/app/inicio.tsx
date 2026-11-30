/* eslint-disable @next/next/no-img-element */
import { Marca } from './marca';

/** Ilustração do cartão de Recria: pasto jovem, sol e garrote em crescimento (barras). */
function ArteRecria() {
  return (
    <svg viewBox="0 0 600 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="ceuR" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9f7d3" />
          <stop offset="1" stopColor="#d3efac" />
        </linearGradient>
      </defs>
      <rect width="600" height="170" fill="url(#ceuR)" />
      <circle cx="500" cy="52" r="30" fill="#f2c230" opacity=".9" />
      <path d="M0 120 C120 90 220 130 330 108 S520 88 600 112 V170 H0Z" fill="#86e321" />
      <path d="M0 140 C140 118 260 152 380 132 S540 120 600 138 V170 H0Z" fill="#3f7a0c" />
      {[60, 90, 120, 150].map((x, i) => (
        <rect key={x} x={x} y={120 - (i + 1) * 18} width="20" height={(i + 1) * 18 + 20} rx="5" fill="#00501e" opacity={0.55 + i * 0.15} />
      ))}
      <path d="M58 70 L180 30" stroke="#00501e" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 8" />
      <path d="M170 26 l14 2 -8 11" fill="none" stroke="#00501e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {[250, 280, 310, 420, 450].map((x) => (
        <path key={x} d={`M${x} 118 q4 -16 0 -26 M${x} 118 q-8 -10 -12 -18 M${x} 118 q8 -10 12 -16`} stroke="#3f7a0c" strokeWidth="3" fill="none" strokeLinecap="round" />
      ))}
    </svg>
  );
}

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
              <div className="sim-arte"><ArteRecria /></div>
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
