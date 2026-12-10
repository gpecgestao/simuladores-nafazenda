/** Aceita só caminhos internos do site (evita mandar a pessoa para outro domínio depois do login). */
export function destinoSeguro(destino: string | null | undefined, padrao = '/'): string {
  if (!destino) return padrao;
  if (!destino.startsWith('/') || destino.startsWith('//') || destino.includes('\\')) return padrao;
  if (/[\u0000-\u001f]/.test(destino)) return padrao;
  return destino;
}
