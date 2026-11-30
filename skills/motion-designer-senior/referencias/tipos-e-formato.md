# Tipos de vídeo e formato do `video.json`

Os tipos são pontos de partida, não fôrmas. Misture cenas quando o assunto pedir.

## Tipos

| Tipo | Quando | Cenas de partida | Duração |
|---|---|---|---|
| Lista de serviços ou produtos | Vários itens, cada um com lugar ou detalhe | abertura → um `servico` por item (3 a 5) → fechamento | 20–26 s |
| Aviso ou convite | Um assunto com data, horário e local | abertura → `info` → `legenda` com o que levar ou quem pode → fechamento | 15–20 s |
| Entrega ou resultado | Um produto, obra ou entrega com números | abertura com o nome → um ou dois `numero` → `legenda` com o benefício → fechamento | 15–22 s |
| Cobertura de evento | Recorte de um evento gravado | abertura com o nome do evento → 3 a 5 `legenda` sobre os melhores planos → fechamento | 20–30 s |
| Pessoa falando | Alguém fala para a câmera | corte pela fala, legenda palavra a palavra, 1–2 efeitos nos picos (crie em `Cenas.tsx`; ver `externos/LEIA-ME.md`) | 30–60 s |
| Explicativo | Ideia ou processo | tipografia e ícones animados, setas, contagem; quase sempre `Cenas.tsx` | 30–60 s |

## Limites de plataforma (pesquisa de 2026-11; confira, eles mudam)

| Onde | Limite | O que pesa de verdade |
|---|---|---|
| Stories | 60 s por story; vídeo mais longo vira vários stories | a pessoa toca para passar: a ação tem de chegar cedo e a chamada não pode ser cortada na troca |
| Reels | até 20 min (fontes antigas ainda dizem 3 min ou 90 s) | atenção: anúncio de produto costuma ficar entre 15 e 30 s |
| Anúncio pago (Reels/Stories) | confira na documentação de anúncios da Meta antes de passar de 60 s | o mesmo vídeo serve para Stories e Reels se ficar até 60 s |

A duração sai do material (leitura de todos os textos + gancho, clímax e assinatura), não de um número fixo. Se o material pede mais que o pedido, pergunte com sugestão ("pede ~24 s; sugiro 25 s; ou 18 s cortando a lista"). Passou de 60 s num Story, avise que vira dois stories e onde cai o corte.

## Formato

Durações e pontos de áudio em **quadros** a 30 por segundo (30 = 1 s). A exceção é o `inicio` de cada item de `midia`, em **segundos** dentro do plano. Arquivos são relativos a `midia/`. Os trechos abaixo mostram os campos. Para renderizar, a lista `cenas` precisa ter pelo menos uma cena.

```json
{
  "titulo": "Nome do vídeo",
  "tipo": "servicos",
  "conceito": "Uma frase com a ideia visual do vídeo.",
  "tema": { "destaque": "#FFD400", "selo": "Nome da campanha" },
  "assinatura": { "linha1": "", "linha2": "Slogan da marca." },
  "transicao": "laminas",
  "vo": { "arquivo": "audio/locucao.wav", "trechos": [ { "de": 0, "ate": 108, "em": 12 } ] },
  "trilha": { "arquivo": "audio/trilha.wav", "inicio": 131, "volume": 0.16, "volumeFinal": 0.3, "sobeEm": 585 },
  "cenas": [ ]
}
```

- `tema`: opcional; só os campos que mudam.
- `assinatura`: opcional; sem ela vale a de `marca.ts`.
- `transicao`: `laminas`, `cortina`, `subida` ou `corte`.
- `vo`: opcional. Cada trecho é uma frase. `de`/`ate` são quadros dentro do arquivo (cortes no meio das pausas, medidos com `pausas.mjs`). `ate` é exclusivo. `em` é o quadro do vídeo onde a frase entra.
- `trilha`: opcional. `inicio` pula quadros da música. `volume` vale sob a voz. `volumeSemVoz` (padrão 0,7) vale sem locução. `sobeEm` indica onde a trilha sob a voz começa a subir para `volumeFinal`.

### Cenas

Toda cena tem `tipo` e `duracao` (inteiro, mínimo 30). Fora do fechamento, use `midia` para a lista de planos `{ "arquivo": "clips/NOME.mp4", "inicio": 1.5, "velocidade": 1 }` ou fotos `{ "arquivo": "clips/NOME.jpg", "foco": "50% 30%" }`. Sem planos, as cenas padrão usam o fundo da marca. Vários itens dividem a duração por igual.

```json
{ "tipo": "abertura", "duracao": 110, "corte": 48,
  "linhas": [ { "numero": 4, "texto": "serviços" }, { "numero": 3, "texto": "cidades", "placa": true } ],
  "chamada": "Nome da campanha", "midia": [ { "arquivo": "clips/A.mp4" } ] }

{ "tipo": "servico", "duracao": 95, "servico": "Revisão", "locais": ["Centro", "Zona Norte"], "midia": [ ] }

{ "tipo": "info", "duracao": 140, "titulo": "Anote aí",
  "itens": [ { "rotulo": "Quando", "valor": "Todo sábado" }, { "rotulo": "Horário", "valor": "Das 8h às 17h" } ], "midia": [ ] }

{ "tipo": "numero", "duracao": 100, "valor": 1500, "prefixo": "R$", "sufixo": " km", "casas": 0, "legenda": "rodados no mês", "midia": [ ] }

{ "tipo": "legenda", "duracao": 100, "titulo": "Mais de 20 serviços", "apoio": "Leve um documento com foto", "midia": [ ] }

{ "tipo": "fechamento", "duracao": 95 }
```

Limites que mantêm o texto na área segura: até 3 linhas na abertura, até 3 locais por serviço, até 3 itens em `info`. Títulos acima de ~24 caracteres perdem força: reescreva.

## Durações

- Sem locução: cada cena 90–110 quadros; `info` 130–160 (tempo de leitura); fechamento 90–100.
- Com locução: cada cena vai de um corte ao seguinte, e o corte cai ~6 quadros antes da frase da cena. O fechamento dura até o fim da última frase mais ~25 quadros.
- `render.mjs --conferir` imprime a duração total e os quadros dos cortes.

## Cena sob medida

```tsx
import { Dados, Trilho, total } from "../../motor/src/Padrao";
export { total };
export const Video: React.FC<{ dados: Dados }> = ({ dados }) => (
  <Trilho dados={dados}>{/* suas cenas, em <Series> */}</Trilho>
);
```

`Trilho` cuida do áudio, do logo fixo, da barra e das transições nos cortes de `dados.cenas`; por isso as durações em `dados.cenas` precisam bater com as das suas cenas. Leia as cores com `useTema()` e use `titulo()` para a tipografia, para a cena aceitar qualquer tema. Exemplo completo: `videos/_exemplo-conceito/Cenas.tsx`.

Na composição padrão, os clipes ficam mudos. Se `Cenas.tsx` tocar o som do primeiro clipe de uma cena, marque essa cena com `volume` maior que zero para `conferir_fala.py` usar esse áudio na comparação. A locução em `vo` tem prioridade.

O motor gera 1080×1920. Para 4:5 ou 16:9, adapte a composição, a área segura e as dimensões na geração da entrada em `render.mjs`. O script recria `_entrada.tsx` a cada render. As peças prontas usam `LARGURA` e `ALTURA` de `marca.ts`.
