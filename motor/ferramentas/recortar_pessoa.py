"""Separa a pessoa do fundo num clipe e gera a camada da frente com transparência.

Saída: <vídeo>/midia/recorte/<nome>_frente.webm (VP9 com alfa, sem som), mesmo tamanho e duração do clipe.
Com ela dá para pôr texto ATRÁS de quem fala: o clipe original, depois o texto, depois a frente, em três camadas.

Modelo: MODNet (retrato de pessoa) em ONNX: https://huggingface.co/Xenova/modnet (arquivo onnx/model.onnx).
Baixe uma vez e aponte a variável MOTION_MODNET para o arquivo. Roda no onnxruntime do Python
principal (processador; ~2 a 4 quadros por segundo). Funciona melhor com uma pessoa em plano médio ou fechado.
Alternativa só em Node: @remotion/video-matting (em alguns Windows trava com erro nativo; aí use este script).

Uso: python motor/ferramentas/recortar_pessoa.py --video <pasta> clips/S08.mp4 [clips/...]
     --suave 0.5   mistura com o quadro anterior para o contorno não tremer (0 = desliga)
"""
import argparse, os, shutil, subprocess, sys, time
import numpy as np
import onnxruntime as ort

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FF = next((p for p in [os.path.join(RAIZ, "motor", "bin", "ffmpeg.exe")] if os.path.exists(p)), shutil.which("ffmpeg") or "ffmpeg")
FP = next((p for p in [os.path.join(RAIZ, "motor", "bin", "ffprobe.exe")] if os.path.exists(p)), shutil.which("ffprobe") or "ffprobe")
MODELO = os.environ.get("MOTION_MODNET", os.path.join(RAIZ, "modelos", "modnet", "model.onnx"))


def medir(src):
    out = subprocess.run([FP, "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate",
                          "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip().split(",")
    n, d = out[2].split("/")
    return int(out[0]), int(out[1]), float(n) / float(d)


def recortar(sess, src, dst, suave):
    w, h, fps = medir(src)
    # lado menor 512, múltiplo de 32 (como o pré-processamento do modelo)
    if w <= h:
        mw, mh = 512, int(round(h * 512 / w / 32) * 32)
    else:
        mh, mw = 512, int(round(w * 512 / h / 32) * 32)
    le = subprocess.Popen([FF, "-v", "error", "-i", src, "-vf", f"scale={mw}:{mh}:flags=bicubic", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                          stdout=subprocess.PIPE)
    escreve = subprocess.Popen([
        FF, "-v", "error", "-y", "-i", src,
        "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{mw}x{mh}", "-r", f"{fps}", "-i", "-",
        "-filter_complex", f"[1:v]scale={w}:{h}:flags=bicubic,format=gray[m];[0:v]format=yuva420p[v];[v][m]alphamerge,format=yuva420p",
        "-an", "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "24", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4",
        "-auto-alt-ref", "0", dst], stdin=subprocess.PIPE)
    tam = mw * mh * 3
    anterior = None
    n = 0
    while True:
        buf = le.stdout.read(tam)
        if len(buf) < tam:
            break
        img = np.frombuffer(buf, np.uint8).reshape(mh, mw, 3).astype(np.float32)
        x = ((img / 255.0 - 0.5) / 0.5).transpose(2, 0, 1)[None]
        m = sess.run(None, {"input": x})[0][0, 0]
        if suave and anterior is not None:
            m = suave * anterior + (1 - suave) * m
        anterior = m
        escreve.stdin.write((np.clip(m, 0, 1) * 255).astype(np.uint8).tobytes())
        n += 1
    escreve.stdin.close()
    le.wait()
    if escreve.wait():
        sys.exit(f"ffmpeg falhou ao gravar {dst}")
    return n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--suave", type=float, default=0.5)
    ap.add_argument("clips", nargs="+")
    a = ap.parse_args()
    pasta = a.video if os.path.isabs(a.video) else os.path.join(RAIZ, "videos", a.video)
    destino = os.path.join(pasta, "midia", "recorte")
    os.makedirs(destino, exist_ok=True)
    opc = ort.SessionOptions()
    opc.intra_op_num_threads = os.cpu_count() or 8
    sess = ort.InferenceSession(MODELO, opc, providers=["CPUExecutionProvider"])
    for rel in a.clips:
        src = os.path.join(pasta, "midia", rel)
        if not os.path.exists(src):
            sys.exit(f"não achei {src}")
        nome = os.path.splitext(os.path.basename(rel))[0]
        dst = os.path.join(destino, f"{nome}_frente.webm")
        t0 = time.time()
        n = recortar(sess, src, dst, a.suave)
        print(f"{nome}: {n} quadros em {time.time() - t0:.1f} s -> midia/recorte/{nome}_frente.webm", flush=True)


if __name__ == "__main__":
    main()
