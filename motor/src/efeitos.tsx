// BIBLIOTECA DE EFEITOS. Repertório opcional para quando a ideia do vídeo pedir: nenhum é obrigatório.
// Catálogo com o uso de cada um, exemplo e mostruário: efeitos/LEIA-ME.md (na raiz do repositório).
// Adaptados para 1080x1920 e filmagem real a partir dos estudos do repositório derek-zhuolin/motion-skill
// (números entre colchetes = número do estudo lá). Código refeito do zero; a ideia é de lá.
//
// Convenções:
// - Tempo sempre em quadros, contado a partir do início da <Sequence> onde o efeito está.
// - Trocas ("Troca*") recebem a cena que sai (a) e a que entra (b) e duram "dur" quadros. Coloque-as numa
//   <Sequence> que cubra o fim de A e o começo de B; fora da troca, mostre A e B normalmente.
// - Ponto na imagem ("foco", "x", "y") vai de 0 a 1 (0,5 / 0,5 = centro do quadro).
// - Cores vêm do tema (useTema), então servem para qualquer marca.
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useCurrentFrame } from "remotion";
import { ALTURA, FONTE, LARGURA, rgba, titulo, useTema } from "./marca";
import { expo, inOut, prog } from "./pecas";

type Ponto = { x: number; y: number };
const lim = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
// sorteio fixo (mesmo resultado em todo render)
const sorteio = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ======================= TROCAS DE CENA ======================= */

// [92] JANELA. A próxima cena surge como uma janela com borda branca dentro do plano e cresce até ocupar a tela.
// Bom para "de um lugar para outro", abrir um detalhe, entrar num ambiente. dur: 18 a 30.
export const TrocaJanela: React.FC<{ a: React.ReactNode; b: React.ReactNode; dur: number; borda?: string }> = ({ a, b, dur, borda = "#fff" }) => {
  const f = useCurrentFrame();
  const abre = prog(f, 0, dur * 0.35, expo); // janela aparece pequena
  const cresce = prog(f, dur * 0.3, dur * 0.7, inOut); // e toma a tela
  const ins = mix(mix(50, 30, abre), 0, cresce); // % de cada lado
  const insV = mix(mix(50, 34, abre), 0, cresce);
  const raio = mix(28, 0, cresce);
  const esp = mix(10, 0, cresce);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${1 + cresce * 0.25})` }}>{a}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(${insV}% ${ins}% round ${raio}px)`, transform: `scale(${mix(1.25, 1, cresce)})` }}>{b}</AbsoluteFill>
      {cresce < 0.99 && abre > 0 ? (
        <div style={{
          position: "absolute", left: `${ins}%`, right: `${ins}%`, top: `${insV}%`, bottom: `${insV}%`,
          border: `${esp}px solid ${borda}`, borderRadius: raio, boxShadow: "0 18px 70px rgba(0,0,0,0.55)",
        }} />
      ) : null}
    </AbsoluteFill>
  );
};

// [93] GIRO. A cena sai girando e desfocando para um lado; a próxima entra pelo outro, no mesmo sentido.
// Energia, ritmo rápido, sequência de serviços. dur: 10 a 16.
export const TrocaGiro: React.FC<{ a: React.ReactNode; b: React.ReactNode; dur: number; sentido?: 1 | -1 }> = ({ a, b, dur, sentido = 1 }) => {
  const f = useCurrentFrame();
  const p = prog(f, 0, dur, inOut);
  const borrao = Math.sin(p * Math.PI) * 14;
  const s = sentido;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `translateX(${-p * 1250 * s}px) rotate(${-p * 14 * s}deg) scale(1.15)`, filter: `blur(${borrao}px)` }}>{a}</AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${(1 - p) * 1250 * s}px) rotate(${(1 - p) * 14 * s}deg) scale(${mix(1.25, 1, p)})`, filter: `blur(${borrao}px)` }}>{b}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// [90, 37] FAIXA NA FRENTE. Uma faixa escura e desfocada passa diante da câmera (como alguém cruzando o quadro)
// e a cena troca por trás dela. Corte discreto, ar de documentário. dur: 12 a 20.
export const TrocaFaixa: React.FC<{ a: React.ReactNode; b: React.ReactNode; dur: number; cor?: string }> = ({ a, b, dur, cor }) => {
  const f = useCurrentFrame();
  const t = useTema();
  const p = prog(f, 0, dur, inOut);
  const x = mix(-900, LARGURA + 300, p);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {p < 0.5 ? a : b}
      <div style={{ position: "absolute", top: -200, bottom: -200, left: x - 450, width: 900, background: cor ?? t.noite, filter: "blur(40px)", transform: "rotate(-6deg)" }} />
      <div style={{ position: "absolute", top: -200, bottom: -200, left: x + 520, width: 70, background: cor ?? t.noite, opacity: 0.7, filter: "blur(10px)", transform: "rotate(-6deg)" }} />
    </AbsoluteFill>
  );
};

// [16] CÍRCULO. A próxima cena se abre num círculo a partir de um ponto (um rosto, uma máquina, o pino do mapa).
// dur: 14 a 22.
export const TrocaCirculo: React.FC<{ a: React.ReactNode; b: React.ReactNode; dur: number; centro?: Ponto; aro?: boolean }> = ({
  a, b, dur, centro = { x: 0.5, y: 0.5 }, aro = true,
}) => {
  const f = useCurrentFrame();
  const t = useTema();
  const p = prog(f, 0, dur, inOut);
  const raio = p * 2300;
  const cx = centro.x * LARGURA, cy = centro.y * ALTURA;
  return (
    <AbsoluteFill>
      {a}
      <AbsoluteFill style={{ clipPath: `circle(${raio}px at ${cx}px ${cy}px)` }}>{b}</AbsoluteFill>
      {aro && p > 0 && p < 1 ? (
        <div style={{ position: "absolute", left: cx - raio, top: cy - raio, width: raio * 2, height: raio * 2, borderRadius: "50%", border: `14px solid ${t.destaque}`, opacity: 1 - p * 0.6 }} />
      ) : null}
    </AbsoluteFill>
  );
};

// [77] RASGO. A tela rasga ao meio, de cima a baixo, e as metades se afastam mostrando a próxima cena.
// Brincalhão: virada de assunto, "agora vem a novidade". dur: 16 a 24.
export const TrocaRasgo: React.FC<{ a: React.ReactNode; b: React.ReactNode; dur: number }> = ({ a, b, dur }) => {
  const f = useCurrentFrame();
  const p = prog(f, 0, dur, inOut);
  const abre = p * 820; // quanto cada metade anda
  const passos = 24;
  const borda = Array.from({ length: passos + 1 }, (_, i) => [540 + (sorteio(i) - 0.5) * 70, (i / passos) * ALTURA] as const);
  const esq = `polygon(0 0, ${borda.map(([x, y]) => `${x}px ${y}px`).join(", ")}, 0 ${ALTURA}px)`;
  const dir = `polygon(${LARGURA}px 0, ${borda.map(([x, y]) => `${x}px ${y}px`).join(", ")}, ${LARGURA}px ${ALTURA}px)`;
  const papel = "drop-shadow(0 0 0 #fff) drop-shadow(6px 0 0 #f3efe6) drop-shadow(0 0 22px rgba(0,0,0,0.6))";
  return (
    <AbsoluteFill>
      {b}
      <AbsoluteFill style={{ transform: `translateX(${-abre}px) rotate(${-p * 3}deg)`, filter: papel }}>
        <AbsoluteFill style={{ clipPath: esq }}>{a}</AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${abre}px) rotate(${p * 3}deg)`, filter: papel }}>
        <AbsoluteFill style={{ clipPath: dir }}>{a}</AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// [81] ADESIVO. A cena descola a partir do canto de baixo como um adesivo e revela a próxima.
// Revelar resultado, "olha como ficou". dur: 18 a 26.
export const TrocaAdesivo: React.FC<{ a: React.ReactNode; b: React.ReactNode; dur: number }> = ({ a, b, dur }) => {
  const f = useCurrentFrame();
  const t = useTema();
  const p = prog(f, 0, dur, inOut);
  // Dobra na linha x + y = k, que anda do canto inferior direito ao superior esquerdo.
  // Parte com x + y > k descolou; a aba é o reflexo dela sobre a linha: (x, y) -> (k - y, k - x).
  const k = (LARGURA + ALTURA) * (1 - p * 1.02);
  const quadro: [number, number][] = [[0, 0], [LARGURA, 0], [LARGURA, ALTURA], [0, ALTURA]];
  const corta = (pts: [number, number][], fora: boolean) => {
    const dentro = (q: [number, number]) => (fora ? q[0] + q[1] >= k : q[0] + q[1] <= k);
    const out: [number, number][] = [];
    pts.forEach((q, i) => {
      const r = pts[(i + 1) % pts.length];
      if (dentro(q)) out.push(q);
      if (dentro(q) !== dentro(r)) {
        const s = (k - q[0] - q[1]) / (r[0] + r[1] - q[0] - q[1]);
        out.push([q[0] + (r[0] - q[0]) * s, q[1] + (r[1] - q[1]) * s]);
      }
    });
    return out;
  };
  const poli = (pts: [number, number][]) => (pts.length < 3 ? "polygon(0 0, 0 0, 0 0)" : `polygon(${pts.map(([x, y]) => `${x}px ${y}px`).join(", ")})`);
  const resta = corta(quadro, false);
  const aba = corta(quadro, true).map(([x, y]) => [k - y, k - x] as [number, number]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {b}
      <AbsoluteFill style={{ filter: "drop-shadow(0 12px 30px rgba(0,0,0,0.55))" }}>
        <AbsoluteFill style={{ clipPath: poli(resta) }}>{a}</AbsoluteFill>
      </AbsoluteFill>
      {p > 0 && p < 1 ? (
        <AbsoluteFill style={{ filter: "drop-shadow(-10px -10px 24px rgba(0,0,0,0.45))" }}>
          <AbsoluteFill style={{ clipPath: poli(aba), background: `linear-gradient(135deg, #d9d4ca, #ffffff 45%, ${rgba(t.destaque, 0.5)})` }} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ======================= DESTAQUE DE DETALHE ======================= */

// [89] APROXIMA. Começa no plano aberto e vai até um ponto da imagem, parando para leitura.
// Mostrar o detalhe que importa: a peça, a placa nova, o rosto de quem fala. de/dur em quadros; zoom típico 1,6 a 2,2.
export const Aproxima: React.FC<{ foco: Ponto; zoom?: number; de?: number; dur?: number; children: React.ReactNode }> = ({
  foco, zoom = 1.8, de = 6, dur = 36, children,
}) => {
  const f = useCurrentFrame();
  const p = prog(f, de, dur, inOut);
  const s = mix(1, zoom, p);
  // leva o foco para o centro, sem mostrar borda
  const tx = (0.5 - foco.x) * LARGURA * (s - 1);
  const ty = (0.5 - foco.y) * ALTURA * (s - 1);
  const mx = (LARGURA * (s - 1)) / 2, my = (ALTURA * (s - 1)) / 2;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${Math.max(-mx, Math.min(mx, tx))}px, ${Math.max(-my, Math.min(my, ty))}px) scale(${s})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// [94] ETIQUETA. Aproxima de um ponto e um marcador com linha e etiqueta acompanha o detalhe.
// Apontar o que é o quê: "Motor V8", "Nova iluminação em LED". texto curto.
export const Etiqueta: React.FC<{ foco: Ponto; texto: string; zoom?: number; de?: number; dur?: number; lado?: 1 | -1; children: React.ReactNode }> = ({
  foco, texto, zoom = 1.5, de = 4, dur = 30, lado = 1, children,
}) => {
  const f = useCurrentFrame();
  const t = useTema();
  const p = prog(f, de, dur, inOut);
  const s = mix(1, zoom, p);
  const mx = (LARGURA * (s - 1)) / 2, my = (ALTURA * (s - 1)) / 2;
  const tx = Math.max(-mx, Math.min(mx, (0.5 - foco.x) * LARGURA * (s - 1)));
  const ty = Math.max(-my, Math.min(my, (0.5 - foco.y) * ALTURA * (s - 1)));
  // onde o ponto foi parar na tela
  const px = LARGURA / 2 + (foco.x * LARGURA - LARGURA / 2) * s + tx;
  const py = ALTURA / 2 + (foco.y * ALTURA - ALTURA / 2) * s + ty;
  const mostra = prog(f, de + dur * 0.55, 12, expo);
  const linha = prog(f, de + dur * 0.55 + 4, 12, expo);
  const ex = px + lado * 120, ey = Math.max(330, py - 200);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>{children}</AbsoluteFill>
      <svg width={LARGURA} height={ALTURA} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <circle cx={px} cy={py} r={16 * mostra} fill={t.destaque} />
        <circle cx={px} cy={py} r={34 * mostra} fill="none" stroke="#fff" strokeWidth={4} opacity={mostra} />
        <path d={`M${px} ${py} L${ex} ${ey}`} stroke="#fff" strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - linha} style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.6))" }} />
      </svg>
      <div style={{
        position: "absolute", top: ey - 46, ...(lado > 0 ? { left: ex } : { right: LARGURA - ex }),
        background: t.destaque, color: t.sobreDestaque, padding: "12px 26px 10px", borderRadius: 10,
        ...titulo(68), whiteSpace: "nowrap", opacity: linha, transform: `translateY(${(1 - linha) * 20}px)`,
        boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
      }}>{texto}</div>
    </AbsoluteFill>
  );
};

// [95] FOCO NÍTIDO. Só uma área fica nítida e o resto desfocado; a área anda de um ponto a outro e depois a
// imagem inteira volta ao normal. Guiar o olhar sem cortar: "aqui a máquina, aqui o resultado".
export const FocoNitido: React.FC<{ de: Ponto; ate?: Ponto; dur: number; tamanho?: number; children: React.ReactNode }> = ({
  de, ate, dur, tamanho = 0.38, children,
}) => {
  const f = useCurrentFrame();
  const anda = prog(f, dur * 0.15, dur * 0.45, inOut);
  const solta = prog(f, dur * 0.72, dur * 0.25, inOut);
  const fim = ate ?? de;
  const cx = mix(de.x, fim.x, anda) * LARGURA, cy = mix(de.y, fim.y, anda) * ALTURA;
  const w = mix(tamanho * LARGURA, LARGURA * 2.4, solta), h = mix(tamanho * LARGURA * 1.15, ALTURA * 2.4, solta);
  const entra = prog(f, 0, 10, expo);
  const borrao = 14 * entra * (1 - solta);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `blur(${borrao}px) brightness(${1 - 0.25 * entra * (1 - solta)})`, transform: "scale(1.04)" }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(${cy - h / 2}px ${LARGURA - cx - w / 2}px ${ALTURA - cy - h / 2}px ${cx - w / 2}px round 26px)`, transform: "scale(1.04)" }}>{children}</AbsoluteFill>
      {solta < 0.95 ? (
        <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: 26, border: "3px solid rgba(255,255,255,0.75)", opacity: entra * (1 - solta) }} />
      ) : null}
    </AbsoluteFill>
  );
};

// [36] CÍRCULO À MÃO. Um traço de caneta circula o detalhe (com leve tremida de desenho à mão).
// Use sobre plano parado ou dentro de Aproxima depois que ela para. x, y, rx, ry em pixels do quadro.
export const CirculoMao: React.FC<{ x: number; y: number; rx: number; ry: number; de?: number; dur?: number; cor?: string; espessura?: number }> = ({
  x, y, rx, ry, de = 0, dur = 16, cor, espessura = 12,
}) => {
  const f = useCurrentFrame();
  const t = useTema();
  const p = prog(f, de, dur, inOut);
  const pts: string[] = [];
  const voltas = 1.12; // passa um pouco do ponto de partida, como caneta
  for (let i = 0; i <= 60; i++) {
    const a = -Math.PI * 0.6 + (i / 60) * Math.PI * 2 * voltas;
    const r = 1 + (sorteio(i * 3) - 0.5) * 0.05 + i * 0.0012;
    pts.push(`${i ? "L" : "M"}${(x + Math.cos(a) * rx * r).toFixed(1)} ${(y + Math.sin(a) * ry * r).toFixed(1)}`);
  }
  return (
    <svg width={LARGURA} height={ALTURA} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <path d={pts.join(" ")} fill="none" stroke={cor ?? t.destaque} strokeWidth={espessura} strokeLinecap="round" strokeLinejoin="round"
        pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} style={{ filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.55))" }} />
    </svg>
  );
};

/* ======================= TÍTULO E NÚMERO ======================= */

// [10] TÍTULO-JANELA. A filmagem aparece dentro das letras de uma palavra grande; depois a palavra cresce até
// a imagem tomar a tela. Abertura forte com uma palavra-tema: "CAFÉ", "SAÚDE", "VERÃO". dur: 50 a 80.
export const TituloJanela: React.FC<{ texto: string; dur: number; tamanho?: number; fundo?: string; children: React.ReactNode }> = ({
  texto, dur, tamanho = 300, fundo, children,
}) => {
  const f = useCurrentFrame();
  const t = useTema();
  const id = React.useMemo(() => `tj${Math.round(sorteio(texto.length + tamanho) * 1e6)}`, [texto, tamanho]);
  const entra = prog(f, 0, 14, expo);
  const abre = prog(f, dur * 0.55, dur * 0.45, (x) => x * x * x); // acelera no fim
  const s = mix(1, 26, abre);
  const cy = ALTURA * 0.47;
  return (
    <AbsoluteFill style={{ background: fundo ?? t.noite }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <clipPath id={id}>
            <text x={LARGURA / 2} y={cy + tamanho * 0.36} textAnchor="middle" fontFamily={FONTE} fontStyle="italic" fontWeight={800} fontSize={tamanho}
              transform={`translate(${LARGURA / 2} ${cy}) scale(${s}) translate(${-LARGURA / 2} ${-cy})`}>
              {texto.toUpperCase()}
            </text>
          </clipPath>
        </defs>
      </svg>
      <AbsoluteFill style={{ clipPath: abre > 0.97 ? undefined : `url(#${id})`, opacity: entra, transform: `scale(${mix(1.12, 1, entra)})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// [35] NÚMERO EM ROLO. Cada dígito rola como um odômetro, com desfoque de movimento, e para no valor.
// Alternativa ao Conta das peças, com mais impacto. valor como texto: "12,5", "1.500", "R$ 2,4".
export const NumeroRolo: React.FC<{ valor: string; tamanho?: number; de?: number; dur?: number; cor?: string; style?: React.CSSProperties }> = ({
  valor, tamanho = 260, de = 0, dur = 28, cor, style,
}) => {
  const f = useCurrentFrame();
  const t = useTema();
  const h = tamanho * 1.05;
  let n = 0;
  return (
    <div style={{ display: "flex", alignItems: "center", ...titulo(tamanho), color: cor ?? t.destaque, lineHeight: `${h}px`, ...style }}>
      {[...valor].map((c, k) => {
        if (!/\d/.test(c)) return <span key={k} style={{ fontSize: tamanho * 0.7, margin: "0 4px", alignSelf: "flex-end", lineHeight: `${h}px` }}>{c}</span>;
        const i = n++;
        const p = prog(f, de + i * 3, dur, (x) => 1 - Math.pow(1 - x, 4));
        const pos = (20 + Number(c)) * p;
        const vel = Math.sin(p * Math.PI);
        return (
          <div key={k} style={{ height: h, overflow: "hidden", maskImage: "linear-gradient(transparent, black 14%, black 86%, transparent)", WebkitMaskImage: "linear-gradient(transparent, black 14%, black 86%, transparent)" }}>
            <div style={{ transform: `translateY(${-pos * h}px)`, filter: `blur(${vel * 3}px)` }}>
              {Array.from({ length: 31 }, (_, d) => <div key={d} style={{ height: h, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>{d % 10}</div>)}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// [79] PLACAR. Letras de painel de aeroporto viram, embaralhadas, até formar a frase (uma ou duas linhas curtas).
// Chamada, contagem para evento, "VEM AÍ". Cabe ~8 letras por linha no tamanho padrão (150); 120 cabe ~10.
export const Placar: React.FC<{ linhas: string[]; de?: number; tamanho?: number; style?: React.CSSProperties }> = ({ linhas, de = 0, tamanho = 150, style }) => {
  const f = useCurrentFrame();
  const t = useTema();
  const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let idx = 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "center", ...style }}>
      {linhas.map((l, li) => (
        <div key={li} style={{ display: "flex", gap: 8 }}>
          {[...l.toUpperCase()].map((c, k) => {
            const i = idx++;
            const para = de + 6 + i * 2 + Math.floor(sorteio(i) * 10);
            const girando = f < para;
            const fl = girando ? letras[Math.floor(sorteio(i * 7 + Math.floor(f / 2)) * letras.length)] : c;
            const virada = girando ? (f % 2) * 0.5 : prog(f, para, 5, expo);
            const vazio = c === " ";
            return (
              <div key={k} style={{
                width: tamanho * 0.72, height: tamanho * 1.08, borderRadius: 8, position: "relative",
                background: vazio ? "transparent" : rgba(t.noite, 0.92), boxShadow: vazio ? undefined : "0 6px 18px rgba(0,0,0,0.45)",
                display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden",
                opacity: prog(f, de + i, 6, expo),
              }}>
                {!vazio ? <span style={{ ...titulo(tamanho), fontStyle: "normal", color: girando ? t.texto : t.destaque, transform: `scaleY(${mix(0.75, 1, virada)})` }}>{fl === " " ? "" : fl}</span> : null}
                {!vazio ? <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 3, background: "rgba(0,0,0,0.6)" }} /> : null}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// [43] ANTES E DEPOIS. Uma linha atravessa a tela e troca o "antes" pelo "depois", com os rótulos.
// Obra concluída, praça reformada, rua asfaltada. Os dois planos precisam ter o mesmo enquadramento.
export const AntesDepois: React.FC<{ antes: React.ReactNode; depois: React.ReactNode; de?: number; dur?: number; rotulos?: [string, string] }> = ({
  antes, depois, de = 15, dur = 30, rotulos = ["Antes", "Depois"],
}) => {
  const f = useCurrentFrame();
  const t = useTema();
  const p = prog(f, de, dur, inOut);
  const x = mix(LARGURA, 0, p);
  const rot: React.CSSProperties = { position: "absolute", top: 1380, ...titulo(64), padding: "10px 26px 8px", borderRadius: 8 };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {antes}
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${x}px)` }}>{depois}</AbsoluteFill>
      {p > 0 && p < 1 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: x - 5, width: 10, background: t.destaque, boxShadow: "0 0 30px rgba(0,0,0,0.5)" }} /> : null}
      <div style={{ ...rot, left: 68, background: rgba(t.noite, 0.85), color: t.texto, opacity: interpolate(p, [0, 0.4], [1, 0], { extrapolateRight: "clamp" }) }}>{rotulos[0]}</div>
      <div style={{ ...rot, right: 68, background: t.destaque, color: t.sobreDestaque, opacity: interpolate(p, [0.6, 1], [0, 1], { extrapolateLeft: "clamp" }) }}>{rotulos[1]}</div>
    </AbsoluteFill>
  );
};

// Lista para consulta rápida (nome -> estudo de origem).
export const EFEITOS = {
  TrocaJanela: 92, TrocaGiro: 93, TrocaFaixa: "90/37", TrocaCirculo: 16, TrocaRasgo: 77, TrocaAdesivo: 81,
  Aproxima: 89, Etiqueta: 94, FocoNitido: 95, CirculoMao: 36,
  TituloJanela: 10, NumeroRolo: 35, Placar: 79, AntesDepois: 43,
} as const;
