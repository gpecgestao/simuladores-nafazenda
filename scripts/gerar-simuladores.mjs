// Converte os HTMLs da pasta /simuladores num módulo TypeScript,
// para que as páginas sejam servidas só a usuários logados (não ficam em /public).
import { readFileSync, writeFileSync } from 'node:fs';
const sims = ['recria', 'engorda'];
let out = '// Arquivo gerado por scripts/gerar-simuladores.mjs — não edite à mão.\n';
for (const s of sims) {
  const html = readFileSync(new URL(`../simuladores/${s}.html`, import.meta.url), 'utf8');
  out += `export const ${s} = ${JSON.stringify(html)};\n`;
}
writeFileSync(new URL('../src/lib/simuladores.generated.ts', import.meta.url), out);
console.log('Simuladores gerados:', sims.join(', '));
