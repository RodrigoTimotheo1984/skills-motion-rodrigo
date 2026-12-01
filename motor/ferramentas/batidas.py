"""Mede a música: batidas, tempos fortes e picos, já em quadros do vídeo.

    python motor/ferramentas/batidas.py --video <pasta> --audio <faixa> [--inicio 131] [--fps 30]

--audio: arquivo dentro de midia/ (ex.: audio/trilha.wav) ou caminho completo.
--inicio: quadros pulados da música, o mesmo valor de "trilha.inicio" no video.json (padrão 0).

Grava <vídeo>/trabalho/batidas.json:
  bpm        andamento medido
  segundos   { batidas, fortes, picos } no tempo da faixa
  quadros    { batidas, fortes, picos } no tempo do vídeo (já descontado o --inicio)

Como usar: troca de elemento na BATIDA, momento grande (corte de cena, logo, número) no tempo FORTE,
efeito sonoro e soco de zoom no PICO. O "forte" é estimado como uma batida a cada quatro, começando
pela batida mais forte entre as quatro primeiras; confira ouvindo quando o corte principal depender dele.

Precisa de numpy e librosa (pip install numpy librosa soundfile).
"""
import argparse
import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]


def sair(msg):
    print("ERRO: " + msg, file=sys.stderr)
    sys.exit(1)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--video", required=True)
    p.add_argument("--audio", required=True)
    p.add_argument("--inicio", type=int, default=0, help="quadros pulados da faixa (trilha.inicio)")
    p.add_argument("--fps", type=int, default=30)
    a = p.parse_args()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    video = Path(a.video) if Path(a.video).exists() else RAIZ / "videos" / a.video
    if not video.exists():
        sair(f"pasta do vídeo não encontrada: {video}")
    faixa = Path(a.audio)
    if not faixa.exists():
        faixa = video / "midia" / a.audio
    if not faixa.exists():
        sair(f"faixa não encontrada: {a.audio}")

    try:
        import numpy as np
        import librosa
    except ImportError:
        sair("faltam numpy e librosa: python -m pip install numpy librosa soundfile")

    y, sr = librosa.load(str(faixa), sr=None, mono=True)
    tempo, quadros_b = librosa.beat.beat_track(y=y, sr=sr, units="frames")
    batidas = librosa.frames_to_time(quadros_b, sr=sr)

    forca = librosa.onset.onset_strength(y=y, sr=sr)
    picos_q = librosa.util.peak_pick(forca, pre_max=3, post_max=3, pre_avg=3, post_avg=5, delta=0.5, wait=10)
    picos = librosa.frames_to_time(picos_q, sr=sr)

    # Tempo forte: escolhe a fase (0 a 3) cujas batidas têm mais volume (RMS, que pesa o grave do bumbo).
    fortes = batidas[::4]
    if len(batidas) >= 8:
        rms = librosa.feature.rms(y=y)[0]
        vol = np.array([rms[max(0, q - 1):q + 3].max() for q in np.clip(quadros_b, 0, len(rms) - 1)])
        energia = [float(vol[f::4].mean()) for f in range(4)]
        fortes = batidas[int(np.argmax(energia))::4]

    desloc = a.inicio / a.fps

    def em_quadros(lista):
        return [int(round((s - desloc) * a.fps)) for s in lista if s - desloc >= 0]

    saida = {
        "faixa": str(faixa),
        "bpm": round(float(np.atleast_1d(tempo)[0]), 1),
        "fps": a.fps,
        "inicio": a.inicio,
        "segundos": {
            "batidas": [round(float(s), 3) for s in batidas],
            "fortes": [round(float(s), 3) for s in fortes],
            "picos": [round(float(s), 3) for s in picos],
        },
        "quadros": {"batidas": em_quadros(batidas), "fortes": em_quadros(fortes), "picos": em_quadros(picos)},
    }
    destino = video / "trabalho" / "batidas.json"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(json.dumps(saida, indent=1), encoding="utf-8")
    q = saida["quadros"]
    print(f"{faixa.name}: {saida['bpm']} BPM, {len(q['batidas'])} batidas, {len(q['fortes'])} fortes, {len(q['picos'])} picos")
    print(f"primeiros fortes (quadros do vídeo): {q['fortes'][:8]}")
    print(f"gravado em {destino}")


if __name__ == "__main__":
    main()
