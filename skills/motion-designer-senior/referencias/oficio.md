# Ofício: como fazer motion de qualidade

## Como não ficar genérico

O vídeo genérico tem cara de template: degradê roxo-azul, fonte padrão, tudo entrando por fade, texto centralizado, música "corporativa inspiradora", transição de zoom em todo corte. Para fugir disso:

1. **Comece do material, não da biblioteca.** Procure no que veio um elemento visual próprio: a textura do produto, uma forma do logo, a cor da embalagem, o gesto de quem trabalha, a letra da arte. Construa o vídeo em volta dele.
2. **Uma assinatura por vídeo.** Escolha um efeito ou ideia marcante e use-o no máximo duas vezes, nos momentos fortes. O resto é corte seco e tipografia bem feita. Vídeo com efeito em todo corte parece demonstração de plugin.
3. **Varie uma ou duas coisas grandes de um vídeo para o outro** (a abertura e a transição, por exemplo) e mantenha o resto calmo. Variar tudo ao mesmo tempo vira bagunça; não variar nada vira template.
4. **Tipografia com intenção.** Uma família, dois pesos. Corpo grande, pouco texto, alinhamento firme (quase sempre à esquerda na margem). Uma palavra-chave por frase na cor de destaque.
5. **Movimento com a mesma mão.** Defina no início de que jeito as coisas entram (máscara de baixo, escala com mola, deslize lateral) e mantenha. Consistência parece direção; mistura parece sorteio.
6. **Detalhe que só quem olhou o material faria:** uma etiqueta apontando a peça certa, o número que sobe junto com o drone, a palavra que aparece no exato momento em que é dita.
7. **Leia o registro** (`videos/registro.md`) se já existir e procure variar a abertura, a transição e a trilha em relação ao vídeo anterior.

## Curvas e tempos (30 qps)

| Uso | Curva | Duração |
|---|---|---|
| Entrada de texto ou placa | `expo` out: `Easing.bezier(0.16, 1, 0.3, 1)` | 12–18 quadros |
| Saída | in rápida: `Easing.bezier(0.7, 0, 0.84, 0)` | 8–12 quadros (sai mais rápido do que entra) |
| Troca de cena, lâmina, cortina | `inOut`: `Easing.bezier(0.76, 0, 0.24, 1)` | 18–24 quadros |
| Algo que "assenta" (cartão, logo) | `spring` com `damping` 14–20 | ~25 quadros |
| Push lento no plano | linear ou `ease-out` bem suave, escala 1 → 1,06 | a cena inteira |

- Defasagem entre elementos de um grupo: 3–6 quadros.
- Nada muda de posição sem curva. Linear só para o que é mecânico (rolo de número, ticker).
- Desfoque de movimento sutil ajuda em giro e whip (veja `@remotion/motion-blur` na skill do Remotion).
- `pecas.tsx` já exporta `expo`, `inOut`, `prog()` (progresso 0–1 com curva) e `saida()`.

## Tipografia

- Uma família da marca (Google Fonts via `@remotion/google-fonts`). Título em peso forte; apoio em peso médio.
- Vertical 1080x1920: título 120–170 px, apoio 50–70 px, rótulo 34–40 px. Nada abaixo de 34 px.
- Até ~24 caracteres por linha de título; acima disso, reescreva mais curto em vez de encolher.
- `useCaber()` em `marca.ts` mede o texto na fonte real e devolve o corpo que cabe.
- Entrada por máscara (o texto sobe de dentro de uma caixa invisível) parece mais caro que fade.

## Cor

- Meça as cores da marca nas peças publicadas; não chute.
- Tema em `marca.ts`: `destaque` (placas, números), `sobreDestaque`, `base`, `fundo`, `noite` (versão bem escura do fundo, segura a leitura sobre vídeo), `texto`.
- **Tratamento dos planos:** todos com o mesmo grade. O `converter.mjs` aplica um padrão suave. Para câmera com perfil chapado (Rec709 log-ish, ProRes), um ponto de partida aprovado em trabalho real:
  `eq=contrast=1.12:saturation=1.18:gamma=0.97,curves=all='0/0 0.08/0.05 0.5/0.5 0.92/0.95 1/1',colorbalance=rm=0.01:bm=-0.015,unsharp=5:5:0.3` (contraste em S, cor viva, leve calor, sem vinheta).
- iPhone em HDR (HLG): faça tonemap antes (`zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable,zscale=t=bt709:m=bt709:r=tv,format=yuv420p`), senão fica lavado.
- Bruto horizontal para vertical: recorte por plano mirando quem importa no quadro; escala `lanczos`.

## Composição (vertical 1080x1920)

- Área segura: texto entre 270 e 1500 px na altura, 68 px de margem lateral. Embaixo ficam a legenda e os botões da rede.
- O olho lê de cima para baixo e da esquerda para a direita: título no terço superior, apoio logo abaixo, imagem respirando no resto.
- Texto sobre vídeo sempre com véu (degradê escuro de `noite`) embaixo. `Acabamento` em `pecas.tsx` faz isso.
- Logo pequeno fixo no canto enquanto há imagem; grande só no cartão final.

## Motion a partir de uma arte (PSD, card, post)

A arte é briefing, não roteiro de animação. Leia nela: produto, textos, paleta, família tipográfica, ornamentos, hierarquia. Depois desmonte:

- **Assets:** use as camadas do PSD (`camadas_<peça>.json` do importador) como matéria-prima: foto do produto recortada, título em letra desenhada, logo, brilhos, texturas. Cada asset pode virar cena própria, ganhar escala de herói, entrar em profundidade.
- **Cenas novas:** gancho com o produto ou com o título, revelação dos itens um a um, fecho com marca e chamada. A composição de cada cena é sua: nada obriga a repetir a posição da arte.
- **Câmera e profundidade:** planos em camadas com paralaxe (fundo, produto, partículas na frente), push e dolly suaves, foco que muda (desfoque no fundo).
- **Revelações com assinatura:** máscara, traço desenhado (o swash do título se desenhando), luz que varre, brilho que nasce no ornamento da própria arte.

### Pós-processamento (o que separa produtora de template)

- **Glow/bloom** nos brilhos, luzinhas, letras claras (duplicar o elemento com `blur` e `mix-blend-mode: screen`).
- **Partículas** coerentes com o tema (neve, faísca, poeira dourada), em 2 ou 3 profundidades, com desfoque nas da frente.
- **Luz:** varredura especular sobre o título ou o produto, light leak quente nas trocas, vinheta suave.
- **Textura:** grão fino animado (não estático), leve aberração cromática só nos picos, se combinar.
- **Profundidade de campo:** fundo desfocado quando o produto é herói.
- Tudo com moderação e com motivo: o pós-processamento acompanha a ideia, não vira demonstração de plugin.

## Efeitos

Catálogo com quando usar e quando evitar: `efeitos/LEIA-ME.md`. Mostruário: `npm run mostruario`.

- Um efeito marcante por vídeo, no máximo dois.
- O efeito serve à ideia: `AntesDepois` só com o mesmo lugar e ângulo; `Etiqueta` só com texto de até ~14 letras; `TituloJanela` só com palavra de até ~8 letras.
- Efeito novo entra em `motor/src/efeitos.tsx`, ganha linha no catálogo e cena no mostruário.

## Som

- Locução: voz natural, sem esticar a duração. Respiro de ~0,4 s entre frases.
- Trilha: sob a voz ~0,16 de volume (no `video.json`), sobe para ~0,3 no fecho; sem voz, ~0,7.
- Com trilha, corte na batida e feche num pico quando fizer sentido. Mire -14 LUFS no final com áudio.
- Efeito sonoro (whoosh, clique, pop) só nos momentos de assinatura, baixo. Veja a [documentação de áudio do Remotion](https://www.remotion.dev/docs/audio).

## Exemplo de regras de uma marca (adapte no seu fork)

| Fixo (não muda em nenhum vídeo) | Livre (decida a cada vídeo) |
|---|---|
| Logo inteiro em cartão branco, no canto e no final | Conceito da abertura |
| Família tipográfica e pesos | Desenho dos cartões e etiquetas |
| Família de cores (tema padrão) | Transição |
| Assinatura final | Trilha e ritmo |
| Área segura, cor igual entre planos, -14 LUFS | Efeito de assinatura, ordem das cenas |
