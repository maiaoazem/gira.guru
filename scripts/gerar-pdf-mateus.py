"""Gera os PDFs (PT e EN) de lab/mateus-oazem/mini a partir da própria página.
Rodar na raiz do repositório sempre que dados.js mudar: python3 scripts/gerar-pdf-mateus.py
Precisa de: pip install playwright e do Google Chrome."""
import functools, http.server, os, threading
from playwright.sync_api import sync_playwright

raiz = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")

class Quieto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


servidor = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quieto, directory=raiz))
threading.Thread(target=servidor.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{servidor.server_port}/lab/mateus-oazem/mini/index.html"
with sync_playwright() as p:
    chrome = p.chromium.launch(channel="chrome", args=["--no-sandbox"])
    for lingua in ("pt", "en"):
        pagina = chrome.new_page(viewport={"width": 1000, "height": 1200})
        pagina.goto(f"{url}#{lingua}")
        pagina.evaluate("document.fonts.ready")
        pagina.wait_for_timeout(400)
        # espaço livre (px) entre o último texto e o feixe de cada folha; negativo = passou da folha
        folga = pagina.evaluate("[...document.querySelectorAll('.a4')].map(a=>{const f=a.querySelector('.feixe');return Math.round(f.getBoundingClientRect().top-f.previousElementSibling.getBoundingClientRect().bottom)})")
        pagina.pdf(path=os.path.join(raiz, f"lab/mateus-oazem/mini/mateus-oazem-{lingua}.pdf"), prefer_css_page_size=True, print_background=True)
        print(lingua, "espaço livre em cada folha:", folga)
