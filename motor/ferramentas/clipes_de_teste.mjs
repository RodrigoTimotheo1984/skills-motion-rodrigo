// Gera planos sintéticos (degradês em movimento, com grão e grade) para testar o motor sem filmagem real.
// Os exemplos de videos/_* usam estes nomes. Troque por filmagem de verdade quando for fazer um vídeo.
//
// Uso:  node motor/ferramentas/clipes_de_teste.mjs --video _mostruario-efeitos
import fs from "node:fs";
import path from "node:path";
import { achar, args, pastaDoVideo, rodar } from "./base.mjs";

const a = args();
const video = pastaDoVideo(a.video);
const ffmpeg = achar("ffmpeg");
const clips = path.join(video, "midia", "clips");
fs.mkdirSync(clips, { recursive: true });

const planos = {
  CLIPE_A: ["0x1d3557", "0xe63946", "0xf1faee", "0x457b9d"],
  CLIPE_B: ["0x283618", "0x606c38", "0xdda15e", "0xbc6c25"],
  CLIPE_C: ["0x03045e", "0x0077b6", "0x00b4d8", "0x90e0ef"],
  CLIPE_D: ["0x3d0c02", "0x9d0208", "0xf48c06", "0xffba08"],
  CLIPE_E: ["0x22223b", "0x4a4e69", "0x9a8c98", "0xf2e9e4"],
  CLIPE_F: ["0x0b090a", "0x660708", "0xba181b", "0xe5383b"],
};

for (const [nome, c] of Object.entries(planos)) {
  const saida = path.join(clips, `${nome}.mp4`);
  if (fs.existsSync(saida)) { console.log(`${nome}.mp4 já existe`); continue; }
  const fonte = `gradients=s=1080x1920:r=30:d=16:n=4:c0=${c[0]}:c1=${c[1]}:c2=${c[2]}:c3=${c[3]}:speed=0.015`;
  rodar(ffmpeg, ["-v", "error", "-y", "-f", "lavfi", "-i", fonte,
    "-vf", "drawgrid=w=180:h=180:t=2:c=white@0.18,noise=alls=10:allf=t,format=yuv420p",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-movflags", "+faststart", saida]);
  console.log(`${nome}.mp4 -> ${saida}`);
}
