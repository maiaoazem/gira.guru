/* gira OS · iconografia paramétrica
   ------------------------------------------------------------
   Uma base só para todos os ícones do sistema. Nada é desenhado à mão:
   cada ícone é uma receita pequena (cor de fundo + glifo), guardada no banco,
   e este arquivo transforma a receita em SVG.

     GiraIcones.icone({ fundo, cor, forma, arranjo, estilo, transparencia })
       fundo, cor     nomes da paleta (CORES)
       forma          'quadrado' | 'circulo' | 'triangulo' | 'losango'
                      ou combinação 'quadrado+circulo', 'circulo+triangulo'…
       arranjo        'unico' | 'empilhado' | 'par' | 'trio' | 'grade' | 'orbita' | 'centro'
       estilo         'solido' | 'contorno'
       transparencia  true | false
     GiraIcones.pasta({ cor, folhas, cheia })
     GiraIcones.arquivo({ cor, marca })
     GiraIcones.sortear()  -> uma receita aleatória

   Cores do design system Outra Coisa é Possível. O squircle, o degradê glass e a
   sombra são uma exceção pedida para o OS (as páginas do DS seguem retas e chapadas).
*/
(function (raiz) {
  const CORES = {
    papel: '#fbf8f4', tinta: '#141414', mesa: '#232323',
    rosa: '#f6b4d0', roxo: '#cdb8f4', verde: '#b5e7c6', azul: '#bcd0fb', amarelo: '#f9ea8c',
    'rosa-tinta': '#c81e66', 'roxo-tinta': '#5530c4', 'verde-tinta': '#0b5c3b', 'azul-tinta': '#2638c9', 'amarelo-tinta': '#7a6200',
  };
  const PALETA = Object.keys(CORES);
  const FORMAS_BASE = ['quadrado', 'circulo', 'triangulo', 'losango'];
  const FORMAS = [...FORMAS_BASE, 'quadrado+circulo', 'quadrado+triangulo', 'circulo+triangulo', 'losango+circulo'];
  const ARRANJOS = ['unico', 'empilhado', 'par', 'trio', 'grade', 'orbita', 'centro'];
  const ESCURAS = new Set(['tinta', 'mesa', 'rosa-tinta', 'roxo-tinta', 'verde-tinta', 'azul-tinta', 'amarelo-tinta']);
  const cor = n => CORES[n] || (/^#[0-9a-f]{3,8}$/i.test(n || '') ? n : CORES.tinta);
  let serie = 0;

  // squircle (superelipse n=5), o contorno contínuo dos ícones do macOS
  const SQUIRCLE = (() => {
    const pts = [], n = 5, N = 96;
    for (let i = 0; i < N; i++) {
      const t = (i / N) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      pts.push([50 + 50 * Math.sign(c) * Math.abs(c) ** (2 / n), 50 + 50 * Math.sign(s) * Math.abs(s) ** (2 / n)]);
    }
    return 'M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L') + 'Z';
  })();

  // uma forma primária centrada em (x, y), com tamanho s; larga = proporção de quadro (slides)
  function forma(tipo, x, y, s, larga) {
    const h = s / 2;
    if (tipo === 'circulo') return `<circle cx="${x}" cy="${y}" r="${h}"/>`;
    if (tipo === 'triangulo') return `<path d="M${x} ${y - s * 0.54}L${x + s * 0.56} ${y + s * 0.42}H${x - s * 0.56}Z"/>`;
    if (tipo === 'losango') return `<path d="M${x} ${y - h * 1.1}L${x + h * 1.1} ${y}L${x} ${y + h * 1.1}L${x - h * 1.1} ${y}Z"/>`;
    const w = larga ? s * 1.3 : s, hh = larga ? s * 0.86 : s;
    return `<rect x="${x - w / 2}" y="${y - hh / 2}" width="${w}" height="${hh}" rx="${larga ? 2.5 : 0}"/>`;
  }

  // onde cada forma fica, de trás para a frente
  const LUGARES = {
    unico: [[50, 50, 48]],
    empilhado: [[60, 38, 34], [50, 50, 34], [40, 62, 34]],
    par: [[38, 50, 40], [62, 50, 40]],
    trio: [[50, 36, 32], [36, 61, 32], [64, 61, 32]],
    grade: [[36, 36, 25], [64, 36, 25], [36, 64, 25], [64, 64, 25]],
    orbita: [[45, 56, 46], [72, 28, 18]],
    centro: [[50, 50, 56], [50, 50, 34], [50, 50, 13]],
  };

  function glifo(p, id) {
    const tipos = (p.forma || 'quadrado').split('+').filter(f => FORMAS_BASE.includes(f));
    if (!tipos.length) tipos.push('quadrado');
    let lugares = LUGARES[p.arranjo] || LUGARES.unico;
    if (lugares.length === 1 && tipos.length > 1) lugares = [[42, 54, 42], [58, 46, 42]];
    const c = cor(p.cor), larga = p.arranjo === 'empilhado';
    const formas = lugares.map((l, i) => forma(tipos[i % tipos.length], l[0], l[1], l[2], larga && tipos[i % tipos.length] === 'quadrado'));
    const n = formas.length;
    let out = '';
    if (p.estilo === 'contorno') {
      formas.forEach((f, i) => {
        const op = p.transparencia && i < n - 1 ? 0.5 + 0.5 * (i / n) : 1;
        out += `<g fill="none" stroke="${c}" stroke-width="4.5" stroke-linejoin="miter" stroke-opacity="${op}">${f}</g>`;
      });
      // a assinatura do DS: linhas + uma interseção preenchida
      if (n >= 2) out += `<clipPath id="${id}-x">${formas[n - 2]}</clipPath><g fill="${c}" clip-path="url(#${id}-x)" fill-opacity="${p.transparencia ? 0.85 : 1}">${formas[n - 1]}</g>`;
    } else {
      formas.forEach((f, i) => {
        const op = p.transparencia ? (i === n - 1 ? 0.8 : 0.45 + 0.25 * (i / n)) : 1;
        const borda = p.transparencia ? ` stroke="${c}" stroke-opacity=".9" stroke-width="1.2"` : '';
        out += `<g fill="${c}" fill-opacity="${op}"${borda}>${f}</g>`;
      });
    }
    return out;
  }

  // vidro: brilho de cima, sombra embaixo, fio claro por dentro
  function vidro(id, escuro) {
    return `<defs>
<linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${escuro ? 0.28 : 0.55}"/><stop offset=".48" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${escuro ? 0.3 : 0.14}"/></linearGradient>
<radialGradient id="${id}-r" cx=".28" cy=".05" r=".75"><stop offset="0" stop-color="#fff" stop-opacity="${escuro ? 0.22 : 0.45}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<filter id="${id}-s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.6" flood-color="#000" flood-opacity="${escuro ? 0.45 : 0.22}"/></filter>
<clipPath id="${id}-c"><path d="${SQUIRCLE}"/></clipPath></defs>`;
  }

  function icone(p = {}) {
    const id = 'gi' + (++serie), escuro = ESCURAS.has(p.fundo);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="gira-icone" aria-hidden="true">${vidro(id, escuro)}
<g clip-path="url(#${id}-c)"><path d="${SQUIRCLE}" fill="${cor(p.fundo)}"/><g filter="url(#${id}-s)">${glifo(p, id)}</g>
<path d="${SQUIRCLE}" fill="url(#${id}-g)"/><path d="${SQUIRCLE}" fill="url(#${id}-r)"/></g>
<path d="${SQUIRCLE}" fill="none" stroke="#fff" stroke-opacity="${escuro ? 0.22 : 0.6}" stroke-width="1.6" transform="translate(50 50) scale(.985) translate(-50 -50)"/>
<path d="${SQUIRCLE}" fill="none" stroke="#000" stroke-opacity=".14" stroke-width=".6"/></svg>`;
  }

  // pasta: vazia (metal cinza) ou cheia (cor própria, com folhas aparecendo)
  function pasta(p = {}) {
    const id = 'gp' + (++serie), cheia = !!p.cheia;
    const base = cheia ? cor(p.cor || 'azul-tinta') : '#b9b9b7', escuro = cheia && ESCURAS.has(p.cor || 'azul-tinta');
    const folha = cor(p.folhas || 'rosa');
    const folhas = cheia ? [[-3, 0.75], [-1.5, 0.88], [0, 1]].map(([r, o], i) =>
      `<rect x="${17 + i * 2}" y="${27 + i * 2.5}" width="${64 - i * 2}" height="52" rx="1.5" fill="${folha}" fill-opacity="${o}" stroke="#fff" stroke-opacity=".5" stroke-width=".6" transform="rotate(${r} 50 60)"/>`).join('') : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="gira-pasta" aria-hidden="true"><defs>
<linearGradient id="${id}-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${escuro ? 0.18 : 0.42}"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${escuro ? 0.35 : 0.16}"/></linearGradient>
<linearGradient id="${id}-f" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${escuro ? 0.22 : 0.5}"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${escuro ? 0.25 : 0.1}"/></linearGradient>
<filter id="${id}-s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="2.4" flood-color="#000" flood-opacity=".28"/></filter></defs>
<g filter="url(#${id}-s)">
<path d="M9 24Q9 17 16 17H37Q41 17 43.5 20.5L46 24H84Q91 24 91 31V81Q91 87 85 87H15Q9 87 9 81Z" fill="${base}"/>
<path d="M9 24Q9 17 16 17H37Q41 17 43.5 20.5L46 24H84Q91 24 91 31V81Q91 87 85 87H15Q9 87 9 81Z" fill="url(#${id}-t)"/>
${folhas}
<path d="M16 40H90Q95 40 94.2 45L89.5 82Q88.8 87 83 87H15Q9 87 9 81V47Q9 40 16 40Z" fill="${base}"/>
<path d="M16 40H90Q95 40 94.2 45L89.5 82Q88.8 87 83 87H15Q9 87 9 81V47Q9 40 16 40Z" fill="url(#${id}-f)"/>
<path d="M16 40.6H90Q94.2 40.6 93.6 45" fill="none" stroke="#fff" stroke-opacity="${escuro ? 0.35 : 0.75}" stroke-width="1"/>
</g></svg>`;
  }

  // marcas das editorias (lab/marca), para o canto dos arquivos
  const MARCAS = {
    lente: ['<circle cx="37" cy="50" r="28"/><circle cx="63" cy="50" r="28"/>', '<path d="M50 25.3A28 28 0 0 1 50 74.7A28 28 0 0 1 50 25.3Z"/>'],
    avanco: ['<path d="M10 20V80L56 50Z"/><path d="M40 20V80L86 50Z"/>', '<path d="M40 39.6L56 50L40 60.4Z"/>'],
    losangos: ['<path d="M37 22L65 50L37 78L9 50Z"/><path d="M63 22L91 50L63 78L35 50Z"/>', '<path d="M35 50L50 35L65 50L50 65Z"/>'],
    edicao: ['<path d="M16 41H60V85H16Z"/><circle cx="60" cy="41" r="26"/>', '<path d="M60 41H34A26 26 0 0 0 60 67Z"/>'],
  };

  // arquivo: folha de papel com canto dobrado, faixa de cor e marca da editoria
  function arquivo(p = {}) {
    const id = 'ga' + (++serie), c = cor(p.cor || 'azul'), m = MARCAS[p.marca] || MARCAS.lente;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="gira-arquivo" aria-hidden="true"><defs>
<linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#e9e4dc" stop-opacity="1"/></linearGradient>
<filter id="${id}-s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.5" stdDeviation="2" flood-color="#000" flood-opacity=".25"/></filter></defs>
<g filter="url(#${id}-s)"><path d="M22 8H62L80 26V90Q80 92 78 92H22Q20 92 20 90V10Q20 8 22 8Z" fill="#fbf8f4"/>
<path d="M22 8H62L80 26V90Q80 92 78 92H22Q20 92 20 90V10Q20 8 22 8Z" fill="url(#${id}-g)"/>
<path d="M20 70H80V90Q80 92 78 92H22Q20 92 20 90Z" fill="${c}"/>
<path d="M62 8V24Q62 26 64 26H80Z" fill="#e2dcd2"/></g>
<g transform="translate(34 26) scale(.32)"><g fill="none" stroke="#141414" stroke-width="5">${m[0]}</g><g fill="#141414">${m[1]}</g></g></svg>`;
  }

  function sortear(rnd = Math.random) {
    const um = a => a[Math.floor(rnd() * a.length)];
    const fundo = um(PALETA);
    const claras = PALETA.filter(c => !ESCURAS.has(c)), escuras = PALETA.filter(c => ESCURAS.has(c));
    return {
      fundo, cor: ESCURAS.has(fundo) ? um(claras) : um(escuras.concat(['papel'])),
      forma: um(FORMAS), arranjo: um(ARRANJOS), estilo: um(['solido', 'contorno']), transparencia: rnd() > 0.4,
    };
  }

  raiz.GiraIcones = { CORES, PALETA, FORMAS, FORMAS_BASE, ARRANJOS, ESCURAS, MARCAS, SQUIRCLE, icone, pasta, arquivo, sortear, cor };
})(typeof window !== 'undefined' ? window : globalThis);
