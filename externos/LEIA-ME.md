# Projetos externos que valem estudo

Repositórios abertos avaliados para fazer vídeo com agente. O código deles **não** está copiado aqui: cada um tem o seu link, a sua licença e o que vale aproveitar. Quando uma ideia for usada, ela é adaptada para o motor (`motor/`) e ganha linha em `efeitos/LEIA-ME.md`. Confira a licença de cada um antes de usar em trabalho de cliente.

## Base

| Projeto | Licença | O que é |
|---|---|---|
| [Remotion](https://www.remotion.dev) | Própria: grátis para pessoa física e empresa de até 3 pessoas ([termos](https://www.remotion.dev/license)) | Vídeo em React. O motor inteiro roda nele |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | Do Remotion | Skill oficial `remotion-best-practices`: a API do Remotion explicada para agentes (legendas, áudio, transições, 3D, recorte de pessoa, `rough-notation`, desfoque de movimento, efeitos sonoros) |
| [faster-whisper](https://github.com/SYSTRAN/faster-whisper) | MIT | Transcrição com tempo por palavra. Usado em `conferir_fala.py` |

## Efeitos e edição

### [derek-zhuolin/motion-skill](https://github.com/derek-zhuolin/motion-skill)
- **Licença:** por pasta (veja `LICENSE_SCOPE.md` de lá). Os estudos de efeito não são MIT.
- **O que é:** 96 estudos de motion com número. Daqui saíram as ideias de `motor/src/efeitos.tsx` (o número entre colchetes no catálogo), com código reescrito para 1080x1920 e filmagem real.
- **Ficaram de fora:** cartões de interface, argila, vidro, microinterações. Servem para vídeo de app ou produto digital.

### [ZiadAbdelkarim/beat-synced-edit](https://github.com/ZiadAbdelkarim/beat-synced-edit)
- **Licença:** MIT.
- **O que é:** corta a filmagem no ritmo da música. Mede batidas, energia e picos da faixa (`beat_map.py`, com librosa), etiqueta os planos por movimento (`clip_tag.py`) e monta a lista de cortes (`plan_edit.py`).
- **Para que serve aqui:** cortes na batida de verdade em vez de calcular pelo BPM, o fecho num pico, escolher o trecho mais forte da faixa. A tabela de efeitos de ffmpeg do `SKILL.md` (clarão na batida, soco de zoom, deslocamento de cor, rampa de velocidade) e a regra "um efeito de assinatura, só nos picos" valem por si.
- **Cuidado:** o `numba` (dependência do librosa) às vezes demora a sair para a versão mais nova do Python.

### [Vibha-Ramprakash/claude-video-effects](https://github.com/Vibha-Ramprakash/claude-video-effects)
- **Licença:** PolyForm Shield (pode usar em trabalho de cliente, não pode revender como produto concorrente).
- **O que é:** 51 efeitos para vídeo de pessoa falando para a câmera, em Python e ffmpeg, com detecção de rosto e recorte da pessoa. Muitos põem texto **atrás** da pessoa.
- **Os que mais servem:** palavra gigante atrás (`backdrop-word`), luz só na pessoa (`spotlight`), soco de zoom numa palavra (`lean-in`), aproximação lenta (`slow-push`), checklist ticando (`todo`, `checklist`), fita com a frase (`tape-label`), palavra a giz atrás (`crayon-write`), letreiro de LED (`led-sign`), antes e depois passando na pessoa (`swipe`).
- **Melhor caminho:** refazer os poucos que servem no motor, com o recorte de `recortar_pessoa.py` ou `@remotion/video-matting`, para ficar tudo no mesmo render.

### [0xpratzyy/subtle](https://github.com/0xpratzyy/subtle)
- **Licença:** MIT.
- **O que é:** legendas animadas a partir da transcrição, com 39 estilos em JSON. Escolhe a palavra de destaque (número, nome, palavra de virada; no máximo 1 por página), mede o contraste atrás de cada página e só põe halo ou caixa onde precisa, e não deixa uma página atravessar um corte.
- **Para que serve aqui:** repertório de estilos de legenda (`hype`, `quiet`, `glass`, `chip`, `duo`, `karaoke`; com música: `downbeat`, `chalkline`) e as regras de destaque e contraste.
- **Limite:** o texto atrás da pessoa só funciona no Mac.

### [nomicsadmin/editor-video-ia](https://github.com/nomicsadmin/editor-video-ia)
- **Licença:** MIT (Grupo Nomics). Em português.
- **O que é:** editor de reels de pessoa falando: corte pela fala, legenda palavra a palavra, efeitos prontos em JS/GSAP e som desenhado.
- **Três ideias que valem ouro:**
  1. **Estilo salvo a partir de referências** (`motor/referencia.py`): mede de 1 a 6 reels de referência (cortes por minuto, duração dos blocos, palavras por minuto, % do tempo com rosto, zooms por minuto) e guarda como estilo com nome. É o "raio-x" de `skills/motion-designer-senior/referencias/avaliar-qualidade.md`, automatizado.
  2. **Conferência que reouve o vídeo** (`motor/qa.py`): transcreve o final e compara com a fala original. Daqui saiu `conferir_fala.py`.
  3. **Corte só em pausa real** (`motor/base.py`): mede a pausa no volume e nos agudos para não comer o "s" final.
- **Cuidado:** o `referencia.py` baixa link do Instagram usando o login do navegador. Só com a autorização de quem é dono da conta.

## Desenho à mão (estilo caneta em cartão branco)

Não há skill pronta para isso; o caminho é montar no motor:

- [rough.js](https://roughjs.com) gera traços tremidos em SVG, e `stroke-dashoffset` animado quadro a quadro revela cada traço como se estivesse sendo desenhado. Exemplo aberto com Remotion: [eccentricnode/rough-remotion](https://github.com/eccentricnode/rough-remotion).
- [`@remotion/rough-notation`](https://www.remotion.dev/docs/rough-notation/api): círculo, sublinhado, marca-texto e risco à mão sobre texto. O `CirculoMao` do motor faz o mesmo sobre imagem.
- Para imagem parada ou slide: skills de Excalidraw ([coleam00/excalidraw-diagram-skill](https://github.com/coleam00/excalidraw-diagram-skill)), com cara mais de diagrama.

## Listas para garimpar mais

- [zhuyansen/awesome-claude-video-skills](https://github.com/zhuyansen/awesome-claude-video-skills): ~180 skills de vídeo para agentes, por categoria, com nota de segurança.
- [iart-ai/motion-skills](https://github.com/iart-ai/motion-skills): skills de motion (MIT).
