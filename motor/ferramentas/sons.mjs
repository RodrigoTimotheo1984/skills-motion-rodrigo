// Efeitos sonoros feitos em código, já no tempo do vídeo. Sem licença, sem crédito, sempre iguais.
//
//   node motor/ferramentas/sons.mjs --video <pasta>
//
// Lê <vídeo>/trabalho/sons.json, uma lista de marcas:
//   [ { "q": 48, "tipo": "baque" }, { "q": 96, "tipo": "whoosh", "volume": 0.7 }, { "t": 4.2, "tipo": "clique" } ]
//   q = quadro do vídeo (30 por segundo) · t = segundos (use um dos dois) · volume opcional (0 a 1, padrão 1)
// Grava <vídeo>/midia/audio/sons.wav do tamanho do vídeo. No video.json: "sons": { "arquivo": "audio/sons.wav", "volume": 0.6 }
// (em Cenas.tsx, o Trilho já toca esse campo).
//
// Tipos:
//   clique   0,05 s  toque seco de interface (botão, cursor, item marcado)
//   pop      0,15 s  algo aparece (cartão, etiqueta, ícone)
//   baque    0,5 s   grave curto para o momento grande (logo, número, corte forte)
//   whoosh   0,35 s  passagem rápida (transição, objeto cruzando a tela)
//   subida   0,8 s   sobe antes de uma revelação; termine a marca no quadro da revelação (comece ~24 quadros antes)
//   tique    0,03 s  contador, rolo de número, digitação
//
// Regra de uso: efeito sonoro só nos momentos de assinatura e nos picos medidos (batidas.json, "picos"), baixo.
// Clique em todo elemento vira barulho.
import fs from "node:fs";
import path from "node:path";
import { args, pastaDoVideo, sair } from "./base.mjs";

const a = args();
const video = pastaDoVideo(a.video);
const arqMarcas = path.join(video, "trabalho", "sons.json");
if (!fs.existsSync(arqMarcas)) sair(`Falta ${arqMarcas} com a lista de marcas.`);
let marcas;
try { marcas = JSON.parse(fs.readFileSync(arqMarcas, "utf8")); } catch (e) { sair(`sons.json inválido: ${e.message}`); }
if (!Array.isArray(marcas) || !marcas.length) sair("sons.json precisa ser uma lista não vazia.");

const FPS = 30, SR = 48000;
let totalQ = 0;
try {
  const dados = JSON.parse(fs.readFileSync(path.join(video, "video.json"), "utf8"));
  totalQ = (dados.cenas ?? []).reduce((s, c) => s + (c.duracao ?? 0), 0);
} catch { /* sem video.json: usa a última marca */ }

let semente = 42;
const ruido = () => ((semente = (Math.imul(semente, 1664525) + 1013904223) >>> 0) / 2147483648 - 1);
const TIPOS = {
  clique: [0.05, (t) => Math.sin(2 * Math.PI * 1800 * t) * Math.exp(-t * 90) * 0.5],
  pop: [0.15, (t) => Math.sin(2 * Math.PI * (600 + 900 * t) * t) * Math.exp(-t * 30) * 0.4],
  baque: [0.5, (t) => Math.sin(2 * Math.PI * (90 - 60 * t) * t) * Math.exp(-t * 9) * 0.9],
  whoosh: [0.35, (t) => ruido() * Math.sin(Math.PI * Math.min(1, t / 0.35)) * 0.25],
  subida: [0.8, (t) => (ruido() * 0.5 + Math.sin(2 * Math.PI * (200 + 700 * t * t) * t) * 0.5) * Math.pow(t / 0.8, 2) * 0.3],
  tique: [0.03, (t) => Math.sin(2 * Math.PI * 3200 * t) * Math.exp(-t * 160) * 0.35],
};

const segundos = marcas.map((m, i) => {
  if (!TIPOS[m?.tipo]) sair(`marca ${i + 1}: tipo "${m?.tipo}" não existe. Use: ${Object.keys(TIPOS).join(", ")}`);
  const s = Number.isFinite(m.q) ? m.q / FPS : Number.isFinite(m.t) ? m.t : NaN;
  if (!(s >= 0)) sair(`marca ${i + 1}: informe "q" (quadro) ou "t" (segundos), não negativo`);
  return s;
});
const fim = Math.max(totalQ / FPS, Math.max(...segundos) + 1);
const buf = new Float32Array(Math.ceil(fim * SR));
marcas.forEach((m, i) => {
  const [dur, onda] = TIPOS[m.tipo];
  const vol = Number.isFinite(m.volume) ? m.volume : 1;
  const ini = Math.floor(segundos[i] * SR);
  for (let k = 0; k < dur * SR && ini + k < buf.length; k++) buf[ini + k] += onda(k / SR) * vol;
});

const n = buf.length, b = Buffer.alloc(44 + n * 2);
b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8);
b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
b.write("data", 36); b.writeUInt32LE(n * 2, 40);
for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, buf[i])) * 32767), 44 + i * 2);
const destino = path.join(video, "midia", "audio", "sons.wav");
fs.mkdirSync(path.dirname(destino), { recursive: true });
fs.writeFileSync(destino, b);
console.log(`${marcas.length} efeitos, ${fim.toFixed(1)} s -> ${destino}`);
console.log('no video.json: "sons": { "arquivo": "audio/sons.wav", "volume": 0.6 }');
