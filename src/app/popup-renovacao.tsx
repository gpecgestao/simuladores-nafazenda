'use client';
import { useEffect, useState } from 'react';
import { LINK_ASSINATURA } from '@/lib/assinatura';

type Props = {
  motivo: 'gratuito_vencido' | 'assinatura_vencida' | 'sem_assinatura';
  terminouEm: string | null;
  email: string;
};

/** Pop-up que aparece quando o acesso (gratuito ou assinatura) acabou. */
export function PopupRenovacao({ motivo, terminouEm, email }: Props) {
  const [aberto, setAberto] = useState(true);

  useEffect(() => {
    if (!aberto) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(false); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [aberto]);

  if (!aberto) return null;

  const data = terminouEm ? new Date(terminouEm).toLocaleDateString('pt-BR') : null;
  const titulo = motivo === 'gratuito_vencido'
    ? 'Seu acesso gratuito terminou'
    : motivo === 'assinatura_vencida' ? 'Sua assinatura terminou' : 'Assine para usar os simuladores';
  const texto = motivo === 'gratuito_vencido'
    ? `O período de cortesia dos simuladores${data ? ` terminou em ${data}` : ''}. Renove para continuar comparando estratégias de recria e engorda com os números da sua fazenda.`
    : motivo === 'assinatura_vencida'
      ? `Seu acesso${data ? ` terminou em ${data}` : ' terminou'}. Renove para voltar a usar os simuladores.`
      : 'Sua conta ainda não tem uma assinatura ativa.';

  return (
    <div className="renova-fundo" onClick={() => setAberto(false)}>
      <div className="renova" role="dialog" aria-modal="true" aria-labelledby="renova-titulo" onClick={(e) => e.stopPropagation()}>
        <div className="renova-faixa" aria-hidden="true" />
        <div className="eyebrow">Simuladores NaFazenda</div>
        <h2 id="renova-titulo">{titulo}</h2>
        <p>{texto}</p>
        <a className="btn-primario renova-btn" href={LINK_ASSINATURA}>
          {motivo === 'sem_assinatura' ? 'Assinar os simuladores' : 'Renovar meu acesso'} →
        </a>
        {email && (
          <p className="renova-nota">Use o mesmo e-mail na compra (<b>{email}</b>). O acesso libera sozinho em poucos minutos.</p>
        )}
        <button type="button" className="link renova-depois" onClick={() => setAberto(false)}>Agora não</button>
      </div>
    </div>
  );
}
