# Como avaliar se está bom

Use esta lista em três momentos: para estudar as referências (raio-x), para julgar a sua prévia antes de mostrar e para avaliar um vídeo que alguém pediu para criticar.

## Raio-x de uma referência

Assista ou extraia quadros a cada 0,5 s com `ffmpeg -i ref.mp4 -vf fps=2,scale=240:-2,tile=10x6 folha_%02d.jpg`. Com um print, faça só as observações visuais que ele permite. Anote:

| Medida | Como medir | O que revela |
|---|---|---|
| Cortes por minuto | `ffmpeg -i ref.mp4 -vf "select='gt(scene,0.3)',showinfo" -f null -` e conte | Energia. Reels animados: 30–60; institucional calmo: 10–20 |
| Duração média do plano | duração ÷ número de planos | Quanto tempo o olho tem para ler |
| Tempo de texto na tela | % dos quadros com texto | Se o vídeo é para assistir sem som |
| Tipografia | condensada, serifada, mono, manuscrita; caixa alta ou não; peso | A voz da marca |
| Paleta | 3–5 cores dominantes (Pillow, `getcolors` num quadro reduzido) | O tema do vídeo |
| Transições | corte seco, máscara, zoom, whip, luz | O vocabulário de movimento |
| Corte x música | os cortes caem na batida, no tempo forte, ou ignoram a música | O quanto a edição "dança" |
| Movimento de câmera | parado, push lento, drone, mão | O acabamento da captação |
| Rosto | % do tempo com alguém falando para a câmera | Se o vídeo é de pessoa ou de produto |

Resuma em 4–6 linhas: "cortes a cada ~1,2 s na batida, condensada branca em caixa alta com uma palavra-chave em amarelo, transições por máscara, pouco texto, push lento em todo plano". Isso vira a régua do vídeo.

## Nota da prévia (0 a 10 em cada um; abaixo de 9, corrija)

Referência de qualidade da equipe: o motion do chocotone v6 (receita em `motion-de-arte.md`). Na primeira versão de um vídeo, compare com ele.

Quem dá a nota é o **agente de aprovação** (revisor separado, sem o contexto da criação; veja a `SKILL.md`). Seja duro: 9 é "eu entregaria a um cliente exigente sem pedir desculpa"; 7 é "dá para usar, mas tem defeito visível"; 5 é "parece template".

### 0. Impacto (comparado com a melhor versão anterior)
- Isso para a rolagem e dá vontade de comprar? Tem um momento que a pessoa lembraria?
- Frente à melhor versão já mostrada: melhor, igual ou pior? **Pior reprova**, mesmo sem defeito técnico. Corrigir um defeito não pode custar o movimento, a escala ou a emoção que a versão anterior tinha.

### 1. Ideia
- O conceito cabe numa frase e aparece na tela nos primeiros 2 segundos?
- Dá para dizer de qual referência ou detalhe do material ele saiu?
- **Teste da troca de logo:** se trocar o logo, o vídeo serve para outra empresa? Se sim, falta identidade (veja `oficio.md`, "Como não ficar genérico").

### 2. Gancho
- O primeiro segundo tem movimento e uma informação forte (número, pergunta, imagem que surpreende)? Abertura com logo grande parado perde a pessoa.
- Até o segundo 3, quem assiste sabe do que é o vídeo?

### 3. Leitura
- Cada texto fica legível tempo suficiente? Reserve pelo menos 0,4 s por palavra, mais 1 s. Encurte o texto se o corte precisar chegar antes.
- Uma coisa principal por cena. Se dois elementos disputam atenção, um sai ou diminui.
- Contraste: texto branco sobre imagem tem véu, sombra ou caixa embaixo. Teste em quadros claros.
- Nenhum texto fora da área segura (vertical: acima de 270 px ou abaixo de 1500 px em 1080x1920; 68 px nas laterais) nem cortado.

### 4. Movimento
- Toda entrada e saída usa curva (nada linear, exceto o que é mecânico de propósito).
- Os elementos entram em cascata (3–6 quadros de defasagem), não todos juntos.
- Nada pisca, treme ou brilha sem motivo. Nada fica parado mais de ~2 s sem algum movimento sutil (push lento, respiração).
- As transições cobrem a troca de cena no quadro certo, sem quadro preto nem "pulo".

### 5. Ritmo
- Os cortes caem na batida ou na pausa da fala, não no meio de palavra.
- O vídeo tem variação: um momento mais rápido, um respiro, um clímax antes do fecho.
- A duração pedida não foi ultrapassada.

### 6. Imagem
- **Asset íntegro:** nenhum produto cortado, faltando pedaço, com furo, borda serrilhada ou pedaço do vizinho. Confira em tamanho real. Um defeito destes é nota máxima 4 neste critério.
- Nenhum produto ampliado além do que a resolução aguenta (borrado ou com textura inventada).
- Cada plano mostra o que a cena diz (o produto, o serviço, o lugar certo).
- A cor é igual entre os planos (mesmo tratamento, mesmo balanço de branco).
- Nenhum plano tremido, desfocado ou com marca de terceiro em destaque sem querer.

### 7. Som
- Trilha baixa sob a locução (~-20 dB abaixo da voz) e sobe no fecho.
- Quando houver áudio, confirme o alvo de -14 LUFS no final e o fade no fim. Num vídeo em silêncio, confira a ausência de som.
- Se houver fala, confira o relatório de `conferir_fala.py` quando o Whisper estiver disponível.

### 8. Marca e acabamento
- Logo legível, inteiro, nas cores certas. Assinatura final completa.
- Fonte e cores da marca; nenhuma fonte "default" do sistema escapando.
- Nomes, números, preços e datas batem com o material, letra por letra.

## Avaliar um vídeo de outra pessoa

Dê a nota por critério, cite o segundo exato de cada problema e proponha a correção concreta ("no 0:04, o texto entra junto com o corte; atrase 6 quadros e entre por máscara de baixo"). Comece pelos três problemas que mais pesam, não por uma lista de vinte.
