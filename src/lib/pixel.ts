/** Meta Pixel (Facebook/Instagram Ads). Um só lugar para o ID e o código. */
export const META_PIXEL_ID = '974617600838066';

/** Código base do Meta Pixel: carrega o fbevents.js e registra o PageView. */
export const META_PIXEL_SCRIPT = `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');`;

/** Imagem de 1 px para quem está sem JavaScript. */
export const META_PIXEL_NOSCRIPT_SRC = `https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`;

/** Bloco completo para colar no <head> das páginas servidas como HTML (os simuladores). */
export const META_PIXEL_HTML = `<!-- Meta Pixel Code -->
<script>
${META_PIXEL_SCRIPT}
</script>
<noscript><img height="1" width="1" style="display:none" src="${META_PIXEL_NOSCRIPT_SRC}"/></noscript>
<!-- End Meta Pixel Code -->`;
