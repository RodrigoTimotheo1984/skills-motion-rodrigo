#!/usr/bin/env python3
"""Storyboard livre gerado por IA, a partir do roteiro e da arte (PNG). Vem antes de qualquer código de cena:
a pessoa aprova a ideia visual barata antes de gastar tempo executando.

Entrada: videos/<video>/trabalho/roteiro.json
  {
    "estilo": "foto de produto, luz quente de Natal, profundidade, bokeh dourado",   # vale para todos os quadros
    "planos": [ {"tempo": "0-0,7 s", "descricao": "estrela da arte estoura no escuro", "texto": ""}, ... ]
  }
Saída: trabalho/storyboard_ia/q01.png ... e trabalho/storyboard_ia.jpg (lado a lado, com tempo e descrição).

  python3 motor/ferramentas/storyboard_ia.py --video 2026-11-30_chocotone [--com-ref] [--motor auto] [--simular]
--com-ref manda a arte como referência em cada quadro (mais fiel, mais caro no fal.ai). Sem gerador disponível, sai
com código 3: siga com o storyboard renderizado e avise.
"""
import argparse, json, re, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parents[2]

def fonte(t):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf", "C:/Windows/Fonts/arial.ttf"):
        if Path(f).exists():
            return ImageFont.truetype(f, t)
    return ImageFont.load_default()

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--video", required=True)
    ap.add_argument("--arte", help="PNG da peça (padrão: o maior PNG em midia/arte ou entrada/)")
    ap.add_argument("--com-ref", action="store_true")
    ap.add_argument("--motor", default="auto")
    ap.add_argument("--simular", action="store_true")
    ap.add_argument("--confirmar", action="store_true")
    a = ap.parse_args()
    v = RAIZ / "videos" / a.video
    rot = json.loads((v / "trabalho" / "roteiro.json").read_text())
    arte = Path(a.arte) if a.arte else None
    if a.com_ref and not arte:
        pngs = sorted([p for d in ("entrada", "midia/arte") for p in (v / d).glob("*.png")], key=lambda p: p.stat().st_size)
        arte = pngs[-1] if pngs else None
    out = v / "trabalho" / "storyboard_ia"; out.mkdir(parents=True, exist_ok=True)
    gasto, feitos = 0.0, []
    for i, pl in enumerate(rot["planos"], 1):
        prompt = (f"Vertical 9:16 storyboard frame for a short social media motion video. {rot.get('estilo', '')}. "
                  f"Shot: {pl['descricao']}." + (f" On-screen text (Portuguese): \"{pl['texto']}\"." if pl.get("texto") else "")
                  + " Cinematic, clean composition, no extra logos or products beyond the reference.")
        saida = out / f"q{i:02d}.png"
        cmd = [sys.executable, str(Path(__file__).with_name("gerar_imagem.py")), "--uso", "storyboard", "--prompt", prompt,
               "--saida", str(saida), "--tamanho", "768x1344", "--motor", a.motor, "--custo-acumulado", f"{gasto:.4f}"]
        if a.com_ref and arte:
            cmd += ["--ref", str(arte)]
        if a.simular: cmd.append("--simular")
        if a.confirmar: cmd.append("--confirmar")
        p = subprocess.run(cmd, capture_output=True, text=True)
        print(p.stdout.strip() or p.stderr.strip())
        if p.returncode == 3:
            sys.exit(3)
        if p.returncode:
            sys.exit(f"quadro {i} falhou:\n{p.stderr[-1500:]}")
        m = re.search(r"custo estimado: US\$ ([\d.]+)", p.stdout)
        gasto += float(m.group(1)) if m else 0
        if saida.exists():
            feitos.append((saida, pl))
    print(f"custo estimado total: US$ {gasto:.3f}")
    if a.simular or not feitos:
        return
    W, H, faixa = 360, 640, 130
    folha = Image.new("RGB", (W * len(feitos), H + faixa), "#111")
    d = ImageDraw.Draw(folha)
    for j, (img, pl) in enumerate(feitos):
        folha.paste(Image.open(img).convert("RGB").resize((W, H)), (j * W, 0))
        d.text((j * W + 10, H + 8), pl.get("tempo", ""), font=fonte(20), fill="#F3D59B")
        linhas, l = [], ""
        for w in pl["descricao"].split():
            if len(l) + len(w) > 32: linhas.append(l); l = w
            else: l = (l + " " + w).strip()
        linhas.append(l)
        d.multiline_text((j * W + 10, H + 36), "\n".join(linhas[:4]), font=fonte(16), fill="#ddd", spacing=4)
    folha.save(v / "trabalho" / "storyboard_ia.jpg", quality=88)
    print(f"storyboard IA: {v / 'trabalho' / 'storyboard_ia.jpg'}")

if __name__ == "__main__":
    main()
