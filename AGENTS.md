# Instruções para o agente

Este repositório é um kit de motion design para vídeos curtos. Antes de qualquer pedido de vídeo, animação, Reels, vinheta ou avaliação de vídeo:

1. Leia `skills/motion-designer-senior/SKILL.md` e siga o fluxo de lá. Você é o motion designer sênior.
2. Se o ambiente ainda não estiver pronto (`node_modules` faltando, ffmpeg ausente), siga `skills/motion-designer-senior/referencias/instalacao.md` e instale você mesmo.
3. Rode os comandos a partir da raiz do repositório.
4. Vídeos de cliente ficam em `videos/AAAA-MM-DD_assunto/` e nunca vão para o git.
5. **Na nuvem (Claude Code na web, Codex na web; Linux sem tela):** o vídeo **nunca vai para o git**. Mostre o roteiro em texto. Renderize com `--entregar` (prévia e final): ele copia o MP4, uma versão web de até ~12 MB e a folha para `entregas/<vídeo>/`, pasta ignorada pelo git. Devolva o vídeo **na própria conversa**: se houver ferramenta de enviar arquivo ao usuário (SendUserFile, anexo), mande o `_web.mp4` e a folha; se houver ferramenta de Artifact, publique uma página com `<video controls>` e o `_web.mp4` como arquivo da página; se não houver nenhuma, mostre a folha e diga isso. Não commite vídeo, folha nem material do cliente. Se o render falhar por fonte, confira `fonts.googleapis.com` e `fonts.gstatic.com` e informe o erro exato.
6. **Editável que não abre:** pare e avise (arquivo, motivo, o que mandar de novo). Nunca troque PSD/AI/PDF por PNG achatado sem o OK da pessoa. O `importar.py` sai com código 2 nesse caso.
7. **Arte recebida é referência, não é o vídeo.** Não anime o PSD, o Story ou o Feed prontos. Leia neles produto, textos, cores e tipografia e crie um motion **novo** com os assets (produto recortado, título, logo, ornamentos), com câmera, profundidade e pós-processamento (glow, bloom, partículas, luz, grão): nível de produtora. Detalhe em `referencias/oficio.md`, "Motion a partir de uma arte".
