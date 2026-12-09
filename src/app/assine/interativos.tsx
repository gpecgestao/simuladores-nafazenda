'use client';
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';

const reais = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

/** Calculadora da dobra "quanto pode custar uma decisão": diferença por cabeça × tamanho do lote. */
export function Calculadora() {
  const [porCabeca, setPorCabeca] = useState(20);
  const [lote, setLote] = useState(300);
  const total = porCabeca * lote;
  const meses = Math.floor(total / 19.9);

  return (
    <div className="v-calc">
      <div className="v-calc-campos">
        <label className="v-calc-campo">
          <span className="v-calc-rot">Diferença entre duas estratégias</span>
          <span className="v-calc-valor">{reais(porCabeca)} <small>por cabeça</small></span>
          <input type="range" min={5} max={150} step={5} value={porCabeca}
            onChange={(e) => setPorCabeca(Number(e.target.value))} aria-label="Diferença por cabeça, em reais" />
        </label>
        <label className="v-calc-campo">
          <span className="v-calc-rot">Tamanho do lote</span>
          <span className="v-calc-valor">{lote.toLocaleString('pt-BR')} <small>cabeças</small></span>
          <input type="range" min={50} max={3000} step={50} value={lote}
            onChange={(e) => setLote(Number(e.target.value))} aria-label="Tamanho do lote, em cabeças" />
        </label>
      </div>
      <div className="v-calc-resultado" aria-live="polite">
        <span className="v-calc-rot">No resultado do ciclo, isso é</span>
        <strong>{reais(total)}</strong>
        <span className="v-calc-nota">
          o equivalente a {meses.toLocaleString('pt-BR')} meses de assinatura mensal.
        </span>
      </div>
    </div>
  );
}

const ANALISES = [
  {
    id: 'caminhos',
    nome: 'Mapa de caminhos',
    texto: 'Cruza o custo do suplemento com o preço de venda e mostra qual estratégia vence em cada combinação, e por quanto. Você enxerga a partir de que preço a decisão muda.',
    img: '/vendas/recria-caminhos.webp', w: 1600, h: 881,
  },
  {
    id: 'ate-quanto',
    nome: 'Até quanto vale pagar',
    texto: 'O preço máximo de cada suplemento para empatar com a sua referência. Leve esse número para a negociação com o fornecedor.',
    img: '/vendas/recria-ate-quanto.webp', w: 760, h: 899,
  },
  {
    id: 'risco',
    nome: 'Folga do ganho adicional',
    texto: 'Quanto o ganho de peso extra pode ficar abaixo do esperado antes de o investimento deixar de se pagar. Uma estratégia com folga pequena é uma aposta arriscada.',
    img: '/vendas/recria-risco.webp', w: 1200, h: 703,
  },
  {
    id: 'composicao',
    nome: 'Composição do custo',
    texto: 'Reposição, ágio, pasto, suplemento e outros custos, por cabeça. Mostra onde o dinheiro está indo e quanto do lucro da produção o ágio consome.',
    img: '/vendas/recria-composicao.webp', w: 1600, h: 687,
  },
  {
    id: 'arroba',
    nome: 'Custo da @ produzida × final',
    texto: 'O custo de cada arroba que o animal ganhou na fazenda e o custo da arroba vendida, com a reposição. Lado a lado com o preço de venda.',
    img: '/vendas/recria-custo-arroba.webp', w: 1600, h: 654,
  },
];

/** Galeria das análises: uma aba por recurso, com o print real do simulador. */
export function GaleriaAnalises() {
  const [atual, setAtual] = useState(ANALISES[0].id);
  const a = ANALISES.find((x) => x.id === atual)!;
  return (
    <div className="v-galeria">
      <div className="v-galeria-abas" role="tablist" aria-label="Análises do simulador">
        {ANALISES.map((x) => (
          <button key={x.id} type="button" role="tab" id={`aba-${x.id}`} aria-selected={x.id === atual}
            aria-controls="painel-analise" onClick={() => setAtual(x.id)}>
            <span className="v-galeria-nome">{x.nome}</span>
            <span className="v-galeria-texto">{x.texto}</span>
          </button>
        ))}
      </div>
      <div className="v-galeria-tela" role="tabpanel" id="painel-analise" aria-labelledby={`aba-${a.id}`}>
        <img key={a.id} src={a.img} width={a.w} height={a.h} alt={`Print do simulador: ${a.nome}`} loading="lazy" />
      </div>
    </div>
  );
}
