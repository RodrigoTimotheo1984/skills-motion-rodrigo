// Folhas para o motion designer olhar o próprio vídeo antes de mostrar.
//
//   node motor/ferramentas/revisar.mjs --video <pasta> [--arquivo saida/_previa.mp4] [--em 4.1,9.5] [--loop]
//
// Gera em <vídeo>/saida/revisao/:
//   folha_NN.jpg    2 quadros por segundo, 12 s por página: ritmo, variedade, se algo novo acontece a cada 2-4 s
//   celular_NN.jpg  1 quadro por segundo na largura de um celular (360 px), 15 s por página: o texto lê nesse tamanho?
//   tira_<s>.jpg  12 quadros seguidos a partir de cada segundo de --em: pega pulo, texto encavalado na troca,
//                 coisa deslizando sem curva. Use nos momentos mais rápidos (transições, trocas de texto).
//   loop.mp4      com --loop: o vídeo duas vezes seguidas, para ver a emenda de quem roda em repetição
//   batidas.jpg   se existir trabalho/batidas.json: um quadro em cada tempo forte (o que acontece na música?)
//
// Padrão de --arquivo: o MP4 mais recente de saida/.
import fs from "node:fs";
import path from "node:path";
import { achar, args, duracao, pastaDoVideo, rodar, sair } from "./base.mjs";

const a = args();
const video = pastaDoVideo(a.video);
const saida = path.join(video, "saida");
let arq = a.arquivo && a.arquivo !== true ? path.resolve(video, a.arquivo) : null;
if (!arq) {
  const mp4 = fs.existsSync(saida) ? fs.readdirSync(saida).filter((f) => f.endsWith(".mp4")).map((f) => path.join(saida, f)) : [];
  if (!mp4.length) sair("Nenhum MP4 em saida/. Renderize a prévia antes ou informe --arquivo.");
  arq = mp4.sort((x, y) => fs.statSync(y).mtimeMs - fs.statSync(x).mtimeMs)[0];
}
if (!fs.existsSync(arq)) sair(`Arquivo não encontrado: ${arq}`);
const ffmpeg = achar("ffmpeg");
const ffprobe = achar("ffprobe");
const seg = duracao(ffprobe, arq);
const dest = path.join(saida, "revisao");
fs.mkdirSync(dest, { recursive: true });
const ff = (...x) => rodar(ffmpeg, ["-v", "error", "-y", ...x]);
const feitos = [];

// Folhas em páginas curtas (no máximo 3 a 4 linhas), para cada quadro aparecer grande o bastante ao abrir.
for (const f of fs.readdirSync(dest)) if (/^(folha|celular)_\d+\.jpg$/.test(f)) fs.rmSync(path.join(dest, f));
const paginas = (nome, qps, colunas, linhas, largura) => {
  const porPagina = colunas * linhas / qps; // segundos por página
  for (let p = 0, ini = 0; ini < seg; p++, ini += porPagina) {
    const arqP = `${nome}_${String(p + 1).padStart(2, "0")}.jpg`;
    ff("-ss", ini.toFixed(3), "-t", porPagina.toFixed(3), "-i", arq, "-vf",
      `fps=${qps},scale=${largura}:-2,tile=${colunas}x${linhas}:padding=4`, "-frames:v", "1", "-q:v", "3", path.join(dest, arqP));
    feitos.push(`${arqP} (${ini.toFixed(0)}–${Math.min(seg, ini + porPagina).toFixed(0)} s)`);
  }
};
paginas("folha", 2, 6, 4, 270);   // 12 s por página
paginas("celular", 1, 5, 3, 360); // 15 s por página

if (a.em && a.em !== true) {
  for (const s of String(a.em).split(",").map(Number).filter((x) => x >= 0 && x < seg)) {
    const nome = `tira_${s.toFixed(1)}.jpg`;
    ff("-ss", String(s), "-i", arq, "-vf", "scale=320:-2,tile=12x1:padding=2", "-frames:v", "1", "-q:v", "3", path.join(dest, nome));
    feitos.push(nome);
  }
}

if (a.loop) {
  ff("-stream_loop", "1", "-i", arq, "-c", "copy", path.join(dest, "loop.mp4"));
  feitos.push("loop.mp4");
}

const arqBat = path.join(video, "trabalho", "batidas.json");
if (fs.existsSync(arqBat)) {
  const b = JSON.parse(fs.readFileSync(arqBat, "utf8"));
  const fortes = (b.quadros?.fortes ?? []).filter((q) => q / 30 < seg).slice(0, 36);
  if (fortes.length) {
    const sel = fortes.map((q) => `eq(n,${q})`).join("+");
    ff("-i", arq, "-vf", `fps=30,select='${sel}',scale=270:-2,tile=6x${Math.ceil(fortes.length / 6)}:padding=4`,
      "-frames:v", "1", "-q:v", "3", path.join(dest, "batidas.jpg"));
    feitos.push("batidas.jpg");
  }
}

console.log(`${path.basename(arq)} (${seg.toFixed(1)} s) -> ${dest}`);
feitos.forEach((f) => console.log("  " + f));
console.log("Abra cada folha e olhe de verdade antes de dar nota. Seja diretor exigente, não autor orgulhoso.");
