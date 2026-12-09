/** Link do checkout da assinatura na Lastlink (pode ser trocado pela variável NEXT_PUBLIC_LINK_ASSINATURA na Vercel). */
export const LINK_ASSINATURA =
  process.env.NEXT_PUBLIC_LINK_ASSINATURA || 'https://lastlink.com/p/CFB1CCCD0/checkout-payment/';

/** Checkout de cada plano na página de vendas. Enquanto não houver links separados, usam o mesmo checkout. */
export const LINK_ASSINATURA_MENSAL = process.env.NEXT_PUBLIC_LINK_ASSINATURA_MENSAL || LINK_ASSINATURA;
export const LINK_ASSINATURA_ANUAL = process.env.NEXT_PUBLIC_LINK_ASSINATURA_ANUAL || LINK_ASSINATURA;
