import { Suspense } from 'react';
import { Marca } from '../marca';
import { FormLogin } from './form';

export default function PaginaLogin() {
  return (
    <main className="login">
      <section className="login-lado">
        <Marca altura={58} />
        <div>
          <div className="eyebrow">Meta + Planejamento = Viabilidade</div>
          <h1>Simuladores da pecuária a pasto</h1>
          <p>Compare estratégias de recria e engorda nas águas com os números da sua fazenda e descubra qual deixa mais resultado por cabeça e por hectare.</p>
          <ul className="lista">
            <li><span className="ico">✓</span>Recria + confinamento, contra a referência que você escolher</li>
            <li><span className="ico">✓</span>Engorda a pasto por cabeça, hectare, dia e real investido</li>
            <li><span className="ico">✓</span>Sensibilidade e mapas para ver o risco antes de decidir</li>
          </ul>
        </div>
        <div className="rodape">© NaFazenda.com · Matheus Moretti</div>
        <svg className="ondas" viewBox="0 0 400 300" fill="none" stroke="#86e321" strokeWidth="2" aria-hidden="true">
          {Array.from({ length: 9 }).map((_, i) => (
            <path key={i} d={`M0 ${60 + i * 26} C 100 ${20 + i * 26}, 200 ${100 + i * 26}, 400 ${50 + i * 26}`} />
          ))}
        </svg>
      </section>
      <section className="login-form-area">
        <Suspense>
          <FormLogin />
        </Suspense>
      </section>
    </main>
  );
}
