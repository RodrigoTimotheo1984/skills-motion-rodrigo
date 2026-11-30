#!/usr/bin/env python3
"""Gera ou edita uma imagem com o gerador que estiver disponível. Gere o MÍNIMO possível.

Ordem dos motores (o primeiro que existir):
  1. codex  - CLI do Codex (`codex exec` + skill de imagem embutida, gpt-image). Usa o login do ChatGPT da pessoa:
              sem chave e sem custo por imagem. É o caminho no Mac/PC com Claude Code + Codex instalados.
  2. fal    - fal.ai (uma conta só da skill). Chave em FAL_KEY; na nuvem o proxy injeta a chave para fal.run.
  3. openai - API de imagens da OpenAI. Chave em OPENAI_API_KEY (ou injetada pelo proxy para api.openai.com).
Nenhum disponível: sai com código 3 e a etapa vira pendência avisada (o storyboard sai renderizado, como antes).

Usos:
  storyboard - esboço livre de um quadro do roteiro (barato; não precisa de fidelidade)
  asset      - edição em cima do original (--ref obrigatório): completar parte escondida, ampliar. Depois passe
               o resultado no comparar.py (90% na área visível).

Exemplos:
  python3 motor/ferramentas/gerar_imagem.py --uso storyboard --prompt "..." --ref arte.png --saida q1.png
  python3 motor/ferramentas/gerar_imagem.py --uso asset --ref produto.png --prompt "..." --saida produto_ia.png --motor fal
  --simular mostra motor, modelo e custo estimado sem gerar nada.
"""
import argparse, base64, json, mimetypes, os, shutil, ssl, subprocess, sys, time, urllib.request
from pathlib import Path

# Preços aproximados por imagem em US$ (pesquisa de nov/2026). CONFIRA em fal.ai/models e na página de preços da
# OpenAI antes de gastar; ids e preços mudam. Atualize esta tabela quando conferir.
FAL = {
    "storyboard": ("fal-ai/flux/schnell", 0.003),           # texto -> imagem, rápido e barato
    "storyboard_ref": ("fal-ai/nano-banana/edit", 0.039),   # quando o quadro precisa da arte como referência
    "asset": ("fal-ai/nano-banana/edit", 0.039),            # edição fiel ao original
}
OPENAI = {"storyboard": ("gpt-image-1-mini", "low", 0.005), "asset": ("gpt-image-1-mini", "medium", 0.015)}
TETO = 1.0  # acima disso, só com --confirmar

def ctx():
    for ca in (os.environ.get("SSL_CERT_FILE"), os.environ.get("REQUESTS_CA_BUNDLE"), "/root/.ccr/ca-bundle.crt"):
        if ca and Path(ca).exists():
            return ssl.create_default_context(cafile=ca)
    return ssl.create_default_context()

def data_uri(p):
    return f"data:{mimetypes.guess_type(p)[0] or 'image/png'};base64," + base64.b64encode(Path(p).read_bytes()).decode()

def tem_codex():
    if not shutil.which("codex"):
        return False
    try:  # logado? (`codex login status` sai 0 quando há sessão)
        return subprocess.run(["codex", "login", "status"], capture_output=True, timeout=20).returncode == 0
    except Exception:
        return False

def escolher(pedido):
    if pedido != "auto":
        return pedido
    if tem_codex():
        return "codex"
    if os.environ.get("FAL_KEY") or os.environ.get("MOTION_FAL_PROXY"):
        return "fal"
    if os.environ.get("OPENAI_API_KEY") or os.environ.get("MOTION_OPENAI_PROXY"):
        return "openai"
    return None

def post(url, corpo, cab):
    req = urllib.request.Request(url, data=corpo, headers=cab, method="POST")
    with urllib.request.urlopen(req, context=ctx(), timeout=300) as r:
        return json.loads(r.read())

def baixar(url, saida):
    if url.startswith("data:"):
        Path(saida).write_bytes(base64.b64decode(url.split(",", 1)[1])); return
    with urllib.request.urlopen(url, context=ctx(), timeout=300) as r:
        Path(saida).write_bytes(r.read())

def via_codex(a, saida):
    saida = saida.resolve()
    pedido = (f"Use your built-in image generation skill ($imagegen) to create ONE image and save it exactly to {saida}. "
              f"Size {a.tamanho}, vertical. {a.prompt}")
    if a.ref:
        pedido += " Use the attached image as the visual reference: keep its colors, products, typography and brand exactly."
    ultimo = saida.with_suffix(".codex.txt")
    cmd = ["codex", "exec", "-C", str(saida.parent), "-s", "workspace-write", "--skip-git-repo-check", "-o", str(ultimo)]
    for r in a.ref:
        cmd += ["-i", str(Path(r).resolve())]
    inicio = time.time()
    p = subprocess.run(cmd + [pedido], capture_output=True, text=True, timeout=900)
    if saida.exists() and saida.stat().st_mtime >= inicio:
        return
    # o Codex às vezes salva em ~/.codex/generated_images ou com outro nome: pega a imagem mais nova desta execução
    candidatos = [q for d in (saida.parent, Path.home() / ".codex" / "generated_images") if d.exists()
                  for q in d.rglob("*.png") if q.stat().st_mtime >= inicio and q != saida]
    if not candidatos:
        sys.exit(f"Codex não gerou imagem. Saída:\n{p.stdout[-1500:]}\n{p.stderr[-1500:]}")
    shutil.copy(max(candidatos, key=lambda q: q.stat().st_mtime), saida)

def via_fal(a, saida, modelo):
    corpo = {"prompt": a.prompt, "num_images": 1}
    if a.ref:
        corpo["image_urls"] = [data_uri(r) for r in a.ref]
    else:
        w, h = map(int, a.tamanho.split("x")); corpo["image_size"] = {"width": w, "height": h}
    chave = os.environ.get("FAL_KEY", "chave-ficticia-o-proxy-troca")
    r = post(f"https://fal.run/{modelo}", json.dumps(corpo).encode(), {"Authorization": f"Key {chave}", "Content-Type": "application/json"})
    baixar(r["images"][0]["url"], saida)

def via_openai(a, saida, modelo, qualidade):
    chave = os.environ.get("OPENAI_API_KEY", "sk-ficticia-o-proxy-troca")
    tam = "1024x1536" if a.tamanho.split("x")[1] > a.tamanho.split("x")[0] else "1024x1024"
    if not a.ref:
        r = post("https://api.openai.com/v1/images/generations",
                 json.dumps({"model": modelo, "prompt": a.prompt, "size": tam, "quality": qualidade, "n": 1}).encode(),
                 {"Authorization": f"Bearer {chave}", "Content-Type": "application/json"})
    else:  # multipart para /edits
        lim = "----motion" + str(int(time.time()))
        partes = []
        for k, v in (("model", modelo), ("prompt", a.prompt), ("size", tam), ("quality", qualidade)):
            partes.append(f'--{lim}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
        for rf in a.ref:
            partes.append(f'--{lim}\r\nContent-Disposition: form-data; name="image[]"; filename="{Path(rf).name}"\r\n'
                          f'Content-Type: {mimetypes.guess_type(rf)[0] or "image/png"}\r\n\r\n'.encode() + Path(rf).read_bytes() + b"\r\n")
        corpo = b"".join(partes) + f"--{lim}--\r\n".encode()
        r = post("https://api.openai.com/v1/images/edits", corpo, {"Authorization": f"Bearer {chave}", "Content-Type": f"multipart/form-data; boundary={lim}"})
    Path(saida).write_bytes(base64.b64decode(r["data"][0]["b64_json"]))

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--uso", choices=["storyboard", "asset"], required=True)
    ap.add_argument("--prompt", required=True)
    ap.add_argument("--ref", action="append", default=[], help="imagem de referência (pode repetir)")
    ap.add_argument("--saida", required=True)
    ap.add_argument("--tamanho", default="1080x1920")
    ap.add_argument("--motor", default="auto", choices=["auto", "codex", "fal", "openai"])
    ap.add_argument("--modelo", help="troca o modelo padrão do motor")
    ap.add_argument("--simular", action="store_true")
    ap.add_argument("--confirmar", action="store_true", help=f"necessário acima de US$ {TETO:.2f}")
    ap.add_argument("--custo-acumulado", type=float, default=0.0, help="o que já foi gasto nesta rodada (storyboard_ia.py)")
    a = ap.parse_args()
    if a.uso == "asset" and not a.ref:
        sys.exit("--uso asset exige --ref (a imagem original): asset gerado é edição em cima do original.")
    motor = escolher(a.motor)
    if not motor:
        print("Nenhum gerador disponível (sem Codex logado, sem chave do fal.ai, sem chave da OpenAI).\n"
              "Siga sem gerar: storyboard renderizado (render.mjs --quadros) e avise a pessoa que a geração ficou pendente.")
        sys.exit(3)
    if motor == "codex":
        modelo, custo = "gpt-image (skill do Codex)", 0.0
    elif motor == "fal":
        modelo, custo = FAL["storyboard_ref" if (a.uso == "storyboard" and a.ref) else a.uso]
    else:
        modelo, qualidade, custo = OPENAI[a.uso]
    modelo = a.modelo or modelo
    total = a.custo_acumulado + custo
    print(f"motor: {motor} | modelo: {modelo} | custo estimado: US$ {custo:.3f} (rodada: US$ {total:.3f})")
    if a.simular:
        print(f"prompt: {a.prompt}\nreferências: {a.ref or '-'}\nsaída: {a.saida}"); return
    if total > TETO and not a.confirmar:
        sys.exit(f"Passa do teto de US$ {TETO:.2f}. Avise a pessoa e rode de novo com --confirmar.")
    saida = Path(a.saida); saida.parent.mkdir(parents=True, exist_ok=True)
    if motor == "codex":
        via_codex(a, saida)
    elif motor == "fal":
        via_fal(a, saida, modelo)
    else:
        via_openai(a, saida, modelo, qualidade)
    print(f"ok: {saida}")

if __name__ == "__main__":
    main()
