# Bibliotecas e fontes de assets: ponto de partida

Esta lista é um começo, não o limite. Se o roteiro pede algo que não está aqui, pesquise (documentação oficial, exemplos, repositórios no GitHub, npm, PyPI), instale e teste num quadro antes de montar o vídeo. Anote no `trabalho/plano.md` o que usou e por quê. Licença de asset é responsabilidade da agência: vale até licença de uso pessoal (a agência acerta com o autor); pare só se o software ou a rede bloquear, e diga o que bloqueou.

## No motor (Remotion, React)

| Estilo | Biblioteca | Para quê |
|---|---|---|
| 3D | `@remotion/three` + `three` (e `@react-three/fiber`, `@react-three/drei`) | produto ou ornamento em 3D, câmera real, luz e sombra; HDRI para reflexo |
| Ruído orgânico | `@remotion/noise` | partículas, poeira, deriva natural de câmera e de luz |
| Animações prontas | `@remotion/lottie` + arquivos Lottie (LottieFiles) | ícones, confete, brilhos, transições desenhadas |
| Formas e traços | `@remotion/shapes`, `@remotion/paths` | traço que se desenha, formas geométricas, caminho para a estrela seguir |
| Transições | `@remotion/transitions` | troca de cena com wipe, slide, fade, máscara |
| Glow, bloom, distorção | shaders WebGL (`three` + `postprocessing`) ou filtros CSS/SVG | bloom de verdade, aberração cromática, vazamento de luz, ondulação |
| Fontes | `@remotion/google-fonts` | quando a fonte da arte existe no Google Fonts |

Instale com `npm install <pacote>@<versão do remotion>` para os `@remotion/*` (mesma versão do `remotion` no `package.json`).

## Assets prontos na internet

| O que | Onde procurar |
|---|---|
| Vazamento de luz, poeira, bokeh, fumaça, partículas em vídeo | Pexels, Pixabay, Mixkit, Videezy |
| Texturas, HDRI, modelos 3D | Poly Haven, ambientCG, Sketchfab (filtro de download) |
| Animações vetoriais | LottieFiles |
| Brilhos e ornamentos PNG | Freepik, Pngtree, rawpixel |

Baixe para `videos/<pasta>/midia/` e anote a origem em `trabalho/fontes.md` (link, autor, licença). Nada disso vai para o git.

## Ferramentas de imagem do kit

- `gerar_imagem.py`: gera ou edita uma imagem (CLI do Codex → fal.ai → API da OpenAI). Só quando nada acima resolve.
- `storyboard_ia.py`: um quadro por plano do roteiro.
- `comparar.py`: teste dos 90% na parte visível, para todo asset gerado ou ampliado.
