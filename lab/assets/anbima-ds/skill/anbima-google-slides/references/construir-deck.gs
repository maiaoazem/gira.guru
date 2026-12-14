/**
 * ANBIMA · Futuros da Cibersegurança — monta um Google Slides EDITÁVEL a partir de especificações JSON.
 * Design system: https://gira.guru/lab/assets/anbima-ds/
 *
 * Como usar
 * 1. Abra https://script.google.com → Novo projeto → apague o conteúdo e cole este arquivo.
 * 2. Cole a lista de slides que a IA gerou dentro de DECK (abaixo), no lugar de [].
 * 3. Escolha a função montarMeuDeck no menu de cima e clique em Executar. Na primeira vez, autorize o acesso ao Google Slides.
 * 4. O link do deck aparece no Registro de execução; o arquivo também fica no seu Drive.
 * Para ver os 24 layouts de exemplo montados no Slides, execute montarExemplos.
 *
 * Coordenadas em pontos (pt), origem no canto superior esquerdo; slide 16:9 = 720 × 405 pt.
 */
const DS_BASE = 'https://gira.guru/lab/assets/anbima-ds';
const INSET = 7.2; // margem interna padrão das caixas de texto do Google Slides (0,1 pol)

// ⬇️ Cole aqui a lista de slides gerada pela IA: [ {layout, fundo, elementos:[…]}, … ]
const DECK = [];

function montarMeuDeck() {
  if (!DECK.length) throw new Error('DECK está vazio: cole a lista de slides gerada pela IA.');
  return montarDeck('Futuros da Cibersegurança', DECK);
}

function montarExemplos() {
  const specs = JSON.parse(UrlFetchApp.fetch(DS_BASE + '/google-slides/exemplos.json').getContentText());
  return montarDeck('ANBIMA DS · 24 layouts de exemplo', Object.keys(specs).map(function (k) { return specs[k]; }));
}

function montarDeck(titulo, slides) {
  const pres = SlidesApp.create(titulo);
  const primeiro = pres.getSlides()[0];
  slides.forEach(function (sp) { montarSlide(pres, sp); });
  primeiro.remove();
  const url = 'https://docs.google.com/presentation/d/' + pres.getId() + '/edit';
  pres.saveAndClose();
  Logger.log('Deck pronto: ' + url);
  return url;
}

function montarSlide(pres, sp) {
  const slide = pres.appendSlide(SlidesApp.PredefinedLayout.BLANK);
  slide.getBackground().setSolidFill(sp.fundo || '#ffffff');
  (sp.elementos || []).forEach(function (e, i) {
    try { desenhar(slide, e); } catch (err) { Logger.log((sp.layout || 'slide') + ' · elemento ' + i + ': ' + err); }
  });
  if (sp.notas) slide.getNotesPage().getSpeakerNotesShape().getText().setText(sp.notas);
}

function tipoForma(nome) {
  return SlidesApp.ShapeType[nome] || SlidesApp.ShapeType.RECTANGLE;
}

function desenhar(slide, e) {
  if (e.k === 'shape') {
    const sh = slide.insertShape(tipoForma(e.type), e.x, e.y, Math.max(e.w, 0.5), Math.max(e.h, 0.5));
    if (e.fill) sh.getFill().setSolidFill(e.fill); else sh.getFill().setTransparent();
    const bd = sh.getBorder();
    if (e.stroke) {
      bd.getLineFill().setSolidFill(e.stroke);
      bd.setWeight(e.wt || 1);
      if (e.dash) bd.setDashStyle(SlidesApp.DashStyle.DASH);
    } else {
      bd.setTransparent();
    }
    if (e.rot) sh.setRotation(((e.rot % 360) + 360) % 360);
  } else if (e.k === 'line') {
    if (e.x1 === e.x2 && e.y1 === e.y2) return;
    const ln = slide.insertLine(SlidesApp.LineCategory.STRAIGHT, e.x1, e.y1, e.x2, e.y2);
    ln.getLineFill().setSolidFill(e.color || '#111214');
    ln.setWeight(e.wt || 1);
    if (e.dash) ln.setDashStyle(SlidesApp.DashStyle.DASH);
    if (e.arrow) ln.setEndArrow(SlidesApp.ArrowStyle.FILL_ARROW);
  } else if (e.k === 'img') {
    slide.insertImage(e.src, e.x, e.y, e.w, e.h);
  } else if (e.k === 'text') {
    texto(slide, e);
  }
}

function texto(slide, e) {
  const runs = (e.runs || []).filter(function (r) { return r.t; });
  const full = runs.map(function (r) { return r.t; }).join('');
  if (!full.trim()) return;
  // linha única: folga de largura para a palavra não quebrar no Slides
  const extra = e.linha ? e.w * 0.25 : 0;
  let x = e.x - INSET;
  if (e.align === 'END') x -= extra;
  if (e.align === 'CENTER') x -= extra / 2;
  const tb = slide.insertTextBox(full, x, e.y - INSET, e.w + extra + 2 * INSET, e.h + 2 * INSET);
  tb.setContentAlignment(SlidesApp.ContentAlignment.TOP);
  try { tb.getAutofit().disableAutofit(); } catch (err) { }
  const tr = tb.getText();
  let i = 0;
  runs.forEach(function (r) {
    const n = r.t.length;
    const st = tr.getRange(i, i + n).getTextStyle();
    st.setFontFamilyAndWeight(r.font || 'Space Grotesk', r.w || 400);
    st.setFontSize(r.size || 10.5);
    st.setForegroundColor(r.color || '#111214');
    if (r.hl) st.setBackgroundColor(r.hl);
    if (r.sup) st.setBaselineOffset(SlidesApp.TextBaselineOffset.SUPERSCRIPT);
    i += n;
  });
  const ps = tr.getParagraphStyle();
  ps.setLineSpacing(Math.max(60, Math.round((e.lh || 1.2) / 1.28 * 100)));
  ps.setSpaceAbove(0);
  ps.setSpaceBelow(0);
  if (e.align && e.align !== 'START') ps.setParagraphAlignment(SlidesApp.ParagraphAlignment[e.align]);
}
