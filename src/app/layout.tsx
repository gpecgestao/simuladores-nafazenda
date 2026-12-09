import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import { META_PIXEL_SCRIPT, META_PIXEL_NOSCRIPT_SRC } from '@/lib/pixel';

const DESCRICAO = 'Compare estratégias e veja o custo da @, o resultado por cabeça e por hectare.';

export const metadata: Metadata = {
  metadataBase: new URL('https://simuladores.nafazenda.com'),
  title: 'Simuladores NaFazenda',
  description: DESCRICAO,
  icons: { icon: '/favicon.png', apple: '/apple-touch-icon.png' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'NaFazenda.com',
    title: 'Simuladores de Recria e Engorda · NaFazenda.com',
    description: DESCRICAO,
    url: '/',
    images: [{ url: '/og-simuladores.png', width: 1200, height: 630, alt: 'Simuladores de Recria e Engorda NaFazenda.com' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Simuladores de Recria e Engorda · NaFazenda.com',
    description: DESCRICAO,
    images: ['/og-simuladores.png'],
  },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#00501e' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&display=swap" />
      </head>
      <body>
        {/* Meta Pixel */}
        <Script id="meta-pixel" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: META_PIXEL_SCRIPT }} />
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img height="1" width="1" style={{ display: 'none' }} alt="" src={META_PIXEL_NOSCRIPT_SRC} />
        </noscript>
        {children}
      </body>
    </html>
  );
}
