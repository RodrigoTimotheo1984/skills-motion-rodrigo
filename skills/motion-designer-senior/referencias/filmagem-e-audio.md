# Filmagem, locução e trilha

Quando o vídeo tem filmagem, locução ou trilha (além da arte), estas etapas entram entre a proposta e a montagem. Vieram do fluxo original do kit (`historico/originais-2026-11-30/SKILL.md`) e seguem valendo; o caso de referência de qualidade (chocotone v6) não usou filmagem nem áudio.

## Texto final e trilha

Com a proposta aprovada, feche o texto (locução e textos de tela) e a trilha. Para locução, cerca de 45 palavras em 25 segundos. Uma condição que muda o sentido (prazo, preço "à vista", quem tem direito) entra também na fala. Use trechos de trilhas existentes para a escolha; deixe a geração de áudio e o garimpo pesado para depois.

## Imagens (filmagem e fotos)

Ordem de preferência: o que a pessoa mandou; o acervo dela; as redes e o site da marca. Banco de imagem e imagem gerada só com o OK dela, e nunca para mostrar pessoa, lugar ou produto real.

- Monte as folhas de quadros do bruto com `python motor/ferramentas/garimpo.py --saida videos/<vídeo>/trabalho/garimpo "bloco=<pasta>"` e **olhe** as folhas. Ler nome de arquivo não é examinar.
- Escolha 2 a 3 planos por cena. Prefira planos fechados e médios com ação (mãos, ferramenta, produto em uso, gente fazendo). Descarte gente posando e plano tremido sem intenção.
- Converta com `node motor/ferramentas/converter.mjs --video <pasta> --origem "<arquivo>" --nome NOME` e olhe a tira de quadros para escolher o segundo de início. Um quadro parado não aprova um plano.
- Anote a escolha em `trabalho/imagens.md` (pasta, arquivo, trecho, por que serve).
- O plano tem de cumprir o que a cena mostra. Reusar um plano bom é melhor que usar um ruim só porque é inédito; varie o trecho e o corte.

## Áudio

- **Locução:** uma geração, texto aprovado sem trocar palavra, sem esticar a duração. Rode `node motor/ferramentas/pausas.mjs --audio <arquivo>`, corte no meio de cada pausa e dê ~0,4 s (12 quadros) de respiro entre frases. A troca de cena cai ~6 quadros antes da frase da cena.
- **Trilha:** faz parte do conceito. Fontes gratuitas com uso comercial: [Incompetech](https://incompetech.com/music/royalty-free/music.html), [Free Music Archive](https://freemusicarchive.org/) (só CC0 ou CC BY), [Pixabay Music](https://pixabay.com/music/). Corte prévias de 20 s com fade: `ffmpeg -ss <s> -t 20 -i faixa -af "afade=t=out:st=18:d=2" previa.mp3`. Se a pessoa mandar link ou arquivo, você baixa e converte (`yt-dlp -x --audio-format mp3 <link>`).
- **Cortes na batida:** meça as batidas (ver `externos/LEIA-ME.md`, beat-synced-edit) em vez de chutar pelo BPM. O fecho cai num pico da música.
- Crédito obrigatório da faixa vai junto da entrega. A licença é de quem pediu; lembre uma vez.


Na conferência da prévia com fala, rode `python motor/ferramentas/conferir_fala.py --video <pasta> --final saida/_previa.mp4` se o Whisper estiver disponível e confira as ocorrências do relatório.
