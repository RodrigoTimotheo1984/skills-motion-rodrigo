# Instalação (o agente faz sozinho)

Rode cada passo, confira o resultado e só siga se deu certo. Se algo falhar, leia o erro, pesquise e tente outro caminho antes de pedir ajuda. Funciona em Windows e Mac.

## 1. Programas

| Programa | Para quê | Como instalar | Conferir |
|---|---|---|---|
| Node.js 20 ou mais novo | Remotion e as ferramentas `.mjs` | Windows: `winget install OpenJS.NodeJS.LTS` · Mac: `brew install node` · ou https://nodejs.org | `node -v` |
| ffmpeg e ffprobe | Converter planos, medir pausas, nivelar áudio, folhas de quadros | Windows: `winget install Gyan.FFmpeg` · Mac: `brew install ffmpeg` · ou https://ffmpeg.org/download.html | `ffmpeg -version` |
| Git | Clonar o repositório | Windows: `winget install Git.Git` · Mac: já vem (ou `brew install git`) | `git --version` |
| Python 3.10+ (opcional) | `garimpo.py`, `conferir_fala.py`, `recortar_pessoa.py` | https://www.python.org/downloads/ ou `winget install Python.Python.3.12` | `python --version` |
| yt-dlp (opcional) | Baixar música ou referência por link | `pip install yt-dlp` ou `winget install yt-dlp` | `yt-dlp --version` |

Depois de instalar pelo winget, abra um terminal novo (o PATH só atualiza assim). As ferramentas do motor também procuram o ffmpeg na pasta do winget e em `motor/bin/`.

## 2. O motor

```bash
git clone https://github.com/RodrigoTimotheo1984/skills-motion-rodrigo.git
cd skills-motion-rodrigo
npm install
npm run exemplo
```

`npm run exemplo` gera planos sintéticos e renderiza `videos/_exemplo-padrao/saida/_previa.mp4` com a folha de quadros ao lado. Se saiu, o motor está pronto. `npm run mostruario` renderiza todos os efeitos.

Se já existir outro projeto Remotion na mesma versão no computador, não precisa baixar tudo de novo: aponte `node_modules` para o dele (Windows: `New-Item -ItemType Junction -Path node_modules -Target <outro>\node_modules`; Mac: `ln -s <outro>/node_modules node_modules`).

## 2b. Na nuvem (Codex na web)

O ambiente se prepara com `bash codex/setup.sh` (passo a passo no README, seção "Rodar no Codex na web"). Lá não há placa: o `render.mjs` usa `--gl=swangle` sozinho em Linux. Entregue com `--entregar`.

## 3. Placa de vídeo

O `render.mjs` já pede ao Remotion o desenho na GPU (`--gl=angle`) e o codificador de hardware (`--hardware-acceleration=if-possible` com `--video-bitrate`). O `converter.mjs` usa NVENC quando há placa NVIDIA e volta para x264 quando não há. Não troque `--video-bitrate` por `--crf`: o crf desliga o codificador de hardware.

No Windows com duas placas (integrada e NVIDIA), mande o Windows abrir o `chrome-headless-shell` do Remotion na placa dedicada (Configurações > Sistema > Tela > Gráficos).

## 4. Python (opcional)

```bash
pip install pillow faster-whisper onnxruntime numpy
```

- `garimpo.py` só precisa de Pillow.
- `conferir_fala.py` usa faster-whisper com o modelo `medium` (~1,5 GB na primeira vez, no cache do Hugging Face; defina `HF_HOME` para escolher a pasta). Com placa NVIDIA no Windows: `pip install nvidia-cublas-cu12 nvidia-cudnn-cu12` e aponte `MOTION_CUDA_DLLS` para as duas pastas `bin` desses pacotes, separadas por `;`. Sem isso ele roda no processador.
- `recortar_pessoa.py` usa o MODNet em ONNX: baixe `onnx/model.onnx` de https://huggingface.co/Xenova/modnet e aponte `MOTION_MODNET` para o arquivo.

Avise antes de baixar modelo grande, e baixe uma vez só.

## 5. Skills

Este repositório já traz a skill `skills/motion-designer-senior`. Para o agente achá-la sozinho em qualquer projeto:

- **Claude Code:** copie ou ligue a pasta em `~/.claude/skills/motion-designer-senior` (ou `.claude/skills/` do projeto).
- **Codex:** em `~/.codex/skills/motion-designer-senior` (ou `.agents/skills/` do projeto).
- Os arquivos `AGENTS.md` e `CLAUDE.md` na raiz já mandam o agente ler a skill quando ele é aberto nesta pasta.

Instale também a skill oficial do Remotion, que ensina a API (legendas, áudio, transições, 3D, recorte de pessoa, etc.):

```bash
npx skills add remotion-dev/skills
```

Documentação: https://www.remotion.dev/docs/ai/skills. Ela complementa esta skill: aqui está o gosto e o processo; lá, a API.

## 6. Licenças

- **Remotion:** gratuito para pessoa física e empresa de até 3 pessoas; acima disso pede licença de empresa (https://www.remotion.dev/license). Confira antes de usar em trabalho de cliente.
- Música, voz, fontes e imagens: cada uma tem a sua licença. Anote a origem no registro do vídeo.
