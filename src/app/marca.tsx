/* eslint-disable @next/next/no-img-element */

/**
 * Logo oficial NaFazenda.com.
 * - "clara" (padrão): texto branco, para fundos verdes/escuros.
 * - "escura": texto verde-escuro, para fundos claros.
 */
export function Marca({ variante = 'clara', altura = 44 }: { variante?: 'clara' | 'escura'; altura?: number }) {
  const src = variante === 'clara' ? '/logo-nafazenda.webp' : '/logo-nafazenda-escura.webp';
  // proporção do arquivo: 598 × 175
  return (
    <img
      className="marca-logo"
      src={src}
      alt="NaFazenda.com"
      height={altura}
      width={Math.round((altura * 598) / 175)}
      style={{ height: altura, width: 'auto', display: 'block' }}
    />
  );
}
