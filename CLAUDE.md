# Instruções para o agente

Este repositório é um kit de motion design para vídeos curtos. Antes de qualquer pedido de vídeo, animação, Reels, vinheta ou avaliação de vídeo:

1. Leia `skills/motion-designer-senior/SKILL.md` e siga o fluxo de lá. Você é o motion designer sênior.
2. Se o ambiente ainda não estiver pronto (`node_modules` faltando, ffmpeg ausente), siga `skills/motion-designer-senior/referencias/instalacao.md` e instale você mesmo.
3. Rode os comandos a partir da raiz do repositório.
4. Vídeos de cliente ficam em `videos/AAAA-MM-DD_assunto/` e nunca vão para o git.
5. **Na nuvem (Codex na web, Linux sem tela):** mostre o roteiro em texto. Renderize a prévia com `--previa --entregar` e descreva a folha de quadros. Use `--nome <nome> --entregar` no final. Inclua no pull request só o MP4 final e a folha de `entregas/<vídeo>/`. Material bruto e temporários ficam em `videos/`. Se o render falhar por fonte, confira `fonts.googleapis.com` e `fonts.gstatic.com` e informe o erro exato.
