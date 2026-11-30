// MOSTRUÁRIO da biblioteca de efeitos (motor/src/efeitos.tsx): cada cena mostra um efeito com filmagem real.
// Serve de exemplo de uso. Os planos são sintéticos (clipes_de_teste.mjs); troque por filmagem real para julgar o efeito.
import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, Series, staticFile } from "remotion";
import { MARGEM, titulo, useTema } from "../../motor/src/marca";
import { prog } from "../../motor/src/pecas";
import {
  Aproxima, AntesDepois, CirculoMao, Etiqueta, FocoNitido, NumeroRolo, Placar, TituloJanela,
  TrocaAdesivo, TrocaCirculo, TrocaFaixa, TrocaGiro, TrocaJanela, TrocaRasgo,
} from "../../motor/src/efeitos";
import { useCurrentFrame } from "remotion";

type Cena = { tipo: string; duracao: number; nome: string; uso: string; midia: { arquivo: string; inicio?: number }[] };
type Dados = { cenas: Cena[] };
export const total = (d: Dados) => d.cenas.reduce((s, c) => s + c.duracao, 0);

const Clip: React.FC<{ arquivo: string; inicio?: number }> = ({ arquivo, inicio = 0 }) => (
  <AbsoluteFill>
    <OffthreadVideo src={staticFile(arquivo)} startFrom={Math.round(inicio * 30)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </AbsoluteFill>
);

const Rotulo: React.FC<{ nome: string; uso: string }> = ({ nome, uso }) => {
  const t = useTema();
  const f = useCurrentFrame();
  const e = prog(f, 0, 10);
  return (
    <div style={{ position: "absolute", left: MARGEM, right: MARGEM, top: 120, opacity: e, textShadow: "0 0 3px rgba(0,0,0,0.8), 0 3px 14px rgba(0,0,0,0.7)" }}>
      <div style={{ ...titulo(64), color: t.destaque }}>{nome}</div>
      <div style={{ fontFamily: "sans-serif", fontSize: 34, color: "#fff", marginTop: 8 }}>{uso}</div>
    </div>
  );
};

// troca de demonstração: A sozinho, a troca, B sozinho
const DemoTroca: React.FC<{ c: Cena; Efeito: React.FC<any>; dur: number; extra?: object }> = ({ c, Efeito, dur, extra }) => {
  const [ma, mb] = c.midia;
  const ini = 22;
  const A = <Clip arquivo={ma.arquivo} inicio={ma.inicio} />;
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={ini}>{A}</Sequence>
      <Sequence from={ini} durationInFrames={dur}>
        <Efeito a={<Clip arquivo={ma.arquivo} inicio={(ma.inicio ?? 0) + ini / 30} />} b={<Clip arquivo={mb.arquivo} inicio={mb.inicio} />} dur={dur} {...extra} />
      </Sequence>
      <Sequence from={ini + dur}><Clip arquivo={mb.arquivo} inicio={(mb.inicio ?? 0) + dur / 30} /></Sequence>
    </AbsoluteFill>
  );
};

const Demo: React.FC<{ c: Cena }> = ({ c }) => {
  const m = c.midia;
  const clip = (i = 0) => <Clip arquivo={m[i].arquivo} inicio={m[i].inicio} />;
  switch (c.tipo) {
    case "tituloJanela": return <TituloJanela texto="Verão" dur={c.duracao - 10}>{clip()}</TituloJanela>;
    case "aproxima": return <Aproxima foco={{ x: 0.35, y: 0.72 }} zoom={2}>{clip()}</Aproxima>;
    case "etiqueta": return <Etiqueta foco={{ x: 0.33, y: 0.62 }} texto="Peça nova" zoom={1.6}>{clip()}</Etiqueta>;
    case "circulo": return <>{clip()}<CirculoMao x={470} y={900} rx={250} ry={380} de={12} /></>;
    case "foco": return <FocoNitido de={{ x: 0.45, y: 0.62 }} ate={{ x: 0.55, y: 0.72 }} dur={c.duracao}>{clip()}</FocoNitido>;
    case "numero": {
      return (
        <>
          {clip()}
          <AbsoluteFill style={{ background: "rgba(0,0,0,0.35)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <NumeroRolo valor="12,5" de={8} />
            <div style={{ ...titulo(72), color: "#fff", marginTop: 10 }}>km rodados</div>
          </div>
        </>
      );
    }
    case "placar": return <>{clip()}<AbsoluteFill style={{ background: "rgba(0,0,0,0.3)" }} /><Placar linhas={["Vem aí", "novidade"]} de={6} style={{ position: "absolute", left: 0, right: 0, top: 720 }} /></>;
    case "antesDepois": return <AntesDepois antes={clip(0)} depois={clip(1)} de={20} dur={34} />;
    case "janela": return <DemoTroca c={c} Efeito={TrocaJanela} dur={26} />;
    case "giro": return <DemoTroca c={c} Efeito={TrocaGiro} dur={14} />;
    case "faixa": return <DemoTroca c={c} Efeito={TrocaFaixa} dur={18} />;
    case "circuloTroca": return <DemoTroca c={c} Efeito={TrocaCirculo} dur={20} extra={{ centro: { x: 0.5, y: 0.45 } }} />;
    case "rasgo": return <DemoTroca c={c} Efeito={TrocaRasgo} dur={22} />;
    case "adesivo": return <DemoTroca c={c} Efeito={TrocaAdesivo} dur={26} />;
    default: return clip();
  }
};

export const Video: React.FC<{ dados: Dados }> = ({ dados }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Series>
      {dados.cenas.map((c, i) => (
        <Series.Sequence key={i} durationInFrames={c.duracao}>
          <Demo c={c} />
          <Rotulo nome={c.nome} uso={c.uso} />
        </Series.Sequence>
      ))}
    </Series>
  </AbsoluteFill>
);
