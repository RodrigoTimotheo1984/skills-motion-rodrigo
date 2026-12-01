# Revisão: estudar a referência e julgar o próprio vídeo

Use em três momentos: estudar as referências (raio-x), julgar a sua prévia antes de mostrar e avaliar um vídeo que alguém pediu para criticar.

## Raio-x de uma referência

Extraia quadros a cada 0,5 s: `ffmpeg -i ref.mp4 -vf fps=2,scale=240:-2,tile=10x6 folha_%02d.jpg`. Com um print, faça só as observações que ele permite. Descreva o ritmo plano a plano **antes** de escrever código.

| Medida | Como medir | O que revela |
|---|---|---|
| Cortes por minuto | `ffmpeg -i ref.mp4 -vf "select='gt(scene,0.3)',showinfo" -f null -` e conte | Energia. Reels animados: 30–60; institucional calmo: 10–20 |
| Duração média do plano | duração ÷ número de planos | Quanto tempo o olho tem para ler |
| Tempo de texto na tela | % dos quadros com texto | Se o vídeo é para assistir sem som |
| Tipografia | condensada, serifada, mono, manuscrita; caixa; peso; espaçamento | A voz da marca |
| Paleta | 3–5 cores dominantes em hex (Pillow, `getcolors` num quadro reduzido) | O tema do vídeo |
| Transições | corte seco, máscara, zoom, whip, luz | O vocabulário de movimento |
| Corte x música | os cortes caem na batida, no tempo forte, ou ignoram a música | O quanto a edição "dança" |
| Movimento de câmera | parado, push lento, drone, mão | O acabamento |
| Texto | como entra, quanto fica, como sai | O ritmo de leitura |
| Rosto | % do tempo com alguém falando para a câmera | Vídeo de pessoa ou de produto |

Resuma em 4–6 linhas. Isso vira o `docs/guia_de_estilo.md` e a régua do vídeo.

## As folhas da revisão

`node motor/ferramentas/revisar.mjs --video <pasta> --em <segundos> [--loop]` gera em `saida/revisao/`:

| Folha | Para ver |
|---|---|
| `folha_NN.jpg` (2 quadros/s, 12 s por página) | ritmo, variedade, se algo novo acontece a cada 2–4 s, tempo morto |
| `celular_NN.jpg` (360 px de largura, 15 s por página) | se o texto lê no tamanho real de um celular |
| `tira_<s>.jpg` (12 quadros seguidos) | pulo, texto encavalado na troca, coisa deslizando sem mola, quadro preto na transição |
| `batidas.jpg` (um quadro por tempo forte) | se os momentos grandes caem na música |
| `loop.mp4` | a emenda de quem roda em repetição |

Para conferir um trecho sem renderizar o vídeo todo: `render.mjs --quadros 120,150,180`.

## Nota (1 a 10 em cada; abaixo de 8, corrija)

Abra as folhas e olhe de verdade. Seja **diretor exigente, não autor orgulhoso**.

1. **Ideia.** O conceito cabe numa frase e aparece nos primeiros 2 s? Dá para dizer de qual referência ou detalhe ele saiu? **Teste da troca de logo:** com outro logo, o vídeo serve para outra empresa? Se sim, falta identidade.
2. **Gancho.** O primeiro segundo tem movimento e uma informação forte (número, pergunta, imagem que surpreende)? Até o segundo 3, quem assiste sabe do que é o vídeo? Logo grande parado na abertura perde a pessoa.
3. **Leitura no celular.** Pelas folhas `celular_NN.jpg`: cada texto lê? Fica pelo menos 0,4 s por palavra + 1 s? Contraste com véu, sombra ou caixa nos quadros claros? Nada fora da área segura nem cortado? Frase em duas linhas ou mais?
4. **Movimento.** Tudo com mola ou curva, cada elemento com entrada, vida e saída? Cascata de 3–6 quadros? Mesma mão no vídeo todo? Nada pisca, treme ou fica parado mais de ~2 s?
5. **Variedade e ritmo.** Algo novo a cada 2–4 s? Cortes na batida ou na pausa da fala, nunca no meio de palavra? Um momento rápido, um respiro, um clímax antes do fecho? Duração dentro do teto?
6. **Composição e imagem.** Uma coisa principal por cena? Cada plano mostra o que a cena diz? Cor igual entre os planos? Profundidade (frente, meio, fundo) onde a cena pede?
7. **Som.** Efeitos e cortes casam com a música (`batidas.jpg`)? Trilha baixa sob a voz e sobe no fecho? -14 LUFS no final? Em vídeo mudo, ausência de som confirmada? Com fala, relatório do `conferir_fala.py` conferido?
8. **Marca e acabamento.** Logo legível, inteiro, nas cores certas, assinatura completa? Fonte e cores da marca, nenhuma fonte padrão do sistema escapando? Nomes, números, preços e datas batem com o material, letra por letra?

## Caça aos defeitos de sempre

Procure de propósito, nas tiras e folhas:

- texto encavalado durante a troca;
- algo deslizando sem mola ou curva;
- etiqueta ou texto no canto, moldura em volta do quadro;
- título centralizado sobre degradê, tudo entrando por fade;
- texto borrado por escala;
- batida morta, sem nada acontecendo;
- engasgo na emenda do loop;
- quadro preto ou "pulo" na transição.

## A rodada

1. Gere as folhas e dê as 8 notas.
2. Liste os **3 piores problemas com o segundo exato** e a correção concreta.
3. Corrija, renderize de novo (só o trecho, para conferir, com `--quadros`; a prévia inteira no fim da rodada) e dê as notas outra vez.
4. Registre em `docs/revisao.md`: rodada, notas, os 3 problemas, o que mudou.

No mínimo 3 rodadas. Mostre só com todas as notas em 8 ou mais.

## Avaliar o vídeo de outra pessoa

Nota por critério, o segundo exato de cada problema e a correção concreta ("no 0:04, o texto entra junto com o corte; atrase 6 quadros e entre por máscara de baixo"). Comece pelos três problemas que mais pesam, não por uma lista de vinte.
