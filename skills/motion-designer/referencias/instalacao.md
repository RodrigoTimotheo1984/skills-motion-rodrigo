# Instalação (o agente faz sozinho)

Rode os comandos na raiz do repositório. Se algo falhar, leia o erro, pesquise e tente outro caminho antes de pedir ajuda. Para Linux no Codex na web, veja a seção 2b.

## 1. Programas

| Programa | Para quê | Como instalar | Conferir |
|---|---|---|---|
| Node.js 20 ou mais novo | Remotion e as ferramentas `.mjs` | Windows: `winget install OpenJS.NodeJS.LTS` · Mac: `brew install node` · ou https://nodejs.org | `node -v` |
| ffmpeg e ffprobe | Converter planos, medir pausas, nivelar áudio, folhas de quadros | Windows: `winget install Gyan.FFmpeg` · Mac: `brew install ffmpeg` · ou https://ffmpeg.org/download.html | `ffmpeg -version` e `ffprobe -version` |
| Git | Clonar o repositório | Windows: `winget install Git.Git` · Mac: já vem (ou `brew install git`) | `git --version` |
| Python 3.10+ | `importar.py` (sempre na etapa 1), `batidas.py`, `garimpo.py`, `conferir_fala.py`, `recortar_pessoa.py` | https://www.python.org/downloads/ ou `winget install Python.Python.3.12` | `python --version` |
| yt-dlp (opcional) | Baixar música ou referência por link | `pip install yt-dlp` ou `winget install yt-dlp` | `yt-dlp --version` |

Depois de instalar pelo winget, abra um terminal novo (o PATH só atualiza assim). As ferramentas do motor também procuram o ffmpeg na pasta do winget e em `motor/bin/`.

## 2. O motor

```bash
npm install
npx remotion browser ensure
npm run exemplo
```

`npm run exemplo` gera planos sintéticos e renderiza `videos/_exemplo-padrao/saida/_previa.mp4` com a folha de quadros ao lado. Se saiu, o motor está pronto. `npm run mostruario` renderiza todos os efeitos.

Se já existir outro projeto Remotion na mesma versão no computador, não precisa baixar tudo de novo: aponte `node_modules` para o dele (Windows: `New-Item -ItemType Junction -Path node_modules -Target <outro>\node_modules`; Mac: `ln -s <outro>/node_modules node_modules`).

## 2b. Na nuvem (Codex na web)

Configure `bash codex/setup.sh` no script de instalação do ambiente (veja "Rodar no Codex na web" no README). Se faltar só o navegador, `npx remotion browser ensure` basta. Se a rede da tarefa bloquear instalações, corrija a configuração do ambiente e reabra a tarefa.

Confirme acesso a `fonts.googleapis.com` e `fonts.gstatic.com`. Faça uma requisição ao CSS da família em uso (por exemplo, `https://fonts.googleapis.com/css2?family=Barlow+Condensed`) e outra a um `.woff2` indicado nele. Rode `npm run exemplo` para conferir se a fonte carrega no navegador do Remotion. Se falhar, indique o domínio e o erro do render.

O `render.mjs` usa `--gl=swangle` por padrão em Linux. Use `--previa --entregar` na prévia e `--nome NOME --entregar` no final, e devolva o `_web.mp4` pela conversa (anexo ou Artifact), nunca por commit.

## 3. Placa de vídeo

O `render.mjs` usa `--gl=angle` em Windows e Mac e pede o codificador de hardware quando disponível (`--hardware-acceleration=if-possible` com `--video-bitrate`). O `converter.mjs` testa o NVENC e usa x264 quando ele está indisponível. Para forçar desenho por software, defina `MOTION_GL=swangle`. Mantenha `--video-bitrate` para permitir codificação de hardware.

No Windows com duas placas (integrada e NVIDIA), mande o Windows abrir o `chrome-headless-shell` do Remotion na placa dedicada (Configurações > Sistema > Tela > Gráficos).

## 4. Python (opcional)

```bash
python -m pip install pillow  # folhas de quadros do bruto
```

- `importar.py` precisa de `pillow pymupdf psd-tools pillow-heif gdown` (`python -m pip install pillow pymupdf psd-tools pillow-heif gdown`).
- `garimpo.py` só precisa de Pillow.
- `batidas.py` precisa de `numpy`, `librosa` e `soundfile` (`python -m pip install numpy librosa soundfile`). Se o Python principal já tiver, use esse; não crie ambiente separado.
- `sons.mjs` e `revisar.mjs` só precisam do Node e do ffmpeg.
- `conferir_fala.py` precisa de `faster-whisper` e `numpy`. Por padrão usa o modelo `medium` do cache do Hugging Face (`HF_HOME`). Use `--baixar-modelo` só com autorização para baixar ~1,5 GB. Para CUDA no Windows, aponte `MOTION_CUDA_DLLS` para as pastas `bin` do cuBLAS e do cuDNN 9 já instalados, separadas por `;`. Se o modelo não inicializar na GPU, o script tenta o processador.
- `recortar_pessoa.py` precisa de `onnxruntime`, `numpy` e MODNet em ONNX. Aponte `MOTION_MODNET` para o modelo existente. Se precisar baixar, a origem é `onnx/model.onnx` em https://huggingface.co/Xenova/modnet.

Instale só as bibliotecas do passo que for usar. Em Linux, o comando pode ser `python3`. Avise antes de baixar modelo grande e reaproveite o cache.

## 5. Skills

Este repositório traz duas skills: `skills/motion-designer` (a atual) e `skills/motion-designer-senior` (a anterior, mantida como estava). Instale só uma por vez para o agente não ficar em dúvida. Para o agente achá-la sozinho em qualquer projeto:

- **Claude Code:** copie ou ligue a pasta em `~/.claude/skills/motion-designer` (ou `.claude/skills/` do projeto).
- **Codex:** em `~/.codex/skills/motion-designer` (ou `.agents/skills/` do projeto).
- Os arquivos `AGENTS.md` e `CLAUDE.md` na raiz já mandam o agente ler a skill quando ele é aberto nesta pasta.

Para consultar a API do Remotion, use a documentação oficial ou instale a skill do Remotion quando precisar dela:

```bash
npx skills add remotion-dev/skills
```

Documentação: https://www.remotion.dev/docs/ai/skills. Ela complementa esta skill: aqui está o gosto e o processo; lá, a API.

## 6. Licenças

- **Remotion:** gratuito para pessoa física e empresa de até 3 pessoas; acima disso pede licença de empresa (https://www.remotion.dev/license). Confira antes de usar em trabalho de cliente.
- Música, voz, fontes e imagens: cada uma tem a sua licença. Anote a origem no registro do vídeo.
