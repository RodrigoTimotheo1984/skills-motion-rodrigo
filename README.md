# Skills Motion Rodrigo

Kit para um agente de IA (Claude Code, Codex ou outro que leia skills) fazer **vídeos curtos com motion design de nível de produtora**: Reels, TikTok, Shorts, vinhetas e institucionais. O agente faz tudo, do material recebido até o MP4 final. Quem pede só manda o material e aprova.

São três peças:

1. **A skill `motion-designer`**: põe o agente no papel de motion designer de produtora (a versão anterior, `motion-designer-senior`, continua em `skills/`). Explica como pedir e estudar referências, como transformar o material num conceito próprio (e não num template), o passo a passo da produção e como avaliar se ficou bom antes de mostrar.
2. **Um motor em [Remotion](https://www.remotion.dev)**: peças de tipografia, cenas prontas, transições e 14 efeitos, com ferramentas para converter a filmagem, medir a locução, renderizar na placa de vídeo e conferir o resultado.
3. **Um catálogo de projetos externos** que valem estudo, com créditos e o que aproveitar de cada um.

> Feito a partir de um fluxo real de produção de Reels para cliente. Tudo o que era do cliente (marca, logo, textos, filmagem, pastas) foi tirado. Troque `motor/src/marca.ts` e `motor/src/logo.png` pela marca de quem você atende.

## Comece em 3 passos (com o agente)

1. Abra o Claude Code ou o Codex numa pasta vazia e cole:

   ```
   Clone https://github.com/RodrigoTimotheo1984/skills-motion-rodrigo, siga
   skills/motion-designer/referencias/instalacao.md para instalar tudo o que faltar
   e rode "npm run exemplo" para testar. Depois leia skills/motion-designer/SKILL.md:
   a partir de agora você é o motion designer sênior desse kit.
   ```

2. Mande a marca (logo em PNG, cores, fonte ou peças já publicadas) e peça: "adapte o motor para esta marca".
3. Mande o material do vídeo (texto, arte, fotos, filmagem) e 1 a 3 referências de que você gosta. O agente devolve roteiro, conceito e prévias de trilha para você aprovar, e depois o vídeo.

## Comece à mão

Precisa de [Node.js 20+](https://nodejs.org) e [ffmpeg](https://ffmpeg.org/download.html).

```bash
git clone https://github.com/RodrigoTimotheo1984/skills-motion-rodrigo.git
cd skills-motion-rodrigo
npm install
npm run exemplo      # videos/_exemplo-padrao/saida/_previa.mp4
npm run mostruario   # videos/_mostruario-efeitos/saida/_previa.mp4 (todos os efeitos)
node motor/ferramentas/clipes_de_teste.mjs --video _exemplo-conceito
node motor/ferramentas/render.mjs --video _exemplo-conceito --previa
```

Instalação completa, com placa de vídeo, Python e as skills: [`skills/motion-designer/referencias/instalacao.md`](skills/motion-designer/referencias/instalacao.md).

## Rodar na nuvem (sem instalar nada no computador)

O agente roda num computador na nuvem, com este repositório, e **devolve o vídeo na própria conversa**. Vídeo não vai para o GitHub (`entregas/` é ignorada pelo git).

### Claude Code na web (recomendado)

1. Em https://claude.ai/code, conecte o GitHub e escolha este repositório (ou a sua cópia).
2. No ambiente da nuvem, libere a rede para `fonts.googleapis.com`, `fonts.gstatic.com` e, se mandar material por link, `drive.google.com` e `drive.usercontent.google.com`.
3. Abra uma sessão, cole o [prompt de produção](codex/PROMPT.md) com o briefing e o link do material. Na primeira vez, o agente roda `bash codex/setup.sh` sozinho.
4. O vídeo volta na conversa: anexado ou numa página privada (Artifact) com o player. A versão web tem até ~12 MB; o arquivo cheio fica em `entregas/` na máquina da nuvem, se você pedir outro formato.

### Codex na web

1. Em https://chatgpt.com/codex, conecte o GitHub e crie um ambiente para o repositório.
2. Script de instalação: `bash codex/setup.sh`. Rede: os mesmos domínios do passo 2 acima.
3. Cole o [prompt de produção](codex/PROMPT.md).

Limite: a conversa do Codex na web mostra texto e imagens, mas não devolve arquivo de vídeo. Lá você vê a folha de quadros; para receber o MP4 sem passar pelo git, prefira o Claude Code na web.

Cuidados:

- **Sem placa de vídeo na nuvem:** o render é por software (`swangle`), mais lento.
- **Material de cliente:** mande por link (Drive "qualquer pessoa com o link") em vez de commitar. Nada do cliente deve entrar no repositório.

## O que tem aqui

### A skill

| Arquivo | O que ensina |
|---|---|
| [`SKILL.md`](skills/motion-designer/SKILL.md) | O papel (motion designer de produtora), as regras e o fluxo em 9 etapas com três paradas: roteiro, quadros-chave parados e prévia |
| [`referencias/instalacao.md`](skills/motion-designer/referencias/instalacao.md) | Tudo o que instalar, com links e comandos, para o agente fazer sozinho |
| [`referencias/revisao.md`](skills/motion-designer/referencias/revisao.md) | Raio-x das referências, folhas de revisão e nota de 1 a 10 em 8 critérios, em no mínimo 3 rodadas |
| [`referencias/roteiro.md`](skills/motion-designer/referencias/roteiro.md) | Guia de estilo, roteiro com folha de batidas, ficha de personagem, especificação por estados |
| [`referencias/oficio.md`](skills/motion-designer/referencias/oficio.md) | Como não ficar genérico, curvas e tempos, tipografia, cor e tratamento da filmagem, composição vertical, efeitos, som |
| [`referencias/tipos-e-formato.md`](skills/motion-designer/referencias/tipos-e-formato.md) | Tipos de vídeo, o formato do `video.json` e como criar uma cena sob medida |

### O motor (`motor/`)

| Arquivo | O que faz |
|---|---|
| `src/marca.ts` | Logo, fonte, cores e assinatura. **O único arquivo para trocar a marca** |
| `src/pecas.tsx` | Planos com movimento, véu e vinheta, placas, pinos, contadores, cenas prontas (abertura, serviço, informação, número, legenda, fechamento) e três transições |
| `src/efeitos.tsx` | 14 efeitos opcionais: 6 trocas de cena (janela, giro, faixa, círculo, rasgo, adesivo), 4 de detalhe (aproximação, etiqueta, foco nítido, círculo à mão), título dentro das letras, número em rolo, placar de aeroporto, antes e depois. Catálogo em [`efeitos/LEIA-ME.md`](efeitos/LEIA-ME.md) |
| `src/Padrao.tsx` | Monta o vídeo a partir do `video.json`; `Trilho` cuida de locução, trilha, logo e transições |
| `ferramentas/importar.py` | Baixa link do Drive (pasta ou arquivo), Dropbox ou link direto e abre qualquer formato: PSD (com as camadas separadas), AI, PDF, SVG, EPS, PNG/JPG/WebP/GIF, HEIC, RAW, vídeo, áudio, DOCX/PPTX/XLSX, fontes e ZIP. Gera um inventário e uma folha com a miniatura de tudo |
| `ferramentas/render.mjs` | Confere o `video.json`, renderiza na placa de vídeo, nivela o áudio em -14 LUFS e gera a folha de conferência |
| `ferramentas/converter.mjs` | Padroniza um plano (1080x1920, 30 qps, mesma cor) e gera a tira de quadros |
| `ferramentas/pausas.mjs` | Mede as pausas da locução para cortar entre as frases |
| `ferramentas/clipes_de_teste.mjs` | Gera planos sintéticos para os exemplos |
| `ferramentas/garimpo.py` | Folhas de quadros de uma pasta de brutos, para escolher planos olhando |
| `ferramentas/conferir_fala.py` | Transcreve o vídeo pronto e acusa palavra comida no corte e legenda errada |
| `ferramentas/recortar_pessoa.py` | Separa a pessoa do fundo, para pôr texto atrás de quem fala |

### Exemplos (`videos/`)

| Pasta | O que mostra |
|---|---|
| `_exemplo-padrao` | Um vídeo inteiro só com `video.json` e a composição padrão |
| `_exemplo-conceito` | A mesma pauta com uma abertura criada sob medida em `Cenas.tsx` |
| `_mostruario-efeitos` | Os 14 efeitos, cada um com o nome na tela |

Cada vídeo real fica em `videos/AAAA-MM-DD_assunto/` e não entra no git (veja `.gitignore`).

### Projetos externos

[`externos/LEIA-ME.md`](externos/LEIA-ME.md): Remotion e a skill oficial dele, beat-synced-edit (cortes na batida), claude-video-effects (efeitos de pessoa falando), subtle (estilos de legenda), editor-video-ia (estilo a partir de referências e conferência que reouve o vídeo), motion-skill (origem das ideias dos efeitos) e o caminho para desenho à mão estilo caneta em cartão.

## Licença

O código e os textos deste repositório estão sob a licença MIT ([`LICENSE`](LICENSE)). O Remotion tem licença própria: é grátis para pessoa física e empresa de até 3 pessoas ([termos](https://www.remotion.dev/license)). Os projetos de `externos/` têm cada um a sua licença. Música, voz, fontes e imagens que você usar nos vídeos também.
