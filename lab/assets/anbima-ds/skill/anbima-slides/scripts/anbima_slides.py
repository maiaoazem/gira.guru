"""
anbima_slides — monta slides no design system "Futuros da Cibersegurança" (ANBIMA × ECHOS)
e salva um .pptx que abre direto no Google Slides, com formas nativas e as fontes do Google.

Uso:
    from anbima_slides import Deck, catalogo, campos
    catalogo()                      # lista os 24 layouts
    campos("capitulobloco")         # mostra os campos de texto e de imagem do layout
    d = Deck()
    d.add("capitulobloco", textos={"t2": "03.LEITURAS", "t3": "Uma frase sobre o capítulo."})
    d.save("deck.pptx")

Requer: python-pptx (pip install python-pptx) e Pillow (para imagens).
"""
import json, os, re, unicodedata, copy
from pptx import Presentation
from pptx.util import Pt, Emu
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.dml import MSO_LINE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR, MSO_AUTO_SIZE
from pptx.dml.color import RGBColor
from pptx.oxml.ns import qn
from lxml import etree

AQUI = os.path.dirname(os.path.abspath(__file__))
LAYOUTS = json.load(open(os.path.join(AQUI, "layouts.json"), encoding="utf-8"))
ASSETS = os.path.join(AQUI, "assets")

CORES = {
    "papel": "#ffffff", "tinta": "#111214", "tinta-2": "#5c5e63", "linha": "#d6d8db", "grade": "#e2e4e7",
    "sinal": "#f6b400", "verde": "#8ab418", "azul": "#0084d2", "alerta": "#e8384f",
    "amarelo-claro": "#fff4c7", "verde-claro": "#edf5d3", "dado-base": "#b4b7bc", "terminal": "#0e0f11",
    "painel-escuro": "#17181b", "anbima-cinza": "#4e4e4e",
}
FONTE = "Space Grotesk"
MONO = "JetBrains Mono"
SHAPES = {
    "RECTANGLE": MSO_SHAPE.RECTANGLE,
    "SNIP_1_RECTANGLE": MSO_SHAPE.SNIP_1_RECTANGLE,
    "SNIP_2_DIAGONAL_RECTANGLE": MSO_SHAPE.SNIP_2_DIAG_RECTANGLE,
    "ELLIPSE": MSO_SHAPE.OVAL,
}


def _norm(nome):
    s = unicodedata.normalize("NFKD", nome).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]", "", s)


def _layout(nome):
    k = _norm(nome)
    if k not in LAYOUTS:
        raise KeyError(f"Layout '{nome}' não existe. Use catalogo() para ver os nomes.")
    return LAYOUTS[k]


def _rgb(h):
    h = CORES.get(h, h).lstrip("#")
    return RGBColor(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def catalogo():
    """Lista os layouts por grupo."""
    grupos = {}
    for k, v in LAYOUTS.items():
        grupos.setdefault(v["grupo"], []).append(v)
    for g, itens in grupos.items():
        print(f"\n## {g}")
        for v in itens:
            print(f"  {v['layout']:<18} {v['titulo']}")


def campos(nome):
    """Mostra os campos de texto (t1, t2…) e de imagem (f1…) do layout, com o texto de exemplo."""
    L = _layout(nome)
    print(f"{L['layout']} · {L['titulo']}")
    for e in L["elementos"]:
        if e["k"] == "text":
            t = "".join(r["t"] for r in e["runs"]).replace("\n", " / ")
            print(f"  {e['id']:<5} {t[:90]}")
        if e.get("foto"):
            print(f"  {e['foto']:<5} [imagem {e['w']:.0f}×{e['h']:.0f} pt]")


class Deck:
    """Um deck 16:9 do tamanho padrão do Google Slides (10 × 5,625 pol = 720 × 405 pt)."""

    def __init__(self):
        self.prs = Presentation()
        self.prs.slide_width = Pt(720)
        self.prs.slide_height = Pt(405)
        self._blank = self.prs.slide_layouts[6]

    # ---------- layouts prontos ----------
    def add(self, layout, textos=None, imagens=None, notas=None, ocultar=None):
        """Adiciona um slide do layout.
        textos: {"t2": "novo texto"} — troca o texto do campo mantendo o estilo.
                Use "\\n" para quebrar linha. Para campos com mais de um trecho (ex.: "73" + "%"),
                passe uma lista: {"t4": ["81", "%"]}.
        imagens: {"f1": "caminho/foto.jpg"} — preenche o espaço de imagem (corta para caber, sem distorcer).
        ocultar: ["t5", "t6"] — campos de texto que não entram.
        notas: texto das notas do orador."""
        L = _layout(layout)
        textos = textos or {}; imagens = imagens or {}; ocultar = set(ocultar or [])
        for k in list(textos) + list(imagens):
            if not any(e.get("id") == k or e.get("foto") == k for e in L["elementos"]):
                raise KeyError(f"Campo '{k}' não existe em {L['layout']}. Use campos('{L['layout']}').")
        slide = self.prs.slides.add_slide(self._blank)
        self.fundo(slide, L["fundo"])
        fotos_usadas = set()
        for e in L["elementos"]:
            if e["k"] == "shape":
                self._shape(slide, e)
                if e.get("foto") and e["foto"] in imagens:
                    self.imagem(slide, imagens[e["foto"]], e["x"], e["y"], e["w"], e["h"])
                    fotos_usadas.add(e["foto"])
            elif e["k"] == "line":
                self.linha(slide, e["x1"], e["y1"], e["x2"], e["y2"], e.get("color", "tinta"), e.get("wt", 1), e.get("dash"), e.get("arrow"))
            elif e["k"] == "img":
                self.imagem(slide, os.path.join(ASSETS, e["file"]), e["x"], e["y"], e["w"], e["h"], cobrir=False)
            elif e["k"] == "text":
                if e["id"] in ocultar: continue
                if e.get("rotulo_foto") and e["rotulo_foto"] in fotos_usadas: continue
                runs = copy.deepcopy(e["runs"])
                if e["id"] in textos:
                    runs = _troca(runs, textos[e["id"]])
                self._texto(slide, e, runs)
        if notas:
            slide.notes_slide.notes_text_frame.text = notas
        return slide

    def save(self, caminho="deck.pptx"):
        self.prs.save(caminho)
        return caminho

    # ---------- primitivas (para variações fora dos layouts) ----------
    def novo_slide(self, fundo="papel"):
        s = self.prs.slides.add_slide(self._blank); self.fundo(s, fundo); return s

    def fundo(self, slide, cor):
        f = slide.background.fill; f.solid(); f.fore_color.rgb = _rgb(cor)

    def forma(self, slide, tipo, x, y, w, h, fill=None, stroke=None, wt=1, dash=False, rot=0, corte=None):
        """tipo: RECTANGLE, SNIP_1_RECTANGLE (canto superior direito recortado), SNIP_2_DIAGONAL_RECTANGLE, ELLIPSE.
        corte: tamanho do canto recortado em pt (padrão: 15 pt nas peças grandes, 6 nas pequenas)."""
        sh = slide.shapes.add_shape(SHAPES.get(tipo, MSO_SHAPE.RECTANGLE), Pt(x), Pt(y), Pt(max(w, 0.5)), Pt(max(h, 0.5)))
        if tipo.startswith("SNIP"):
            m = min(w, h)
            c = corte if corte is not None else (15 if m >= 90 else max(4.5, min(6, m * 0.25)))
            sh.adjustments[0] = min(0.5, c / m)
        if fill: sh.fill.solid(); sh.fill.fore_color.rgb = _rgb(fill)
        else: sh.fill.background()
        if stroke:
            sh.line.color.rgb = _rgb(stroke); sh.line.width = Pt(wt)
            if dash: sh.line.dash_style = MSO_LINE.DASH
        else:
            sh.line.fill.background()
        if rot: sh.rotation = rot % 360
        _sem_estilo(sh)
        return sh

    def linha(self, slide, x1, y1, x2, y2, cor="tinta", wt=1, dash=False, seta=False):
        if x1 == x2 and y1 == y2: return None
        ln = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Pt(x1), Pt(y1), Pt(x2), Pt(y2))
        ln.line.color.rgb = _rgb(cor); ln.line.width = Pt(wt)
        if dash: ln.line.dash_style = MSO_LINE.DASH
        if seta:
            l = ln.line._get_or_add_ln(); t = etree.SubElement(l, qn("a:tailEnd")); t.set("type", "triangle")
        _sem_estilo(ln)
        return ln

    def texto(self, slide, texto, x, y, w, h, tamanho=10.5, cor="tinta", mono=False, negrito=False, alinhar="START", entrelinha=1.2, caixa_alta=False, uma_linha=False):
        """Caixa de texto simples no padrão do sistema (sem margem interna)."""
        if caixa_alta: texto = texto.upper()
        e = {"x": x, "y": y, "w": w, "h": h, "lh": entrelinha, "align": alinhar, "linha": uma_linha}
        runs = [{"t": texto, "font": MONO if mono else FONTE, "w": 700 if negrito else 400, "size": tamanho, "color": CORES.get(cor, cor)}]
        return self._texto(slide, e, runs)

    def imagem(self, slide, caminho, x, y, w, h, cobrir=True):
        """Insere uma imagem na caixa. cobrir=True corta para preencher sem distorcer."""
        pic = slide.shapes.add_picture(caminho, Pt(x), Pt(y), Pt(w), Pt(h))
        if cobrir:
            try:
                from PIL import Image
                iw, ih = Image.open(caminho).size
                ra, rb = iw / ih, w / h
                if ra > rb:
                    c = (1 - rb / ra) / 2; pic.crop_left = c; pic.crop_right = c
                elif ra < rb:
                    c = (1 - ra / rb) / 2; pic.crop_top = c; pic.crop_bottom = c
            except Exception:
                pass
        else:
            try:
                from PIL import Image
                iw, ih = Image.open(caminho).size
                ra, rb = iw / ih, w / h
                if ra > rb:
                    nh = w / ra; pic.top = Pt(y + (h - nh) / 2); pic.height = Pt(nh)
                else:
                    nw = h * ra; pic.left = Pt(x + (w - nw) / 2); pic.width = Pt(nw)
            except Exception:
                pass
        return pic

    # ---------- interno ----------
    def _shape(self, slide, e):
        return self.forma(slide, e["type"], e["x"], e["y"], e["w"], e["h"], e.get("fill"), e.get("stroke"), e.get("wt", 1), e.get("dash"), e.get("rot", 0) or 0)

    def _texto(self, slide, e, runs):
        x, y, w, h = e["x"], e["y"], e["w"], e["h"]
        # folga: a métrica das fontes varia um pouco entre Google Slides, PowerPoint e navegador
        quebra_manual = any("\n" in r.get("t", "") for r in runs)
        sem_quebra = e.get("linha") or quebra_manual
        extra = w * 0.3 if sem_quebra else 2
        if e.get("align") == "END": x -= extra
        elif e.get("align") == "CENTER": x -= extra / 2
        w += extra
        tb = slide.shapes.add_textbox(Pt(x), Pt(y), Pt(max(w, 1)), Pt(max(h, 1)))
        tf = tb.text_frame
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
        tf.word_wrap = not sem_quebra
        tf.auto_size = MSO_AUTO_SIZE.NONE
        tf.vertical_anchor = MSO_ANCHOR.TOP
        # parágrafos separados por "\n"
        paras = [[]]
        for r in runs:
            parts = r["t"].split("\n")
            for i, p in enumerate(parts):
                if i: paras.append([])
                if p: paras[-1].append(dict(r, t=p))
        al = {"END": PP_ALIGN.RIGHT, "CENTER": PP_ALIGN.CENTER}.get(e.get("align"), PP_ALIGN.LEFT)
        base = next((r for r in runs if r.get("font")), {"font": FONTE, "size": 10.5})
        fator = 1.28 if base["font"] == FONTE else 1.32
        for i, pr in enumerate(paras):
            p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            p.alignment = al
            p.line_spacing = max(0.6, round(e.get("lh", 1.2) / fator, 2))
            p.space_before = Pt(0); p.space_after = Pt(0)
            for r in pr:
                run = p.add_run(); run.text = r["t"]
                f = run.font; f.name = r.get("font", FONTE); f.size = Pt(r.get("size", 10.5))
                f.bold = r.get("w", 400) >= 600
                f.color.rgb = _rgb(r.get("color") or "#111214")
                rpr = run._r.get_or_add_rPr()
                if r.get("ls"): rpr.set("spc", str(int(round(r["ls"] * 0.375 * 100))))
                if r.get("sup"): rpr.set("baseline", "30000")
                if r.get("hl"):
                    hl = etree.SubElement(rpr, qn("a:highlight")); c = etree.SubElement(hl, qn("a:srgbClr")); c.set("val", r["hl"].lstrip("#").upper())
                # garante a fonte também para acentos (latin + cs)
                for tag in ("a:latin", "a:cs"):
                    el = rpr.find(qn(tag))
                    if el is None: el = etree.SubElement(rpr, qn(tag))
                    el.set("typeface", r.get("font", FONTE))
        return tb


def _sem_estilo(sh):
    """Tira o estilo do tema (sombra e contorno herdados): o sistema não usa sombra."""
    el = sh._element
    st = el.find(qn("p:style"))
    if st is not None: el.remove(st)
    sppr = el.find(qn("p:spPr"))
    if sppr is not None and sppr.find(qn("a:effectLst")) is None:
        etree.SubElement(sppr, qn("a:effectLst"))


def _troca(runs, valor):
    estilos = [r for r in runs if r.get("t") and r["t"] != "\n"]
    if not estilos: return runs
    if isinstance(valor, (list, tuple)):
        out = []
        for i, v in enumerate(valor):
            st = estilos[min(i, len(estilos) - 1)]
            out.append(dict(st, t=str(v)))
        return out
    # texto único: mantém o estilo do primeiro trecho; trechos de outro tamanho (unidade, "+") continuam
    primeiro = estilos[0]
    resto = [r for r in estilos[1:] if r.get("size") != primeiro.get("size")]
    return [dict(primeiro, t=str(valor))] + resto
