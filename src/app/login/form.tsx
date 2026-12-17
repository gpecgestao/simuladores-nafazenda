'use client';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { criarClienteNavegador } from '@/lib/supabase/client';
import { LINK_ASSINATURA } from '@/lib/assinatura';

type Modo = 'entrar' | 'cadastrar' | 'esqueci';

const traduzir = (msg: string) => {
  if (/invalid login/i.test(msg)) return 'E-mail ou senha incorretos.';
  if (/email not confirmed/i.test(msg)) return 'Confirme seu e-mail pelo link que enviamos antes de entrar.';
  if (/already registered|already exists/i.test(msg)) return 'Este e-mail já tem cadastro. Use “Entrar” ou, se ainda não criou sua senha, clique em “Esqueci minha senha”.';
  if (/at least 6|password should/i.test(msg)) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (/sem_assinatura/i.test(msg)) return 'Não encontramos uma assinatura ativa para este e-mail. Se já assinou, use o mesmo e-mail da compra (a liberação leva alguns minutos).';
  if (/palavra_chave|database error saving new user/i.test(msg)) return 'Palavra-chave incorreta. Confira com quem te passou o acesso.';
  if (/rate limit|too many/i.test(msg)) return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.';
  return 'Não foi possível concluir. Tente novamente.';
};

export function FormLogin() {
  const router = useRouter();
  const params = useSearchParams();
  const voltar = params.get('voltar') || '/';
  const [modo, setModo] = useState<Modo>(params.get('modo') === 'cadastrar' ? 'cadastrar' : params.get('modo') === 'esqueci' ? 'esqueci' : 'entrar');
  const [semAssinatura, setSemAssinatura] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [palavra, setPalavra] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(params.get('erro') === 'link' ? 'O link expirou ou é inválido. Peça um novo.' : '');
  const [ok, setOk] = useState('');

  // Links de convite e de nova senha no formato antigo (#access_token=...): abre a sessão e leva para criar a senha
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.includes('access_token')) return;
    const h = new URLSearchParams(hash.slice(1));
    const access_token = h.get('access_token');
    const refresh_token = h.get('refresh_token');
    const tipo = h.get('type');
    if (!access_token || !refresh_token) return;
    criarClienteNavegador().auth.setSession({ access_token, refresh_token }).then(({ error }) => {
      window.history.replaceState(null, '', window.location.pathname);
      if (error) { setErro('O link expirou ou é inválido. Use “Esqueci minha senha” para receber um novo.'); return; }
      router.replace(tipo === 'invite' ? '/redefinir-senha?novo=1' : tipo === 'recovery' ? '/redefinir-senha' : '/');
      router.refresh();
    });
  }, [router]);

  const trocar = (m: Modo) => { setModo(m); setErro(''); setOk(''); setSemAssinatura(false); };

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(''); setOk(''); setSemAssinatura(false); setCarregando(true);
    const supabase = criarClienteNavegador();
    const origem = window.location.origin;
    try {
      if (modo === 'entrar') {
        const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
        if (error) throw error;
        router.replace(voltar.startsWith('/') ? voltar : '/');
        router.refresh();
      } else if (modo === 'cadastrar') {
        // Quem assinou pela Lastlink cria a conta sem palavra-chave (o banco confere a assinatura pelo e-mail).
        // Quem recebeu uma palavra-chave informa aqui; ela é conferida agora (para avisar logo) e de novo no banco.
        const chave = palavra.trim();
        if (chave) {
          const { data: certa, error: erroChave } = await supabase.rpc('conferir_palavra_chave', { p: chave });
          if (erroChave) throw erroChave;
          if (!certa) throw new Error('palavra_chave');
        }
        const { data, error } = await supabase.auth.signUp({
          email, password: senha,
          options: {
            data: chave ? { nome, palavra_chave: chave } : { nome },
            emailRedirectTo: `${origem}/auth/callback`,
          },
        });
        if (error) {
          if (!chave && /palavra_chave|database error saving new user/i.test(error.message)) throw new Error('sem_assinatura');
          throw error;
        }
        if (data.session) { router.replace('/'); router.refresh(); }
        else setOk('Cadastro feito! Enviamos um link de confirmação para o seu e-mail.');
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${origem}/auth/callback?next=/redefinir-senha`,
        });
        if (error) throw error;
        setOk('Se o e-mail tiver cadastro, você vai receber um link para criar uma nova senha.');
      }
    } catch (err) {
      const msg = (err as Error).message || '';
      setSemAssinatura(/sem_assinatura/.test(msg));
      setErro(traduzir(msg));
    } finally {
      setCarregando(false);
    }
  }

  const titulo = modo === 'entrar' ? 'Bem-vindo de volta' : modo === 'cadastrar' ? 'Crie sua conta' : 'Recuperar senha';
  const sub = modo === 'entrar' ? 'Entre para acessar os simuladores.' : modo === 'cadastrar' ? 'Leva menos de um minuto.' : 'Informe seu e-mail e enviaremos um link.';

  return (
    <div className="login-card">
      <h2>{titulo}</h2>
      <p className="sub">{sub}</p>

      {modo !== 'esqueci' && (
        <div className="abas" role="tablist" aria-label="Entrar ou criar conta">
          <button type="button" role="tab" aria-selected={modo === 'entrar'} onClick={() => trocar('entrar')}>Entrar</button>
          <button type="button" role="tab" aria-selected={modo === 'cadastrar'} onClick={() => trocar('cadastrar')}>Criar conta</button>
        </div>
      )}

      {erro && (
        <div className="aviso erro" role="alert">
          {erro}
          {semAssinatura && <> Ainda não assinou? <a href={LINK_ASSINATURA}>Assine aqui →</a></>}
        </div>
      )}
      {ok && <div className="aviso ok" role="status">{ok}</div>}

      {modo === 'cadastrar' && (
        <a className="login-assinar" href="/assine">
          <strong>Ainda não é assinante? <span className="ir">Conheça os planos →</span></strong>
          <span>Depois da compra, volte aqui e crie sua conta com o mesmo e-mail. Quem recebeu uma palavra-chave já pode criar a conta abaixo.</span>
        </a>
      )}

      <form onSubmit={enviar}>
        {modo === 'cadastrar' && (
          <div className="campo">
            <label htmlFor="nome">Nome</label>
            <input id="nome" required autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" />
          </div>
        )}
        <div className="campo">
          <label htmlFor="email">E-mail</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@exemplo.com" />
        </div>
        {modo !== 'esqueci' && (
          <div className="campo">
            <label htmlFor="senha">Senha</label>
            <input id="senha" type="password" required minLength={6}
              autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'}
              value={senha} onChange={(e) => setSenha(e.target.value)} placeholder={modo === 'cadastrar' ? 'Mínimo de 6 caracteres' : '••••••••'} />
          </div>
        )}
        {modo === 'cadastrar' && (
          <div className="campo">
            <label htmlFor="palavra">Palavra-chave <span className="opcional">(se você recebeu uma)</span></label>
            <input id="palavra" autoComplete="off" autoCapitalize="characters" spellCheck={false}
              value={palavra} onChange={(e) => setPalavra(e.target.value)} placeholder="Assinantes podem deixar em branco" />
          </div>
        )}
        {modo === 'entrar' && (
          <div className="linha-entre">
            <button type="button" className="link" onClick={() => trocar('esqueci')}>Esqueci minha senha</button>
          </div>
        )}
        <button className="btn-primario" type="submit" disabled={carregando}>
          {carregando ? 'Aguarde…' : modo === 'entrar' ? 'Entrar' : modo === 'cadastrar' ? 'Criar conta' : 'Enviar link'}
        </button>
      </form>

      {modo === 'esqueci' && (
        <p className="nota"><button type="button" className="link" onClick={() => trocar('entrar')}>← Voltar para o login</button></p>
      )}
    </div>
  );
}
