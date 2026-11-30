# Biblioteca de efeitos

Repertório opcional, para usar **quando a ideia do vídeo pedir**. Nenhum efeito é obrigatório, e um vídeo bom costuma ter **um efeito marcante, no máximo dois**: o resto é corte seco ou as passagens de `pecas.tsx`. Antes de escolher, veja em `videos/registro.md` o que os últimos vídeos usaram e não repita a mesma assinatura visual seguida.

- Código: `motor/src/efeitos.tsx`. Importe no `Cenas.tsx` do vídeo: `import { TrocaJanela, Etiqueta } from "../../motor/src/efeitos";`
- Mostruário (35 s, cada efeito com o nome na tela): `npm run mostruario` gera `videos/_mostruario-efeitos/saida/_previa.mp4` com planos sintéticos. O `Cenas.tsx` de lá é o exemplo de uso de cada um. Para julgar de verdade, troque os planos por filmagem real.
- Origem: ideias de estudos do repositório [derek-zhuolin/motion-skill](https://github.com/derek-zhuolin/motion-skill) (número entre colchetes), com código reescrito para 1080x1920 e filmagem real. Os estudos originais não são MIT (veja o `LICENSE_SCOPE.md` de lá); aqui só a mecânica foi reaproveitada.
- Tempo em quadros (30 por segundo). Ponto na imagem de 0 a 1 (`{ x: 0.5, y: 0.5 }` = centro). As cores seguem o tema do vídeo, então servem para qualquer marca.

## Trocas de cena

Recebem a cena que sai (`a`) e a que entra (`b`). Coloque a troca numa `<Sequence>` que cubra o fim de A e o começo de B (veja `DemoTroca` no mostruário).

| Efeito | O que faz | Quando usar | Evite | Duração |
|---|---|---|---|---|
| `TrocaJanela` [92] | A cena seguinte nasce numa janela com borda branca dentro do plano e cresce até tomar a tela | Passar de um lugar para outro ("da rua para dentro da loja"), abrir um detalhe, ir do drone para o chão | Em toda troca do vídeo; cansa | 18–30 |
| `TrocaGiro` [93] | A cena sai girando e desfocada; a próxima entra no mesmo sentido | Sequência rápida de itens, ritmo de trilha mais forte | Vídeo com tom sério ou de luto; fala por cima da troca | 10–16 |
| `TrocaFaixa` [90/37] | Uma faixa escura e desfocada passa na frente, como alguém cruzando o quadro, e a cena troca por trás | Corte discreto em cobertura de evento e documentário; trocar sem chamar atenção | Quando o vídeo precisa de energia | 12–20 |
| `TrocaCirculo` [16] | A próxima cena se abre num círculo a partir de um ponto, com aro na cor de destaque | Ir do pino do mapa ou do drone para o lugar; abrir a partir do rosto de quem fala | Ponto de partida no canto: o círculo demora a aparecer | 14–22 |
| `TrocaRasgo` [77] | A tela rasga de cima a baixo e as metades se afastam | Virada de assunto com humor, "e tem novidade", vídeos alegres | Pautas sérias (saúde, aviso, luto) | 16–24 |
| `TrocaAdesivo` [81] | A cena descola a partir do canto de baixo, como adesivo, revelando a próxima | Revelar o resultado: "e olha como ficou", obra pronta, produto montado | Usar junto com o rasgo no mesmo vídeo | 18–26 |

## Destaque de detalhe

Envolvem o plano: `<Aproxima foco={{ x: 0.35, y: 0.72 }}><Plano .../></Aproxima>`.

| Efeito | O que faz | Quando usar | Evite | Parâmetros |
|---|---|---|---|---|
| `Aproxima` [89] | Do plano aberto até um ponto, parando para leitura | Mostrar a peça certa, a placa nova, o equipamento entregue | Plano já fechado (zoom demais estoura o grão); rosto em destaque sem motivo | `foco`, `zoom` 1,6–2,2, `de`, `dur` |
| `Etiqueta` [94] | Aproxima e um ponto com linha e etiqueta acompanha o detalhe | Nomear o que aparece: "Motor novo", "Iluminação em LED", "Sala de espera" | Mais de uma etiqueta por plano; texto longo (máx. ~14 letras) | `foco`, `texto`, `lado` 1/-1, `zoom` |
| `FocoNitido` [95] | Só uma área fica nítida e o resto desfocado; a área anda e depois tudo volta | Guiar o olhar num plano cheio: da máquina para o resultado, do público para quem fala | Plano em movimento rápido de câmera | `de`, `ate`, `tamanho` (0–1 da largura), `dur` |
| `CirculoMao` [36] | Traço de caneta circula o detalhe, com leve tremida | Chamar atenção num plano parado, tom leve e próximo (bom em vídeo de pessoa) | Sobre rosto de alguém do público (parece apontar a pessoa) | `x`, `y`, `rx`, `ry` em pixels, `de`, `dur` |

## Título e número

| Efeito | O que faz | Quando usar | Evite | Parâmetros |
|---|---|---|---|---|
| `TituloJanela` [10] | A filmagem aparece dentro das letras de uma palavra grande, que cresce até a imagem tomar a tela | Abertura com uma palavra-tema: "CAFÉ", "SAÚDE", "VERÃO", "PROMO" | Palavra com mais de ~8 letras (fica fina); frase inteira | `texto`, `dur` 50–80, `tamanho` |
| `NumeroRolo` [35] | Cada dígito rola como odômetro, com desfoque, e para no valor | Número de entrega com impacto: km, metros, atendimentos, R$ (alternativa ao `Conta`) | Número que não está no material (nunca inventar) | `valor` como texto ("12,5", "1.500"), `tamanho`, `de` |
| `Placar` [79] | Letras de painel de aeroporto viram embaralhadas até formar a frase | Chamada curta: "VEM AÍ", "SÁBADO", "LANÇAMENTO", convite para evento | Mais de 2 linhas ou ~8 letras por linha no tamanho padrão | `linhas`, `tamanho` (150; 120 cabe ~10 letras), `de` |
| `AntesDepois` [43] | Uma linha atravessa a tela trocando o antes pelo depois, com os rótulos | Obra concluída, ambiente reformado, antes e depois de um serviço | Planos de enquadramento diferente: o efeito só convence com o **mesmo lugar e mesmo ângulo** | `antes`, `depois`, `de`, `dur`, `rotulos` |

## Ideias de combinação

- **Entrega ou resultado:** `TituloJanela` com a palavra do tema na abertura → cortes secos → `Etiqueta` no detalhe → `AntesDepois` no fim, se houver o "antes".
- **Pessoa falando:** corte seco na fala → `CirculoMao` ou `TrocaRasgo` num momento leve → `TrocaAdesivo` para revelar o resultado.
- **Cobertura de evento:** `TrocaFaixa` entre os momentos (discreto) e `FocoNitido` para destacar quem fala no meio do público.
- **Número de impacto:** `NumeroRolo` sobre drone ou plano aberto, com a legenda embaixo.

## Como a biblioteca cresce

Efeito novo entra em `motor/src/efeitos.tsx` (não em `pecas.tsx`), ganha uma linha aqui e uma cena no mostruário. Outras ideias de efeito, com créditos, em `externos/LEIA-ME.md`.
