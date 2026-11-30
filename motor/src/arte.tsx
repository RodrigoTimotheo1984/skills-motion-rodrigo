// PEÇAS PARA MOTION A PARTIR DE UMA ARTE (PSD + PNG). Saíram do vídeo de referência de qualidade (chocotone v6,
// aprovado): veja skills/motion-designer-senior/referencias/motion-de-arte.md e o modelo em motor/modelo-arte/.
// Tudo é parametrizado por cor e imagem: serve para qualquer cliente. Os assets ficam em <vídeo>/midia/arte/
// (gerados por motor/ferramentas/preparar_arte.py) e entram com staticFile("arte/<arquivo>").
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";

export const arte = (n: string) => staticFile(`arte/${n}`);

// curvas da casa (oficio.md): entrada expo, troca inOut, saída rápida
export const expo = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.76, 0, 0.24, 1);
export const suave = Easing.bezier(0.45, 0, 0.55, 1);
export const sai = Easing.bezier(0.7, 0, 0.84, 0);

// interpolação por chaves, com curva e sem passar dos limites
export const k = (f: number, q: number[], v: number[], e: (t: number) => number = inOut) =>
  interpolate(f, q, v, { easing: e, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
export const t01 = (f: number, de: number, dur: number, e = expo) => k(f, [de, de + dur], [0, 1], e);

// "#RRGGBB" -> "r,g,b"
const rgb = (hex: string) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};

// ---------- luz ----------

// faixa de luz que atravessa a figura, só onde há pixel (máscara da própria imagem). Use no produto e no logo.
export const Varredura: React.FC<{ f: number; de: number; dur: number; mascara: string; forca?: number }> = ({ f, de, dur, mascara, forca = 0.42 }) => {
  const p = k(f, [de, de + dur], [-0.35, 1.35], suave);
  if (f < de || f > de + dur) return null;
  return (
    <div style={{ position: "absolute", inset: 0, mixBlendMode: "screen",
      WebkitMaskImage: `url(${mascara})`, WebkitMaskSize: "100% 100%", maskImage: `url(${mascara})`, maskSize: "100% 100%",
      background: `linear-gradient(110deg, rgba(255,230,180,0) ${p * 100 - 9}%, rgba(255,236,200,${forca}) ${p * 100}%, rgba(255,230,180,0) ${p * 100 + 9}%)` }} />
  );
};

// estrela/ornamento da arte com halo (queda suave, sem disco) e raio anamórfico. É o "herói" de luz do vídeo.
export const Estrela: React.FC<{ x: number; y: number; tam: number; giro: number; op: number; raio?: number; src?: string; cor?: string }> = ({
  x, y, tam, giro, op, raio = 0, src = arte("estrela.png"), cor = "#F3D59B",
}) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: op }}>
    {raio > 0 ? (
      <div style={{ position: "absolute", left: -900 * raio, top: -6, width: 1800 * raio, height: 12, borderRadius: 6,
        background: `linear-gradient(90deg, rgba(${rgb(cor)},0), rgba(255,240,215,0.95) 50%, rgba(${rgb(cor)},0))`, filter: "blur(3px)", mixBlendMode: "screen" }} />
    ) : null}
    <div style={{ position: "absolute", left: -tam, top: -tam, width: tam * 2, height: tam * 2, borderRadius: "50%",
      background: `radial-gradient(closest-side, rgba(255,235,195,0.75), rgba(${rgb(cor)},0.32) 28%, rgba(${rgb(cor)},0.1) 58%, rgba(${rgb(cor)},0.025) 82%, rgba(${rgb(cor)},0))`, mixBlendMode: "screen" }} />
    <Img src={src} style={{ position: "absolute", left: -tam / 2, top: -tam / 2, width: tam, height: tam,
      transform: `rotate(${giro}deg)`, filter: `drop-shadow(0 0 ${tam / 10}px ${cor}) brightness(1.5)` }} />
  </div>
);

// clarão que toma a tela (estouro da abertura, passagens)
export const Clarao: React.FC<{ op: number; x?: number; y?: number; cor?: string }> = ({ op, x = 50, y = 40, cor = "#FFB464" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% ${y}%, rgba(255,240,210,1), rgba(${rgb(cor)},0.6) 55%, rgba(${rgb(cor)},0.15))`, opacity: op, mixBlendMode: "screen", pointerEvents: "none" }} />
);

// pontos de luz que já existem na foto (pisca-pisca, velas, vitrine): acendem quando a estrela passa e ficam acesos
export const PontosDeLuz: React.FC<{ f: number; pontos: number[][]; acende: (x: number, i: number) => number }> = ({ f, pontos, acende }) => (
  <>
    {pontos.map(([x, y], i) => {
      const passa = acende(x, i);
      const liga = t01(f, passa, 6, Easing.out(Easing.quad));
      const flash = k(f, [passa, passa + 4, passa + 20], [0, 1, 0.25], Easing.out(Easing.quad));
      const pisca = 0.75 + 0.25 * Math.sin(f / (5 + (i % 4)) + i * 1.7);
      const r = 24 + flash * 46;
      return <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%",
        background: "radial-gradient(closest-side, rgba(255,240,190,0.95), rgba(255,200,110,0.35) 40%, rgba(255,180,80,0))", mixBlendMode: "screen",
        opacity: liga * pisca * (0.9 + flash * 0.6) }} />;
    })}
  </>
);

// ---------- pós-processamento ----------

// bokeh em 3 planos (0 atrás do produto, 1 entre produto e texto, 2 na frente, grande e desfocado)
export const Bokeh: React.FC<{ plano: 0 | 1 | 2; quente?: string; frio?: string }> = ({ plano, quente = "#FFD696", frio = "#FFF6E1" }) => {
  const f = useCurrentFrame();
  const n = [26, 16, 7][plano], tam = [10, 26, 90][plano], desf = [1, 4, 16][plano], vel = [0.35, 0.8, 1.8][plano];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const r = (c: string) => random(`b${plano}-${i}-${c}`);
        const x = r("x") * 1080 + Math.sin((f + r("p") * 200) / (40 + r("q") * 40)) * 22;
        const y = ((r("y") * 2300 - f * vel * (0.6 + r("v"))) % 2300 + 2300) % 2300 - 200;
        const d = tam * (0.6 + r("d") * 0.9);
        const brilho = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin((f + r("t") * 300) / (9 + r("u") * 14)));
        const cor = rgb(r("c") > 0.3 ? quente : frio);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: d, height: d, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(${cor},0.95), rgba(${cor},0) 70%)`,
          opacity: brilho * [0.9, 0.55, 0.28][plano], filter: `blur(${desf}px)`, mixBlendMode: "screen" }} />;
      })}
    </AbsoluteFill>
  );
};

// grão animado (muda a cada quadro), fino
export const Grao: React.FC<{ forca?: number }> = ({ forca = 0.11 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: forca, pointerEvents: "none" }}>
      <svg width="1080" height="1920">
        <filter id="grao"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 24} stitchTiles="stitch" /></filter>
        <rect width="1080" height="1920" filter="url(#grao)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Vinheta: React.FC<{ cor?: string; forca?: number }> = ({ cor = "#120206", forca = 0.62 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 62% at 50% 46%, rgba(0,0,0,0) 55%, rgba(${rgb(cor)},${forca}) 100%)`, pointerEvents: "none" }} />
);

// light leak quente: forte nos picos (abertura, passagens) e respirando de leve o resto do tempo
export const LuzQuente: React.FC<{ picos: number[] }> = ({ picos }) => {
  const f = useCurrentFrame();
  const pico = Math.max(0.16, ...picos.map((p) => k(f, [p - 6, p + 6, p + 40], [0, 0.85, 0.15], Easing.out(Easing.quad))));
  const x = 30 + Math.sin(f / 45) * 25;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none", opacity: pico,
      background: `radial-gradient(ellipse 60% 40% at ${x}% 8%, rgba(255,150,60,0.75), rgba(255,90,30,0) 70%),
                   radial-gradient(ellipse 45% 30% at ${100 - x}% 96%, rgba(255,190,110,0.45), rgba(255,120,40,0) 70%)` }} />
  );
};

// ---------- tipografia (PNG das camadas de texto da arte, em 2x) ----------

// glow contido: a mesma imagem desfocada por baixo, em tela. Forte demais vira halo rosa: fique entre 0.2 e 0.7.
export const ComGlow: React.FC<{ src: string; w: number; h: number; forca?: number; cor?: string; style?: React.CSSProperties }> = ({
  src, w, h, forca = 0.5, cor = "#F3D59B", style,
}) => (
  <div style={{ position: "relative", width: w, height: h, ...style }}>
    <Img src={src} style={{ position: "absolute", inset: 0, width: w, height: h, filter: `blur(${14 * forca}px) drop-shadow(0 0 ${18 * forca}px ${cor})`, opacity: 0.32 * Math.min(1, forca), mixBlendMode: "screen" }} />
    <Img src={src} style={{ position: "absolute", inset: 0, width: w, height: h, filter: `drop-shadow(0 0 ${6 * forca}px ${cor}aa)` }} />
  </div>
);

// escreve da esquerda para a direita, com borda macia e brilho na ponta. A FOLGA existe porque a máscara cortava
// o glow e desenhava uma caixa atrás do texto (defeito real do primeiro teste).
const FOLGA = 60;
export const Escreve: React.FC<{ p: number; w: number; h: number; children: React.ReactNode }> = ({ p, w, h, children }) => {
  const borda = 140;
  const pos = p * (w + borda + FOLGA) + FOLGA;
  const m = p >= 1 ? "none" : `linear-gradient(90deg, #000 ${pos - borda}px, rgba(0,0,0,0) ${pos}px)`;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", left: -FOLGA, top: -FOLGA, padding: FOLGA, WebkitMaskImage: m, maskImage: m }}>{children}</div>
      {p > 0 && p < 0.92 ? (
        <div style={{ position: "absolute", left: pos - FOLGA - borda * 0.6 - 60, opacity: 1 - k(p, [0.75, 0.92], [0, 1], Easing.linear), top: h * 0.1, width: 120, height: h * 0.8, borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(255,240,200,0.9), rgba(255,200,120,0))", mixBlendMode: "screen", filter: "blur(6px)" }} />
      ) : null}
    </div>
  );
};

// sobe de dentro de uma janela de borda macia, tirando o desfoque (entrada padrão de texto)
export const Sobe: React.FC<{ t: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, children, style }) => (
  <div style={style}>
    <div style={{ padding: 40, margin: -40, ...(t >= 1 ? {} : { WebkitMaskImage: "linear-gradient(180deg, #000 0, #000 calc(100% - 40px), rgba(0,0,0,0) 100%)", maskImage: "linear-gradient(180deg, #000 0, #000 calc(100% - 40px), rgba(0,0,0,0) 100%)" }) }}>
      <div style={{ transform: `translateY(${(1 - t) * 130}%)`, filter: `blur(${(1 - t) * 8}px)`, opacity: Math.min(1, t * 1.6) }}>{children}</div>
    </div>
  </div>
);

// brilhos pequenos piscando em volta de um texto (use os ornamentos da própria arte como imagens)
export const Brilhos: React.FC<{ de: number; ate: number; pontos: [number, number, number][]; imagens?: string[] }> = ({
  de, ate, pontos, imagens = [arte("estrela.png")],
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {pontos.map(([x, y, tam], i) => {
        const nasce = t01(f, de + i * 5, 14);
        const morre = 1 - t01(f, ate - 10, 10, sai);
        const pisca = 0.55 + 0.45 * Math.sin((f + i * 23) / 7);
        return <Img key={i} src={imagens[i % imagens.length]} style={{ position: "absolute", left: x - tam / 2, top: y - tam / 2, width: tam, height: tam,
          opacity: nasce * morre * pisca, transform: `scale(${0.4 + 0.6 * nasce}) rotate(${(f - de) * (i % 2 ? 0.6 : -0.6)}deg)`, mixBlendMode: "screen" }} />;
      })}
    </>
  );
};

// ---------- frase requebrada (palavras cortadas da arte por preparar_arte.py) ----------
// Gatilho, não regra fixa: quando uma frase fica pequena e comprida no quadro, requebre em mais linhas até ela ler
// grande e equilibrada. quebrar() testa de 1 a 6 linhas, divide as palavras por igual e fica com a quebra que dá o maior
// corpo cabendo no espaço; empate (até 4%) fica com menos linhas. Palavras, fonte e cor continuam as da arte.
export type Palavra = { arquivo: string; largura: number; altura: number; texto?: string | null };
// palavras curtas de ligação: a linha não termina nelas ("...o seu nos / balcões" lê mal)
const LIGACAO = new Set("a o as os um uma de da do das dos na no nas nos em e ou com para por pra seu sua seus suas ao à já".split(" "));
export const quebrar = (ps: Palavra[], maxW: number, maxH: number, maxEsc = 2.4, espaco = 0.3, entrelinha = 1.12, forcar?: number) => {
  const altura = Math.max(...ps.map((p) => p.altura));
  const fraca = (i: number) => LIGACAO.has((ps[i]?.texto ?? "").toLowerCase().replace(/[^\p{L}]/gu, ""));
  const largura = (a: number, b: number) => ps.slice(a, b).reduce((s, p) => s + p.largura, 0) + (b - a - 1) * altura * espaco;
  let melhor: { linhas: Palavra[][]; e: number } | null = null;
  for (let n = forcar ?? 1; n <= Math.min(forcar ?? 6, ps.length); n++) { // forcar: testar uma quebra específica ao julgar
    // divisão em n linhas que minimiza a linha mais larga (programação dinâmica)
    const memo = new Map<string, { w: number; cortes: number[] }>();
    const dp = (i: number, r: number): { w: number; cortes: number[] } => {
      const ch = `${i},${r}`;
      if (memo.has(ch)) return memo.get(ch)!;
      let res = { w: Infinity, cortes: [] as number[] };
      if (r === 1) res = { w: largura(i, ps.length), cortes: [] };
      else for (let j = i + 1; j <= ps.length - r + 1; j++) {
        const sub = dp(j, r - 1), w = Math.max(largura(i, j) * (fraca(j - 1) ? 1.25 : 1), sub.w); // custo de terminar em ligação
        if (w < res.w) res = { w, cortes: [j, ...sub.cortes] };
      }
      memo.set(ch, res);
      return res;
    };
    const { w, cortes } = dp(0, n);
    const e = Math.min(maxEsc, maxW / w, maxH / (n * altura * entrelinha));
    const lim = [0, ...cortes, ps.length];
    const linhas = lim.slice(0, -1).map((a, k) => ps.slice(a, lim[k + 1]));
    if (!melhor || e > melhor.e * 1.04) melhor = { linhas, e };
  }
  return { ...melhor!, altura, espaco, entrelinha };
};

// ---------- como o texto aparece (escolha de design, não padrão) ----------
// sobe: sobe por máscara, linha a linha (padrão, calmo e legível)
// palavra: palavra por palavra no ritmo da leitura (CTA longo, tom de conversa)
// linha: a linha inteira de uma vez, cascata mais espaçada
// escala: cresce de leve com glow, vindo do desfoque (oferta, impacto)
// luz: acende de um clarão quente (assinatura; no máximo 1 ou 2 por vídeo)
// escreve: cada linha se escreve da esquerda para a direita (fonte script/cursiva)
const RITMO = 3; // quadros entre uma palavra e a próxima na entrada "palavra"
const SAIDA = 12; // quadros da saída de uma parte
const RESPIRO = 5; // quadros vazios entre uma parte e a próxima
export type Entrada = "sobe" | "palavra" | "linha" | "escala" | "luz" | "escreve";
// tempo de leitura em quadros (0,4 s por palavra + 1 s), contado a partir do texto inteiro legível
export const leitura = (palavras: number, fps = 30) => Math.round((0.4 * palavras + 1) * fps);
// quantos quadros a entrada leva até a frase inteira estar legível
export const duracaoEntrada = (entrada: Entrada, nPalavras: number, nLinhas: number) =>
  entrada === "palavra" ? nPalavras * RITMO + 8 : entrada === "linha" ? nLinhas * 9 + 16 : entrada === "escreve" ? nLinhas * 18 + 6 : nLinhas * 5 + 16;

const Aparece: React.FC<{ entrada: Entrada; t: number; w: number; h: number; children: React.ReactNode; style: React.CSSProperties }> = ({ entrada, t, w, h, children, style }) => {
  if (entrada === "escala") return <div style={{ ...style, opacity: Math.min(1, t * 1.8), transform: `scale(${1.18 - 0.18 * t})`, filter: `blur(${(1 - t) * 10}px)`, transformOrigin: "50% 60%" }}>{children}</div>;
  if (entrada === "luz") return <div style={{ ...style, opacity: Math.min(1, t * 2), filter: `brightness(${1 + (1 - t) * 2.2}) blur(${(1 - t) * 6}px)` }}>{children}</div>;
  if (entrada === "escreve") return <div style={style}><Escreve p={t} w={w} h={h}>{children}</Escreve></div>;
  return <Sobe t={t} style={style}>{children}</Sobe>;
};

// a frase requebrada, centrada na horizontal (centrar: também na altura maxH); barra opcional atrás de cada linha (como na arte); `ate` faz a saída com curva
export const FraseQuebrada: React.FC<{ f: number; de: number; palavras: Palavra[]; x: number; y: number; maxW: number; maxH: number;
  maxEsc?: number; barra?: string | null; glow?: string; linhas?: number; entrada?: Entrada; ate?: number; centrar?: boolean }> = ({
  f, de, palavras, x, y, maxW, maxH, maxEsc = 2.4, barra = null, glow = "#F3D59B", linhas, entrada = "sobe", ate, centrar = false }) => {
  const q = quebrar(palavras, maxW, maxH, maxEsc, 0.3, 1.12, linhas);
  const lh = q.altura * q.e, passo = lh * q.entrelinha, esp = q.altura * q.espaco * q.e;
  const altura = (q.linhas.length - 1) * passo + lh;
  const fora = ate === undefined ? 0 : t01(f, ate - SAIDA, SAIDA, inOut); // saída macia (0,4 s), não um corte
  if (ate !== undefined && f >= ate) return null;
  let n = 0; // índice da palavra na frase (entrada "palavra")
  return (
    <div style={{ position: "absolute", left: x, top: centrar ? y + (maxH - altura) / 2 : y, width: maxW, opacity: 1 - fora, transform: `translateY(${-fora * 40}px)`, filter: fora ? `blur(${fora * 8}px)` : undefined }}>
      {q.linhas.map((linha, i) => {
        const w = linha.reduce((s, p) => s + p.largura * q.e, 0) + (linha.length - 1) * esp;
        const atraso = entrada === "linha" ? i * 9 : entrada === "escreve" ? i * 18 : entrada === "palavra" ? n * RITMO : i * 5;
        const durL = entrada === "escreve" ? 24 : 16;
        const tl = t01(f, de + atraso, durL, entrada === "escreve" ? suave : expo);
        let cx = (maxW - w) / 2;
        // a barra acompanha o texto: nunca aparece placa vazia ou lasca antes da palavra (defeito da v9)
        const n0 = n;
        const revela = entrada === "palavra"
          ? linha.reduce((acc, p, j) => acc + (p.largura * q.e + (j ? esp : 0)) * t01(f, de + (n0 + j) * RITMO + 3, 10, suave), 0) / w
          : t01(f, de + atraso, durL, expo);
        // a placa entra 3 quadros depois da palavra e nunca fica mais visível que ela (revisor da v9b)
        const opBarra = Math.pow(entrada === "palavra" ? t01(f, de + n0 * RITMO + 3, 12) : tl, 1.5);
        const linhaEl = (
          <div key={i} style={{ position: "absolute", left: 0, top: i * passo, width: maxW, height: lh }}>
            {barra ? <div style={{ position: "absolute", left: cx - lh * 0.25, top: lh * 0.12, width: lh * 0.5 + w * Math.min(1, revela), height: lh * 0.82, background: barra,
              opacity: opBarra, boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }} /> : null}
            {entrada === "escreve" ? (
              <div style={{ position: "absolute", left: cx, top: 0 }}>
                <Escreve p={tl} w={w} h={lh}>
                  <div style={{ position: "relative", width: w, height: lh }}>
                    {linha.map((p, j) => { const l = linha.slice(0, j).reduce((s, pp) => s + pp.largura * q.e + esp, 0);
                      return <div key={p.arquivo} style={{ position: "absolute", left: l, top: 0 }}><ComGlow src={arte(p.arquivo)} w={p.largura * q.e} h={p.altura * q.e} forca={0.3} cor={glow} /></div>; })}
                  </div>
                </Escreve>
              </div>
            ) : linha.map((p) => {
              const t = entrada === "palavra" ? t01(f, de + n * RITMO, 14) : tl;
              n++;
              const el = <Aparece key={p.arquivo} entrada={entrada} t={t} w={p.largura * q.e} h={p.altura * q.e} style={{ position: "absolute", left: cx, top: 0, width: p.largura * q.e + 10 }}>
                <ComGlow src={arte(p.arquivo)} w={p.largura * q.e} h={p.altura * q.e} forca={0.3} cor={glow} />
              </Aparece>;
              cx += p.largura * q.e + esp;
              return el;
            })}
          </div>
        );
        if (entrada === "escreve") n += linha.length;
        return linhaEl;
      })}
    </div>
  );
};

// ---------- frase em partes ----------
// Uma frase grande não precisa estar inteira na tela: ela entra em partes, uma depois da outra, no mesmo lugar.
// `cortes` são os índices de palavra onde uma parte termina (ex.: [4] = palavras 0-3, depois o resto); corte onde a
// frase respira (`linhas`: forçar o número de linhas de cada parte, ao julgar). Cada parte fica o tempo de leitura dela (0,4 s por palavra + 1 s, depois de legível); a última fica até o fim.
export const temposDasPartes = (n: number, cortes: number[], entrada: Entrada = "sobe") => {
  const lim = [0, ...cortes, n];
  // entrada + leitura (com o texto inteiro legível) + saída macia + respiro antes da próxima parte
  return lim.slice(0, -1).map((a, i) => duracaoEntrada(entrada, lim[i + 1] - a, 2) + leitura(lim[i + 1] - a) + SAIDA + RESPIRO);
};
export const FraseEmPartes: React.FC<{ f: number; de: number; palavras: Palavra[]; cortes: number[]; x: number; y: number; maxW: number; maxH: number;
  maxEsc?: number; barra?: string | null; glow?: string; entrada?: Entrada; tempos?: number[]; linhas?: (number | undefined)[] }> = ({ f, de, palavras, cortes, tempos, linhas, entrada = "sobe", ...resto }) => {
  const lim = [0, ...cortes, palavras.length];
  const dur = tempos ?? temposDasPartes(palavras.length, cortes, entrada);
  let ini = de;
  return (
    <>
      {lim.slice(0, -1).map((a, i) => {
        const comeca = ini, ultima = i === lim.length - 2;
        ini += dur[i];
        if (f < comeca - 1 || (!ultima && f >= ini)) return null;
        return <FraseQuebrada key={i} f={f} de={comeca} palavras={palavras.slice(a, lim[i + 1])} entrada={entrada} ate={ultima ? undefined : ini - RESPIRO} centrar linhas={linhas?.[i]} {...resto} />;
      })}
    </>
  );
};
