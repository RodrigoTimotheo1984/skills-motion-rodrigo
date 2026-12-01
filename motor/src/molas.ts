// Molas por papel: movimento com peso, que acelera e assenta, em vez de ir de A a B numa curva fixa.
// Tudo é função do quadro (como o spring do Remotion): qualquer quadro renderiza igual, sem simular os anteriores.
//
//   import { MOLAS, mola, trilho, trocaTexto, indicador } from "../../motor/src/molas";
//   const s = mola(f - 10, fps, "pesada");                 // 0 -> 1 a partir do quadro 10
//   const x = trilho(f, fps, [[0, 100], [40, 600], [90, 300]], "rapida"); // valor que muda de alvo várias vezes
//
// Regra: um pouco de balanço em interface (botão, cartão pequeno), nenhum em texto e logo.
import { spring } from "remotion";

export const MOLAS = {
  // botões, chaves, etiquetas, a ponta que puxa um indicador. Balanço mínimo.
  rapida: { stiffness: 320, damping: 30, mass: 1 },
  // cartões, caixas, câmera, painéis. Assenta sem passar do ponto.
  padrao: { stiffness: 170, damping: 26, mass: 1 },
  // letreiro grande, logo, objeto 3D, número de destaque. Lento e firme, sem balanço.
  pesada: { stiffness: 120, damping: 26, mass: 1.4 },
  // mascote, adesivo, ícone brincalhão. Balanço visível; nunca em texto.
  divertida: { stiffness: 220, damping: 12, mass: 1 },
} as const;
export type Papel = keyof typeof MOLAS;

// Progresso 0 -> 1 (pode passar um pouco de 1 nas molas com balanço). Antes do quadro 0, vale 0.
export const mola = (quadro: number, fps: number, papel: Papel = "padrao") =>
  quadro <= 0 ? 0 : spring({ frame: quadro, fps, config: MOLAS[papel] });

// Valor que muda de alvo várias vezes (largura de uma caixa, posição de um cursor).
// Não reinicia a mola: soma uma mola por mudança, cada uma começando no seu quadro. O movimento fica contínuo.
// chaves: [[quadro, valor], ...] em ordem de quadro.
export const trilho = (quadro: number, fps: number, chaves: [number, number][], papel: Papel = "padrao") => {
  let v = chaves[0][1];
  for (let i = 1; i < chaves.length; i++) v += (chaves[i][1] - chaves[i - 1][1]) * mola(quadro - chaves[i][0], fps, papel);
  return v;
};

// Indicador que estica (sublinhado de aba, marca-texto): a ponta da frente é mais dura que a de trás.
export const indicador = (quadro: number, fps: number, paradas: [number, number][], largura: number) => {
  const frente = trilho(quadro, fps, paradas, "rapida");
  const tras = trilho(quadro, fps, paradas, "padrao");
  return { esquerda: Math.min(frente, tras), direita: Math.max(frente, tras) + largura };
};

// Texto dentro de uma caixa que muda de forma: entra depois que a caixa começou a mudar e sai antes da próxima mudança.
// Evita texto encavalado na troca. entra/sai em quadros (30 qps).
export const trocaTexto = (quadro: number, entra: number, sai: number) => {
  const c = (x: number) => Math.min(1, Math.max(0, x));
  return Math.min(c((quadro - entra - 2) / 4), c((sai - 3 - quadro) / 3));
};
