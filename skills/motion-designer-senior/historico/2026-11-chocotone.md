# Histórico: chocotone Arasuper (2026-11-30)

Primeiro teste real do kit na nuvem: um motion para Reels a partir do PSD de Story e Feed e do PNG exportado de uma campanha de chocotone por encomenda (Arasuper). O cliente (a agência) aprovou a **v6** como referência de qualidade da equipe; a **v7** só aumentou e requebrou a chamada, a pedido dele. A receita que ficou está em `../referencias/motion-de-arte.md`; aqui fica o caminho, com o que foi tentado e descartado e os ajustes específicos deste caso.

Os originais da skill antes da reorganização estão em `originais-2026-11-30/`. Os vídeos (`entregas/2026-11-30_chocotone/`) e o material do cliente (`videos/2026-11-30_chocotone/`) não vão para o git.

## Versões

| Versão | Duração | O que tentou | Reação | Destino |
|---|---|---|---|---|
| v1 | 15 s | Estrela da arte estoura no escuro; "Encomenda" se escreve; câmera desce da parede à mesa; produto sobe; cartão de vidro com os sabores; passagem de luz; chamada e logo; bokeh, glow, varredura, grão | Na hora: "você animou um card, não tem direção". Depois de ver as outras: "a melhor foi a primeira" | **Base da v6** (direção e movimento) |
| v2 | 15 s | Cada chocotone recortado (SAM) e "desfilando" um por vez, grandes; a mesa se monta | "Recortes horríveis, panetone faltando pedaço; o desfile não tem motivo, ficou rápido" | Descartada |
| v3 (storyboard) | 15 s | Close lento no grupo recortado; mesa inteira parada; texto sobre a parede | Revisor: card desmontado, 5,3 de média | Descartada |
| v4 (storyboard) | 15 s | Tipografia e luz em destaque; mesa desfocada sob os textos | Revisor: abre sem produto, desfoque esconde o produto | Descartada |
| v5 | 18 s | Dois planos (foto + todos os produtos como um recorte só, 5 px de paralaxe); arranjo da arte fiel; caixa de vidro da arte; luzinhas; estrela guia; tempos de leitura | Revisor aprovou com 9. Cliente: "cada hora pior", sem emoção | Descartada como direção; ficaram as correções |
| **v9** | 20 s | v8 com a chamada em 2 partes palavra a palavra ("Encomende já o seu" / "nos balcões de atendimento das lojas Arasuper!"), 20 s autorizados | Três rodadas de revisor: a 1ª pegou folga de 10 px até o produto, a estrela disputando a entrada da 2ª parte, 2 s parados e placas vazias antes das palavras; a 2ª pegou a placa ainda adiantada e a troca entre partes em 0,13 s ("quase corte"). v9c: melhor que a v8 em impacto, leitura e ritmo, 9 em tudo | **Referência atual** |
| **v8** | 18 s | v7 com a chamada reposicionada olhando 3 alternativas sobre as guias (pergunta do cliente: "dá para centralizar entre a imagem e o teto?") | Revisor: melhor que a v7 em composição (a v7 cortava 2 px no recorte 4:5 do feed), igual em leitura; Leitura 9, Marca 9 | Base da v9 |
| **v7** | 18 s | v6 + chamada requebrada em 3 linhas grandes (pedido do cliente: "pequena e comprida para Story") | Revisor: melhor que a v6 em leitura e impacto. Três rodadas só para o fecho: a mesa mais baixa levou o logo para cima da juta e encostando no chocolate; o push final fazia a franja tocar o logo; minha conferência em miniatura não pegou, a medida do revisor pegou | Base da v8 |
| **v6** | 18 s | v1 + estrela que escreve o título + mergulho + estrela em escala de herói no fecho, acendendo as luzinhas e pousando no logo + câmera sempre andando + correções da v5 | Revisor (comparando com a v1): **melhor em impacto**, 9 em tudo (Imagem e Gancho 8, teto da foto). Cliente: **aprovada** | **Referência de qualidade** |

## O que ficou (está no fluxo principal)

- Ler a peça e propor antes de animar; objetivo em uma frase; perguntas uma por vez, com sugestão.
- Auditoria dos assets em tamanho real; o produto do PSD como **um recorte só**.
- Importador: download pelo `drive.usercontent.google.com`, PNG como base visual, peças separadas, vetor em alta, fonte de cada texto, linhas separadas, original apagado.
- Agente de aprovação separado, mínimo 9, **comparando com a melhor versão anterior** e com nota de **impacto** (a lição da v5).
- Tempos de leitura (chamada ≥ 6 s), saídas com curva, glow sem caixa, exportação yuv420p.
- A estrutura da v6 inteira, que virou `motor/modelo-arte/`.

- O gatilho de tipografia (v7): frase pequena e comprida é requebrada em mais linhas e aumentada, com as palavras da arte.
- Conferir o vizinho com medida em tamanho real quando um elemento muda de tamanho ou lugar (v7).
- Posição e quebra julgadas olhando alternativas sobre as guias, com o recorte 4:5 do feed como limite (v8).
- Frase em partes (v9): cada parte com entrada, leitura, saída macia (~0,4 s) e respiro; a placa entra depois da palavra e nunca fica mais visível que ela; o clímax cai com o texto parado, nunca com texto entrando.

## O que foi descartado (e por quê)

- **Recortar produto por produto** de uma foto de grupo (GrabCut, depois SAM): os produtos encostados escondem partes uns dos outros, e o recorte isolado sai faltando pedaço. Regra que ficou: o grupo sai junto.
- **Desfile de produtos em sequência:** forma sem motivo de venda, e rápido demais.
- **Fidelidade de layout como animação** (foto parada, arranjo da arte, paralaxe mínima): passa em todas as réguas de defeito e não emociona. Fidelidade vale para cor, texto e marca, não para a composição das cenas.
- **Revisor só de defeitos:** aprovou a v5, pior que a v1. Por isso entrou a comparação com a melhor versão e o critério de impacto.
- **Close de produto acima de 2x:** com a foto de 333 px, o close borrou. Sem foto original, o close fica no limite (o mergulho chega a ~1,5x e passa rápido).
- **Brilho nos selos "45" dos produtos:** chamava o olho para um adesivo e sugeria "este é o sabor X", que o cliente não sabia.
- **Pesquisa de referências por link:** a busca funcionou, mas os sites das peças (Ads of the World, Behance, Contra) não abriram nesta nuvem. A pesquisa ficou no fluxo; se falhar, vale a receita.

## Ajustes específicos deste caso (não generalize)

- O PSD tinha Story e Feed lado a lado numa prancheta de 2260x1920; o Story estava em x 1180..2260 (achado comparando com o PNG).
- A fonte da arte é British Classical Neue (paga, fora do Google Fonts): os textos entraram como imagem em 2x, não como texto vivo.
- "Encomenda" e o traço eram objetos inteligentes com máscara e cor sobreposta: o vetor 4x não batia e ficou a PNG da camada.
- O cliente não sabia qual chocotone era qual sabor: os sabores entraram como lista, sem apontar produto.
- "Doce de Leite / com Coco" é um sabor em duas linhas.
- Sem áudio, a pedido do cliente. Duração de 18 s autorizada para caber a leitura.
- Cores: escuro #22040A, luz #F3D59B, vinho da arte #9B101B.
- Na rede da nuvem foi preciso liberar `drive.google.com` e `drive.usercontent.google.com`, e o Chrome do Remotion precisou dos certificados do sistema (o `setup.sh` faz isso).
