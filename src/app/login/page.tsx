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
          <p>Compare estratégias de recria e engorda com os números da sua fazenda e descubra qual deixa mais resultado por cabeça e por hectare.</p>
          <ul className="lista">
            <li><span className="ico">✓</span>Avalie diferentes estratégias de recria e decida o melhor caminho a seguir</li>
            <li><span className="ico">✓</span>Simule cenários de engorda a pasto ou no confinamento, com base na sua meta: peso de saída ou dias de cocho</li>
            <li><span className="ico">✓</span>Análises dinâmicas, práticas e simples: cenários e painel de custos</li>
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
