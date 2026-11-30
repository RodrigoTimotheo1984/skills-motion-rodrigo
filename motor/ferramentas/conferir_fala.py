"""Reouve o vídeo pronto: transcreve o final e compara com a fala dos clipes e com as legendas.

Ninguém aqui ouve áudio (nem o Claude nem o Codex). Esta conferência pega o que dá para pegar sem ouvir:
  1. palavra comida no corte: fala que está no clipe mas não aparece no vídeo final (marca se está perto de um corte);
  2. legenda errada: palavra da legenda que não foi dita no trecho;
  3. fala por cima de fala: o final tem bem mais palavras que os clipes no mesmo trecho (dois áudios sobrepostos).
Música alta por baixo também derruba o reconhecimento: se a cobertura cair num trecho com trilha subindo, confira lá.

Ideia adaptada do editor-video-ia (veja externos/LEIA-ME.md). Whisper "medium" na RTX (float16);
se a placa não inicializar, usa processador (int8). O modelo vem do cache do Hugging Face (variável HF_HOME).
Use --baixar-modelo só se o download (~1,5 GB) estiver autorizado. Para usar placa NVIDIA no Windows,
aponte MOTION_CUDA_DLLS para as pastas bin do cuBLAS e do
cuDNN 9, separadas por ";" (por exemplo as dos pacotes pip nvidia-cublas-cu12 e nvidia-cudnn-cu12).

Uso: python motor/ferramentas/conferir_fala.py --video <pasta> [--final saida/arquivo.mp4]
     Sem --final, usa o .mp4 mais recente de saida/. Grava o relatório em <vídeo>/saida/conferencia_fala.md.
"""
import argparse, difflib, glob, json, os, re, subprocess, sys, unicodedata

dlls = []
for d in filter(None, os.environ.get("MOTION_CUDA_DLLS", "").split(";")):
    if os.path.isdir(d) and hasattr(os, "add_dll_directory"):
        dlls.append(os.add_dll_directory(d))
        os.environ["PATH"] = d + os.pathsep + os.environ["PATH"]
import numpy as np
from faster_whisper import WhisperModel

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
def _achar(nome):
    """ffmpeg/ffprobe: a cópia em motor/bin, senão o do PATH."""
    import shutil
    local = os.path.join(RAIZ, "motor", "bin", nome + (".exe" if os.name == "nt" else ""))
    return local if os.path.exists(local) else (shutil.which(nome) or nome)
FF = _achar("ffmpeg")
FP = _achar("ffprobe")
FPS = 30


def audio(arquivo, dur=None, inicio=0):
    cmd = [FF, "-v", "error", "-ss", str(inicio), "-i", arquivo] + (["-t", str(dur)] if dur else []) + ["-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode:
        sys.exit(f"ffmpeg não conseguiu ler o áudio de {arquivo}: {r.stderr.decode(errors='replace').strip()}")
    return np.frombuffer(r.stdout, np.float32)


def norm(p):
    p = unicodedata.normalize("NFD", p.lower())
    p = "".join(c for c in p if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9%]", "", p)


def modelo(baixar=False):
    try:
        m = WhisperModel("medium", device="cuda", compute_type="float16", local_files_only=not baixar)
        return m, "placa (cuda)"
    except Exception as e:  # noqa: BLE001
        print("placa indisponível para o Whisper, usando o processador:", str(e)[:200])
        return WhisperModel("medium", device="cpu", compute_type="int8", local_files_only=not baixar), "processador"


def palavras(m, som, desloc=0.0):
    if not len(som):
        return []
    segs, _ = m.transcribe(som, language="pt", word_timestamps=True, vad_filter=False, beam_size=5, condition_on_previous_text=False)
    out = []
    for s in segs:
        for w in s.words or []:
            n = norm(w.word)
            if n:
                out.append((n, w.word.strip(), round(w.start + desloc, 2)))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--final")
    ap.add_argument("--baixar-modelo", action="store_true")
    a = ap.parse_args()
    pasta = os.path.abspath(a.video) if os.path.isdir(a.video) else os.path.join(RAIZ, "videos", a.video)
    dados = json.load(open(os.path.join(pasta, "video.json"), encoding="utf-8"))
    final = a.final and (a.final if os.path.isabs(a.final) else os.path.join(pasta, a.final))
    if not final:
        mp4 = [p for p in glob.glob(os.path.join(pasta, "saida", "*.mp4")) if not os.path.basename(p).startswith("_render")]
        if not mp4:
            sys.exit("nenhum .mp4 em saida/")
        final = max(mp4, key=os.path.getmtime)
    m, onde = modelo(a.baixar_modelo)
    print(f"Whisper medium no {onde}; final: {os.path.basename(final)}", flush=True)

    # Fala esperada: trechos de vo ou clipes audíveis indicados no JSON de cenas próprias.
    esperado, legendas, cortes = [], [], []
    vo = dados.get("vo") or {}
    trechos = vo.get("trechos", [])
    midia = os.path.join(pasta, "midia")
    t = 0.0
    for i, c in enumerate(dados["cenas"]):
        dur = c["duracao"] / FPS
        cortes.append(t)
        if not trechos and c.get("volume", 0) > 0 and c.get("midia"):
            clipe = c["midia"][0]
            ws = palavras(m, audio(os.path.join(midia, clipe["arquivo"]), dur, clipe.get("inicio", 0)), t)
            esperado += [(n, w, s, i + 1) for n, w, s in ws]
        for l in c.get("legendas", []):
            legendas.append((i + 1, l["t"].replace("*", ""), t + l["de"], t + l["ate"]))
        t += dur
    for trecho in trechos:
        em = trecho["em"] / FPS
        som = audio(os.path.join(midia, vo["arquivo"]), (trecho["ate"] - trecho["de"]) / FPS, trecho["de"] / FPS)
        esperado += [(n, w, s, sum(c <= s for c in cortes)) for n, w, s in palavras(m, som, em)]
    ouvido = palavras(m, audio(final))

    # 1. cobertura da fala
    A = [e[0] for e in esperado]
    B = [o[0] for o in ouvido]
    sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
    casou = sum(b.size for b in sm.get_matching_blocks())
    faltam, sobram = [], []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op in ("delete", "replace"):
            # o Whisper escreve a mesma fala de jeitos diferentes ("amoradora" x "a moradora"): palavra parecida
            # com alguma do trecho correspondente no final (ou colada às vizinhas) conta como ouvida
            trecho = "".join(B[max(0, j1 - 2):j2 + 2])
            vizinhas = set(B[max(0, j1 - 2):j2 + 2])
            for k in range(i1, i2):
                n, w, s, cena = esperado[k]
                if n in trecho or any(difflib.SequenceMatcher(None, n, v).ratio() >= 0.75 for v in vizinhas):
                    casou += 1
                    continue
                perto = min(abs(s - c) for c in cortes[1:]) < 0.5 if len(cortes) > 1 else False
                faltam.append((s, w, cena, perto))
        if op in ("insert", "replace") and (j2 - j1) - (i2 - i1) >= 4:
            sobram.append((ouvido[j1][2], " ".join(o[1] for o in ouvido[j1:j2])))
    cobertura = f"{100 * casou / len(A):.1f}%" if A else "sem fala esperada para comparar"

    # 2. legendas contra o que foi dito na janela da legenda (com folga de 0,6 s)
    erradas = []
    for cena, texto, de, ate in legendas:
        ditas = {o[0] for o in ouvido if de - 0.6 <= o[2] <= ate + 0.6} | {e[0] for e in esperado if de - 0.6 <= e[2] <= ate + 0.6}
        fora = [p for p in texto.split() if norm(p) and norm(p) not in ditas and len(norm(p)) > 2]
        if fora:
            erradas.append((de, cena, texto, fora))

    linhas = [f"# Conferência da fala — {os.path.basename(final)}", "",
              f"Whisper medium no {onde}. Fala esperada: {len(A)} palavras; no vídeo: {len(B)}.", "",
              f"**Cobertura da fala: {cobertura}**. Abaixo de ~94% ou com palavra perto de corte, confira o trecho.", ""]
    linhas.append("## Palavras esperadas que não aparecem no vídeo")
    linhas += [f"- {s:6.2f} s, cena {c}: \"{w}\"" + ("  **(perto de um corte: confira)**" if p else "") for s, w, c, p in faltam] or ["- nenhuma"]
    linhas += ["", "## Trechos do final com fala a mais (possível áudio sobreposto)"]
    linhas += [f"- {s:6.2f} s: \"{txt}\"" for s, txt in sobram] or ["- nenhum"]
    linhas += ["", "## Legendas com palavra que não foi dita no trecho"]
    linhas += [f"- {de:6.2f} s, cena {c}: \"{tx}\" -> confira: {', '.join(f)}" for de, c, tx, f in erradas] or ["- nenhuma"]
    rel = os.path.join(pasta, "saida", "conferencia_fala.md")
    open(rel, "w", encoding="utf-8").write("\n".join(linhas) + "\n")
    print("\n".join(linhas[:6]))
    print(f"faltando: {len(faltam)} ({sum(1 for f in faltam if f[3])} perto de corte) | trechos a mais: {len(sobram)} | legendas a conferir: {len(erradas)}")
    print(f"relatório: {rel}")


if __name__ == "__main__":
    main()
