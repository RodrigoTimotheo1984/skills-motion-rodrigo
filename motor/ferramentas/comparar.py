"""Compara uma imagem gerada ou ampliada por IA com a original e diz se ela pode entrar no vídeo.

Regra da skill: imagem gerada só entra com **similaridade >= 90%** com a original, cor parecida, e o OK da pessoa
depois de ver a comparação lado a lado. Serve para close ampliado do produto, foto refeita em resolução maior,
fundo estendido: o produto tem de continuar sendo o mesmo.

Como mede (na resolução da original, onde as duas podem ser comparadas de forma justa):
  similaridade  SSIM em luminância (forma, textura, posição), de 0 a 100%. Mínimo 90%.
  cor           diferença média de cor (ΔE, CIE76) entre as duas. Até 6 é imperceptível no movimento; acima de 10, reprova.
A gerada é reduzida ao tamanho do recorte da original e alinhada com uma busca pequena de deslocamento e escala.

Uso (da raiz do repositório):
  python motor/ferramentas/comparar.py --original midia/arte/produto.png --recorte 370,1100,240,240 \\
      --gerada trabalho/chocotone_close_4x.png --saida trabalho/comparacao.jpg
  --recorte x,y,largura,altura  região da original que a gerada deveria reproduzir (sem ele: a original inteira)
  --minimo 90                   similaridade mínima em %
  --mascara visivel.png         branco = parte VISÍVEL na original. Só ela conta: o que está escondido na original
                                (atrás de outro produto, fora do quadro) pode ser diferente, porque não existe.
                                Sem máscara, um recorte com transparência usa o próprio alfa como área visível.

Sai com código 0 se aprovada, 3 se reprovada. A folha de saída mostra original, gerada e o mapa do que mudou
(vermelho = diferente): mostre essa folha para a pessoa antes de usar.
Dependências: pillow numpy
"""
import argparse, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def cinza(a):
    return 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]


def media_local(x, r=5):
    # média numa janela (2r+1)^2 por somas acumuladas
    p = np.pad(x, r + 1, mode="edge")
    c = p.cumsum(0).cumsum(1)
    n = 2 * r + 1
    s = c[n:, n:] - c[:-n, n:] - c[n:, :-n] + c[:-n, :-n]
    return s[: x.shape[0], : x.shape[1]] / (n * n)


def ssim_mapa(a, b):
    c1, c2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
    ma, mb = media_local(a), media_local(b)
    va = media_local(a * a) - ma * ma
    vb = media_local(b * b) - mb * mb
    cv = media_local(a * b) - ma * mb
    return ((2 * ma * mb + c1) * (2 * cv + c2)) / ((ma * ma + mb * mb + c1) * (va + vb + c2))


def lab(rgb):
    x = rgb / 255.0
    x = np.where(x > 0.04045, ((x + 0.055) / 1.055) ** 2.4, x / 12.92)
    m = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = x @ m.T / np.array([0.9505, 1.0, 1.089])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--original", required=True)
    ap.add_argument("--gerada", required=True)
    ap.add_argument("--recorte", help="x,y,largura,altura na original")
    ap.add_argument("--minimo", type=float, default=90)
    ap.add_argument("--saida", default="comparacao.jpg")
    ap.add_argument("--mascara", help="PNG/JPG, branco = visível na original (mesmo tamanho da original ou do recorte)")
    a = ap.parse_args()

    orig = Image.open(a.original).convert("RGBA")
    if a.recorte:
        x, y, w, h = (int(v) for v in a.recorte.split(","))
        orig = orig.crop((x, y, x + w, y + h))
    # fundo transparente vira cinza médio nas duas, para não contar como diferença
    fundo = Image.new("RGBA", orig.size, (128, 128, 128, 255))
    o = np.asarray(Image.alpha_composite(fundo, orig).convert("RGB"), dtype=np.float64)
    ger = Image.open(a.gerada).convert("RGBA")
    W, H = orig.size
    if a.mascara:
        mk = Image.open(a.mascara).convert("L")
        if a.recorte and mk.size != (W, H):
            mk = mk.crop((x, y, x + w, y + h))
        vis = np.asarray(mk.resize((W, H)), dtype=np.float64) > 127
    else:
        alfa = np.asarray(orig.getchannel("A"), dtype=np.float64)
        vis = alfa > 127 if (alfa < 250).any() else np.ones((H, W), bool)
    if vis.sum() < 100:
        sys.exit("ERRO: área visível vazia (confira a máscara ou o alfa da original)")

    melhor = None
    for esc in (0.96, 0.98, 1.0, 1.02, 1.04):  # alinhamento: pequena busca de escala e deslocamento
        gw, gh = round(W * esc), round(H * esc)
        g = ger.resize((gw, gh), Image.LANCZOS)
        g = np.asarray(Image.alpha_composite(Image.new("RGBA", g.size, (128, 128, 128, 255)), g).convert("RGB"), dtype=np.float64)
        passo = max(1, round(min(W, H) * 0.01))
        for dy in range(-3 * passo, 3 * passo + 1, passo):
            for dx in range(-3 * passo, 3 * passo + 1, passo):
                cx, cy = (gw - W) // 2 + dx, (gh - H) // 2 + dy
                if cx < 0 or cy < 0 or cx + W > gw or cy + H > gh:
                    if esc != 1.0 or dx or dy:
                        continue
                    cx, cy = 0, 0
                gg = g[cy:cy + H, cx:cx + W]
                if gg.shape[:2] != o.shape[:2]:
                    continue
                m = ssim_mapa(cinza(o), cinza(gg))
                v = float(m[vis].mean())
                if melhor is None or v > melhor[0]:
                    melhor = (v, gg, m)
    if melhor is None:
        sys.exit("ERRO: não deu para alinhar as duas imagens")
    sim, g, mapa = melhor
    de = float(np.linalg.norm(lab(o) - lab(g), axis=-1)[vis].mean())
    sim_pct = max(0.0, sim) * 100
    ok = sim_pct >= a.minimo and de <= 10

    # folha: original | gerada (reduzida) | o que mudou
    alt = 420
    def caixa(arr):
        im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
        return im.resize((max(1, round(im.width * alt / im.height)), alt), Image.LANCZOS)
    dif = np.clip((1 - mapa) * 2, 0, 1) * vis  # o escondido não conta e não fica vermelho
    calor = np.stack([dif * 255, (1 - dif) * 60, (1 - dif) * 60], -1) * 0.6 + o * 0.4
    pain = [caixa(o), caixa(g), caixa(calor)]
    folha = Image.new("RGB", (sum(p.width for p in pain) + 40, alt + 70), (28, 28, 28))
    d = ImageDraw.Draw(folha)
    try:
        fonte = ImageFont.truetype("DejaVuSans.ttf", 20)
    except Exception:
        fonte = ImageFont.load_default()
    xx = 10
    for p, rot in zip(pain, ["original", "gerada (na escala da original)", "o que mudou (vermelho)"]):
        folha.paste(p, (xx, 10))
        d.text((xx, alt + 18), rot, fill=(220, 220, 220), font=fonte)
        xx += p.width + 10
    cor = (120, 220, 120) if ok else (255, 110, 90)
    d.text((10, alt + 42), f"similaridade {sim_pct:.1f}% (mínimo {a.minimo:.0f}%)   cor ΔE {de:.1f}   "
           + ("APROVADA: mostre à pessoa e peça o OK" if ok else "REPROVADA: não use"), fill=cor, font=fonte)
    folha.save(a.saida, quality=90)
    print(f"área comparada (visível na original): {vis.mean() * 100:.0f}%")
    print(f"similaridade: {sim_pct:.1f}%  (mínimo {a.minimo:.0f}%)")
    print(f"cor (ΔE médio): {de:.1f}  (até 6 imperceptível; acima de 10 reprova)")
    print(("APROVADA" if ok else "REPROVADA") + f". Comparação: {a.saida}")
    sys.exit(0 if ok else 3)


if __name__ == "__main__":
    main()
