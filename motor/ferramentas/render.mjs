// Confere o video.json, renderiza e gera a folha de conferência.
//
// Prévia (meia resolução, rápida):   node motor/ferramentas/render.mjs --video <pasta> --previa
// Final (1080x1920, ~8 Mbps, -14 LUFS): node motor/ferramentas/render.mjs --video <pasta> --nome AAAA-MM-DD_assunto_reels_v1
// Só conferir os dados, sem renderizar: node motor/ferramentas/render.mjs --video <pasta> --conferir
// Só quadros parados (portão antes de animar): --quadros 0,45,120  ou  --quadros batidas (tempos fortes de
//   trabalho/batidas.json)  ou  --quadros cenas (meio de cada cena). Gera saida/_quadros.jpg em meia resolução,
//   sem renderizar o vídeo. Até 24 quadros.
// Na nuvem: acrescente --entregar para copiar o vídeo, uma versão web (<= ~12 MB) e a folha para entregas/<vídeo>/
// (ignorada pelo git). O agente devolve o _web.mp4 pela própria conversa (anexo ou Artifact), nunca por commit.
//
// Se a pasta do vídeo tiver Cenas.tsx (exportando "Video" e "total"), ele é usado no lugar da composição padrão.
// Saída em <vídeo>/saida. A folha de conferência mostra pelo menos um quadro de cada cena.
//
// Placa de vídeo: o Chrome do Remotion desenha na GPU (--gl=angle) e o vídeo sai no codificador de hardware
// (NVENC na NVIDIA, VideoToolbox no Mac) quando houver, em 8 Mbps (final) ou 4 Mbps (prévia). Sem placa compatível,
// o Remotion volta sozinho para o x264 ("if-possible"). Use --video-bitrate, não --crf: crf desliga o hardware.
// Medido num vídeo de 76 s: 2:48 só na CPU -> ~1:45 numa RTX 4070, mesma qualidade.
import fs from "node:fs";
import path from "node:path";
import { RAIZ, achar, args, duracao, pastaDoVideo, rodar, sair } from "./base.mjs";

const a = args();
const video = pastaDoVideo(a.video);
const json = path.join(video, "video.json");
if (!fs.existsSync(json)) sair(`Falta ${json}`);
let dados;
try { dados = JSON.parse(fs.readFileSync(json, "utf8")); } catch (e) { sair(`video.json inválido: ${e.message}`); }

// ---- conferência dos dados ----
const midia = path.join(video, "midia");
const erros = [];
const avisos = [];
const existe = (rel, onde) => {
  if (typeof rel !== "string" || !rel || !fs.existsSync(path.join(midia, rel))) {
    erros.push(`${onde}: arquivo não está em midia/: ${rel ?? "(não informado)"}`);
  }
};
if (!Array.isArray(dados?.cenas) || !dados.cenas.length) sair("video.json com problemas: cenas precisa ser uma lista não vazia");
let t = 0;
const inicios = [];
dados.cenas.forEach((c, i) => {
  if (!c || typeof c.tipo !== "string") {
    erros.push(`cena ${i + 1}: informe o tipo`);
    return;
  }
  const onde = `cena ${i + 1} (${c.tipo})`;
  inicios.push(t);
  if (!Number.isInteger(c.duracao) || c.duracao < 30) erros.push(`${onde}: duracao precisa ser inteiro de pelo menos 30 quadros`);
  else t += c.duracao;
  if (c.midia != null && !Array.isArray(c.midia)) erros.push(`${onde}: midia precisa ser uma lista`);
  else (c.midia ?? []).forEach((m) => existe(m?.arquivo, onde));
  if (c.tipo !== "fechamento" && !(c.midia ?? []).length) avisos.push(`${onde}: sem imagem; vai usar fundo da marca`);
  if (c.tipo === "servico" && (c.locais ?? []).length > 3) avisos.push(`${onde}: mais de 3 locais pode sair da área segura`);
  if (c.tipo === "info" && (c.itens ?? []).length > 3) avisos.push(`${onde}: mais de 3 itens pode sair da área segura`);
});
if (dados.cenas?.at(-1)?.tipo !== "fechamento") avisos.push("a última cena não é o fechamento com a assinatura");
const trechos = dados.vo?.trechos;
if (trechos != null && !Array.isArray(trechos)) {
  erros.push("narração: trechos precisa ser uma lista");
} else if (trechos?.length) {
  existe(dados.vo.arquivo, "narração");
  let fimAnterior = -1;
  trechos.forEach((x, i) => {
    if (!x || ![x.de, x.ate, x.em].every((q) => Number.isInteger(q) && q >= 0) || x.ate <= x.de) {
      erros.push(`narração, trecho ${i + 1}: use quadros inteiros não negativos e 'ate' maior que 'de'`);
      return;
    }
    if (x.em < fimAnterior) erros.push(`narração, trecho ${i + 1}: entra antes de o anterior terminar`);
    fimAnterior = x.em + (x.ate - x.de);
  });
  if (fimAnterior > t) erros.push(`narração termina no quadro ${fimAnterior}, depois do fim do vídeo (${t})`);
}
if (dados.trilha?.arquivo) existe(dados.trilha.arquivo, "trilha");
if (dados.sons?.arquivo) existe(dados.sons.arquivo, "efeitos sonoros");

console.log(`${path.basename(video)}: ${dados.cenas?.length ?? 0} cenas, ${t} quadros = ${(t / 30).toFixed(1)} s`);
console.log(`cortes nos quadros: ${inicios.slice(1).join(", ")}`);
avisos.forEach((m) => console.log("AVISO: " + m));
if (erros.length) sair("video.json com problemas:\n- " + erros.join("\n- "));
if (a.conferir) process.exit(0);
if (!a.previa && !a.quadros && (!a.nome || a.nome === true)) sair("Informe --nome para o render final, ou use --previa.");

// ---- entrada do Remotion para este vídeo ----
const proprio = fs.existsSync(path.join(video, "Cenas.tsx"));
const rel = path.relative(video, path.join(RAIZ, "motor", "src")).split(path.sep).join("/");
fs.writeFileSync(path.join(video, "_entrada.tsx"), `// Gerado por render.mjs. Não edite.
import React from "react";
import { Composition, registerRoot } from "remotion";
import dados from "./video.json";
${proprio ? 'import { Video, total } from "./Cenas";' : `import { Padrao as Video, total } from "${rel}/Padrao";`}

const Raiz: React.FC = () => (
  <Composition id="Reels" component={Video as any} defaultProps={{ dados: dados as any }}
    durationInFrames={total(dados as any)} fps={30} width={1080} height={1920} />
);
registerRoot(Raiz);
`);

const pkg = path.join(RAIZ, "node_modules", "@remotion", "cli", "package.json");
if (!fs.existsSync(pkg)) sair(`Rode 'npm install' em ${RAIZ} antes.`);
const bin = JSON.parse(fs.readFileSync(pkg, "utf8")).bin;
const cli = path.join(path.dirname(pkg), typeof bin === "string" ? bin : bin.remotion);
const ffmpeg = achar("ffmpeg");
const ffprobe = achar("ffprobe");
const saida = path.join(video, "saida");
fs.mkdirSync(saida, { recursive: true });
fs.mkdirSync(midia, { recursive: true });
// Desenho: GPU via ANGLE no Windows e no Mac; em Linux sem placa (Codex na nuvem, servidores), "swangle" (software).
// Para forçar, defina MOTION_GL (angle, swangle, egl, vulkan).
const GL = process.env.MOTION_GL || (process.platform === "linux" ? "swangle" : "angle");
const remotion = (arquivo, extras) =>
  rodar(process.execPath, [cli, "render", path.join(video, "_entrada.tsx"), "Reels", arquivo, "--codec=h264", "--log=error",
    `--public-dir=${midia}`, `--gl=${GL}`, "--hardware-acceleration=if-possible", ...extras], { cwd: RAIZ, stdio: "inherit" });

// --quadros: quadros parados em meia resolução, montados numa folha em ordem (da esquerda para a direita,
// de cima para baixo); a lista impressa no fim diz qual quadro é cada posição. Cada quadro é um "remotion still",
// por isso a lista é limitada a 24.
if (a.quadros) {
  let lista;
  if (a.quadros === "cenas") lista = dados.cenas.map((c, i) => inicios[i] + Math.floor(c.duracao / 2));
  else if (a.quadros === "batidas") {
    const arq = path.join(video, "trabalho", "batidas.json");
    if (!fs.existsSync(arq)) sair(`Falta ${arq}. Rode antes: python motor/ferramentas/batidas.py --video <pasta> --audio <faixa>`);
    const b = JSON.parse(fs.readFileSync(arq, "utf8"));
    lista = b.quadros?.fortes ?? []; // um quadro em cada tempo forte, como o batidas.jpg do revisar.mjs
  } else lista = String(a.quadros).split(",").map((x) => parseInt(x, 10));
  lista = [...new Set(lista.filter((q) => Number.isInteger(q) && q >= 0 && q < t))].sort((x, y) => x - y);
  if (!lista.length) sair("Nenhum quadro válido em --quadros.");
  if (lista.length > 24) {
    console.log(`AVISO: ${lista.length} quadros; ficam os 24 primeiros. Para o resto, passe a lista à mão.`);
    lista = lista.slice(0, 24);
  }
  const pasta = path.join(saida, "_quadros");
  fs.rmSync(pasta, { recursive: true, force: true });
  fs.mkdirSync(pasta, { recursive: true });
  lista.forEach((q, i) => {
    rodar(process.execPath, [cli, "still", path.join(video, "_entrada.tsx"), "Reels", path.join(pasta, `q${String(i).padStart(3, "0")}.png`),
      `--frame=${q}`, "--scale=0.5", "--log=error", `--public-dir=${midia}`, `--gl=${GL}`], { cwd: RAIZ, stdio: "inherit" });
  });
  const colunas = Math.min(6, lista.length);
  const linhas = Math.ceil(lista.length / colunas);
  const saidaFolha = path.join(saida, "_quadros.jpg");
  rodar(ffmpeg, ["-v", "error", "-y", "-framerate", "1", "-i", path.join(pasta, "q%03d.png"), "-vf",
    `scale=270:-2,tile=${colunas}x${linhas}:padding=6:color=white`, "-frames:v", "1", "-q:v", "3", saidaFolha]);
  console.log(`quadros, na ordem da folha: ${lista.join(", ")}`);
  console.log(`folha de quadros parados: ${saidaFolha} (um PNG por quadro em ${pasta})`);
  if (a.entregar) {
    const destino = path.join(RAIZ, "entregas", path.basename(video));
    fs.mkdirSync(destino, { recursive: true });
    fs.copyFileSync(saidaFolha, path.join(destino, "_quadros.jpg"));
    console.log(`entregue em: ${destino}`);
  }
  process.exit(0);
}

let final, folha;
if (a.previa) {
  final = path.join(saida, "_previa.mp4");
  folha = path.join(saida, "_previa_folha.jpg");
  remotion(final, ["--video-bitrate=4M", "--scale=0.5"]);
} else {
  const bruto = path.join(saida, "_render.mp4");
  final = path.join(saida, `${a.nome}.mp4`);
  folha = path.join(saida, `${a.nome}_folha.jpg`);
  remotion(bruto, ["--video-bitrate=8M", "--audio-bitrate=192k"]);
  const temAudio = dados.vo?.trechos?.length || dados.trilha?.arquivo || dados.sons?.arquivo;
  const imagem = ["-c:v", "copy"]; // o vídeo já sai do Remotion no NVENC a 8 Mbps; aqui só o áudio é nivelado
  const som = temAudio ? ["-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000"] : ["-an"];
  rodar(ffmpeg, ["-v", "error", "-y", "-i", bruto, ...imagem, ...som, "-movflags", "+faststart", final]);
  fs.rmSync(bruto, { force: true });
}
if (!fs.existsSync(final)) sair("Vídeo não gerado.");

const quadros = dados.cenas.flatMap(({ duracao }, i) => {
  const quantidade = Math.max(1, Math.round(duracao / t * 16));
  return Array.from({ length: quantidade }, (_, j) => inicios[i] + Math.floor((j + 0.5) * duracao / quantidade));
});
const selecao = quadros.map((q) => `eq(n,${q})`).join("+");
const colunas = Math.min(8, quadros.length);
const linhas = Math.ceil(quadros.length / colunas);
rodar(ffmpeg, ["-v", "error", "-y", "-i", final, "-vf",
  `select='${selecao}',setpts=N/FRAME_RATE/TB,scale=240:-2,tile=${colunas}x${linhas}:nb_frames=${quadros.length}`,
  "-frames:v", "1", "-pix_fmt", "yuvj420p", "-q:v", "3", folha]);
console.log(`${final}  ${duracao(ffprobe, final).toFixed(1)} s  ${(fs.statSync(final).size / 1048576).toFixed(1)} MB`);
console.log(`folha de conferência: ${folha}`);

// --entregar: copia o vídeo e a folha para entregas/<vídeo>/ (ignorada pelo git) e faz uma versão web de até ~12 MB,
// pequena o bastante para voltar pela conversa (anexo ou página de Artifact, que aceitam até ~15 MB por arquivo).
if (a.entregar) {
  const destino = path.join(RAIZ, "entregas", path.basename(video));
  fs.mkdirSync(destino, { recursive: true });
  for (const arq of [final, folha]) fs.copyFileSync(arq, path.join(destino, path.basename(arq)));
  const web = path.join(destino, path.basename(final, ".mp4") + "_web.mp4");
  const seg = Math.max(1, duracao(ffprobe, final));
  const kbps = Math.max(600, Math.min(6000, Math.floor((11.5 * 8192) / seg) - 160));
  rodar(ffmpeg, ["-v", "error", "-y", "-i", final, "-c:v", "libx264", "-preset", "medium", "-b:v", `${kbps}k`,
    "-maxrate", `${Math.floor(kbps * 1.2)}k`, "-bufsize", `${kbps * 2}k`, "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", web]);
  console.log(`entregue em: ${destino}`);
  console.log(`versão web (para mandar na conversa): ${web}  ${(fs.statSync(web).size / 1048576).toFixed(1)} MB`);
}
