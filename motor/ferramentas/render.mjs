// Confere o video.json, renderiza e gera a folha de conferência.
//
// Prévia (meia resolução, rápida):   node motor/ferramentas/render.mjs --video <pasta> --previa
// Final (1080x1920, ~8 Mbps, -14 LUFS): node motor/ferramentas/render.mjs --video <pasta> --nome AAAA-MM-DD_assunto_reels_v1
// Só conferir os dados, sem renderizar: node motor/ferramentas/render.mjs --video <pasta> --conferir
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
  if (c.tipo !== "fechamento" && !(c.midia ?? []).length && !fs.existsSync(path.join(video, "Cenas.tsx")))
    avisos.push(`${onde}: sem imagem; vai usar fundo da marca`); // com Cenas.tsx, as imagens vêm de lá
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

console.log(`${path.basename(video)}: ${dados.cenas?.length ?? 0} cenas, ${t} quadros = ${(t / 30).toFixed(1)} s`);
console.log(`cortes nos quadros: ${inicios.slice(1).join(", ")}`);
avisos.forEach((m) => console.log("AVISO: " + m));
if (erros.length) sair("video.json com problemas:\n- " + erros.join("\n- "));
if (a.conferir) process.exit(0);
if (!a.previa && !a.quadros && (!a.nome || a.nome === true)) sair("Informe --nome para o render final, ou use --previa ou --quadros.");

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
// Codificador: sem placa (swangle), "if-possible" ainda tenta o h264_nvenc do ffmpeg do Remotion e quebra com
// "Cannot load libcuda.so.1". Nesse caso vai direto para o x264. MOTION_HW força (if-possible, required, disable).
const HW = process.env.MOTION_HW || (GL === "swangle" ? "disable" : "if-possible");
// Navegador: o Remotion baixa o próprio chrome-headless-shell de remotion.media. Em nuvem com rede filtrada esse
// domínio costuma estar bloqueado (e o Node não passa pelo HTTPS_PROXY), então, se o navegador do Remotion não foi
// baixado, usa um Chrome já instalado na máquina (o do Playwright, comum nesses ambientes). MOTION_CHROME força um caminho.
const navegador = () => {
  if (process.env.MOTION_CHROME) return process.env.MOTION_CHROME;
  const cache = path.join(RAIZ, "node_modules", ".remotion", "chrome-headless-shell");
  const temProprio = fs.existsSync(cache) && fs.readdirSync(cache, { recursive: true })
    .some((f) => /chrome-headless-shell(\.exe)?$/.test(String(f)));
  if (temProprio) return null;
  const casa = process.env.HOME || "";
  const candidatos = [
    process.env.PLAYWRIGHT_BROWSERS_PATH && path.join(process.env.PLAYWRIGHT_BROWSERS_PATH, "chromium_headless_shell"),
    "/opt/pw-browsers/chromium_headless_shell",
    ...[process.env.PLAYWRIGHT_BROWSERS_PATH, path.join(casa, ".cache", "ms-playwright")].filter(Boolean).flatMap((d) =>
      fs.existsSync(d) ? fs.readdirSync(d).filter((n) => n.startsWith("chromium_headless_shell-"))
        .map((n) => path.join(d, n, "chrome-headless-shell-linux64", "chrome-headless-shell")) : []),
  ].filter(Boolean);
  const achado = candidatos.find((c) => fs.existsSync(c));
  if (achado) console.log(`navegador do Remotion não baixado; usando ${achado}`);
  return achado ?? null;
};
const CHROME = navegador();
const remotion = (arquivo, extras) =>
  rodar(process.execPath, [cli, "render", path.join(video, "_entrada.tsx"), "Reels", arquivo, "--codec=h264", "--log=error",
    `--public-dir=${midia}`, `--gl=${GL}`, `--hardware-acceleration=${HW}`,
    ...(CHROME ? [`--browser-executable=${CHROME}`] : []), ...extras], { cwd: RAIZ, stdio: "inherit" });

// --quadros 30,175,250,470: storyboard parado (só esses quadros, em tamanho real) para o agente de aprovação,
// antes de gastar render. Saída em <vídeo>/trabalho/storyboard/qNNN.png e storyboard.jpg (lado a lado).
if (a.quadros) {
  const lista = String(a.quadros).split(",").map((q) => parseInt(q, 10)).filter((q) => Number.isInteger(q) && q >= 0);
  if (!lista.length) sair("--quadros precisa de números de quadro separados por vírgula (30 qps): --quadros 30,175,250,470");
  const pasta = path.join(video, "trabalho", "storyboard");
  fs.mkdirSync(pasta, { recursive: true });
  const arquivos = lista.map((q) => {
    const arq = path.join(pasta, `q${String(q).padStart(3, "0")}.png`);
    rodar(process.execPath, [cli, "still", path.join(video, "_entrada.tsx"), "Reels", arq, `--frame=${q}`, "--log=error",
      `--public-dir=${midia}`, `--gl=${GL}`, ...(CHROME ? [`--browser-executable=${CHROME}`] : [])], { cwd: RAIZ, stdio: "inherit" });
    return arq;
  });
  const sb = path.join(pasta, "storyboard.jpg");
  rodar(ffmpeg, ["-v", "error", "-y", ...arquivos.flatMap((f) => ["-i", f]), "-filter_complex",
    arquivos.length === 1 ? "[0:v]scale=540:-2" // hstack precisa de 2 entradas ou mais
      : arquivos.map((_, i) => `[${i}:v]scale=540:-2[v${i}]`).join(";") + ";" + arquivos.map((_, i) => `[v${i}]`).join("") + `hstack=inputs=${arquivos.length}`,
    "-frames:v", "1", "-q:v", "3", sb]);
  // a mesma folha com guias, para JULGAR posição e quebra de texto (não é regra: é o que a interface cobre):
  // vermelho = interface do Reels/Stories (texto essencial entre 270 e 1500); azul = recorte 4:5 do feed e da grade
  // do perfil (y 285 a 1635); amarelo = 68 px das laterais. Na folha (540 de largura) as medidas valem a metade.
  const guias = path.join(pasta, "storyboard_guias.jpg");
  const linhas = [[135, "red"], [750, "red"], [142, "0x3fa9ff"], [817, "0x3fa9ff"]]
    .map(([y, c]) => `drawbox=x=0:y=${y}:w=iw:h=2:color=${c}@0.9:t=fill`).join(",");
  const colunas = arquivos.map((_, i) => `drawbox=x=${i * 540 + 34}:y=0:w=2:h=ih:color=yellow@0.6:t=fill,drawbox=x=${i * 540 + 504}:y=0:w=2:h=ih:color=yellow@0.6:t=fill`).join(",");
  rodar(ffmpeg, ["-v", "error", "-y", "-i", sb, "-vf", `${linhas},${colunas}`, "-q:v", "3", guias]);
  console.log(`storyboard: ${arquivos.length} quadros em ${pasta}\nlado a lado: ${sb}\ncom guias (área segura e recorte 4:5): ${guias}`);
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
  const temAudio = dados.vo?.trechos?.length || dados.trilha?.arquivo;
  // O Remotion entrega yuvj420p (cor em faixa cheia). Player e recompressão do Instagram podem ler como faixa limitada
  // e mudar contraste e vermelho. O final sai em yuv420p, faixa padrão (tv), marcado como BT.709.
  const imagem = ["-vf", "scale=out_range=tv:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "16",
    "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"];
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
  rodar(ffmpeg, ["-v", "error", "-y", "-i", final, "-vf", "scale=out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-b:v", `${kbps}k`,
    "-maxrate", `${Math.floor(kbps * 1.2)}k`, "-bufsize", `${kbps * 2}k`, "-pix_fmt", "yuv420p", "-color_range", "tv",
    "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", web]);
  console.log(`entregue em: ${destino}`);
  console.log(`versão web (para mandar na conversa): ${web}  ${(fs.statSync(web).size / 1048576).toFixed(1)} MB`);
}
