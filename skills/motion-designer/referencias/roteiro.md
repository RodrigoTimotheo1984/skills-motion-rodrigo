# Roteiro: os documentos antes do código

Vídeo bom não sai de "faça um vídeo legal". Os pedidos de uma linha geram vídeos parecidos entre si, porque não contêm ideia nenhuma. O que funciona é escrever, antes de animar, o que uma equipe de produtora escreveria: a frase do filme, o guia de estilo, a folha de batidas e a lista de cenas.

## 1. Guia de estilo (`docs/guia_de_estilo.md`)

Sai do raio-x das referências (`revisao.md`). Curto, uma linha por item:

```markdown
# Guia de estilo: <vídeo>
Referências: <arquivos ou links> (pegamos a gramática, não o conteúdo)
Paleta: #...... (fundo) · #...... (texto) · #...... (destaque, uma só)
Tipografia: <família>, título <peso> caixa <alta/baixa>, apoio <peso>, espaçamento <apertado/normal>
Planos: duram ~<x> s; cortes <na batida / no tempo forte / na fala>
Transições: <corte seco, máscara, whip...>; animada só em <onde>
Câmera: <parada, push lento, drone...>
Textura: <grão, papel, limpo...>
Texto: entra por <máscara de baixo / escala com mola>, sai por <...>, vive <x> s
Assinatura do vídeo: <o efeito ou ideia marcante, onde aparece>
Proibido neste vídeo: <da lista do oficio.md, mais o que a pessoa disse que não quer>
```

## 2. Roteiro (`docs/roteiro.md`)

```markdown
# <Título>
O filme numa frase: <conceito>. No fim, quem assiste deve sentir: <...>.
De onde veio a ideia: <referência ou detalhe do material>.
Duração: <teto> · Formato: <9:16 / 1:1 / 16:9> · Áudio: <locução + trilha / só trilha / sem>
Trilha: <arquivo>, <BPM medido>, começa em <quadro>

## Texto
<locução ou textos de tela, aprovados palavra por palavra>

## Folha de batidas (quadros do vídeo, de trabalho/batidas.json)
0–60      gancho: <a imagem mais forte de todas, com movimento desde o quadro 0>
60–...    <ato 1>
...       algo novo a cada 2–4 s; momento grande em tempo forte
<fim>     fecho num pico: <assinatura>; se for rodar em repetição, o último quadro prepara o primeiro

## Plano do texto
<quando a frase entra grande e ocupa a tela; quando fica pequena como legenda; a composição já reserva o espaço>

## Cenas
| # | Quadros | O que aparece | Texto na tela | Imagem | Movimento | Som |
|---|---|---|---|---|---|---|
| 1 | 0–60 | ... | ... | clips/... | entra por máscara, mola pesada | baque no 48 |
```

Para locução, conte ~45 palavras em 25 s. Uma condição que muda o sentido (prazo, preço à vista, quem tem direito) entra também na fala.

## 3. Ficha de personagem (quando houver mascote ou personagem)

Proporções (cabeça : corpo), paleta tirada da arte em hex, 3 a 5 expressões desenhadas, o que nunca muda (a "trava de identidade") e o que pode variar. O personagem precisa ser reconhecível em todas as cenas, mesmo se o estilo do fundo mudar.

## 4. Guia de animação (`docs/guia_de_animacao.md`, só para vídeo dividido entre subagentes)

Escreva antes de dividir: as molas por papel que este vídeo usa, as durações de entrada e saída, como o texto entra e sai, a assinatura, a paleta e as fontes, e um trecho de código de exemplo de uma cena aprovada. Cada subagente lê o guia antes de escrever a sua parte, para o vídeo inteiro parecer da mesma mão.

## 5. Especificação por estados (vídeo de produto digital)

Para app, site ou sistema, descreva a lista de estados em vez do clima:

```
<entradas>
Produto e link; 8 a 12 estados que contam a história; os dados reais de cada estado;
cores e fontes da marca com um destaque; trilha perto de 120 BPM; formatos.
</entradas>

<direcao>
Uma forma que nunca corta: cada estado é o mesmo elemento mudando de tamanho, canto e cor,
com o conteúdo trocando por trás de um desfoque curto. Um cursor faz cada mudança.
Fundo neutro, um destaque. Molas com no máximo um fio de balanço.
Proibido: balanço exagerado, brilho, degradê na interface, partículas, tempo morto.
</direcao>

<estrutura>
120 BPM, 8 compassos, algo acontece em toda batida. Exemplo:
logo → botão → campo de e-mail (digitado) → carregando → confirmado → cartão do painel
→ gráfico se desenhando → dica no passar do cursor → paleta de comandos → aviso → logo.
</estrutura>

<cuidados>
Texto dentro da forma: trocaTexto(). Indicador de aba: indicador().
Último quadro igual ao primeiro, cursor incluído, para rodar em repetição.
</cuidados>
```

Mostre a lista de estados sobre a folha de batidas antes de qualquer código.

## 6. Quadros-chave para a segunda parada

Um quadro por cena, montados numa folha. O pedido para o gerador de imagem é curto: o que está na cena, o guia de estilo em uma linha, o formato, e as imagens de referência anexadas. O texto da tela aparece como vai aparecer (duas linhas ou mais, grafia certa). Para comparar dois caminhos, gere os dois e mostre lado a lado.
