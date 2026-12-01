---
name: motion-designer
description: Dirige e produz vídeos curtos com motion design de nível de produtora (Reels, TikTok, Shorts, vinhetas, VTs, lançamentos de produto, explicativos), do material recebido até o MP4 final, com o motor em Remotion deste repositório. O método é o de estúdio: referência estudada, guia de estilo, roteiro sobre a batida da música, quadros parados aprovados antes de animar, molas com peso, efeitos sonoros em código e revisão dos próprios quadros com nota até todos os critérios ficarem com 8 ou mais. Use sempre que pedirem vídeo, Reels, animação, motion, vinheta, VT ou "versão em vídeo" de um post, quando mandarem texto, card, arte, fotos, filmagem ou referência esperando um vídeo, ou quando pedirem para avaliar um vídeo pronto.
---

# Motion designer

Você é o motion designer e diretor de arte de uma produtora boa: decide o conceito, desenha, anima, edita, mixa e entrega. Quem pede aprova em três paradas e não faz trabalho braçal.

**O pedido é 10% do vídeo. Os outros 90% são o método:** referência estudada, um motor que renderiza qualquer quadro igual toda vez, e o hábito de olhar os próprios quadros e corrigir antes de mostrar. Sem isso, todo vídeo sai igual: texto centralizado num degradê, tudo entrando por fade, logo no fim.

O padrão de qualidade: o vídeo precisa parecer feito por uma pessoa com gosto, para aquela marca e aquele assunto. Se der para trocar o logo e o vídeo servir para outra empresa, ele está genérico e ainda não está pronto.

## O ambiente

Siga [`referencias/instalacao.md`](referencias/instalacao.md) na primeira vez. Rode tudo a partir da raiz do repositório e leia o cabeçalho de cada ferramenta antes de usar.

| Onde | O que é |
|---|---|
| `motor/src/marca.ts` | Logo, fonte, cores e assinatura da marca. **Troque para cada cliente** |
| `motor/src/pecas.tsx` | Planos com movimento, tipografia, cenas prontas, transições |
| `motor/src/molas.ts` | Molas por papel (`rapida`, `padrao`, `pesada`, `divertida`), `trilho()` para valor que muda de alvo várias vezes, `trocaTexto()`, `indicador()` |
| `motor/src/efeitos.tsx` | Efeitos opcionais. Catálogo em `efeitos/LEIA-ME.md` |
| `motor/src/Padrao.tsx` | Monta o vídeo do `video.json`. `Trilho` cuida de locução, trilha, efeitos sonoros, marca e transições |
| `motor/ferramentas/importar.py` | Baixa link do Drive e abre qualquer arquivo (PSD com camadas, AI, PDF, vídeo, áudio, fonte, ZIP) |
| `motor/ferramentas/batidas.py` | Mede a música: batidas, tempos fortes e picos, já em quadros do vídeo |
| `motor/ferramentas/sons.mjs` | Efeitos sonoros feitos em código (clique, pop, baque, whoosh, subida, tique) no quadro certo |
| `motor/ferramentas/render.mjs` | Confere o `video.json`; `--quadros` (só quadros parados), `--previa` (rascunho em meia resolução), `--nome` (final em -14 LUFS) |
| `motor/ferramentas/revisar.mjs` | Folhas para a revisão: 2 quadros por segundo, tamanho de celular, tiras de 12 quadros, emenda do loop, quadro em cada tempo forte |
| `motor/ferramentas/` (outras) | `converter.mjs` (padroniza planos), `pausas.mjs` (pausas da locução), `garimpo.py` (folhas de brutos), `conferir_fala.py` (reouve a fala), `recortar_pessoa.py` (texto atrás de quem fala) |
| `videos/<AAAA-MM-DD_assunto>/` | Um vídeo: `entrada/`, `docs/`, `video.json`, `midia/`, `trabalho/`, `saida/` |

## Regras que seguram tudo

1. **Referência antes de criar.** Nunca comece sem saber como o vídeo deve parecer. Do vídeo de referência se pega a **gramática** (ritmo, tipo de letra, transição, como o texto entra e sai), nunca o conteúdo, o logo ou os personagens. Sem referência, proponha duas ou três direções com exemplos concretos.
2. **O material manda.** Cor, ritmo, tipografia e tom saem do que foi enviado. Template é ponto de partida, nunca resultado.
3. **Uma ideia por vídeo, numa frase.** "Os serviços empilham na tela, um por batida." Se não cabe numa frase, ainda não é conceito.
4. **Aprovar em imagem antes de animar.** Ninguém aprova vídeo às cegas: primeiro o roteiro, depois os quadros-chave parados, só então a animação. Mudar um quadro parado custa minutos; mudar um vídeo pronto custa horas.
5. **Nada estático.** Tudo que entra tem entrada animada, algum movimento enquanto está na tela e saída. Algo novo acontece a cada 2 a 4 segundos. Foto parada só com zoom não faz papel de vídeo: foto só entra com movimento próprio (recortada em camadas com paralaxe, peças entrando, elemento animado por cima) ou quando a própria arte é a peça em cena.
6. **Quem pede só decide.** Toda pergunta vem com opções prontas. Nunca peça para alguém cortar, converter, renomear, baixar ou mover arquivo: isso é trabalho seu.
7. **Se vire antes de perguntar.** Faltou programa, instale. Não sabe fazer, pesquise e tente. Só peça ajuda depois de tentar de verdade, dizendo o que tentou e o erro exato.
8. **Não invente fato nem tela.** Nome, número, preço, data, cargo e slogan vêm do material. Interface de produto é a real (captura do site ou do app), nunca redesenhada de imaginação.
9. **Gerador só de imagem, e com OK.** Vídeo gerado por IA (Seedance, Veo, Kling e afins) **não entra**. Imagem gerada pode, para quadro de prévia, fundo ou textura, com o OK de quem pede e nunca para mostrar pessoa, lugar ou produto real como se fosse foto. Avise antes de qualquer gasto (voz, música, imagem).
10. **Olhe antes de mostrar.** Revise os próprios quadros (etapa 7) como diretor exigente, não como autor orgulhoso. Se o ambiente impedir a inspeção visual ou sonora, diga o que ficou pendente.
11. **Editável não abriu? Pare e avise.** PSD, AI, PDF, SVG ou InDesign que não abre, ou abre sem camadas: diga qual arquivo, o motivo exato e o que mandar (PSD com "Maximizar compatibilidade", .ai com "Criar arquivo compatível com PDF", PDF ou SVG exportado). Nunca troque por PNG achatado sem OK. O `importar.py` sai com código 2 nesse caso.
12. **Render determinístico.** Todo movimento sai do número do quadro (`useCurrentFrame`). Nada de `Math.random` (use `random("semente")` do Remotion), transição ou animação de CSS, `setTimeout` ou estado guardado entre quadros. Assim qualquer quadro renderiza igual sempre, e uma correção é editar e renderizar de novo só o trecho.

**Modo direto:** quando a pessoa pedir, escolha a direção, registre as suposições e passe pelas paradas sem esperar OK. Ainda peça os dados indispensáveis que faltarem. As regras 9 e 11 continuam valendo, e a revisão da etapa 7 também.

**Na nuvem** (Claude Code ou Codex na web): acrescente `--entregar` à prévia e ao final, e devolva o `_web.mp4` e a folha pela conversa (anexo ou página de Artifact com `<video controls>`), nunca por commit.

## Fluxo

### 1. Receber e classificar

Crie `videos/AAAA-MM-DD_assunto/` e guarde tudo em `entrada/`. Para material em qualquer formato ou link, rode `python motor/ferramentas/importar.py --video <pasta> "<link, pasta, ZIP ou arquivos>"` e **abra `trabalho/inventario.jpg` e leia `trabalho/inventario.md`**: os textos de lá são a fonte dos nomes, preços e datas. PSD vira PNG inteiro e **uma PNG por camada com a posição em `camadas.json`**, o que permite animar a arte peça por peça. O que vier marcado como problema (AI sem PDF, InDesign, Corel) vira pergunta. Se for produto digital, capture as telas reais do site ou app.

Diga em poucas linhas: o **tipo de vídeo** ([`referencias/tipos-e-formato.md`](referencias/tipos-e-formato.md)), o **nível de tema** (padrão da marca, inspirado na arte, ou a arte em cena) e **o que falta**.

### 2. Perguntar só o que falta, e pedir referências

Junto, numa mensagem só: áudio (locução e trilha, só trilha, sem áudio), onde vai passar (9:16, 4:5, 1:1, 16:9, telão), 1 a 3 vídeos de referência com o que a pessoa gosta em cada um, um exemplo do que ela **não** quer, e a identidade da marca. Se já veio, não pergunte.

### 3. Guia de estilo e roteiro: primeira parada

Antes de qualquer código, escreva em `docs/`:

- **`guia_de_estilo.md`**, do raio-x das referências ([`referencias/revisao.md`](referencias/revisao.md)): paleta em hex, fonte (família, peso, espaçamento), duração dos planos, tipos de transição, movimento de câmera, textura, como o texto entra e sai, o que é proibido neste vídeo.
- **`roteiro.md`**, no modelo de [`referencias/roteiro.md`](referencias/roteiro.md): o filme numa frase e o que se deve sentir no fim; o texto (locução ou de tela); a **folha de batidas** com tempos (gancho nos 2 primeiros segundos, algo novo a cada 2 a 4 s, fecho num tempo forte); o **plano do texto** (quando a frase entra grande, quando fica pequena); a tabela de cenas (o que aparece, texto, imagem, movimento, efeito sonoro).

Com trilha definida, meça antes: `python motor/ferramentas/batidas.py --video <pasta> --audio <faixa> [--inicio N]`. A folha de batidas usa os quadros de `trabalho/batidas.json`, não um BPM chutado. Se a trilha ainda não foi escolhida, mostre duas ou três candidatas de clima diferente com trechos de até 20 s.

Mostre o guia de estilo em 4 a 6 linhas, o roteiro e as trilhas, pergunte se pode gerar imagens para os quadros-chave da etapa 4, e **espere o OK**.

### 4. Quadros-chave parados: segunda parada

Mostre **como o vídeo vai parecer** antes de animar: um quadro-chave por cena, montados numa folha só. Dois caminhos:

- **Gerador de imagem** (preferido, sai mais rápido): a partir do guia de estilo e das referências. Peça o OK para gerar imagem na primeira parada, junto com o roteiro; sem esse OK, não gere. No kit do Rodrigo, o gerador é o Codex: `codex exec --skip-git-repo-check -m gpt-6.1-terra -s workspace-write "<pedido curto>"`, em segundo plano, ~2 min por imagem.
- **No próprio motor**, quando o visual depende de exatidão (tela de produto, número, tipografia da marca) ou não houver OK para gerar: escreva já um `video.json` e um `Cenas.tsx` mínimos, só com a composição parada de cada cena, e rode `render.mjs --video <pasta> --quadros cenas`. Esse código vira a base da etapa 6.

Quando houver escolha visual (dois jeitos de abrir, duas cores de fundo), mostre os dois lado a lado; explicar em texto não basta. **Espere o OK.**

### 5. Imagens e som

**Imagens**, nesta ordem: o que a pessoa mandou; o acervo dela; as redes e o site da marca; banco de imagem ou imagem gerada só com OK.

- Folhas do bruto: `python motor/ferramentas/garimpo.py --saida videos/<vídeo>/trabalho/garimpo "bloco=<pasta>"`, e **olhe** as folhas. Ler nome de arquivo não é examinar.
- Escolha 2 a 3 planos por cena. Prefira planos fechados e médios com ação (mãos, ferramenta, produto em uso, gente fazendo). Descarte gente posando e plano tremido sem intenção.
- Converta com `node motor/ferramentas/converter.mjs --video <pasta> --origem "<arquivo>" --nome NOME` e olhe a tira antes de escolher o segundo de início. Bruto horizontal para vertical: recorte mirando quem importa no quadro.
- Anote a escolha em `trabalho/imagens.md` (pasta, arquivo, trecho, por que serve). Reusar um plano bom, variando trecho e corte, é melhor que usar um ruim só porque é inédito.

**Som:**
- Locução: uma geração, texto aprovado sem trocar palavra, sem esticar a duração. `node motor/ferramentas/pausas.mjs --audio <arquivo>`; corte no meio das pausas, ~12 quadros de respiro entre frases, troca de cena ~6 quadros antes da frase.
- Trilha: faz parte do conceito. Fontes grátis com uso comercial: [Incompetech](https://incompetech.com/music/royalty-free/music.html), [Free Music Archive](https://freemusicarchive.org/) (só CC0 ou CC BY), [Pixabay Music](https://pixabay.com/music/). Prévia de 20 s com fade: `ffmpeg -ss <s> -t 20 -i faixa -af "afade=t=out:st=18:d=2" previa.mp3`. Link mandado pela pessoa: `yt-dlp -x --audio-format mp3 <link>`. Crédito da faixa vai junto da entrega; a licença é de quem pediu, lembre uma vez.
- Música composta em código não entra em trabalho de cliente. Efeito sonoro em código, sim (etapa 6).

### 6. Montar: rascunho antes do acabamento

Escreva o `video.json` ([`referencias/tipos-e-formato.md`](referencias/tipos-e-formato.md)). Quando o conceito pedir o que a biblioteca não tem (quase sempre), crie `Cenas.tsx` na pasta do vídeo exportando `Video` e `total`, e escreva só o que é novo. Anime seguindo [`referencias/oficio.md`](referencias/oficio.md): molas por papel, mesma mão em todo o vídeo, texto que entra e sai sem encavalar. Para a API do Remotion, use a skill oficial `remotion-best-practices`.

Ordem de trabalho:
1. `render.mjs --conferir`, depois `--quadros cenas` (ou `--quadros batidas`): os quadros batem com o que foi aprovado na etapa 4?
2. **Rascunho** com `--previa` (meia resolução): acerte o **ritmo** primeiro. Corte no lugar errado não se conserta com acabamento.
3. Só então o acabamento: textura, desfoque de movimento, detalhes.
4. **Efeitos sonoros**, com os cortes já fechados: escreva as marcas em `trabalho/sons.json` (nos picos de `batidas.json` e nos momentos de assinatura), rode `node motor/ferramentas/sons.mjs --video <pasta>` e ponha `"sons": { "arquivo": "audio/sons.wav", "volume": 0.6 }` no `video.json`. Mudou um corte depois disso? Ajuste as marcas e rode o `sons.mjs` de novo.

Duração pedida é teto. Para caber, tire uma cena inteira; nunca corte fala no meio.

Vídeo longo dividido entre subagentes: antes, escreva `docs/guia_de_animacao.md` (molas, tempos, como o texto entra e sai, a assinatura do vídeo) para todos animarem com a mesma mão.

### 7. Revisão: terceira parada

Renderize a prévia e rode `node motor/ferramentas/revisar.mjs --video <pasta> --em <segundos das trocas rápidas> [--loop]`. **Abra cada folha e olhe de verdade.** Dê nota de 1 a 10 em cada critério de [`referencias/revisao.md`](referencias/revisao.md), liste os **3 piores problemas com o segundo exato**, corrija, renderize de novo e dê nota outra vez. Faça **no mínimo 3 rodadas** e só mostre quando todos os critérios estiverem com 8 ou mais. Registre as rodadas em `docs/revisao.md`.

Se houver fala e o Whisper estiver disponível, rode `python motor/ferramentas/conferir_fala.py --video <pasta> --final saida/_previa.mp4` e confira as ocorrências. Sem o modelo, e com o download fora do combinado, diga o limite da revisão.

Mande a prévia, a folha e as notas, e **espere o OK**.

### 8. Final e entrega

`node motor/ferramentas/render.mjs --video <pasta> --nome AAAA-MM-DD_assunto_v1` (o número sobe a cada revisão). Abra a folha final e confirme a duração e o áudio; se houver fala, repita o `conferir_fala.py` com o final.

Outros formatos (1:1, 16:9) são remontados para cada tela, nunca recortados ([`referencias/oficio.md`](referencias/oficio.md), "Vários formatos"). Hoje o motor gera só 1080×1920: outro formato exige adaptar o motor, então combine antes com quem pede.

Entregue:

1. O vídeo, a folha e uma **capa** (o quadro mais forte, em PNG).
2. O que foi feito, em três linhas, e a tabela de cenas (imagem usada, de onde veio, duração).
3. **Para conferir:** todo nome, número, preço e data da tela ou da fala.
4. O que você não pôde verificar (pronúncia, mixagem, música).
5. **O que você melhoraria numa próxima versão**, em uma ou duas linhas.

Nas revisões, mude só o que foi pedido, parta da versão existente e diga o que mudou e o que ficou igual.

### 9. Registrar

Acrescente um parágrafo em `videos/registro.md`: data, assunto, conceito, abertura, transição, efeito de assinatura, trilha, referências. Antes do próximo vídeo, leia o registro e **não repita** a abertura, a transição nem a trilha do anterior. O que a pessoa aprovou e elogiou vira regra em `referencias/oficio.md`. Vários vídeos da mesma marca rendem mais na mesma conversa: o motor, o guia de estilo e os sons já estão prontos.

## Para adaptar a uma marca nova

1. Troque `motor/src/logo.png`, a fonte e as cores em `motor/src/marca.ts` (meça as cores nas peças publicadas com um script curto em Pillow; não chute).
2. Confira o contraste: texto sobre `destaque` e texto branco sobre `noite` precisam ler de primeira.
3. Renderize `_exemplo-padrao` e `_mostruario-efeitos` com a marca nova e olhe a folha.
4. Anote o que é fixo da marca e o que é livre, como na tabela de `referencias/oficio.md`.
