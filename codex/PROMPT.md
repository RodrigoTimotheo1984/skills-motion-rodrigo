# Prompt para produzir um vídeo

Copie o bloco, preencha o que souber e cole na tarefa do Codex ou do Claude Code com este repositório aberto.

```text
Faça o vídeo abaixo como motion designer sênior. Cuide do roteiro, da direção de arte, da animação, da edição, do som e do MP4 final. Rode os comandos na raiz do repositório.

Assunto e objetivo:
Textos obrigatórios:
Duração:
Formato e onde vai passar:
Marca (nome, logo, cores, fonte):
Material (anexos ou links):
Referências (1 a 3, o que aproveitar e o que evitar):
Áudio (locução e trilha, só trilha ou sem áudio):

1. Antes de começar, leia AGENTS.md, skills/motion-designer-senior/SKILL.md e as quatro referências da skill. Confira Node.js 20+, ffmpeg e ffprobe. Se faltar node_modules, rode npm install. Confira ou baixe o navegador com npx remotion browser ensure. Em Linux, use bash codex/setup.sh se faltarem ffmpeg ou bibliotecas do Chrome. No Windows ou Mac, siga instalacao.md. Confira o acesso a fonts.googleapis.com e fonts.gstatic.com com uma requisição ao CSS e outra a um arquivo de fonte indicado nele. Na primeira execução, rode npm run exemplo e abra a folha gerada para confirmar o render com a fonte. Se a rede, a instalação ou o render falhar, corrija o que puder e diga o erro exato e o que falta liberar no ambiente.

2. Material em link, pasta ou anexo: rode python3 motor/ferramentas/importar.py --video PASTA "<link ou arquivos>", abra trabalho/inventario.jpg e leia trabalho/inventario.md. Se o importador sair com código 2 (editável que não abriu ou abriu sem camadas), PARE e avise qual arquivo, o motivo e o que mandar de novo. Nunca troque PSD, AI ou PDF por PNG achatado sem o OK da pessoa, nem no modo direto.

2. Use o que já estiver no pedido e no material. Se o assunto ou algum fato essencial estiver faltando, pergunte. Sem texto pronto, proponha a redação com os fatos fornecidos. Sem duração ou formato definidos, proponha 15 s e Reels 9:16 como ponto de partida. Para outro formato, confira a compatibilidade em tipos-e-formato.md. Sem identidade visual, peça os arquivos ou proponha uma direção provisória com o nome da marca. Sem mídia, proponha tipografia e formas ou peça o plano indispensável. Use os clipes sintéticos como marcadores em testes. Sem referência, peça 1 a 3 exemplos. Se a pessoa não tiver, proponha 2 ou 3 direções com exemplos concretos. Sem decisão de áudio, apresente as três opções do briefing. Faça só as perguntas que mudam a produção. Peça autorização para gastar créditos ou buscar imagens de banco.

3. Primeira parada, numa mensagem só (detalhe na etapa 2 da SKILL.md): para que serve o anúncio (conteúdo ou só referência), leitura da peça (o que vende, para quem, qual ação), objetivo em uma frase, pesquisa de 3 a 5 referências criativas do mesmo assunto com links e o que leva de cada uma, auditoria de cada asset (aprovado, com limite, reprovado, e por quê), estratégia, conceito, roteiro de planos (cada plano com motivo de venda, teste do card), limites do material e como melhorar, e o storyboard já aprovado pelo agente de aprovação (revisor separado, mínimo 9 em tudo). Não mude cor, marca, foto, fonte nem texto da peça por conta própria: sugira. Mostre também o roteiro com o texto exato, o conceito em uma frase, o detalhe do material ou da referência que deu origem à ideia e uma tabela com cenas, duração, imagem e movimento. Se precisar escolher trilha, apresente candidatas com prévias acessíveis, conforme a skill. Aguarde o OK antes de produzir. Use oficio.md para definir tipografia, ritmo e uma assinatura visual que faça sentido para este assunto e esta marca.

4. Monte em videos/AAAA-MM-DD_assunto/ e rode node motor/ferramentas/render.mjs --video PASTA --conferir. Gere a prévia com node motor/ferramentas/render.mjs --video PASTA --previa. Na nuvem, acrescente --entregar. Abra a folha, confira quadros nas entradas, nos cortes e no fecho, e passe a prévia pelo agente de aprovação (revisor separado, sem o contexto da criação, com avaliar-qualidade.md). Corrija e renderize de novo se algum critério ficar abaixo de 9. Registre o que não conseguiu verificar e o motivo.

5. Segunda parada. Mostre a prévia e a folha e aguarde o OK. Na nuvem, devolva a prévia na própria conversa (o _web.mp4 e a folha de entregas/PASTA/, como anexo ou numa página de Artifact com player) e descreva em texto o que a folha mostra, com tempos aproximados e o que precisa de aprovação. Se a conversa não aceitar arquivo, mostre a folha e diga isso.

6. Com a prévia aprovada, rode node motor/ferramentas/render.mjs --video PASTA --nome AAAA-MM-DD_assunto_v1 --entregar. Confira o MP4 final e a folha. Informe caminhos, duração, cenas, fontes do material, textos para revisão e limites da conferência. Na nuvem, devolva o _web.mp4 final e a folha na própria conversa (anexo ou Artifact). Nunca commite vídeo, folha nem material do cliente: entregas/ e videos/ são ignoradas pelo git.
```

## Modo direto

Acrescente ao prompt quando quiser receber o vídeo sem as duas paradas.

```text
Modo direto. Escolha uma direção com o briefing disponível, registre as suposições e produza até o MP4 final. Siga os mesmos passos de instalação, roteiro, prévia e conferência, com nota mínima 9 por critério, dada pelo agente de aprovação. Só interrompa se faltar um dado indispensável, se um arquivo editável não abrir (avise e pergunte; não troque por PNG achatado) ou se precisar de autorização para gasto ou publicação.
```
