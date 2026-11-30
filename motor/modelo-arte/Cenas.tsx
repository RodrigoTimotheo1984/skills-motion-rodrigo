// MODELO "MOTION A PARTIR DE UMA ARTE" — a estrutura do vídeo aprovado como referência de qualidade (chocotone v6).
// Copie esta pasta para videos/<AAAA-MM-DD_assunto>/ e preencha só o bloco CONFIG com os arquivos de midia/arte/arte.json
// (gerado por motor/ferramentas/preparar_arte.py). Posição, escala e câmera saem das camadas da arte.
// Roteiro (18 s, 30 qps), da referência:
//   0-2,2 s   escuro; a estrela da arte nasce grande no centro e estoura; voa até a palavra principal e corre escrevendo
//             o título, com rastro; o resto do título sobe (arranjo da arte, grande e centrado)
//   2,2-5 s   a câmera desce da parede até o produto; o produto sobe no quadro (mais perto da câmera); marca/nome do produto
//   4,9-5,4 s mergulho rápido no produto, com desfoque de movimento, entrando no cartão de vidro da lista
//   5,5-10,7  lista (sabores, itens) no vidro, um por vez, com marcador que estoura; a mesa deriva devagar atrás
//   10,6-11,2 passagem: a estrela atravessa e clarão
//   11,1-18   chamada (fica ~6,5 s), logo; a estrela atravessa o produto em escala de herói, acende os pontos de luz da
//             foto, descansa e pousa no logo disparando a varredura; a câmera avança até o fim (nada parado)
import React from "react";
import { AbsoluteFill, Easing, Img, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Dados, Trilho, total } from "../../motor/src/Padrao";
import {
  Bokeh, Brilhos, Clarao, ComGlow, Entrada, Escreve, Estrela, FraseEmPartes, FraseQuebrada, Grao, LuzQuente, Palavra, PontosDeLuz, Sobe, Varredura, Vinheta, arte, expo, inOut, k, sai, suave, t01,
} from "../../motor/src/arte";
import manifesto from "./midia/arte/arte.json";
import pontos from "./midia/arte/pontos.json";

export { total };

// ======================= CONFIG: preencha com os arquivos de midia/arte/arte.json =======================
const CONFIG = {
  cores: { escuro: "#22040A", luz: "#F3D59B", veu: "34,4,10" }, // escuro = fundo da abertura; luz = glow; veu = r,g,b
  // camadas do título, na ordem de entrada; ficam no arranjo da arte. "escreve" = a palavra que a estrela escreve
  titulo: ["TROQUE_palavra_principal.png", "TROQUE_linha_de_cima@2x.png"],
  tituloEscreve: "TROQUE_palavra_principal.png",
  // nome do produto/marca que entra com a descida da câmera (barra + texto, no arranjo da arte). [] para pular
  marca: [] as string[],
  // lista (sabores, itens): cabeçalho + itens + marcador (ornamento pequeno). Item = uma linha do arte.json ("linhas"),
  // ou várias linhas do mesmo item entre colchetes: ["..._L2@2x.png", "..._L3@2x.png"] (ex.: "Doce de Leite / com Coco")
  lista: { cabecalho: "", itens: [] as (string | string[])[], marcador: "estrela.png", vidro: "rgba(232,70,80,0.42)" },
  chamada: ["TROQUE_chamada@2x.png"], // barras e linhas da chamada, no arranjo da arte
  logo: "TROQUE_logo.png",
  aviso: "", // texto legal pequeno ("imagens meramente ilustrativas"), se houver
  // chamada [] e logo "" valem quando a peça não tem: a parte some. Recorte feito à mão (arte achatada) entra no
  // midia/arte/arte.json como uma camada a mais: { "papel": "texto", "arquivo": "...", "x", "y", "largura", "altura" }
  brilhos: ["estrela.png"], // ornamentos pequenos da arte que piscam em volta dos textos
  // ajustes para JULGAR alternativas no storyboard (render.mjs --quadros, olhe storyboard_guias.jpg): null = automático
  ajustes: { chamadaY: null as number | null, chamadaAltura: 270, chamadaLinhas: null as number | null, logoY: null as number | null,
    // como a chamada aparece (escolha de design: sobe, palavra, linha, escala, luz, escreve) e se entra em partes:
    // chamadaPartes = índices de palavra onde cada parte termina (ex.: [4]); null = a frase inteira de uma vez.
    // Em partes, cada uma fica o tempo de leitura dela: confira se a duração do video.json comporta a soma.
    entradaChamada: "sobe" as Entrada, chamadaPartes: null as number[] | null },
};
// =======================================================================================================

type C = { arquivo: string; x: number; y: number; largura: number; altura: number; papel?: string; linhas?: C[]; palavras?: Palavra[] | null; cor?: string };
const todas: C[] = (manifesto.camadas as C[]).flatMap((c) => [c, ...((c.linhas as C[]) ?? [])]);
const cam = (a: string): C => {
  const c = todas.find((x) => x.arquivo === a);
  if (!c) throw new Error(`CONFIG: ${a} não está em midia/arte/arte.json`);
  return c;
};
// grupo de camadas no arranjo da arte, escalado para caber em maxW e centrado em (cx, topo ou centro)
const grupo = (arqs: string[], maxW: number, maxEsc: number) => {
  const cs = arqs.map(cam);
  const x0 = Math.min(...cs.map((c) => c.x)), y0 = Math.min(...cs.map((c) => c.y));
  const x1 = Math.max(...cs.map((c) => c.x + c.largura)), y1 = Math.max(...cs.map((c) => c.y + c.altura));
  const e = Math.min(maxEsc, maxW / (x1 - x0));
  return { e, w: (x1 - x0) * e, h: (y1 - y0) * e, pos: (c: C) => ({ left: (c.x - x0) * e, top: (c.y - y0) * e, width: c.largura * e, height: c.altura * e }) };
};
const ehForma = (a: string) => cam(a).papel === "forma";

const W = manifesto.largura, H = manifesto.altura;
const prod = (manifesto.camadas as any[]).find((c) => c.papel === "produto");
const [PX0, PY0, PX1, PY1] = prod ? prod.caixa_do_produto : [0, H * 0.4, W, H * 0.75];
const FY = (PY0 + PY1) / 2; // centro do produto na foto
const LUZ = CONFIG.cores.luz;

// tempos (quadros a 30 qps), da referência
const B_FIM = 150; // fim da descida (entra a lista)
const PASSA = 318; // passagem para a chamada
const ESTRELA_FECHO = [392, 428]; // a estrela atravessa o produto
const POUSA = 488; // a estrela pousa no logo

const camera = (f: number) => {
  if (f < PASSA + 8) {
    const s = k(f, [0, 58, 100, B_FIM - 4, B_FIM + 10, 200], [1.34, 1.38, 1.16, 1.19, 1.54, 1.44]);
    const alvo = k(f, [0, 58, 100, B_FIM - 4, B_FIM + 10, 200], [0, 0, 1150, 1150, 1420, 1400]);
    const ty = f < 58 ? 0 : alvo - s * FY * k(f, [58, 100], [0, 1]);
    return { s, ty: Math.min(0, Math.max(ty, H - s * H)) };
  }
  // push contido: com 1,3x a borda de baixo do produto descia até o logo (chocotone v7)
  const s = k(f, [PASSA + 8, 540], [1.16, 1.24], Easing.bezier(0.3, 0, 0.7, 1));
  return { s, ty: Math.max(980 - s * FY, H - s * H) };
};

const Cenario: React.FC = () => {
  const f = useCurrentFrame();
  const { s, ty } = camera(f);
  const fim = f >= PASSA + 8;
  const borrao = Math.min(9, Math.abs(camera(f + 1).s - s) * 380); // desfoque de movimento no mergulho
  const sobe = spring({ frame: f - 66, fps: 30, config: { damping: 17, mass: 1.1 } });
  const py = fim ? k(f, [PASSA + 8, PASSA + 40], [60, 0], expo) : (1 - sobe) * 900;
  const ps = fim ? k(f, [PASSA + 8, 540], [1.04, 1.0], Easing.linear) : 1 + (1 - sobe) * 0.12;
  const blurFundo = fim ? 7 : k(f, [0, 52, 96, B_FIM, 190], [10, 10, 5, 5, 16]);
  const blurProd = fim ? 0 : k(f, [B_FIM + 6, 196], [0, 6]);
  const escurece = fim ? 0.15 : k(f, [B_FIM + 6, 196], [0, 0.32]);
  const camada: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: W, height: H };
  const deriva = k(f, [B_FIM + 10, 320], [26, -26], suave);
  return (
    <AbsoluteFill style={{ transformOrigin: "540px 0px", transform: `translateX(${deriva}px) translateY(${ty}px) scale(${s})`, filter: borrao > 0.3 ? `blur(${borrao}px)` : undefined }}>
      <Img src={arte(prod ? "fundo_limpo.jpg" : "foto.jpg")} style={{ ...camada, filter: `blur(${blurFundo}px) saturate(1.08)`, transform: "scale(1.03)" }} />
      {prod ? (
        <div style={{ ...camada, transformOrigin: `50% ${PY1}px`, transform: `translateY(${py}px) scale(${ps})`, filter: `blur(${blurProd}px)` }}>
          <div style={{ position: "absolute", left: PX0, top: PY1 - 90, width: PX1 - PX0, height: 180, borderRadius: "50%",
            background: "radial-gradient(closest-side, rgba(20,4,2,0.55), rgba(20,4,2,0))" }} />
          <Img src={arte("produto.png")} style={camada} />
          <Varredura f={f} de={112} dur={34} mascara={arte("produto.png")} />
          <PontosDeLuz f={f} pontos={pontos.luzes as number[][]} acende={(x, i) => ESTRELA_FECHO[0] + Math.min(1, (x * 1.24 + 60) / 1100) * (ESTRELA_FECHO[1] - ESTRELA_FECHO[0]) + (i % 3) * 2} />
        </div>
      ) : null}
      <AbsoluteFill style={{ background: `rgba(${CONFIG.cores.veu},${escurece})` }} />
    </AbsoluteFill>
  );
};

const Abertura: React.FC = () => {
  const f = useCurrentFrame();
  if (f > 95) return null;
  const flash = k(f, [10, 16, 34], [0, 1, 0], Easing.out(Easing.quad));
  const escuro = 1 - t01(f, 12, 16, Easing.out(Easing.quad));
  const subida = k(f, [58, 92], [0, 1], inOut);
  const vel = Math.abs(k(f + 1, [58, 92], [0, 1], inOut) - subida);
  const g = grupo(CONFIG.titulo, 900, 1.6);
  const L = 540 - g.w / 2, T = 700 - g.h / 2;
  const pe = g.pos(cam(CONFIG.tituloEscreve));
  const ex0 = L + pe.left, ex1 = L + pe.left + pe.width, ey = T + pe.top + pe.height * 0.55;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: CONFIG.cores.escuro, opacity: escuro }} />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-subida * 1250}px)`, filter: `blur(${Math.min(14, vel * 260)}px)`, opacity: 1 - k(f, [74, 92], [0, 1]) }}>
        <Brilhos de={20} ate={95} imagens={CONFIG.brilhos.map(arte)} pontos={[[150, T - 60, 120], [930, T, 150], [210, T + g.h + 120, 90], [880, T + g.h + 140, 110]]} />
        {CONFIG.titulo.map((a, i) => {
          const p = g.pos(cam(a));
          if (a === CONFIG.tituloEscreve) {
            const esc = k(f, [22, 52], [0, 1], Easing.bezier(0.33, 0, 0.2, 1));
            return <div key={a} style={{ position: "absolute", left: L + p.left, top: T + p.top }}><Escreve p={esc} w={p.width} h={p.height}><ComGlow src={arte(a)} w={p.width} h={p.height} forca={0.6 + 0.15 * Math.sin(f / 6)} cor={LUZ} /></Escreve></div>;
          }
          const de = 28 + i * 8;
          return ehForma(a)
            ? <Img key={a} src={arte(a)} style={{ position: "absolute", left: L + p.left, top: T + p.top, width: p.width, height: p.height, transform: `scaleX(${t01(f, de, 16)})` }} />
            : <Sobe key={a} t={t01(f, de, 16)} style={{ position: "absolute", left: L + p.left, top: T + p.top, width: p.width }}><ComGlow src={arte(a)} w={p.width} h={p.height} forca={0.5} cor={LUZ} /></Sobe>;
        })}
      </div>
      {/* estrela-herói: nasce grande no centro e estoura; voa ao começo da palavra e corre escrevendo */}
      <Estrela x={k(f, [0, 16, 22, 52], [540, 540, ex0, ex1], Easing.bezier(0.4, 0, 0.3, 1))}
        y={k(f, [0, 16, 22], [ey, ey, ey], Easing.linear) + Math.sin(k(f, [22, 52], [0, 1], Easing.linear) * Math.PI * 3) * 34 * k(f, [22, 28, 46, 52], [0, 1, 1, 0], Easing.linear)}
        tam={k(f, [0, 16, 22, 52, 62], [80, 340, 100, 100, 0], Easing.out(Easing.quad)) + flash * 200} giro={f * 5} cor={LUZ}
        op={k(f, [52, 64], [1, 0], Easing.linear)} raio={Math.max(flash, k(f, [22, 28, 46, 54], [0, 0.45, 0.45, 0], Easing.linear))} />
      <Clarao op={flash * 0.85} y={(ey / 1920) * 100} />
    </AbsoluteFill>
  );
};

const Marca: React.FC = () => {
  const f = useCurrentFrame();
  if (!CONFIG.marca.length || f < 88 || f > B_FIM + 20) return null;
  const fora = t01(f, B_FIM - 2, 16, sai);
  const g = grupo(CONFIG.marca, 860, 1.5);
  const L = 540 - g.w / 2, T = 300;
  return (
    <AbsoluteFill style={{ opacity: 1 - fora, transform: `translateY(${-fora * 120}px)` }}>
      {CONFIG.marca.map((a, i) => {
        const p = g.pos(cam(a)), t = t01(f, 92 + i * 6, 16);
        return ehForma(a)
          ? <Img key={a} src={arte(a)} style={{ position: "absolute", left: L + p.left, top: T + p.top, width: p.width, height: p.height, transform: `scaleX(${t})`, boxShadow: "0 10px 40px rgba(0,0,0,0.35)" }} />
          : <Sobe key={a} t={t} style={{ position: "absolute", left: L + p.left, top: T + p.top, width: p.width }}><ComGlow src={arte(a)} w={p.width} h={p.height} forca={0.45} cor={LUZ} /></Sobe>;
      })}
    </AbsoluteFill>
  );
};

const Lista: React.FC = () => {
  const f = useCurrentFrame();
  const { lista } = CONFIG;
  if (!lista.itens.length || f < 150 || f > PASSA + 10) return null;
  const cartao = spring({ frame: f - 156, fps: 30, config: { damping: 18 } });
  const fora = t01(f, PASSA - 8, 12, sai);
  // cada item: uma ou mais linhas, mantendo o arranjo delas na arte
  const itens = lista.itens.map((it) => {
    const linhas = (Array.isArray(it) ? it : [it]).map(cam);
    const x0 = Math.min(...linhas.map((c) => c.x)), y0 = Math.min(...linhas.map((c) => c.y));
    return { linhas, x0, y0, largura: Math.max(...linhas.map((c) => c.x + c.largura)) - x0, altura: Math.max(...linhas.map((c) => c.y + c.altura)) - y0 };
  });
  const E = Math.min(2.15, 720 / Math.max(...itens.map((c) => c.largura))); // cresce até 2,15x, sem passar da largura do vidro
  const cab = lista.cabecalho ? cam(lista.cabecalho) : null;
  const EC = cab ? Math.min(1.8, 720 / cab.largura) : 0;
  const passo = Math.min(...itens.map((c) => Math.min(...c.linhas.map((l) => l.altura)))) * E * 0.6;
  let y = 360 + (cab ? cab.altura * EC + 60 : 0);
  const topos = itens.map((c) => { const t = y; y += c.altura * E + passo; return t; });
  const altura = y - 300 + 20;
  return (
    <AbsoluteFill style={{ opacity: 1 - fora }}>
      <div style={{ position: "absolute", left: 90, top: 300, width: 900, height: altura, borderRadius: 40,
        background: `linear-gradient(160deg, ${lista.vidro}, rgba(0,0,0,0.12))`, border: "2px solid rgba(255,255,255,0.22)",
        backdropFilter: "blur(18px)", boxShadow: "0 30px 80px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.25)",
        opacity: Math.min(1, cartao * 1.4), transform: `translateY(${(1 - cartao) * 140}px) scale(${0.94 + 0.06 * cartao})` }} />
      {cab ? <Sobe t={t01(f, 166, 16)} style={{ position: "absolute", left: 160, top: 360, width: cab.largura * EC + 20 }}><ComGlow src={arte(lista.cabecalho)} w={cab.largura * EC} h={cab.altura * EC} forca={0.4} cor={LUZ} /></Sobe> : null}
      {itens.map((c, i) => {
        const de = 182 + i * Math.min(22, 110 / itens.length);
        const pop = spring({ frame: f - de + 3, fps: 30, config: { damping: 9, stiffness: 180 } });
        const brilha = k(f, [de, de + 8, de + 30], [0, 1, 0.25], Easing.out(Easing.quad));
        const h1 = c.linhas[0].altura * E;
        return (
          <div key={i} style={{ position: "absolute", left: 160, top: topos[i] }}>
            <div style={{ position: "absolute", left: 0, top: h1 * 0.5 - 17, width: 34, height: 34, transform: `scale(${pop}) rotate(${(1 - pop) * 90}deg)` }}>
              <div style={{ position: "absolute", inset: -24, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,220,160,0.9), rgba(255,200,120,0))", opacity: brilha, mixBlendMode: "screen" }} />
              <Img src={arte(lista.marcador)} style={{ width: 34, height: 34, filter: `drop-shadow(0 0 8px ${LUZ})` }} />
            </div>
            {c.linhas.map((l, j) => (
              <Sobe key={l.arquivo} t={t01(f, de + j * 3, 16)} style={{ position: "absolute", left: 62 + (l.x - c.x0) * E, top: (l.y - c.y0) * E, width: l.largura * E + 40 }}>
                <ComGlow src={arte(l.arquivo)} w={l.largura * E} h={l.altura * E} forca={0.35 + brilha * 0.6} cor={LUZ} />
              </Sobe>
            ))}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Passagem: React.FC = () => {
  const f = useCurrentFrame();
  if (f < PASSA - 14 || f > PASSA + 30) return null;
  const p = k(f, [PASSA - 14, PASSA + 6], [0, 1], Easing.bezier(0.5, 0, 0.3, 1));
  const flash = k(f, [PASSA, PASSA + 8, PASSA + 28], [0, 1, 0], Easing.out(Easing.quad));
  return (
    <AbsoluteFill>
      <Estrela x={k(f, [PASSA - 14, PASSA + 6], [1000, 540])} y={k(f, [PASSA - 14, PASSA + 6], [380, 900])} tam={60 + p * 420} giro={p * 180} cor={LUZ}
        op={1 - k(f, [PASSA + 8, PASSA + 20], [0, 1])} raio={p * 1.2} />
      <Clarao op={flash} y={47} />
    </AbsoluteFill>
  );
};

const Fecho: React.FC = () => {
  const f = useCurrentFrame();
  if (f < PASSA + 4) return null;
  // a peça pode não ter chamada ou logo separados: as partes vazias somem e a estrela pousa no centro
  const g = CONFIG.chamada.length ? grupo(CONFIG.chamada, 944, 1.15) : null;
  // gatilho: se a chamada no arranjo da arte fica pequena e comprida no quadro (linha com menos de ~80 px), ela é
  // requebrada em mais linhas, maiores, com as mesmas palavras e barras da arte. Olhe o resultado no storyboard.
  const textos = CONFIG.chamada.map(cam).filter((c) => c.papel !== "forma");
  const palavrasCham = textos.flatMap((c) => c.palavras ?? []);
  const corBarra = CONFIG.chamada.map(cam).find((c) => c.papel === "forma")?.cor ?? null;
  const pequena = g ? Math.max(...textos.map((c) => c.altura)) * g.e < 80 : false;
  const requebra = pequena && palavrasCham.length === textos.reduce((n, c) => n + ((c as any).texto ?? "").split(/\s+/).filter(Boolean).length, 0) && palavrasCham.length > 1;
  const partes = !!CONFIG.ajustes.chamadaPartes?.length && palavrasCham.length > 1;
  const L = g ? 540 - g.w / 2 : 0, T = CONFIG.ajustes.chamadaY ?? 300;
  const lg = CONFIG.logo ? cam(CONFIG.logo) : { largura: 1, altura: 0 } as C;
  const LW = CONFIG.logo ? Math.min(470, lg.largura * 1.6) : 0, LH = CONFIG.logo ? (LW * lg.altura) / lg.largura : 0;
  const logo = spring({ frame: f - (PASSA + 42), fps: 30, config: { damping: 15 } });
  const [A, B] = ESTRELA_FECHO;
  // logo sobre o chão, longe do produto: confira no storyboard a folga (≥ 40 px) até o produto e o que estiver embaixo dele
  const LX = 540 - LW / 2, LY = CONFIG.ajustes.logoY ?? 1440;
  const x = k(f, [A, B, B + 8, POUSA - 20, POUSA], [-60, 930, 960, 930, LX + LW * 0.1], suave);
  const y = k(f, [A, B, B + 8, POUSA - 20, POUSA], [880, 960, 940, 980, LY + LH * 0.5], suave);
  const tam = k(f, [A, A + 10, B, B + 14, POUSA - 20, POUSA, POUSA + 12, POUSA + 30], [120, 460, 420, 200, 180, 300, 360, 0], Easing.linear);
  const flashMesa = k(f, [A + 10, A + 18, A + 34], [0, 0.55, 0], Easing.out(Easing.quad));
  const flashLogo = k(f, [POUSA, POUSA + 6, POUSA + 24], [0, 0.5, 0], Easing.out(Easing.quad));
  return (
    <AbsoluteFill>
      {partes ? <FraseEmPartes f={f} de={PASSA + 12} palavras={palavrasCham} cortes={CONFIG.ajustes.chamadaPartes!} x={80} y={CONFIG.ajustes.chamadaY ?? 300}
        maxW={920} maxH={CONFIG.ajustes.chamadaAltura} barra={corBarra} glow={LUZ} entrada={CONFIG.ajustes.entradaChamada} /> : null}
      {requebra && !partes ? <FraseQuebrada f={f} de={PASSA + 12} palavras={palavrasCham} x={80} y={CONFIG.ajustes.chamadaY ?? 300} maxW={920}
        maxH={CONFIG.ajustes.chamadaAltura} barra={corBarra} glow={LUZ} linhas={CONFIG.ajustes.chamadaLinhas ?? undefined} entrada={CONFIG.ajustes.entradaChamada} /> : null}
      {g && !requebra && !partes && CONFIG.chamada.map((a, i) => {
        const p = g.pos(cam(a)), t = t01(f, PASSA + 12 + i * 5, 16);
        return ehForma(a)
          ? <Img key={a} src={arte(a)} style={{ position: "absolute", left: L + p.left, top: T + p.top, width: p.width, height: p.height, transform: `scaleX(${t})`, transformOrigin: "0 50%", boxShadow: "0 8px 30px rgba(0,0,0,0.35)" }} />
          : <Sobe key={a} t={t} style={{ position: "absolute", left: L + p.left, top: T + p.top, width: p.width + 20 }}><ComGlow src={arte(a)} w={p.width} h={p.height} forca={0.3} cor={LUZ} /></Sobe>;
      })}
      <Brilhos de={PASSA + 30} ate={540} imagens={CONFIG.brilhos.map(arte)} pontos={[[110, 240, 100], [985, 470, 120], [70, 560, 70], [1000, 250, 60]]} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${(x / 1080) * 100}% ${(y / 1920) * 100}%, rgba(255,236,190,0.9), rgba(255,190,110,0.35) 30%, rgba(255,150,60,0) 60%)`, opacity: Math.max(flashMesa, flashLogo), mixBlendMode: "screen" }} />
      <Estrela x={x} y={y} tam={tam} giro={f * 5} cor={LUZ} op={k(f, [A, A + 4, POUSA + 20, POUSA + 32], [0, 1, 1, 0], Easing.linear)} raio={k(f, [A, A + 10, B + 10, POUSA - 10, POUSA, POUSA + 20], [0.4, 1.3, 1.0, 0.4, 1.2, 0], Easing.linear)} />
      {CONFIG.logo ? (
        <div style={{ position: "absolute", left: LX, top: LY, width: LW, height: LH, opacity: Math.min(1, logo * 1.5), transform: `translateY(${(1 - logo) * 60}px) scale(${0.85 + 0.15 * logo})` }}>
          <ComGlow src={arte(CONFIG.logo)} w={LW} h={LH} forca={0.45} cor="#FFFFFF" />
          <div style={{ position: "absolute", inset: 0 }}><Varredura f={f} de={POUSA + 2} dur={30} mascara={arte(CONFIG.logo)} /></div>
        </div>
      ) : null}
      {CONFIG.aviso ? (() => { const av = cam(CONFIG.aviso), aw = Math.min(900, av.largura * 1.2); return <Img src={arte(CONFIG.aviso)} style={{ position: "absolute", left: 540 - aw / 2, top: LY + LH + 40, width: aw, height: (aw * av.altura) / av.largura, opacity: t01(f, PASSA + 60, 20) * 0.9 }} />; })() : null}
    </AbsoluteFill>
  );
};

export const Video: React.FC<{ dados: Dados }> = ({ dados }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <Trilho dados={dados}>
      <AbsoluteFill style={{ background: CONFIG.cores.escuro, opacity: k(f, [durationInFrames - 6, durationInFrames - 1], [1, 0.92]) }}>
        <Cenario />
        <Bokeh plano={0} />
        <Bokeh plano={1} />
        <Abertura />
        <Marca />
        <Lista />
        <Fecho />
        <Bokeh plano={2} />
        <Passagem />
        <LuzQuente picos={[4, PASSA]} />
        <Vinheta />
        <Grao />
      </AbsoluteFill>
    </Trilho>
  );
};
