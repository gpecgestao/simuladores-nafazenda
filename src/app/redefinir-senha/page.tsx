'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { criarClienteNavegador } from '@/lib/supabase/client';
import { Marca } from '../marca';

export default function RedefinirSenha() {
  const router = useRouter();
  const [senha, setSenha] = useState('');
  const [conf, setConf] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (senha !== conf) { setErro('As senhas não conferem.'); return; }
    setErro(''); setCarregando(true);
    const { error } = await criarClienteNavegador().auth.updateUser({ password: senha });
    setCarregando(false);
    if (error) { setErro('Não foi possível salvar. Peça um novo link de recuperação.'); return; }
    router.replace('/');
    router.refresh();
  }

  return (
    <main className="login-form-area" style={{ minHeight: '100dvh' }}>
      <div className="login-card">
        <div style={{ marginBottom: 28 }}><Marca variante="escura" altura={52} /></div>
        <h2>Nova senha</h2>
        <p className="sub">Escolha uma senha com pelo menos 6 caracteres.</p>
        {erro && <div className="aviso erro" role="alert">{erro}</div>}
        <form onSubmit={salvar}>
          <div className="campo">
            <label htmlFor="s1">Nova senha</label>
            <input id="s1" type="password" required minLength={6} autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
          </div>
          <div className="campo">
            <label htmlFor="s2">Repita a senha</label>
            <input id="s2" type="password" required minLength={6} autoComplete="new-password" value={conf} onChange={(e) => setConf(e.target.value)} />
          </div>
          <button className="btn-primario" disabled={carregando}>{carregando ? 'Salvando…' : 'Salvar e entrar'}</button>
        </form>
      </div>
    </main>
  );
}
