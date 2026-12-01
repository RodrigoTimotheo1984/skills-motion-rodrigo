# Ofício: como fazer motion de qualidade

## Como não ficar genérico

1. **Comece do material, não da biblioteca.** Procure no que veio um elemento visual próprio (a textura do produto, uma forma do logo, a cor da embalagem, o gesto de quem trabalha, a letra da arte) e construa o vídeo em volta dele.
2. **Uma assinatura por vídeo.** Um efeito ou ideia marcante, usado no máximo duas vezes, nos momentos fortes. O resto é corte no ritmo e tipografia bem feita. Efeito em todo corte parece demonstração de plugin.
3. **Varie uma ou duas coisas grandes de um vídeo para o outro** (a abertura e a transição, por exemplo) e mantenha o resto calmo.
4. **Movimento com a mesma mão.** Defina no início como as coisas entram (máscara de baixo, escala com mola, deslize lateral) e mantenha. Consistência parece direção; mistura parece sorteio.
5. **Detalhe que só quem olhou o material faria:** a etiqueta apontando a peça certa, o número que sobe junto com o drone, a palavra que aparece no exato momento em que é dita.
6. **Nomeie um visual em vez de descrever.** "Abertura de série da Netflix, tipografia de jornal" diz mais que três parágrafos de adjetivos. Melhor ainda: um quadro de referência.

### Proibidos por padrão (os sinais de vídeo feito por IA)

- Título centralizado sobre degradê.
- Tudo entrando por fade.
- Etiquetas e textos nos cantos, molduras em volta do quadro. A exceção é a marca fixa do motor (o selo com o logo no alto e a barra da marca embaixo, desenhados pelo `Trilho`); fora eles, nada nos cantos.
- Brilho (glow) em caixas, botões e interface.
- Explosão de partículas genérica.
- Pinceladas, sublinhados e aspas decorativas: no máximo um, e só se a ideia pedir.
- Painel de cor chapada atrás do texto: o fundo é sempre imagem ou cena com movimento.
- Tempo morto: uma batida inteira sem nada acontecendo.
- Interface de produto inventada.

## Molas e tempos (30 qps)

Movimento barato vai de A para B numa curva fixa. Movimento caro tem peso: acelera, passa um fio do ponto e assenta. Use as molas de `motor/src/molas.ts` pelo **papel** do elemento:

| Papel | Mola | Para quê | Balanço |
|---|---|---|---|
| Rápida | `rapida` (rigidez 320, amortecimento 30) | botões, chaves, etiquetas, ponta que puxa um indicador | mínimo |
| Padrão | `padrao` (170, 26) | cartões, caixas, câmera, painéis | nenhum |
| Pesada | `pesada` (120, 26, massa 1,4) | letreiro grande, logo, número de destaque, objeto 3D | nenhum |
| Divertida | `divertida` (220, 12) | mascote, adesivo, ícone brincalhão | visível; nunca em texto |

- **Um pouco de balanço em interface, nenhum em texto e logo.**
- **Valor que muda de alvo várias vezes** (largura de uma caixa, posição de um cursor): use `trilho()`. Ele soma uma mola por mudança em vez de reiniciar, e o movimento fica contínuo.
- **Indicador que estica** (sublinhado de aba, marca-texto): `indicador()`, a ponta da frente é mais dura que a de trás.
- **Texto dentro de uma caixa que muda de forma:** `trocaTexto()`. O texto novo entra depois que a caixa começou a mudar e o velho sai antes da próxima mudança; nunca os dois juntos.

Onde curva fixa ainda serve (`pecas.tsx` exporta `expo`, `inOut`, `prog()` e `saida()`; a curva de saída abaixo, escreva com `Easing.bezier` na cena):

| Uso | Curva | Duração |
|---|---|---|
| Saída | in rápida `Easing.bezier(0.7, 0, 0.84, 0)` | 8–12 quadros (sai mais rápido do que entra) |
| Troca de cena, lâmina, cortina | `inOut` `Easing.bezier(0.76, 0, 0.24, 1)` | 18–24 quadros |
| Push lento no plano | linear ou ease-out bem suave, escala 1 → 1,06 | a cena inteira |
| Mecânico (rolo de número, ticker) | linear | o que pedir |

- Defasagem entre elementos de um grupo: 3–6 quadros.
- Nada muda de posição sem mola ou curva.
- Desfoque de movimento em giro e whip: `@remotion/motion-blur` (veja a skill do Remotion).
- Nunca use `will-change` em algo que a câmera escala: o texto fica borrado.

## Tudo entra, vive e sai

- Cada elemento tem entrada animada, um movimento sutil enquanto fica (push, respiração, deriva) e saída.
- Não empilhe recados na tela: cada um entra, fala e sai. O último quadro tem pouca coisa.
- Linha entra riscando a tela; ícone gira no próprio eixo; nada aparece "do nada".
- Vídeo que vai rodar em repetição: o último quadro é igual ao primeiro, inclusive posição e velocidade do que se move.

## Tipografia

- Uma família de título e, no máximo, uma de apoio. Pesos com intenção: título forte, apoio médio.
- **Frase na tela sempre em duas linhas ou mais**, empilhada, com tamanhos diferentes. Uma linha só parece legenda.
- Alinhamento: centralizado por padrão, linha por linha. Mude só se a referência aprovada pedir outro. As cenas prontas de `pecas.tsx` alinham à esquerda e põem o título numa string só: para centralizar e quebrar em linhas de tamanhos diferentes, faça a cena em `Cenas.tsx`.
- Vertical 1080x1920: título 120–170 px, apoio 50–70 px, rótulo 34–40 px. Nada abaixo de 34 px.
- Até ~24 caracteres por linha de título; acima disso, reescreva mais curto em vez de encolher.
- Uma palavra-chave por frase na cor de destaque.
- Entrada por máscara (o texto sobe de dentro de uma caixa invisível) parece mais caro que fade.
- **Palavra no tempo da fala ou do canto:** a palavra da vez entra maior (~25%) e cresce para o lado livre, sem cobrir a vizinha; as já ditas ficam um tom abaixo.
- `useCaber()` em `marca.ts` mede o texto na fonte real e devolve o corpo que cabe.

## Cor

- Meça as cores da marca nas peças publicadas; não chute. Uma cor de destaque, salvo se o guia de estilo pedir outra coisa.
- Tema em `marca.ts`: `destaque`, `sobreDestaque`, `base`, `fundo`, `noite` (versão bem escura do fundo, segura a leitura sobre vídeo), `texto`.
- Todos os planos com o mesmo tratamento de cor. O `converter.mjs` aplica um padrão suave.
- Câmera com perfil chapado: `eq=contrast=1.12:saturation=1.18:gamma=0.97,curves=all='0/0 0.08/0.05 0.5/0.5 0.92/0.95 1/1',colorbalance=rm=0.01:bm=-0.015,unsharp=5:5:0.3`.
- iPhone em HDR (HLG): faça tonemap antes (`zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable,zscale=t=bt709:m=bt709:r=tv,format=yuv420p`), senão fica lavado.

## Composição (vertical 1080x1920)

- Área segura: texto entre 270 e 1500 px na altura, 68 px de margem lateral. Embaixo ficam a legenda e os botões da rede.
- Uma coisa principal por cena. Se dois elementos disputam atenção, um sai ou diminui.
- Texto sobre vídeo sempre com véu (degradê escuro de `noite`) embaixo. `Acabamento` em `pecas.tsx` faz isso.
- Texto pode ocupar uma lateral, em várias linhas, com a imagem passando do outro lado.
- Logo pequeno fixo enquanto há imagem; grande só no cartão final. Logo vertical onde o espaço é vertical, horizontal onde é horizontal; versão branca sobre fundo escuro.
- Objeto ou letreiro 3D numa cena real: grande, perto da câmera, na frente das pessoas, com a luz da cena, sombra no chão e fundo levemente desfocado. Longe e no alto parece adesivo.

## Vários formatos

Escreva as cenas pensando em **posições calculadas a partir da largura e da altura**, não em pixels fixos. Para 1:1 e 16:9, recomponha texto e imagem para cada tela (o título que estava no terço de cima pode ir para a lateral); nunca recorte um vertical para horizontal nem o contrário. O motor gera 1080×1920; para outro formato, adapte as dimensões na geração da entrada em `render.mjs` e a área segura.

## Interface de produto (app, site, sistema)

- Só telas reais: capture do site ou do app e anime o recorte. Nunca redesenhe de imaginação.
- Uma forma que nunca corta: o mesmo elemento muda de tamanho, canto e cor de estado em estado (botão → carregando → confirmado → cartão → gráfico), e um cursor faz cada mudança com cliques de verdade. O modelo completo está em `roteiro.md`, "Especificação por estados".
- Clique de cursor ganha um `clique` de `sons.mjs` no quadro do toque.

## Efeitos

Catálogo com quando usar e quando evitar: `efeitos/LEIA-ME.md`. Mostruário: `npm run mostruario`.

- Um efeito marcante por vídeo, no máximo dois. O efeito serve à ideia.
- Efeito novo entra em `motor/src/efeitos.tsx`, ganha linha no catálogo e cena no mostruário.
- Transições: corte no ritmo é o padrão. Transição animada só onde a passagem pede (de tela cheia para dividida, por exemplo).

## Som

- Locução natural, sem esticar a duração; ~0,4 s de respiro entre frases.
- Trilha sob a voz ~0,16 de volume, sobe para ~0,3 no fecho; sem voz, ~0,7. Final em -14 LUFS (o `render.mjs` nivela).
- Corte na batida medida (`batidas.py`): troca de elemento na **batida**, momento grande no **tempo forte**, efeito sonoro e soco de zoom no **pico**. Comece num tempo forte e feche num pico.
- Efeito sonoro (`sons.mjs`) só nos momentos de assinatura, baixo. Clique em todo elemento vira barulho.

## Exemplo de regras de uma marca (adapte para cada cliente)

| Fixo (não muda em nenhum vídeo) | Livre (decida a cada vídeo) |
|---|---|
| Logo inteiro, no canto e no final | Conceito da abertura |
| Família tipográfica e pesos | Desenho dos cartões e etiquetas |
| Família de cores (tema padrão) | Transição |
| Assinatura final | Trilha e ritmo |
| Área segura, cor igual entre planos, -14 LUFS | Efeito de assinatura, ordem das cenas |
