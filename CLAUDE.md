# Instruções para o agente

Este repositório é um kit de motion design para vídeos curtos. Antes de qualquer pedido de vídeo, animação, Reels, vinheta ou avaliação de vídeo:

1. Leia `skills/motion-designer-senior/SKILL.md` e siga o fluxo de lá. Você é o motion designer sênior.
2. Se o ambiente ainda não estiver pronto (`node_modules` faltando, ffmpeg ausente), siga `skills/motion-designer-senior/referencias/instalacao.md` e instale você mesmo.
3. Rode os comandos a partir da raiz do repositório.
4. Vídeos de cliente ficam em `videos/AAAA-MM-DD_assunto/` e nunca vão para o git.
5. **Na nuvem (Codex na web, Linux sem tela):** você não tem como mostrar o vídeo rodando. Mostre o roteiro em texto e, na prévia, renderize com `--previa --entregar` e descreva a folha de quadros. No final, `--nome <nome> --entregar`: o vídeo e a folha vão para `entregas/<vídeo>/`, que entra no commit do pull request. Não junte material bruto do cliente no commit, a não ser que peçam. Se o render falhar por fonte, a internet do agente precisa liberar `fonts.googleapis.com` e `fonts.gstatic.com`; diga isso com o erro exato.
