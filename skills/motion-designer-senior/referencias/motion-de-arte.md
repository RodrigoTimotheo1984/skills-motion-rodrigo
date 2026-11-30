# Receita: motion a partir de uma arte (referência de qualidade)

Esta é a estrutura do motion aprovado como referência de qualidade da equipe: chocotone Arasuper v6 (com a chamada requebrada da v7), 18 s, de um PSD de Story e Feed e do PNG exportado. O código está em `motor/modelo-arte/Cenas.tsx` (preencha o CONFIG) e as peças em `motor/src/arte.tsx`. O que foi tentado antes e descartado está em `../historico/2026-11-chocotone.md`.

## Por que funcionou

O cliente comparou seis versões. Ele preferiu as que tinham **espetáculo**: o ornamento da própria arte virando o herói de luz, o título grande se escrevendo, a câmera de verdade descendo até o produto e luz que acende a cena no fecho. As versões "corretas" (foto parada, fidelidade de layout, paralaxe mínima) ficaram sem defeito e sem emoção, e foram rejeitadas. O vídeo final juntou as duas coisas: a direção com movimento da primeira versão e as correções de leitura e acabamento das seguintes.

## Batidas (30 qps)

| Quadros | Tempo | Função | O que acontece | Por que |
|---|---|---|---|---|
| 0–22 | 0–0,7 s | Gancho | Tela escura; a estrela da arte nasce **grande no centro** (até ~340 px), estoura em clarão quente | Movimento e luz no primeiro quadro. A estrela pequena num canto foi reprovada: perde escala |
| 22–62 | 0,7–2,1 s | Oferta | A estrela voa até o começo da palavra principal e **corre escrevendo** o título, com rastro; o resto do título sobe por máscara, no arranjo da arte, grande e centrado (até 900 px de largura) | Liga o estouro ao título; o título é a oferta ("Faça sua Encomenda") |
| 58–100 | 1,9–3,3 s | Descida | O título sai subindo com desfoque de movimento; a câmera recua e desce da parede (1,38x) até o produto (1,16x) | A foto da arte quase sempre é cenário + produto: a câmera explora o cenário |
| 66–110 | 2,2–3,7 s | Produto | O produto (camada recortada do PSD, inteira) sobe no quadro com mola, mais perto da câmera que o fundo; sombra de contato; varredura de luz | Paralaxe honesta: o produto é um recorte só, nada fica faltando |
| 92–150 | 3,1–5 s | Marca | Nome do produto (barra + texto da arte) entra no alto | Diz o que é antes da lista |
| 146–160 | 4,9–5,3 s | Mergulho | A câmera avança rápido (1,19→1,54x) com desfoque de movimento e assenta | O tranco do meio do vídeo; impede o "card parado" |
| 150–320 | 5–10,7 s | Escolha | Cartão de vidro (desfoque de fundo) com a lista; cada item sobe com marcador que estoura; a mesa deriva devagar atrás, desfocada e mais escura | Lista legível sem esconder que o produto está ali |
| 304–348 | 10,1–11,6 s | Passagem | A estrela atravessa a tela crescendo e dá um clarão | Assinatura repetida: amarra abertura e fecho |
| 326–540 | 10,9–18 s | Ação | Chamada fica **~6,5 s**, **requebrada em 3 linhas grandes** (as palavras e as barras da arte, ~1,5x a v6); logo em spring sobre o chão | A ação é o objetivo: é o texto com mais tempo e mais tamanho |
| 392–428 | 13,1–14,3 s | Clímax | A estrela atravessa o produto **em escala de herói** (até 460 px) com clarão sobre a mesa; os pontos de luz da foto acendem em cascata e ficam acesos | O fecho precisa de um momento tão forte quanto a abertura; estrela pequena aqui "lê como reflexo" |
| 428–520 | 14,3–17,3 s | Assinatura | A estrela descansa e pousa no logo; clarão e varredura de luz no logo | O último evento cai perto do fim: nada de 3 s mortos |
| 326–540 | até 18 s | Respiro | A câmera avança sem parar (1,16→1,3x) | Câmera parada no fecho foi reprovada |

Pós-processamento durante todo o vídeo: bokeh em 3 planos (atrás do produto, entre produto e texto, na frente grande e desfocado), luz quente nos picos e respirando, vinheta, grão animado fino, glow contido nos textos (forca 0,3–0,6).

## Preenchendo o CONFIG

| Campo | O que pôr (do `arte.json`) | Na referência |
|---|---|---|
| `titulo` | Camadas do título, na ordem de entrada | "Encomenda" (vetor), "Faça sua" (texto), o traço (vetor) |
| `tituloEscreve` | A palavra maior do título (a estrela escreve) | "Encomenda" |
| `marca` | Barra e nome do produto | Barra vinho + "Chocotone Arasuper" |
| `lista.cabecalho` / `itens` / `marcador` | Cabeçalho, linhas (`linhas` do arte.json), ornamento pequeno | "Sabores disponíveis", 5 sabores (o de duas linhas entre colchetes), losango dourado |
| `chamada` | Barras e linhas da chamada | 2 barras vinho + 2 linhas |
| `logo` / `aviso` | Vetor do logo (alta) / texto legal | logo branco / "Imagens meramente ilustrativas" |
| `brilhos` | Ornamentos pequenos da arte | 3 brilhos dourados |
| `cores` | `escuro` (fundo da abertura), `luz` (glow e estrela), `veu` (r,g,b do escurecimento) | #22040A, #F3D59B, 34,4,10 |

## Adaptando a outro material

- **PSD sem produto recortado** (só foto achatada): o modelo usa a foto inteira como cenário, e a câmera desce do mesmo jeito. Não recorte produtos à força; se precisar, recorte **o grupo inteiro** e confira o recorte em tamanho real sobre xadrez e preto.
- **Sem lista:** deixe `lista.itens` vazio. A cena some; redistribua o tempo para a marca e a chamada.
- **Sem estrela na arte:** use o ornamento mais característico da peça (floco, coração, faísca, o símbolo do logo) como `estrela.png`. É o fio condutor do vídeo.
- **15 s em vez de 18:** encurte a lista (≥ 0,4 s por palavra + 1 s) e o respiro final. Nunca encurte a chamada abaixo do tempo de leitura nem tire o clímax.
- **Cor da luz:** meça na arte. Dourado para Natal; troque para outro tema (por exemplo, branco frio ou a cor da marca).
- **Peça horizontal ou quadrada:** o modelo é vertical 1080x1920. Use a peça vertical do PSD; se só houver Feed, a câmera tem menos espaço para descer e o mergulho fica mais curto.

## Posição: olhar e julgar

A chamada da v8 foi escolhida entre três alternativas renderizadas sobre as guias (`storyboard_guias.jpg`): A colada no limite (cortava 2 px no recorte 4:5 do feed), B centrada no vão entre o recorte e o produto (23 px em cima, 27 px embaixo, 3 linhas no ritmo da frase) e C em 4 linhas (coluna estreita, última linha encostando no produto). Ficou a B. Não há posição certa por fórmula: há limites (interface do Reels, recorte 4:5, margens) e o olho decide dentro deles. No modelo, `CONFIG.ajustes` serve para gerar as alternativas.

## Gatilho de tipografia: frase pequena e comprida

Não é regra fixa de linhas: quando uma frase fica pequena e comprida no quadro, requebre em mais linhas até ela ler grande e equilibrada no frame. O `preparar_arte.py` corta cada linha da arte em palavras (`palavras` no `arte.json`, mesmo em itálico), e `FraseQuebrada` (em `motor/src/arte.tsx`) testa de 1 a 6 linhas, divide por igual, evita terminar linha em palavra de ligação ("nos", "de", "o") e fica com o maior corpo que cabe. O modelo usa isso sozinho na chamada quando, no arranjo da arte, a linha ficaria com menos de ~80 px. Vale para qualquer frase longa: título, lista, aviso. Depois de aumentar, meça os vizinhos: no chocotone, a chamada maior empurrou a mesa e o logo encostou no produto.

## Como o texto aparece e frase em partes

`FraseQuebrada` tem seis entradas (`entrada`: `sobe`, `palavra`, `linha`, `escala`, `luz`, `escreve`) e `FraseEmPartes` divide uma frase longa em partes que se sucedem no mesmo lugar (`cortes` = índices de palavra; cada parte fica a entrada + o tempo de leitura dela, a última até o fim). No modelo: `CONFIG.ajustes.entradaChamada` e `CONFIG.ajustes.chamadaPartes`. No chocotone, a chamada em duas partes ("Encomende já o seu" / "nos balcões de atendimento das lojas Arasuper!") deixa a primeira parte maior, como a ação principal, e pediu 20 s (o cliente autorizou; v9c aprovada). Lições da v9: a parte com menos palavras fica bem maior que a outra (hierarquia: o verbo da ação em destaque; a parte 2 ficou do tamanho da v8, limitada pela altura até o produto); o último quadro mostra só a última parte, então ela precisa fazer sentido sozinha; o clímax da estrela foi para o trecho em que a 1ª parte está parada. A escolha da entrada segue a regra "Como o texto aparece também é design" da `SKILL.md`; compare duas no storyboard.

## Defeitos que a referência já corrigiu (não volte neles)

- Caixa de brilho atrás do texto: a máscara cortava o glow. `Escreve` e `Sobe` têm folga; não troque por `overflow: hidden`.
- Palavra grande encostando na borda: o título cabe em 900 px (margem 90).
- Chamada curta: ela precisa de 0,4 s por palavra + 1 s.
- Saída em corte seco (caixa ou título sumindo em 2 quadros): toda saída tem 10 a 14 quadros com curva.
- Estrela passando sobre o texto da chamada: o caminho dela vai pela margem ou pelo produto.
- Exportação em faixa de cor cheia (yuvj420p): o `render.mjs` já sai em yuv420p e faixa tv.
