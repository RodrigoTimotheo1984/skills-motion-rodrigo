# Skills Motion Rodrigo

Kit para um agente de IA (Claude Code, Codex ou outro que leia skills) fazer **vídeos curtos com motion design de nível de produtora**: Reels, TikTok, Shorts, vinhetas e institucionais. O agente faz tudo, do material recebido até o MP4 final. Quem pede só manda o material e aprova.

São três peças:

1. **A skill `motion-designer-senior`**: põe o agente no papel de motion designer sênior. Explica como pedir e estudar referências, como transformar o material num conceito próprio (e não num template), o passo a passo da produção e como avaliar se ficou bom antes de mostrar.
2. **Um motor em [Remotion](https://www.remotion.dev)**: peças de tipografia, cenas prontas, transições e 14 efeitos, com ferramentas para converter a filmagem, medir a locução, renderizar na placa de vídeo e conferir o resultado.
3. **Um catálogo de projetos externos** que valem estudo, com créditos e o que aproveitar de cada um.

> Feito a partir de um fluxo real de produção de Reels para cliente. Tudo o que era do cliente (marca, logo, textos, filmagem, pastas) foi tirado. Troque `motor/src/marca.ts` e `motor/src/logo.png` pela marca de quem você atende.

## Comece em 3 passos (com o agente)

1. Abra o Claude Code ou o Codex numa pasta vazia e cole:

   ```
   Clone https://github.com/RodrigoTimotheo1984/skills-motion-rodrigo, siga
   skills/motion-designer-senior/referencias/instalacao.md para instalar tudo o que faltar
   e rode "npm run exemplo" para testar. Depois leia skills/motion-designer-senior/SKILL.md:
   a partir de agora você é o motion designer sênior desse kit.
   ```

2. Mande a marca (logo em PNG, cores, fonte ou peças já publicadas) e peça: "adapte o motor para esta marca".
3. Mande o material do vídeo (texto, arte, fotos, filmagem) e 1 a 3 referências de que você gosta. O agente devolve roteiro, conceito e prévias de trilha para você aprovar, e depois o vídeo.

## Motion a partir de uma arte (PSD + PNG)

O caminho mais usado pela equipe. Ponha o **PSD editável** e o **PNG exportado** da peça numa pasta do Drive compartilhada como "qualquer pessoa com o link" e peça ao agente: "Faça um motion de 15 s para Reels a partir desta arte: `<link>`". O agente:

1. importa (`importar.py`) e prepara os assets (`preparar_arte.py`): camadas, produto recortado, textos em 2x, vetores em alta;
2. propõe (leitura da peça, objetivo, auditoria dos assets, roteiro com como cada texto aparece e o tempo que o material pede) e pergunta uma coisa por vez, sempre com sugestão;
3. gera um storyboard livre por IA (`storyboard_ia.py`: CLI do Codex, fal.ai ou API da OpenAI, o que houver) e faz o plano de execução, pesquisando e instalando o que não souber fazer;
4. monta a partir do modelo de referência de qualidade (`motor/modelo-arte/`, a estrutura do chocotone v6 aprovado);
5. passa storyboard e prévia por um revisor separado (mínimo 9, comparando com a melhor versão);
6. entrega o MP4 na conversa, com a folha de quadros.

Passo a passo, regras e a lista para conferir o vídeo final: [`skills/motion-designer-senior/SKILL.md`](skills/motion-designer-senior/SKILL.md). A receita com os tempos: [`referencias/motion-de-arte.md`](skills/motion-designer-senior/referencias/motion-de-arte.md).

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

Instalação completa, com placa de vídeo, Python e as skills: [`skills/motion-designer-senior/referencias/instalacao.md`](skills/motion-designer-senior/referencias/instalacao.md).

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
| [`SKILL.md`](skills/motion-designer-senior/SKILL.md) | O papel (motion designer sênior), as regras e o fluxo em 9 etapas: receber, perguntar só o que falta, roteiro e conceito, imagens, áudio, montar, prévia, final, registrar |
| [`referencias/instalacao.md`](skills/motion-designer-senior/referencias/instalacao.md) | Tudo o que instalar, com links e comandos, para o agente fazer sozinho |
| [`referencias/avaliar-qualidade.md`](skills/motion-designer-senior/referencias/avaliar-qualidade.md) | Como fazer o raio-x das referências e a nota de 0 a 10 em 8 critérios (ideia, gancho, leitura, movimento, ritmo, imagem, som, marca) |
| [`referencias/oficio.md`](skills/motion-designer-senior/referencias/oficio.md) | Como não ficar genérico, curvas e tempos, tipografia, cor e tratamento da filmagem, composição vertical, efeitos, som |
| [`referencias/tipos-e-formato.md`](skills/motion-designer-senior/referencias/tipos-e-formato.md) | Tipos de vídeo, o formato do `video.json` e como criar uma cena sob medida |

### O motor (`motor/`)

| Arquivo | O que faz |
|---|---|
| `src/marca.ts` | Logo, fonte, cores e assinatura. **O único arquivo para trocar a marca** |
| `src/pecas.tsx` | Planos com movimento, véu e vinheta, placas, pinos, contadores, cenas prontas (abertura, serviço, informação, número, legenda, fechamento) e três transições |
| `src/efeitos.tsx` | 14 efeitos opcionais: 6 trocas de cena (janela, giro, faixa, círculo, rasgo, adesivo), 4 de detalhe (aproximação, etiqueta, foco nítido, círculo à mão), título dentro das letras, número em rolo, placar de aeroporto, antes e depois. Catálogo em [`efeitos/LEIA-ME.md`](efeitos/LEIA-ME.md) |
| `src/Padrao.tsx` | Monta o vídeo a partir do `video.json`; `Trilho` cuida de locução, trilha, logo e transições |
| `ferramentas/importar.py` | Baixa link do Drive (pasta ou arquivo), Dropbox ou link direto e abre qualquer formato: PSD (com as camadas separadas), AI, PDF, SVG, EPS, PNG/JPG/WebP/GIF, HEIC, RAW, vídeo, áudio, DOCX/PPTX/XLSX, fontes e ZIP. Gera um inventário e uma folha com a miniatura de tudo |
| `ferramentas/preparar_arte.py` | Depois do importador: separa foto, produto recortado, textos (em 2x e linha por linha), vetores, formas e pontos de luz da peça, gera o fundo sem o produto, o manifesto `arte.json` e uma folha para auditar |
| `src/arte.tsx` | Peças do modelo de arte: estrela com halo, clarão, varredura e pontos de luz, bokeh em 3 planos, grão, vinheta, glow, escrita e entrada por máscara; frase requebrada com 6 formas de entrada e frase em partes |
| `ferramentas/gerar_imagem.py` | Gera ou edita uma imagem com o gerador disponível: CLI do Codex (login ChatGPT, sem custo por imagem), fal.ai ou API da OpenAI. `--simular` mostra motor e custo |
| `ferramentas/storyboard_ia.py` | Storyboard livre: um quadro gerado por plano do `trabalho/roteiro.json` |
| `ferramentas/comparar.py` | Teste dos 90%: imagem gerada ou ampliada contra a original, só na parte visível (`--mascara` ou alfa) |
| `ferramentas/render.mjs` | Confere o `video.json`, renderiza na placa de vídeo, nivela o áudio em -14 LUFS e gera a folha de conferência. `--quadros` faz o storyboard parado; `--entregar` copia para `entregas/` com versão web |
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
