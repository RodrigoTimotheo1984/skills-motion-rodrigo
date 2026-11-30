"""Prepara os assets de um motion a partir de uma arte (PSD + PNG), depois do importar.py.

Lê as camadas da peça escolhida (camadas_<peça>.json, que o importador grava quando acha o PNG exportado dentro do PSD)
e monta <vídeo>/midia/arte/:
  foto.jpg           a foto/cenário (camada raster que cobre a peça inteira), se houver
  produto.png        o produto já recortado no PSD (camada raster com transparência), se houver
  fundo_limpo.jpg    a foto sem o produto (preenchido só embaixo dele): o produto anda na frente com profundidade
  t_NN_nome@2x.png   cada camada de texto em 2x (Lanczos + nitidez leve): escalar no navegador a partir de 1x amolece
  v_NN_nome.png      cada vetor (logo, ornamento, título desenhado): a versão 4x quando ela bate com a camada
  f_NN_nome.png      formas (barras, caixas), com a cor medida
  estrela.png        o ornamento mais "estrela" da arte (pequeno, quadrado), para os efeitos de luz; troque se quiser outro
  pontos.json        pontos de luz que já existem na foto (pisca-pisca, velas): acendem com a estrela no fecho
  arte.json          o manifesto: papel, arquivo, posição na peça (x, y, largura, altura), texto e fonte de cada camada
e a folha <vídeo>/trabalho/arte_conferencia.jpg com cada asset em tamanho visível, sobre xadrez, com o papel escrito.
ABRA A FOLHA E AUDITE (etapa 2e da skill) antes de usar qualquer asset.

Uso (da raiz):
  python motor/ferramentas/preparar_arte.py --video 2026-12-01_assunto            (escolhe a peça vertical)
  python motor/ferramentas/preparar_arte.py --video 2026-12-01_assunto --peca STR
Dependências: pillow numpy opencv-python-headless
"""
import argparse, json, re, shutil, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parents[2]


def slug(s):
    # só ASCII: nome com acento ("faça", "balcões") vira erro de digitação no CONFIG
    import unicodedata
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return (re.sub(r"[^A-Za-z0-9\-]+", "_", s).strip("_")[:30] or "camada").lower()


def dois_x(src, dst):
    im = Image.open(src).convert("RGBA"); w, h = im.size
    big = im.resize((w * 2, h * 2), Image.LANCZOS)
    r, g, b, a = big.split()
    a = a.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=0))
    Image.merge("RGBA", (r, g, b, a)).save(dst)


def palavras(arte, arq2x, texto, esc_arte=2):
    """Corta uma linha de texto (PNG em 2x) nas palavras, pelos espaços da imagem. Cada palavra mantém a altura da
    linha inteira (alinha sozinha ao remontar). Serve para requebrar uma frase em mais linhas, maiores (a fonte da arte
    muitas vezes só existe como imagem). Fonte itálica cobre os espaços numa projeção reta: testa inclinações e usa
    os maiores vãos (sabendo quantas palavras a frase tem). Devolve [{arquivo, texto, largura, altura}] em px 1x."""
    ditas = (texto or "").split()
    if len(ditas) < 2:
        return None
    im = Image.open(arte / arq2x).convert("RGBA")
    A = np.asarray(im)[..., 3] > 10
    h, w = A.shape
    ys, xs = np.nonzero(A)
    melhor = None
    for ang in (0, 6, 10, 14, 18, 22):
        t = np.tan(np.radians(ang))
        xr = np.round(xs + t * (ys - h / 2)).astype(int)  # endireita o itálico
        off = -xr.min(); xr = xr + off
        col = np.zeros(xr.max() + 1, bool); col[xr] = True
        vaos, x = [], 0
        while x < len(col):
            if not col[x]:
                ini = x
                while x < len(col) and not col[x]: x += 1
                if ini > 0 and x < len(col): vaos.append((x - ini, ini, x))
            else:
                x += 1
        if len(vaos) < len(ditas) - 1:
            continue
        vaos.sort(reverse=True)
        n = len(ditas) - 1
        sep = vaos[n - 1][0] / max(1, vaos[n][0] if len(vaos) > n else 1)  # quanto o menor vão escolhido supera o próximo
        if melhor is None or sep > melhor[0]:
            melhor = (sep, t, off, sorted(v[1] + v[0] // 2 for v in vaos[:n]))
    if not melhor or melhor[0] < 1.25:
        return None  # não deu para separar com segurança: use a linha inteira
    _, t, off, cortes = melhor
    yy, xx = np.mgrid[0:h, 0:w]
    xr = xx + t * (yy - h / 2) + off
    lim = [-1e9] + cortes + [1e9]
    arr = np.asarray(im)
    saida = []
    for n, palavra in enumerate(ditas):
        m = (xr >= lim[n]) & (xr < lim[n + 1])
        pedaco = arr.copy(); pedaco[..., 3] = np.where(m, pedaco[..., 3], 0)
        cols = np.nonzero((pedaco[..., 3] > 10).any(axis=0))[0]
        a, b = max(0, cols.min() - 2), min(w, cols.max() + 3)
        nome = arq2x.replace("@2x.png", f"_W{n + 1}@2x.png")
        Image.fromarray(pedaco[:, a:b]).save(arte / nome)
        saida.append({"arquivo": nome, "texto": palavra, "largura": round((b - a) / esc_arte), "altura": round(h / esc_arte)})
    return saida


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--video", required=True)
    ap.add_argument("--peca", help="nome da peça (ex.: STR, story). Sem ele, usa a peça mais vertical")
    a = ap.parse_args()
    video = Path(a.video) if Path(a.video).exists() else RAIZ / "videos" / a.video
    imp = video / "midia" / "importado"
    arte = video / "midia" / "arte"; arte.mkdir(parents=True, exist_ok=True)
    trab = video / "trabalho"; trab.mkdir(exist_ok=True)

    # acha os PSDs importados e as peças
    candidatos = []
    for cj in imp.rglob("camadas*.json"):
        d = json.loads(cj.read_text(encoding="utf-8"))
        if cj.name == "camadas.json" and d.get("pecas"):
            continue  # o PSD tem peças: usa os camadas_<peça>.json
        nome = cj.stem.replace("camadas_", "") if cj.name != "camadas.json" else cj.parent.name
        W, H = (d["largura"], d["altura"])
        candidatos.append((nome, cj, d, W, H))
    if not candidatos:
        sys.exit("ERRO: nenhum PSD importado. Rode antes: python motor/ferramentas/importar.py --video <pasta> <link ou arquivos>")
    print("peças encontradas: " + ", ".join(f"{c[0]} ({c[3]}x{c[4]})" for c in candidatos))
    if a.peca:
        escolha = [c for c in candidatos if c[0].lower() == a.peca.lower()]
        if not escolha:
            sys.exit(f"ERRO: peça {a.peca} não encontrada. Peças: {', '.join(c[0] for c in candidatos)}")
        nome, cj, d, W, H = escolha[0]
    else:
        # a mais vertical (Reels). Mockup de apresentação horizontal perde para a peça que está dentro dele (objetos/)
        nome, cj, d, W, H = max(candidatos, key=lambda c: c[4] / c[3])
        if H < W:
            print("AVISO: nenhuma peça vertical; o modelo é 1080x1920. Use --peca para escolher e veja a skill (arte horizontal).")
    pasta = cj.parent
    print(f"peça: {nome} ({W}x{H}), camadas de {pasta.name}")
    camadas = d["camadas"]

    def abre(c):
        p = pasta / (c.get("alta") or c["arquivo"])
        return Image.open(p).convert("RGBA")

    manifesto, foto, produto = [], None, None
    (arte / "pontos.json").write_text(json.dumps({"luzes": []}), encoding="utf-8")  # sobrescrito se houver foto e produto
    area = W * H
    # foto: raster que cobre a peça e é opaco; vale a de cima (a última na lista)
    for c in camadas:
        if c["tipo"] in ("pixel", "smartobject") and c["largura"] * c["altura"] >= 0.9 * area:
            im = Image.open(pasta / c["arquivo"]).convert("RGBA")
            if np.asarray(im)[..., 3].mean() > 240:
                foto = c
    # produto: raster com transparência, ocupando de 5% a 85% da peça; o maior. Sombra, brilho e ajuste não contam.
    melhores = []
    for c in camadas:
        if c["tipo"] in ("pixel", "smartobject") and c is not foto and not re.search(r"sombra|shadow|brilho|glow|luz|light|ajuste", c["nome"], re.I):
            im = Image.open(pasta / c["arquivo"]).convert("RGBA")
            if np.asarray(im)[..., 3].max() < 250:
                continue  # camada toda semitransparente: efeito, não produto
            al = np.asarray(im)[..., 3] > 20
            cobre = al.sum() / area
            if 0.05 <= cobre <= 0.85 and al.mean() < 0.95:
                melhores.append((cobre, c))
    if melhores:
        produto = max(melhores, key=lambda m: m[0])[1]

    def coloca(c, im):
        """devolve a camada na tela da peça (W x H), na posição dela (pode sangrar para fora da peça)."""
        if im.size != (c["largura"], c["altura"]):  # a PNG da camada está na escala do PSD
            im = im.resize((c["largura"], c["altura"]), Image.LANCZOS)
        tela = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        # alpha_composite só aceita posição positiva: corta a parte que sangra para fora da peça
        x, y = c["x"], c["y"]
        im = im.crop((max(0, -x), max(0, -y), im.width, im.height))
        tela.alpha_composite(im, (max(0, x), max(0, y)))  # paste(im, pos, im) aplicava a transparência duas vezes
        return tela

    if foto:
        f_img = coloca(foto, Image.open(pasta / foto["arquivo"]).convert("RGBA")).convert("RGB")
        f_img.save(arte / "foto.jpg", quality=93)
        manifesto.append({"papel": "foto", "arquivo": "foto.jpg", "x": 0, "y": 0, "largura": W, "altura": H, "camada": foto["arquivo"]})
    if produto:
        p_img = coloca(produto, Image.open(pasta / produto["arquivo"]).convert("RGBA"))
        p_img.save(arte / "produto.png")
        ys, xs = np.where(np.asarray(p_img)[..., 3] > 20)
        if not len(xs):
            sys.exit(f"ERRO: a camada {produto['nome']} parecia o produto, mas fica fora da peça. Confira a folha do importador.")
        manifesto.append({"papel": "produto", "arquivo": "produto.png", "x": 0, "y": 0, "largura": W, "altura": H,
                          "caixa_do_produto": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], "camada": produto["arquivo"]})
        if foto:
            import cv2
            F = np.asarray(f_img)
            m = (np.asarray(p_img)[..., 3] > 8).astype(np.uint8) * 255
            m = cv2.dilate(m, np.ones((25, 25), np.uint8))
            s = 0.25
            pf = cv2.inpaint(cv2.resize(F[..., ::-1], None, fx=s, fy=s, interpolation=cv2.INTER_AREA), cv2.resize(m, None, fx=s, fy=s), 25, cv2.INPAINT_TELEA)
            pf = cv2.resize(pf, (W, H), interpolation=cv2.INTER_CUBIC)[..., ::-1].astype(np.float32)
            kk = (cv2.GaussianBlur(m, (41, 41), 0).astype(np.float32) / 255)[..., None]
            Image.fromarray((F * (1 - kk) + pf * kk).astype(np.uint8)).save(arte / "fundo_limpo.jpg", quality=93)
            manifesto.append({"papel": "fundo_limpo", "arquivo": "fundo_limpo.jpg", "x": 0, "y": 0, "largura": W, "altura": H})
            # pontos de luz já existentes na foto (claros, pequenos): acendem com a estrela no fecho
            hsv = cv2.cvtColor(F, cv2.COLOR_RGB2HSV)
            q = ((hsv[..., 2] > 235) & (hsv[..., 1] > 40) & (hsv[..., 1] < 160)).astype(np.uint8)
            n, lab, st, cen = cv2.connectedComponentsWithStats(q)
            pts = sorted([[int(cx), int(cy)] for (cx, cy), s_ in zip(cen[1:], st[1:]) if 2 <= s_[cv2.CC_STAT_AREA] <= 120], key=lambda p: p[0])
            (arte / "pontos.json").write_text(json.dumps({"luzes": pts[:40]}), encoding="utf-8")
    else:
        # sem foto/produto separados: a base visual inteira é o cenário (anime com câmera e luz; não recorte à força)
        base = imp / Path(d.get("base", "")).name if d.get("base") else None
        if not (base and base.exists()) and (pasta / "_inteiro.png").exists():
            base = pasta / "_inteiro.png"  # PSD achatado (ou objeto inteligente sem camadas): a imagem inteira
        if base and base.exists():
            Image.open(base).convert("RGB").save(arte / "foto.jpg", quality=93)
            manifesto.append({"papel": "foto", "arquivo": "foto.jpg", "x": 0, "y": 0, "largura": W, "altura": H, "nota": "base visual inteira (sem camada de foto separada)"})

    estrela = None
    for i, c in enumerate(camadas):
        if c in (foto, produto):
            continue
        tipo = c["tipo"]
        if tipo == "type":
            arq = f"t_{i:02d}_{slug(c['nome'])}@2x.png"
            dois_x(pasta / c["arquivo"], arte / arq)
            ent = {"papel": "texto", "arquivo": arq, "x": c["x"], "y": c["y"], "largura": c["largura"], "altura": c["altura"],
                   "texto": c.get("texto"), "fontes": c.get("fontes"), "escala_arquivo": 2}
            # texto de várias linhas: separa cada linha (listas de itens entram uma linha por vez)
            linhas_txt = [t for t in (c.get("texto") or "").split("\n") if t.strip()]
            if len(linhas_txt) > 1:
                im1 = Image.open(pasta / c["arquivo"]).convert("RGBA")
                esc = im1.height / max(1, c["altura"])
                cheio = list(np.asarray(im1)[..., 3].max(axis=1) > 10) + [False]
                faixas, ini = [], None
                for yy, v in enumerate(cheio):
                    if v and ini is None: ini = yy
                    if not v and ini is not None: faixas.append((ini, yy)); ini = None
                if len(faixas) == len(linhas_txt):
                    ent["linhas"] = []
                    for n_, ((y0, y1), t) in enumerate(zip(faixas, linhas_txt), 1):
                        corte = im1.crop((0, max(0, y0 - 2), im1.width, min(im1.height, y1 + 2)))
                        bx = corte.getbbox(); corte = corte.crop(bx)
                        nome_l = f"t_{i:02d}_{slug(c['nome'])}_L{n_}"
                        corte.save(trab / f"_{nome_l}.png"); dois_x(trab / f"_{nome_l}.png", arte / f"{nome_l}@2x.png"); (trab / f"_{nome_l}.png").unlink()
                        ent["linhas"].append({"arquivo": f"{nome_l}@2x.png", "texto": t, "x": c["x"] + round(bx[0] / esc), "y": c["y"] + round((max(0, y0 - 2) + bx[1]) / esc),
                                              "largura": round(corte.width / esc), "altura": round(corte.height / esc),
                                              "palavras": palavras(arte, f"{nome_l}@2x.png", t)})
                else:
                    ent["linhas_nota"] = f"{len(linhas_txt)} linhas no texto, {len(faixas)} faixas na imagem (linhas encostadas): use a camada inteira"
            if len(linhas_txt) == 1:
                ent["palavras"] = palavras(arte, arq, linhas_txt[0])
            manifesto.append(ent)
        elif tipo == "vetor":
            arq = f"v_{i:02d}_{slug(c['nome'])}.png"
            shutil.copy(pasta / (c.get("alta") or c["arquivo"]), arte / arq)
            ent = {"papel": "vetor", "arquivo": arq, "x": c["x"], "y": c["y"], "largura": c["largura"], "altura": c["altura"],
                   "alta": bool(c.get("alta"))}
            manifesto.append(ent)
            quadrado = 0.75 < c["largura"] / max(1, c["altura"]) < 1.33
            if quadrado and 40 <= c["largura"] <= 400 and (estrela is None or c["largura"] > estrela["largura"]):
                estrela = ent
        elif tipo in ("shape", "gradientfill", "solidcolorfill"):
            arq = f"f_{i:02d}_{slug(c['nome'])}.png"
            im = Image.open(pasta / c["arquivo"]).convert("RGBA"); im.save(arte / arq)
            px = np.asarray(im); op = px[px[..., 3] > 200]
            cor = "#%02X%02X%02X" % tuple(op[:, :3].mean(0).astype(int)) if len(op) else None
            manifesto.append({"papel": "forma", "arquivo": arq, "x": c["x"], "y": c["y"], "largura": c["largura"], "altura": c["altura"], "cor": cor})
        else:
            arq = f"r_{i:02d}_{slug(c['nome'])}.png"
            shutil.copy(pasta / c["arquivo"], arte / arq)
            manifesto.append({"papel": "raster", "arquivo": arq, "x": c["x"], "y": c["y"], "largura": c["largura"], "altura": c["altura"]})
    if estrela:
        shutil.copy(arte / estrela["arquivo"], arte / "estrela.png")
        estrela["tambem_como"] = "estrela.png"

    if not camadas:
        print("AVISO: arte achatada (sem camadas): não há textos, logo nem produto separados. Veja na skill \"Arte achatada\": "
              "peça o PSD em camadas ou recorte só o que for idêntico à arte e audite em tamanho real.")
    if not manifesto:
        sys.exit("ERRO: nada para preparar nesta peça. Confira trabalho/inventario.jpg e escolha outra com --peca.")
    (arte / "arte.json").write_text(json.dumps({"peca": nome, "largura": W, "altura": H, "base": d.get("base"), "camadas": manifesto},
                                               ensure_ascii=False, indent=1), encoding="utf-8")

    # folha de conferência
    cel, col = 260, 5
    itens = [m for m in manifesto]
    linhas = (len(itens) + col - 1) // col
    folha = Image.new("RGB", (col * cel, linhas * (cel + 46)), (30, 30, 30)); dr = ImageDraw.Draw(folha)
    try:
        fonte = ImageFont.truetype("DejaVuSans.ttf", 14)
    except Exception:
        fonte = ImageFont.load_default()
    for j, m in enumerate(itens):
        x0, y0 = (j % col) * cel, (j // col) * (cel + 46)
        for u in range(0, cel, 16):
            for v in range(0, cel, 16):
                if (u + v) // 16 % 2:
                    dr.rectangle([x0 + u, y0 + v, x0 + u + 15, y0 + v + 15], fill=(55, 55, 55))
        im = Image.open(arte / m["arquivo"]).convert("RGBA"); im.thumbnail((cel - 10, cel - 10))
        folha.paste(im, (x0 + (cel - im.width) // 2, y0 + (cel - im.height) // 2), im)
        rot = f"{m['papel']}: {m['arquivo'][:26]}"
        dr.text((x0 + 4, y0 + cel + 2), rot, fill=(240, 240, 240), font=fonte)
        extra = (m.get("texto") or "").replace("\n", " ")[:30] if m["papel"] == "texto" else f"{m['largura']}x{m['altura']}" + (" (alta)" if m.get("alta") else "")
        dr.text((x0 + 4, y0 + cel + 20), extra, fill=(170, 170, 170), font=fonte)
    folha.save(trab / "arte_conferencia.jpg", quality=88)
    print(f"foto: {'sim' if foto else 'não'} | produto recortado: {'sim' if produto else 'não'} | textos: {sum(m['papel']=='texto' for m in manifesto)}"
          f" | vetores: {sum(m['papel']=='vetor' for m in manifesto)} | estrela: {estrela['arquivo'] if estrela else 'nenhuma (escolha um ornamento e copie como estrela.png)'}")
    print(f"manifesto: {arte / 'arte.json'}")
    print(f"folha:     {trab / 'arte_conferencia.jpg'}   <- abra e audite antes de usar")


if __name__ == "__main__":
    main()
