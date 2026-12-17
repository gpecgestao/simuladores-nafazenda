import type { Metadata } from 'next';
import { Marca } from '../marca';

export const metadata: Metadata = {
  title: 'Compra confirmada · Simuladores NaFazenda',
  robots: { index: false, follow: false },
};

export default function PaginaObrigado() {
  return (
    <main className="obg">
      <header className="obg-topo">
        <Marca altura={44} />
      </header>

      <section className="obg-cartao">
        <span className="obg-ok" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </span>
        <h1>Compra confirmada. Seu acesso está liberado!</h1>
        <p className="obg-lead">Falta só criar a sua senha. Leva menos de um minuto.</p>

        <ol className="obg-passos">
          <li>
            <h2>Abra o seu e-mail</h2>
            <p>
              Enviamos um convite de <b>nao-responda@nafazenda.com</b> com o assunto
              <b> “Seu acesso aos Simuladores NaFazenda está liberado”</b>, para o mesmo e-mail que você usou na compra.
              Se não estiver na caixa de entrada, confira <b>Spam</b> e <b>Promoções</b>.
            </p>
          </li>
          <li>
            <h2>Clique em “Criar minha senha”</h2>
            <p>Escolha uma senha com pelo menos 6 caracteres. Você já entra direto nos simuladores.</p>
          </li>
          <li>
            <h2>Nas próximas vezes, entre pelo site</h2>
            <p>Acesse <b>simuladores.nafazenda.com</b> com o seu e-mail e a senha que você criou. Vale salvar nos favoritos.</p>
          </li>
        </ol>

        <div className="obg-ajuda">
          <div>
            <h2>O e-mail não chegou em 10 minutos?</h2>
            <p>Peça um novo link informando o e-mail da compra. Ele chega na hora.</p>
          </div>
          <a className="obg-btn" href="/login?modo=esqueci">Receber um novo link</a>
        </div>

        <p className="obg-entrar">Já criou sua senha? <a href="/login">Entrar nos simuladores</a></p>
      </section>

      <footer className="obg-rodape">© NaFazenda.com · Matheus Moretti</footer>
    </main>
  );
}
