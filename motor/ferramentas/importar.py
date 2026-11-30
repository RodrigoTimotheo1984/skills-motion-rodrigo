"""Importa QUALQUER material para um vídeo: link do Drive, pasta, arquivo solto ou ZIP.

Baixa (se for link), descompacta, abre cada arquivo pelo tipo e deixa tudo pronto para o motor:
  <vídeo>/entrada/                 onde o link baixado cai. Depois de extraído, o original é APAGADO (um PSD de
                                   300 MB vira ~16 MB de PNG); só vídeo fica, porque converter.mjs corta a partir dele
  <vídeo>/midia/importado/<nome>/  PNG, páginas, camadas, áudio WAV, fontes, textos extraídos
  <vídeo>/trabalho/inventario.md   o que é cada arquivo, tamanho antes -> depois, o que saiu dele e como usar
                                   (acumula entre importações; o registro fica em trabalho/inventario.json)
  <vídeo>/trabalho/inventario.jpg  folha com a miniatura de tudo: OLHE antes de criar

Formatos:
  imagem      png jpg jpeg webp gif bmp tif tiff ico tga        -> PNG (GIF animado -> MP4 também)
  foto celular heic heif avif                                     -> PNG (precisa pillow-heif)
  foto RAW    cr2 cr3 nef arw dng orf rw2 raf                     -> PNG (precisa rawpy)
  Photoshop   psd psb                                             -> PNG inteiro + uma PNG por camada com posição (camadas.json)
  Illustrator ai                                                  -> PNG por prancheta (o .ai salvo com "compatível com PDF", o padrão)
  PDF         pdf                                                 -> PNG por página + texto + imagens embutidas
  vetor       svg                                                 -> PNG (e o SVG original serve direto no Remotion)
  EPS/PS      eps ps                                              -> PNG (precisa Ghostscript)
  vídeo       mp4 mov m4v mkv avi webm mxf mts m2ts 3gp wmv flv   -> tira de quadros (converta os planos com converter.mjs)
  áudio       wav mp3 m4a aac ogg opus flac wma aiff aif          -> WAV 48 kHz
  documento   docx pptx xlsx odt odp ods                          -> texto + imagens embutidas
  texto       txt md csv srt vtt json                             -> copiado; JSON de Lottie é marcado como animação
  fonte       ttf otf woff woff2                                  -> copiada para midia/importado/fontes (use com @remotion/fonts)
  compactado  zip (7z e rar precisam de py7zr / rarfile)          -> descompacta e importa o conteúdo
  sem leitura indd cdr fig sketch aep prproj xd afdesign          -> listado; peça um PDF ou PNG exportado (cdr: tenta a miniatura)

Links: Google Drive (arquivo ou pasta pública: gdown lista, drive.usercontent.google.com baixa), Dropbox (?dl=1), YouTube/Instagram/Vimeo (yt-dlp), link direto.

Uso (da raiz do repositório):
  python motor/ferramentas/importar.py --video 2026-01-15_assunto "https://drive.google.com/drive/folders/..."
  python motor/ferramentas/importar.py --video 2026-01-15_assunto "C:/material/campanha.zip" "C:/material/logo.ai"
  Sem fonte, importa o que já estiver em <vídeo>/entrada/.

Saída com código 2 quando um editável (PSD, AI, PDF, SVG, EPS, Office, InDesign...) não abriu: o agente
deve PARAR e avisar a pessoa, sem trocar por PNG achatado. Não há limite de tamanho (PSD de 31 MB: 3,5 s).
Anexo de chat costuma ter limite de tamanho; por isso, material grande vai por link do Drive.

Dependências: pip install pillow pymupdf psd-tools pillow-heif gdown   (opcionais: rawpy py7zr rarfile yt-dlp)
Precisa de ffmpeg/ffprobe (motor/bin ou PATH).
"""
import argparse, json, os, re, shutil, subprocess, sys, urllib.error, urllib.parse, urllib.request, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

from PIL import Image, ImageDraw, ImageFont, ImageOps

try:
    import pymupdf as fitz
except ImportError:
    try:
        import fitz
    except ImportError:
        fitz = None
for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8")
    except Exception:
        pass

RAIZ = Path(__file__).resolve().parents[2]
VIDEOS = RAIZ / "videos"
Image.MAX_IMAGE_PIXELS = None

def achar(nome):
    local = RAIZ / "motor" / "bin" / (nome + (".exe" if os.name == "nt" else ""))
    return str(local) if local.exists() else (shutil.which(nome) or nome)

FF, FP = achar("ffmpeg"), achar("ffprobe")

EXT = {
    "imagem": "png jpg jpeg jfif webp gif bmp tif tiff ico tga",
    "heic": "heic heif avif",
    "raw": "cr2 cr3 nef arw dng orf rw2 raf",
    "psd": "psd psb",
    "ai": "ai",
    "pdf": "pdf",
    "svg": "svg",
    "eps": "eps ps",
    "video": "mp4 mov m4v mkv avi webm mxf mts m2ts 3gp wmv flv mpg mpeg",
    "audio": "wav mp3 m4a aac ogg opus flac wma aiff aif",
    "office": "docx pptx xlsx odt odp ods",
    "texto": "txt md csv srt vtt json",
    "fonte": "ttf otf woff woff2",
    "zip": "zip 7z rar",
    "sem": "indd idml cdr fig sketch aep prproj xd afdesign afphoto kra xcf blend c4d",
}
TIPO = {e: t for t, es in EXT.items() for e in es.split()}
MAX_LADO = 3840  # imagens maiores são reduzidas para este lado maior (o motor trabalha em 1080x1920)


def slug(s):
    s = re.sub(r"[^\w\-]+", "_", Path(s).stem, flags=re.U).strip("_")
    return s[:60] or "arquivo"


def rodar(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", **kw)


def salvar_png(im, destino):
    im = ImageOps.exif_transpose(im) if hasattr(im, "getexif") else im
    if im.mode not in ("RGB", "RGBA"):
        im = im.convert("RGBA" if "A" in im.getbands() or im.mode in ("P", "LA") else "RGB")
    if max(im.size) > MAX_LADO:
        im.thumbnail((MAX_LADO, MAX_LADO), Image.LANCZOS)
    destino.parent.mkdir(parents=True, exist_ok=True)
    im.save(destino, optimize=True)
    return destino


# ---------- baixar ----------

def baixar(url, entrada):
    entrada.mkdir(parents=True, exist_ok=True)
    antes = set(entrada.rglob("*"))
    host = urllib.parse.urlparse(url).netloc.lower()
    if "drive.google.com" in host or "docs.google.com" in host:
        import gdown
        if "/folders/" in url:
            # gdown só LISTA a pasta: o download dele passa por doc-XX-XX-docs.googleusercontent.com, nome que muda a
            # cada arquivo e costuma estar bloqueado em rede filtrada. Cada arquivo baixa pelo drive.usercontent.google.com.
            try:
                lista = gdown.download_folder(url, output=str(entrada) + os.sep, quiet=True, skip_download=True)
            except Exception as e:
                rede_drive(url, e)
            if not lista:
                sys.exit(f"ERRO: a pasta {url} está vazia ou não é pública ('qualquer pessoa com o link').")
            for item in lista:
                baixar_drive(item.id, entrada / item.path)
        elif re.search(r"/file/d/([\w-]+)|[?&]id=([\w-]+)", url):
            m = re.search(r"/file/d/([\w-]+)|[?&]id=([\w-]+)", url)
            baixar_drive(m.group(1) or m.group(2), entrada)
        elif "docs.google.com" in host and re.search(r"/(document|presentation|spreadsheets)/d/", url):
            tipo = re.search(r"/(document|presentation|spreadsheets)/d/([\w-]+)", url)
            fmt = {"document": "docx", "presentation": "pptx", "spreadsheets": "xlsx"}[tipo.group(1)]
            exp = f"https://docs.google.com/{tipo.group(1)}/d/{tipo.group(2)}/export?format={fmt}"
            gdown.download(exp, output=str(entrada / f"{tipo.group(2)}.{fmt}"), quiet=False)
        else:
            gdown.download(url, output=str(entrada) + os.sep, quiet=False, fuzzy=True)
    elif "dropbox.com" in host:
        u = re.sub(r"([?&])dl=0", r"\1dl=1", url)
        u = u if "dl=1" in u else u + ("&" if "?" in u else "?") + "dl=1"
        direto(u, entrada)
    elif any(h in host for h in ("youtube.com", "youtu.be", "instagram.com", "vimeo.com", "tiktok.com", "facebook.com", "x.com", "twitter.com")):
        r = rodar([sys.executable, "-m", "yt_dlp", "-o", str(entrada / "%(title).80s.%(ext)s"), url])
        if r.returncode:
            sys.exit(f"ERRO: yt-dlp falhou ({r.stderr.strip()[-400:]}). Instale com: pip install yt-dlp")
    else:
        direto(url, entrada)
    novos = [p for p in set(entrada.rglob("*")) - antes if p.is_file()]
    if not novos:
        sys.exit(f"ERRO: nada foi baixado de {url}. O link é público ('qualquer pessoa com o link')? "
                 "Na nuvem, o domínio está liberado na internet do agente?")
    print(f"baixados {len(novos)} arquivo(s) de {url}")


DRIVE_HOSTS = "drive.google.com, drive.usercontent.google.com"


def rede_drive(url, e):
    sys.exit(f"ERRO: não deu para acessar o Google Drive ({type(e).__name__}: {str(e)[-300:]}).\n"
             f"Confira se o link é público ('qualquer pessoa com o link'). Na nuvem, libere na rede do ambiente: {DRIVE_HOSTS}.")


def baixar_drive(id_, destino):
    """Baixa um arquivo do Drive por drive.usercontent.google.com (confirm=t pula o aviso de 'arquivo grande demais
    para verificar vírus'). destino: caminho do arquivo, ou uma pasta (o nome vem do cabeçalho)."""
    url = f"https://drive.usercontent.google.com/download?id={id_}&export=download&confirm=t"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            if "text/html" in r.headers.get("Content-Type", ""):
                sys.exit(f"ERRO: o Drive devolveu uma página em vez do arquivo {id_}: ele não é público ou passou da cota de downloads.")
            if destino.is_dir():
                m = re.search(r"filename\*?=(?:UTF-8'')?\"?([^\";]+)", r.headers.get("Content-Disposition", ""))
                destino = destino / (urllib.parse.unquote(m.group(1)) if m else id_)
            destino.parent.mkdir(parents=True, exist_ok=True)
            total = int(r.headers.get("Content-Length") or 0)
            print(f"baixando {destino.name}" + (f" ({total / 1048576:.1f} MB)" if total else ""), flush=True)
            with open(destino, "wb") as f:
                shutil.copyfileobj(r, f, 1 << 20)
    except (urllib.error.URLError, OSError) as e:
        rede_drive(url, e)
    if total and destino.stat().st_size != total:
        sys.exit(f"ERRO: {destino.name} veio incompleto ({destino.stat().st_size} de {total} bytes). Rode de novo.")


def direto(url, entrada):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=120) as r:
        nome = None
        cd = r.headers.get("Content-Disposition", "")
        m = re.search(r"filename\*?=(?:UTF-8'')?\"?([^\";]+)", cd)
        if m:
            nome = urllib.parse.unquote(m.group(1))
        nome = nome or Path(urllib.parse.urlparse(url).path).name or "download"
        with open(entrada / nome, "wb") as f:
            shutil.copyfileobj(r, f)


# ---------- abrir cada tipo ----------

def imp_imagem(arq, saida, nota):
    im = Image.open(arq)
    n = getattr(im, "n_frames", 1)
    png = salvar_png(im.copy(), saida / f"{slug(arq)}.png")
    nota["saidas"].append(png)
    nota["info"] = f"{im.size[0]}x{im.size[1]} {im.mode}"
    if n > 1:  # GIF/WebP animado vira vídeo
        mp4 = saida / f"{slug(arq)}.mp4"
        r = rodar([FF, "-v", "error", "-y", "-i", str(arq), "-movflags", "+faststart", "-pix_fmt", "yuv420p",
                   "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", str(mp4)])
        if not r.returncode:
            nota["saidas"].append(mp4)
            nota["info"] += f", animado ({n} quadros) -> MP4"


def imp_heic(arq, saida, nota):
    try:
        import pillow_heif
        pillow_heif.register_heif_opener()
    except ImportError:
        return falta(nota, "pip install pillow-heif")
    imp_imagem(arq, saida, nota)


def imp_raw(arq, saida, nota):
    try:
        import rawpy
    except ImportError:
        return falta(nota, "pip install rawpy")
    with rawpy.imread(str(arq)) as raw:
        rgb = raw.postprocess(use_camera_wb=True)
    nota["saidas"].append(salvar_png(Image.fromarray(rgb), saida / f"{slug(arq)}.png"))


def vetor_dentro(dados, nivel=0):
    """Devolve o PDF/AI de um objeto inteligente. Às vezes o vetor está dentro de um PSB (objeto dentro de objeto)."""
    if dados[:5] == b"%PDF-":
        return dados
    if dados[:4] == b"8BPS" and nivel < 4:
        import io
        from psd_tools import PSDImage
        for l in PSDImage.open(io.BytesIO(dados)).descendants():
            if l.kind == "smartobject":
                achado = vetor_dentro(l.smart_object.data, nivel + 1)
                if achado:
                    return achado
    return None


def imp_psd(arq, saida, nota, nivel=0):
    try:
        from psd_tools import PSDImage
    except ImportError:
        return falta(nota, "pip install psd-tools")
    psd = PSDImage.open(arq)
    base = saida / slug(arq)
    nota["pasta"] = base
    inteiro = psd.composite()
    if inteiro is None:
        inteiro = psd.topil()
    nota["saidas"].append(salvar_png(inteiro, base / "_inteiro.png"))
    camadas, i = [], 0
    for camada in psd.descendants():
        if camada.is_group() or not camada.is_visible() or camada.width == 0 or camada.height == 0:
            continue
        try:
            im = camada.composite()
        except Exception:
            im = None
        if im is None:
            continue
        i += 1
        nome = f"{i:02d}_{slug(camada.name)}.png"
        im.save(base / nome)
        texto = fontes = None
        if camada.kind == "type":
            try:
                # o Photoshop separa linhas com \r; sem trocar, "Trufado Branco\rBlack" vira "Trufado BrancoBlack"
                texto = camada.text.replace("\r\n", "\n").replace("\r", "\n").replace("\x03", "\n")
            except Exception:
                pass
            try:  # fontes usadas na camada, para recriar o texto em alta com a mesma família
                fontset = camada.resource_dict["FontSet"]
                usadas = {r["Font"] for r in camada.engine_dict["StyleRun"]["RunArray"]
                          for r in [r["StyleSheet"]["StyleSheetData"]] if "Font" in r}
                fontes = sorted({str(fontset[i]["Name"]).strip("'\"") for i in usadas})
            except Exception:
                fontes = None
        vetor = None
        if camada.kind == "smartobject":
            try:
                vetor = camada.smart_object.filetype in ("pdf", "ai", "svg", "eps") or "vetor" in camada.name.lower()
            except Exception:
                vetor = "vetor" in camada.name.lower()
        alta = None
        if vetor and fitz is not None:
            # guarda o vetor original (PDF/AI do objeto inteligente) e uma PNG 4x: título, logo e ornamento em close
            # ficam nítidos. Sem isso, o PSD apagado leva junto a única cópia em vetor.
            try:
                dados_so = vetor_dentro(camada.smart_object.data)
                if dados_so is None:
                    raise ValueError("sem vetor")
                (base / "vetores").mkdir(exist_ok=True)
                pdf = base / "vetores" / f"{i:02d}_{slug(camada.name)}.pdf"
                pdf.write_bytes(dados_so)
                doc = fitz.open(pdf)
                pag = doc[0]
                zoom = max(1.0, 4 * camada.width / max(pag.rect.width, 1))
                zoom = min(zoom, 6000 / max(pag.rect.width, pag.rect.height, 1))
                png4 = base / "vetores" / f"{i:02d}_{slug(camada.name)}@4x.png"
                pag.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=True).save(png4)
                # só vale se for a mesma figura da camada: máscara, cor sobreposta ou recorte no PSD mudam o resultado
                import numpy as np
                a4 = np.asarray(Image.open(png4).convert("RGBA").resize(im.size))[..., 3].astype(np.float32)
                a1 = np.asarray(im.convert("RGBA"))[..., 3].astype(np.float32)
                if float(np.abs(a4 - a1).mean()) > 12:
                    png4.unlink()
                    alta = None
                else:
                    alta = f"vetores/{png4.name}"
            except Exception:
                alta = None
        objeto = None
        if not vetor and camada.kind == "smartobject" and nivel < 2:
            # objeto inteligente com um PSD/PSB dentro (mockup de apresentação com a peça achatada, foto com ajustes):
            # importa o de dentro na resolução cheia, com as camadas dele, em objetos/<nome>/
            try:
                dados_so = camada.smart_object.data
                if dados_so[:4] == b"8BPS":
                    import io
                    interno = PSDImage.open(io.BytesIO(dados_so))
                    if min(interno.width, interno.height) >= 300:
                        (base / "objetos").mkdir(exist_ok=True)
                        arq_obj = base / "objetos" / f"{i:02d}_{slug(camada.name)}.psb"
                        arq_obj.write_bytes(dados_so)
                        sub = {"saidas": [], "info": None, "problema": None}
                        imp_psd(arq_obj, base / "objetos", sub, nivel + 1)
                        arq_obj.unlink(missing_ok=True)
                        objeto = f"objetos/{slug(arq_obj)}"
                        nota.setdefault("objetos", []).append(f"{camada.name}: {interno.width}x{interno.height} -> {objeto}")
            except Exception:
                objeto = None
        camadas.append({"arquivo": nome, "nome": camada.name, "tipo": "vetor" if vetor else camada.kind, "alta": alta,
                        **({"objeto": objeto} if objeto else {}),
                        "x": camada.left, "y": camada.top, "largura": camada.width, "altura": camada.height,
                        "opacidade": round(camada.opacity / 255, 3), "texto": texto,
                        **({"fontes": fontes} if camada.kind == "type" and fontes else {})})
    (base / "camadas.json").write_text(json.dumps({"largura": psd.width, "altura": psd.height, "camadas": camadas},
                                                  ensure_ascii=False, indent=2), encoding="utf-8")
    nota["saidas"].append(base / "camadas.json")
    nota["info"] = f"{psd.width}x{psd.height}, {len(camadas)} camadas visíveis exportadas (de baixo para cima, com x/y)"
    if nota.get("objetos"):
        nota["info"] += "; objetos inteligentes com PSD dentro, importados em resolução cheia: " + "; ".join(nota["objetos"])
    if not camadas:
        falta(nota, "o PSD abriu, mas nenhuma camada pôde ser separada (só a imagem inteira). Pode estar achatado, "
                    "com camadas ocultas ou com objetos que o psd-tools não desenha")
    textos = [c["texto"] for c in camadas if c["texto"]]
    if textos:
        nota["texto"] = "\n\n".join(textos)
    nota["camadas"] = camadas
    nota["psd_tamanho"] = (psd.width, psd.height)


def imp_pdf(arq, saida, nota, rotulo="página"):
    if fitz is None:
        return falta(nota, "pip install pymupdf")
    try:
        doc = fitz.open(arq)
    except Exception as e:
        return falta(nota, f"não abriu como PDF ({e}). Se for .ai antigo ou EPS, instale o Ghostscript ou peça o PDF")
    base = saida / slug(arq)
    nota["pasta"] = base
    textos, imgs = [], 0
    for n, pag in enumerate(doc, 1):
        if n > 60:
            nota["info"] = (nota.get("info") or "") + " (só as 60 primeiras páginas)"
            break
        zoom = min(4.0, 2400 / max(pag.rect.width, pag.rect.height, 1))
        pix = pag.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=arq.suffix.lower() in (".ai", ".svg"))
        png = base / f"{rotulo}_{n:02d}.png"
        png.parent.mkdir(parents=True, exist_ok=True)
        pix.save(png)
        nota["saidas"].append(png)
        t = pag.get_text().strip()
        if t:
            textos.append(f"--- {rotulo} {n} ---\n{t}")
        if arq.suffix.lower() == ".pdf":
            for k, img in enumerate(pag.get_images(full=True), 1):
                try:
                    px = fitz.Pixmap(doc, img[0])
                    if px.width < 200 or px.height < 200:
                        continue
                    if px.n - px.alpha >= 4:
                        px = fitz.Pixmap(fitz.csRGB, px)
                    (base / "imagens").mkdir(exist_ok=True)
                    px.save(base / "imagens" / f"p{n:02d}_{k:02d}.png")
                    imgs += 1
                except Exception:
                    pass
    nota["info"] = f"{len(doc)} {rotulo}(s)" + (f", {imgs} imagens embutidas em imagens/" if imgs else "") + (nota.get("info") or "")
    if textos:
        nota["texto"] = "\n".join(textos)
    elif arq.suffix.lower() in (".pdf", ".ai"):
        nota["aviso"] = "sem texto selecionável (texto em curvas ou imagem): leia os textos olhando a página"


def imp_ai(arq, saida, nota):
    imp_pdf(arq, saida, nota, rotulo="prancheta")
    if "salvo sem o conte" in (nota.get("texto") or "") or "saved without PDF" in (nota.get("texto") or ""):
        # o .ai foi salvo sem a cópia em PDF: o que abriu é só o aviso do Illustrator. Aproveita a miniatura do XMP.
        for p in list(nota["saidas"]):
            Path(p).unlink(missing_ok=True)
        nota["saidas"], nota["texto"] = [], None
        miniatura_xmp(arq, saida, nota)
        falta(nota, "o .ai foi salvo sem compatibilidade com PDF: peça para salvar de novo com 'Criar arquivo compatível com PDF' "
                    "ou exportar em PDF, SVG ou PNG" + (" (só a miniatura foi extraída)" if nota["saidas"] else ""))


def miniatura_xmp(arq, saida, nota):
    """Adobe (ai, indd, psd...) guarda uma miniatura JPEG em base64 no XMP. Serve de prévia quando o arquivo não abre."""
    import base64
    with open(arq, "rb") as f:
        dados = f.read(8_000_000)
    m = re.search(rb"<xmpGImg:image>([^<]+)</xmpGImg:image>", dados)
    if not m:
        return
    try:
        jpg = base64.b64decode(m.group(1).replace(b"&#xA;", b"").replace(bytes([10]), b""))
        d = saida / f"{slug(arq)}_miniatura.jpg"
        d.write_bytes(jpg)
        nota["saidas"].append(d)
    except Exception:
        pass


def imp_svg(arq, saida, nota):
    destino = saida / arq.name
    shutil.copy2(arq, destino)
    nota["saidas"].append(destino)
    imp_pdf(arq, saida, nota, rotulo="svg")


def imp_eps(arq, saida, nota):
    if not (shutil.which("gs") or shutil.which("gswin64c") or shutil.which("gswin32c")):
        return falta(nota, "precisa do Ghostscript (Linux: apt install ghostscript; Windows: winget install ArtifexSoftware.GhostScript)")
    im = Image.open(arq)
    im.load(scale=4)
    nota["saidas"].append(salvar_png(im, saida / f"{slug(arq)}.png"))


def sondar(arq):
    r = rodar([FP, "-v", "error", "-show_entries", "format=duration:stream=codec_type,codec_name,width,height,r_frame_rate",
               "-of", "json", str(arq)])
    try:
        return json.loads(r.stdout)
    except Exception:
        return {}


def imp_video(arq, saida, nota):
    s = sondar(arq)
    dur = float(s.get("format", {}).get("duration", 0) or 0)
    v = next((x for x in s.get("streams", []) if x.get("codec_type") == "video"), {})
    tem_audio = any(x.get("codec_type") == "audio" for x in s.get("streams", []))
    nota["info"] = f"{v.get('width')}x{v.get('height')} {v.get('codec_name')} {dur:.1f} s" + (" com som" if tem_audio else " sem som")
    tira = saida / f"{slug(arq)}_tira.jpg"
    fps = 8 / max(dur, 0.5)
    r = rodar([FF, "-v", "error", "-y", "-i", str(arq), "-vf", f"fps={fps:.4f},scale=200:-2,tile=8x1", "-frames:v", "1", "-q:v", "4", str(tira)])
    if not r.returncode:
        nota["saidas"].append(tira)
        nota["miniatura"] = tira
    nota["uso"] = f'node motor/ferramentas/converter.mjs --video <pasta> --origem "{arq}" --nome NOME'


def imp_audio(arq, saida, nota):
    wav = saida / f"{slug(arq)}.wav"
    r = rodar([FF, "-v", "error", "-y", "-i", str(arq), "-vn", "-ac", "2", "-ar", "48000", str(wav)])
    if r.returncode:
        return falta(nota, f"ffmpeg não leu: {r.stderr.strip()[-200:]}")
    dur = float(sondar(wav).get("format", {}).get("duration", 0) or 0)
    nota["saidas"].append(wav)
    nota["info"] = f"{dur:.1f} s -> WAV 48 kHz"
    onda = saida / f"{slug(arq)}_onda.png"
    if not rodar([FF, "-v", "error", "-y", "-i", str(wav), "-filter_complex", "showwavespic=s=600x240:colors=0x66ccff",
                  "-frames:v", "1", str(onda)]).returncode:
        nota["miniatura"] = onda


def texto_xml(dados, tags=("t",)):
    out = []
    for el in ET.fromstring(dados).iter():
        if el.tag.split("}")[-1] in tags and el.text:
            out.append(el.text)
        if el.tag.split("}")[-1] in ("p",) and out and not out[-1].endswith("\n"):
            out.append("\n")
    return re.sub(r"\n{3,}", "\n\n", "".join(out)).strip()


def imp_office(arq, saida, nota):
    base = saida / slug(arq)
    nota["pasta"] = base
    base.mkdir(parents=True, exist_ok=True)
    textos, imgs = [], 0
    with zipfile.ZipFile(arq) as z:
        nomes = z.namelist()
        ext = arq.suffix.lower()
        if ext == ".docx":
            partes = ["word/document.xml"]
        elif ext == ".pptx":
            partes = sorted([n for n in nomes if re.match(r"ppt/slides/slide\d+\.xml$", n)], key=lambda n: int(re.findall(r"\d+", n)[-1]))
        elif ext == ".xlsx":
            partes = ["xl/sharedStrings.xml"] if "xl/sharedStrings.xml" in nomes else []
        else:  # odt/odp/ods
            partes = ["content.xml"]
        for i, p in enumerate(partes, 1):
            if p in nomes:
                t = texto_xml(z.read(p), tags=("t", "span", "p", "h") if ext.startswith(".od") else ("t",))
                if t:
                    textos.append((f"--- slide {i} ---\n" if ext == ".pptx" else "") + t)
        for n in nomes:
            if re.search(r"(media|Pictures)/.+\.(png|jpe?g|gif|bmp|tiff?|emf|wmf|svg)$", n, re.I):
                d = base / Path(n).name
                d.write_bytes(z.read(n))
                imgs += 1
    nota["info"] = f"texto extraído" + (f", {imgs} imagens embutidas" if imgs else "")
    if textos:
        nota["texto"] = "\n\n".join(textos)
        (base / "texto.md").write_text(nota["texto"], encoding="utf-8")
        nota["saidas"].append(base / "texto.md")
    nota["saidas"] += sorted(p for p in base.iterdir() if p.suffix.lower() in (".png", ".jpg", ".jpeg"))


def imp_texto(arq, saida, nota):
    destino = saida / arq.name
    shutil.copy2(arq, destino)
    nota["saidas"].append(destino)
    conteudo = arq.read_text(encoding="utf-8", errors="replace")
    if arq.suffix.lower() == ".json":
        try:
            j = json.loads(conteudo)
            if isinstance(j, dict) and {"v", "fr", "layers"} <= set(j):
                nota["info"] = f"animação Lottie ({j.get('w')}x{j.get('h')}, {j.get('fr')} qps): use com @remotion/lottie"
                return
        except Exception:
            pass
    nota["texto"] = conteudo[:6000]


def imp_fonte(arq, saida, nota):
    d = saida / "fontes"
    d.mkdir(parents=True, exist_ok=True)
    shutil.copy2(arq, d / arq.name)
    nota["saidas"].append(d / arq.name)
    nota["uso"] = 'loadFont({ family: "Marca", url: staticFile("importado/fontes/' + arq.name + '") }) de @remotion/fonts'
    try:
        f = ImageFont.truetype(str(arq), 80)
        im = Image.new("RGB", (1400, 200), "white")
        ImageDraw.Draw(im).text((20, 50), "Aa Bb Cc 123 Ação", font=f, fill="black")
        mini = d / f"{slug(arq)}_amostra.png"
        im.save(mini)
        nota["miniatura"] = mini
    except Exception:
        pass


def imp_sem(arq, saida, nota):
    miniatura_xmp(arq, saida, nota)
    if arq.suffix.lower() == ".cdr" and zipfile.is_zipfile(arq):
        with zipfile.ZipFile(arq) as z:
            prev = [n for n in z.namelist() if re.search(r"previews?/.*\.(png|jpe?g|bmp)$", n, re.I)]
            if prev and not nota["saidas"]:
                d = saida / f"{slug(arq)}_miniatura{Path(prev[0]).suffix}"
                d.write_bytes(z.read(prev[0]))
                nota["saidas"].append(d)
    falta(nota, "formato sem leitura aberta: peça o arquivo exportado em PDF (vetor) ou PNG/JPG (imagem)"
          + (" — só a miniatura foi extraída" if nota["saidas"] else ""))


def falta(nota, msg):
    nota["problema"] = msg


IMPORTA = {"imagem": imp_imagem, "heic": imp_heic, "raw": imp_raw, "psd": imp_psd, "ai": imp_ai, "pdf": imp_pdf,
           "svg": imp_svg, "eps": imp_eps, "video": imp_video, "audio": imp_audio, "office": imp_office,
           "texto": imp_texto, "fonte": imp_fonte, "sem": imp_sem}


# ---------- compactados ----------

def descompactar(arq, destino):
    destino.mkdir(parents=True, exist_ok=True)
    ext = arq.suffix.lower()
    if ext == ".zip":
        with zipfile.ZipFile(arq) as z:
            for info in z.infolist():
                nome = info.filename
                try:  # nomes de ZIP feito no Windows sem flag UTF-8
                    if not info.flag_bits & 0x800:
                        nome = nome.encode("cp437").decode("utf-8")
                except Exception:
                    pass
                alvo = (destino / nome).resolve()
                if not str(alvo).startswith(str(destino.resolve())):
                    continue  # caminho malicioso
                if info.is_dir():
                    alvo.mkdir(parents=True, exist_ok=True)
                else:
                    alvo.parent.mkdir(parents=True, exist_ok=True)
                    alvo.write_bytes(z.read(info))
        return True
    if ext == ".7z":
        try:
            import py7zr
        except ImportError:
            return "pip install py7zr"
        with py7zr.SevenZipFile(arq) as z:
            z.extractall(destino)
        return True
    if ext == ".rar":
        try:
            import rarfile
            with rarfile.RarFile(arq) as z:
                z.extractall(destino)
            return True
        except Exception as e:
            return f"pip install rarfile e o programa unrar ({e})"
    return "formato compactado desconhecido"


# ---------- folha de miniaturas ----------

def miniatura(nota):
    alvo = nota.get("miniatura")
    if not alvo:
        for p in nota["saidas"]:
            if Path(p).suffix.lower() in (".png", ".jpg", ".jpeg"):
                alvo = p
                break
    if not alvo:
        return None
    try:
        im = Image.open(alvo)
        im.load()
        return im
    except Exception:
        return None


def curto(t, n):
    # corta no meio para o começo e a extensão aparecerem: "ENCOMENDA CHOC…ARASUPERSTR.pdf"
    return t if len(t) <= n else t[: n // 2 - 1] + "…" + t[-(n - n // 2):]


def folha(notas, destino):
    cel, cols = 300, max(1, min(6, len(notas)))
    itens = [(n, miniatura(n)) for n in notas]
    linhas = max(1, (len(itens) + cols - 1) // cols)
    W, H = cols * cel, linhas * (cel + 44)
    if H > 30000:
        itens = itens[: (30000 // (cel + 44)) * cols]
        linhas = (len(itens) + cols - 1) // cols
        H = linhas * (cel + 44)
    f = Image.new("RGB", (W, H), (32, 32, 32))
    d = ImageDraw.Draw(f)
    try:
        fonte = ImageFont.truetype("arial.ttf", 15)
    except Exception:
        fonte = ImageFont.load_default()
    for i, (n, im) in enumerate(itens):
        x, y = (i % cols) * cel, (i // cols) * (cel + 44)
        # xadrez para ver transparência
        for a in range(0, cel, 20):
            for b in range(0, cel, 20):
                if (a + b) // 20 % 2:
                    d.rectangle([x + a, y + b, x + a + 19, y + b + 19], fill=(48, 48, 48))
        if im is not None:
            im = im.convert("RGBA")
            im.thumbnail((cel - 12, cel - 12))
            f.paste(im, (x + (cel - im.width) // 2, y + (cel - im.height) // 2), im)
        else:
            d.text((x + 12, y + cel // 2 - 10), n["tipo"].upper(), fill=(200, 200, 200), font=fonte)
        cor = (255, 120, 90) if n.get("problema") else (230, 230, 230)
        d.text((x + 6, y + cel + 4), f"{i + 1:02d} {curto(Path(n['nome']).name, 34)}", fill=cor, font=fonte)
        d.text((x + 6, y + cel + 22), n["tipo"], fill=(150, 150, 150), font=fonte)
    f.save(destino, quality=85)


# ---------- base visual: PNG/JPG exportado + PSD com as camadas ----------
# O PNG exportado é a aparência certa da arte (o psd-tools não desenha tudo igual ao Photoshop: fontes, efeitos).
# O PSD traz as peças soltas para animar. Aqui cada imagem é localizada dentro do PSD (um PSD pode ter Feed e Story
# lado a lado) e as camadas são separadas por peça, com x/y na escala da imagem: prontas para uma cena 1080x1920.

def _achar_regiao(comp, W, H, img):
    """Acha onde img aparece em comp (o PSD desenhado). Devolve (x, y, escala, diferença 0-255) em pixels do PSD."""
    import numpy as np
    w, h = img.size
    ds = max(1, max(W, H) // 300)  # busca grossa em ~300 px
    C = np.asarray(comp.resize((max(1, W // ds), max(1, H // ds))), dtype=np.float32)
    melhor = None
    for esc in sorted({1.0, H / h, W / w}):
        if w * esc > W * 1.02 or h * esc > H * 1.02 or (w * esc) * (h * esc) < 0.15 * W * H:
            continue
        cw, ch = max(1, round(w * esc / ds)), max(1, round(h * esc / ds))
        I = np.asarray(img.resize((cw, ch)), dtype=np.float32)
        for oy in range(0, max(0, C.shape[0] - ch) + 1):
            for ox in range(0, max(0, C.shape[1] - cw) + 1):
                d = float(np.abs(C[oy:oy + ch, ox:ox + cw] - I).mean())
                if melhor is None or d < melhor[3]:
                    melhor = (ox * ds, oy * ds, esc, d)
    if melhor is None:
        return None
    # refino em meia resolução perto do melhor ponto
    x0, y0, esc, _ = melhor
    f = 2
    C = np.asarray(comp.resize((W // f, H // f)), dtype=np.float32)
    cw, ch = round(w * esc / f), round(h * esc / f)
    I = np.asarray(img.resize((cw, ch)), dtype=np.float32)
    fino = None
    r = ds // f + 1
    for oy in range(max(0, y0 // f - r), min(C.shape[0] - ch, y0 // f + r) + 1):
        for ox in range(max(0, x0 // f - r), min(C.shape[1] - cw, x0 // f + r) + 1):
            d = float(np.abs(C[oy:oy + ch, ox:ox + cw] - I).mean())
            if fino is None or d < fino[3]:
                fino = (ox * f, oy * f, esc, d)
    return fino or melhor


def casar_bases(notas, video):
    midia = video / "midia"
    for n in notas:  # recalcula a cada importação
        n.pop("base", None)
    psds = [n for n in notas if n["tipo"] == "psd" and n.get("pasta") and (Path(n["pasta"]) / "camadas.json").exists()]
    if not psds:
        return
    # candidatas: imagens exportadas primeiro (PNG/JPG), depois páginas de PDF
    cands = []
    for n in notas:
        if n["tipo"] in ("imagem", "heic", "raw", "pdf"):
            for p in n["saidas"]:
                if Path(p).suffix.lower() in (".png", ".jpg", ".jpeg") and "imagens" not in Path(p).parts:
                    cands.append((0 if n["tipo"] != "pdf" else 1, n, Path(p)))
    cands.sort(key=lambda c: c[0])
    for psd in psds:
        pasta = Path(psd["pasta"])
        dados = json.loads((pasta / "camadas.json").read_text(encoding="utf-8"))
        W, H = dados["largura"], dados["altura"]
        comp = Image.open(pasta / "_inteiro.png").convert("RGB").resize((W, H))
        pecas = []
        for _, n, png in cands:
            img = Image.open(png).convert("RGB")
            achado = _achar_regiao(comp, W, H, img)
            if not achado or achado[3] > 40:
                continue
            x, y, esc, dif = achado
            reg = (x, y, img.width * esc, img.height * esc)
            igual = next((pc for pc in pecas if abs(pc["x"] - x) < 0.05 * W and abs(pc["y"] - y) < 0.05 * H
                          and abs(pc["largura"] - reg[2]) < 0.05 * W), None)
            rel = png.relative_to(midia).as_posix()
            if igual:  # mesma peça já tem base (o PNG vem antes do PDF)
                igual.setdefault("tambem", []).append(rel)
                n["base"] = f"confere com a peça {igual['nome']} do {psd['nome']}"
                continue
            nome = slug(png.stem if n["tipo"] != "pdf" else n["nome"])
            pc = {"nome": nome, "base": rel, "x": x, "y": y, "largura": round(reg[2]), "altura": round(reg[3]),
                  "escala": round(esc, 4), "diferenca": round(dif, 1), "tela": [img.width, img.height]}
            pecas.append(pc)
            n["base"] = f"**base visual** da peça {nome} do {psd['nome']} (camadas em `" + \
                (pasta / f"camadas_{nome}.json").relative_to(midia).as_posix() + "`)"
        if not pecas:
            continue
        # cada camada vai para a peça que ela ocupa (fundo grande vai para todas)
        for c in dados["camadas"]:
            c["pecas"] = []
            area = max(1, c["largura"] * c["altura"])
            for pc in pecas:
                ix = max(0, min(c["x"] + c["largura"], pc["x"] + pc["largura"]) - max(c["x"], pc["x"]))
                iy = max(0, min(c["y"] + c["altura"], pc["y"] + pc["altura"]) - max(c["y"], pc["y"]))
                if ix * iy / min(area, pc["largura"] * pc["altura"]) > 0.5:
                    c["pecas"].append(pc["nome"])
        dados["pecas"] = pecas
        (pasta / "camadas.json").write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")
        textos, avisos = [], []
        for pc in pecas:
            e = pc["escala"]
            mine = []
            for c in dados["camadas"]:
                if pc["nome"] in c["pecas"]:
                    mine.append({**{k: v for k, v in c.items() if k != "pecas"},
                                 "x": round((c["x"] - pc["x"]) / e), "y": round((c["y"] - pc["y"]) / e),
                                 "largura": round(c["largura"] / e), "altura": round(c["altura"] / e),
                                 "escala": round(1 / e, 4)})
            sai = pasta / f"camadas_{pc['nome']}.json"
            sai.write_text(json.dumps({"largura": pc["tela"][0], "altura": pc["tela"][1], "base": pc["base"],
                                       "nota": "x/y/largura/altura em pixels da base visual; a PNG da camada está "
                                               "na escala do PSD: desenhe com o tamanho daqui",
                                       "camadas": mine}, ensure_ascii=False, indent=2), encoding="utf-8")
            if sai not in psd["saidas"]:
                psd["saidas"].append(sai)
            t = [c["texto"] for c in mine if c.get("texto")]
            if t:
                textos.append(f"--- peça {pc['nome']} ({pc['tela'][0]}x{pc['tela'][1]}, base {pc['base']}) ---\n" + "\n\n".join(t))
            if pc["diferenca"] > 12:
                avisos.append(f"o PSD desenhado aqui difere da base {pc['base']} (diferença {pc['diferenca']}): "
                              "fontes ou efeitos não reproduzidos; use a base como aparência e as camadas só para mover")
        soltos = [c["texto"] for c in dados["camadas"] if c.get("texto") and not c["pecas"]]
        if soltos:
            textos.append("--- fora das peças ---\n" + "\n\n".join(soltos))
        psd["texto"] = "\n\n".join(textos)
        psd["base"] = "peças: " + ", ".join(
            f"{pc['nome']} = x {pc['x']}..{pc['x'] + pc['largura']}, y {pc['y']}..{pc['y'] + pc['altura']}" for pc in pecas)
        if avisos:
            psd["aviso"] = "; ".join(avisos)


# ---------- tamanho e limpeza ----------

# O original sai de entrada/ depois de extraído: um PSD de 300 MB vira ~16 MB de PNG e não serve mais para nada.
# Vídeo fica, porque converter.mjs corta os planos a partir do bruto.
FICA_ORIGINAL = {"video"}


def mb(n):
    return f"{n / 1048576:.1f} MB" if n >= 1048576 else f"{max(n, 1) / 1024:.0f} KB"


def bytes_saida(nota):
    arqs = {Path(p) for p in nota["saidas"]}
    if nota.get("pasta") and Path(nota["pasta"]).is_dir():
        arqs |= {p for p in Path(nota["pasta"]).rglob("*") if p.is_file()}
    return sum(p.stat().st_size for p in arqs if p.is_file())


def apagar_original(arq, entrada, nota):
    if nota.get("problema") or nota["tipo"] in FICA_ORIGINAL or nota["tipo"] == "desconhecido":
        return
    arq.unlink(missing_ok=True)
    nota["original_apagado"] = True
    pai = arq.parent  # tira as pastas que ficaram vazias (ZIP descompactado, pasta do Drive)
    while pai != entrada and pai.is_dir() and not any(pai.iterdir()):
        pai.rmdir()
        pai = pai.parent


# ---------- principal ----------

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--video", required=True, help="pasta do vídeo (nome dentro de videos/ ou caminho)")
    ap.add_argument("fontes", nargs="*", help="links, pastas ou arquivos")
    a = ap.parse_args()

    video = Path(a.video) if Path(a.video).is_absolute() or Path(a.video).exists() else VIDEOS / a.video
    entrada, saida, trabalho = video / "entrada", video / "midia" / "importado", video / "trabalho"
    for p in (entrada, saida, trabalho):
        p.mkdir(parents=True, exist_ok=True)

    for f in a.fontes:
        if re.match(r"https?://", f):
            baixar(f, entrada)
        else:
            p = Path(f)
            if not p.exists():
                sys.exit(f"ERRO: não encontrado: {f}")
            alvo = entrada / p.name
            if p.resolve() != alvo.resolve():
                (shutil.copytree(p, alvo, dirs_exist_ok=True) if p.is_dir() else shutil.copy2(p, alvo))

    # descompacta (inclusive compactado dentro de compactado)
    notas = []
    feitos = set()
    while True:
        pend = [p for p in entrada.rglob("*") if p.is_file() and TIPO.get(p.suffix.lower()[1:]) == "zip" and p not in feitos]
        if not pend:
            break
        for z in pend:
            feitos.add(z)
            tam = z.stat().st_size
            r = descompactar(z, z.with_suffix(""))
            nota = {"nome": z.relative_to(entrada).as_posix(), "tipo": "compactado", "saidas": [], "entrada_bytes": tam,
                    "info": "descompactado; o conteúdo aparece item a item" if r is True else None,
                    "problema": None if r is True else r}
            if r is True:
                z.unlink(missing_ok=True)
                nota["original_apagado"] = True
            notas.append(nota)

    arquivos = sorted(p for p in entrada.rglob("*") if p.is_file() and p not in feitos
                      and not p.name.startswith(("._", "~$")) and p.name not in ("Thumbs.db", "desktop.ini", ".DS_Store")
                      and "__MACOSX" not in p.parts)
    for arq in arquivos:
        tipo = TIPO.get(arq.suffix.lower()[1:], "desconhecido")
        nota = {"nome": arq.relative_to(entrada).as_posix(), "tipo": tipo, "saidas": [], "info": None, "problema": None,
                "entrada_bytes": arq.stat().st_size}
        destino = saida / arq.relative_to(entrada).parent
        destino.mkdir(parents=True, exist_ok=True)
        print(f"[{tipo}] {nota['nome']}", flush=True)
        if tipo == "desconhecido":
            nota["problema"] = "extensão desconhecida; abra à mão ou peça outro formato"
        else:
            try:
                IMPORTA[tipo](arq, destino, nota)
            except Exception as e:
                nota["problema"] = f"falhou ao abrir: {type(e).__name__}: {e}"
        nota["saida_bytes"] = bytes_saida(nota)
        apagar_original(arq, entrada, nota)
        notas.append(nota)

    # O inventário acumula: o que foi importado antes (e já saiu de entrada/) continua listado.
    registro = trabalho / "inventario.json"
    anteriores = []
    if registro.exists():
        try:
            anteriores = json.loads(registro.read_text(encoding="utf-8"))
        except Exception:
            anteriores = []
    novos = {n["nome"] for n in notas}
    for n in anteriores:
        n["saidas"] = [video / p for p in n.get("saidas", [])]
    notas = [n for n in anteriores if n["nome"] not in novos] + notas
    if not notas:
        sys.exit(f"ERRO: nada para importar em {entrada}. Passe um link, pasta ou arquivo.")
    casar_bases(notas, video)
    salvar = [{k: ([Path(p).relative_to(video).as_posix() for p in v if str(p).startswith(str(video))] if k == "saidas"
                   else str(v) if isinstance(v, Path) else v) for k, v in n.items() if k not in ("camadas", "psd_tamanho")} for n in notas]
    registro.write_text(json.dumps(salvar, ensure_ascii=False, indent=1), encoding="utf-8")

    # inventário
    linhas = ["# Inventário do material", "",
              f"Origem: {', '.join(a.fontes) or 'entrada/'}. Folha com as miniaturas: `trabalho/inventario.jpg` (o número é a ordem desta lista).", "",
              "| # | Arquivo | Tipo | Tamanho | O que é | Saídas (em midia/) | Problema |", "|---|---|---|---|---|---|---|"]
    for i, n in enumerate(notas, 1):
        sai = "<br>".join(f"`{Path(p).relative_to(video / 'midia').as_posix()}`" for p in n["saidas"][:6]
                          if str(p).startswith(str(video / "midia")))
        if len(n["saidas"]) > 6:
            sai += f"<br>+{len(n['saidas']) - 6}"
        tam = mb(n.get("entrada_bytes") or 0)
        if n.get("saida_bytes"):
            tam += f" → {mb(n['saida_bytes'])} extraídos"
        tam += " (original apagado)" if n.get("original_apagado") else " (original em entrada/)" if n["tipo"] in FICA_ORIGINAL else ""
        linhas.append(f"| {i} | {n['nome']} | {n['tipo']} | {tam} | {n.get('info') or ''}{'<br>' + n['base'] if n.get('base') else ''}{'<br>⚠ ' + n['aviso'] if n.get('aviso') else ''}{'<br>' + n['uso'] if n.get('uso') else ''} | {sai} | {n.get('problema') or ''} |")
    textos = [(n["nome"], n["texto"]) for n in notas if n.get("texto")]
    if textos:
        linhas += ["", "## Textos encontrados", "", "Use estes textos como fonte. Nunca invente nome, número ou data que não esteja aqui."]
        for nome, t in textos:
            linhas += ["", f"### {nome}", "", "```", t.strip()[:12000], "```"]
    # vetores grandes do PSD: título em letra desenhada, logo, selo. O texto deles não é lido; olhe a base visual.
    vet = []
    for n in notas:
        if n["tipo"] == "psd" and n.get("pasta") and (Path(n["pasta"]) / "camadas.json").exists():
            d = json.loads((Path(n["pasta"]) / "camadas.json").read_text(encoding="utf-8"))
            for c in d["camadas"]:
                if c["tipo"] == "vetor" and c["largura"] >= 150 and c["altura"] >= 40:
                    vet.append(f"- `{c['arquivo']}` ({c['largura']}x{c['altura']}" + (f", peça {', '.join(c['pecas'])}" if c.get("pecas") else "") + ")")
    if vet:
        linhas += ["", "## Em vetor (texto não lido)", "",
                   "Estas camadas são vetor: podem ser título em letra desenhada, logo ou selo. O texto delas NÃO entra "
                   "na lista acima: abra a PNG da camada ou a base visual e leia.", ""] + vet
    (trabalho / "inventario.md").write_text("\n".join(linhas) + "\n", encoding="utf-8")
    folha(notas, trabalho / "inventario.jpg")
    prob = [n for n in notas if n.get("problema")]
    apagados = [n for n in notas if n.get("original_apagado") and n["nome"] in novos]
    if apagados:
        antes = sum(n.get("entrada_bytes") or 0 for n in apagados if n["tipo"] != "compactado")
        depois = sum(n.get("saida_bytes") or 0 for n in apagados)
        print(f"originais apagados de entrada/: {len(apagados)} ({mb(antes)} → {mb(depois)} extraídos)")
    editaveis = [n for n in prob if n["tipo"] in ("psd", "ai", "pdf", "svg", "eps", "office", "sem", "compactado")]
    print(f"\n{len(notas)} item(ns); {len(prob)} com problema.")
    print(f"inventário: {trabalho / 'inventario.md'}")
    print(f"folha:      {trabalho / 'inventario.jpg'}")
    for n in prob:
        print(f"  ! {n['nome']}: {n['problema']}")
    if editaveis:
        print(); print("ATENÇÃO: há arquivo editável que NÃO abriu direito. Não troque por PNG/JPG achatado por conta própria:")
        print("avise a pessoa com o motivo acima e pergunte se ela manda de novo (PSD com 'Maximizar compatibilidade',")
        print(".ai com 'Criar arquivo compatível com PDF', ou PDF/SVG exportado) ou se autoriza seguir com a imagem achatada.")
        sys.exit(2)


if __name__ == "__main__":
    main()
