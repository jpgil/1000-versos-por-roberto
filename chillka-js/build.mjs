#!/usr/bin/env node
/*
 * Compilador del libro: content/libro.md  →  <salida>/index.html
 *
 * Uso (desde la carpeta del libro):
 *        node chillka-js/build.mjs             compila y muestra el recuento de versos
 *        node chillka-js/build.mjs --revisar   solo muestra el recuento, no escribe
 *        node chillka-js/build.mjs ruta/libro  compila otra carpeta de libro
 *
 * Sin dependencias. Las reglas de escritura del manuscrito están en
 * content/instrucciones.md; aquí solo se transforman en HTML.
 *
 * El HTML generado trae el libro completo como un flujo de bloques
 * (#texto). reader.js lo pagina en pantalla (doble hoja o una hoja) y,
 * al imprimir, book.css usa el mismo flujo con saltos de página de papel.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve, relative, sep } from 'node:path';

// La carpeta del libro es el primer argumento (por defecto, la carpeta actual).
const argumentos = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const raiz = resolve(argumentos[0] || process.cwd());
const FUENTE = join(raiz, 'content', 'libro.md');
let rutaLib = 'chillka-js';   // ruta (relativa al index.html generado) de la carpeta chillka-js
const META = 1000;

// ---------------------------------------------------------------------------
// Front matter (subconjunto de YAML: «clave: valor» y listas «  - elemento»)

function leerPropiedades(texto) {
  const m = texto.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { props: {}, cuerpo: texto };
  const props = {};
  let lista = null;
  for (const linea of m[1].split('\n')) {
    if (!linea.trim() || linea.trim().startsWith('#')) continue;
    const item = linea.match(/^\s+-\s+(.*)$/);
    if (item && lista) { props[lista].push(limpiarValor(item[1])); continue; }
    const kv = linea.match(/^([\w-]+):\s*(.*)$/);
    if (!kv) continue;
    if (kv[2] === '') { lista = kv[1]; props[lista] = []; }
    else { lista = null; props[kv[1]] = limpiarValor(kv[2]); }
  }
  return { props, cuerpo: texto.slice(m[0].length) };
}

function limpiarValor(v) {
  v = v.trim();
  if (/^".*"$|^'.*'$/.test(v)) v = v.slice(1, -1);
  return v;
}

// ---------------------------------------------------------------------------
// Limpieza de lo que es solo para el autor

function limpiarParaLibro(texto) {
  return texto
    .replace(/\r\n?/g, '\n')
    .replace(/%%[\s\S]*?%%/g, '')                       // comentarios de Obsidian
    .replace(/^> \[![\w-]+\][+-]?.*\n(?:>.*\n?)*/gm, ''); // callouts: notas del autor
}

// ---------------------------------------------------------------------------
// Markdown en línea

const escapar = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function enLinea(s) {
  let h = escapar(s.trim());
  h = h.replace(/!?\[\[([^\]|#]*)(?:#([^\]|]*))?(?:\|([^\]]*))?\]\]/g, (_, d, a, alias) => alias || d || a || '');
  h = h.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
  h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  h = h.replace(/(^|[^*\w])\*(?!\s)(.+?)\*(?!\w)/g, '$1<em>$2</em>');
  return h;
}

const sinMarcas = (s) => s.replace(/\*+/g, '').trim();

// ---------------------------------------------------------------------------
// Reconocimiento de líneas especiales

const RE = {
  pieza: /^###\s+(.+)$/,                 // ### Título de pieza
  negrita: /^\*\*([^*]+)\*\*$/,          // **TÍTULO DE PIEZA**
  nota: /^\*\((.+)\)\*\s*:?$/,           // *(aclaración)*
  marca: /^(\d+)(?:\s*[-–—]\s*(.*))?$/,  // 3   ·   3 - *(aclaración)*
  salto: /^(?:-{3,}|\*{3,})$/,           // --- fuerza salto de página
  cursiva: /^\*[^*].*\*$/,               // *verso en cursiva*
  etiqueta: /^(?:\d+\s*[-–—]\s*)?\*[^*]+:\*:?\s*$|^(?:\d+\s*[-–—]\s*)?\*[^*]+\*:\s*$/, // *Estrella:*  ·  1 - *Lupchi:*
  romano: /^([IVXLC]+)\s*[-–—]\s*(.+)$/,
};

// ---------------------------------------------------------------------------
// Capítulos y bloques

function partirCapitulos(cuerpo) {
  const caps = [];
  let actual = null;
  for (const linea of cuerpo.split('\n')) {
    const h2 = linea.match(/^##\s+(.+?)\s*$/);
    if (h2) { actual = { titulo: h2[1], lineas: [] }; caps.push(actual); continue; }
    if (/^#\s/.test(linea)) continue; // un # suelto no forma parte del libro
    if (actual) actual.lineas.push(linea.replace(/\s+$/, ''));
  }
  return caps;
}

function partirBloques(lineas) {
  const bloques = [];
  let b = [];
  const cerrar = () => { if (b.length) bloques.push(b); b = []; };
  for (const l of lineas) {
    if (!l.trim()) { cerrar(); continue; }
    if (RE.pieza.test(l) || RE.salto.test(l.trim())) { cerrar(); bloques.push([l]); continue; }
    b.push(l);
  }
  cerrar();
  return bloques;
}

const norm = (s) => s.normalize('NFC').trim().toLowerCase();

function compilar(texto) {
  const { props, cuerpo } = leerPropiedades(texto);
  const enLista = (clave, titulo) => (props[clave] || []).some((t) => norm(t) === norm(titulo));
  const caps = partirCapitulos(limpiarParaLibro(cuerpo)).filter((c) => !enLista('omitir', c.titulo));

  const recuento = [];
  const indice = [];
  const html = [];
  let id = 0;

  caps.forEach((cap, n) => {
    const prosa = enLista('prosa', cap.titulo);
    const cuenta = !enLista('fuera_de_recuento', cap.titulo);
    const tipo = prosa ? 'prosa' : 'verso';
    const capId = 'cap-' + (n + 1);
    let versos = 0, lineasProsa = 0;

    const rom = cap.titulo.match(RE.romano);
    const numero = rom ? rom[1] : '';
    const nombre = rom ? rom[2] : cap.titulo;
    indice.push({ id: capId, numero, nombre });
    html.push(
      `<h2 class="capitulo" id="${capId}" data-tipo="${tipo}">` +
      (numero ? `<span class="cap-numero">${numero}</span>` : '') +
      `<span class="cap-nombre">${enLinea(nombre)}</span></h2>`
    );

    let primero = true; // el primer párrafo tras un título no lleva sangría
    for (const bloque of partirBloques(cap.lineas)) {
      const lineas = [...bloque];

      if (lineas.length === 1 && RE.salto.test(lineas[0].trim())) { html.push('<hr class="salto">'); continue; }
      const h3 = lineas[0].match(RE.pieza);
      if (h3) { html.push(`<h3 class="pieza" id="p-${++id}" data-tipo="${tipo}">${enLinea(h3[1])}</h3>`); primero = true; continue; }

      // Encabezados que pueden venir pegados al inicio de un bloque.
      while (lineas.length) {
        const l = lineas[0].trim();
        let m;
        if ((m = l.match(RE.negrita))) {
          html.push(`<h3 class="pieza" id="p-${++id}" data-tipo="${tipo}">${enLinea(m[1])}</h3>`);
        } else if ((m = l.match(RE.nota))) {
          html.push(`<p class="nota" data-tipo="${tipo}">(${enLinea(m[1])})</p>`);
        } else if (lineas.length === 1 && (m = l.match(RE.marca))) {
          html.push(`<p class="marca" data-tipo="${tipo}"><span class="marca-num">${m[1]}</span>` +
            (m[2] ? ` <span class="marca-nota">${enLinea(m[2].replace(/:(\*?)\s*:?\s*$/, '$1'))}</span>` : '') + '</p>');
        } else break;
        lineas.shift();
        primero = true;
      }
      if (!lineas.length) continue;

      const todoCursiva = lineas.every((l) => RE.cursiva.test(l.trim()));
      if (prosa && !todoCursiva) {
        // Párrafo de prosa: las líneas cortadas a mano se unen.
        html.push(`<p class="parrafo${primero ? ' primero' : ''}" data-tipo="prosa">${enLinea(lineas.join(' ').replace(/\s+/g, ' '))}</p>`);
        lineasProsa += lineas.length;
      } else {
        const vs = lineas.map((l) => {
          const t = l.trim();
          const esEtiqueta = RE.etiqueta.test(t);
          if (!esEtiqueta && !/^\d+$/.test(t)) prosa ? lineasProsa++ : versos++;
          return `<span class="verso${esEtiqueta ? ' etiqueta' : ''}">${enLinea(t)}</span>`;
        });
        html.push(`<div class="estrofa" data-tipo="${tipo}">${vs.join('')}</div>`);
      }
      primero = false;
    }
    recuento.push({ titulo: cap.titulo, versos, lineasProsa, cuenta });
  });

  return { props, indice, cuerpoHtml: html.join('\n'), recuento };
}

// ---------------------------------------------------------------------------
// Página

function pagina({ props, indice, cuerpoHtml }) {
  const t = (k, d = '') => escapar(props[k] || d);
  const titulo = props.titulo || 'Libro';
  const tituloHtml = escapar(titulo).replace(/\s+por\s+/, '<br><span class="titulo-por">por</span> ');
  const descripcion = [props.subtitulo, props.antetitulo].filter(Boolean).join('. ');
  const filaPortada = `<li><a href="#portada" data-ir="portada"><span class="ind-numero"></span><span class="ind-nombre">Portada</span><span class="ind-relleno"></span><span class="ind-pagina"></span></a></li>`;
  const filasIndice = filaPortada + '\n' + indice.map((c) =>
    `<li><a href="#${c.id}" data-ir="${c.id}"><span class="ind-numero">${c.numero}</span>` +
    `<span class="ind-nombre">${enLinea(c.nombre)}</span><span class="ind-relleno"></span><span class="ind-pagina"></span></a></li>`).join('\n');

  return `<!DOCTYPE html>
<!-- ARCHIVO GENERADO por build.mjs desde content/libro.md. No editar a mano: editar el manuscrito y volver a compilar. -->
<html lang="${t('idioma', 'es')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escapar(titulo)}</title>
<meta name="description" content="${escapar(props.descripcion || descripcion)}">
${props.url ? `<link rel="canonical" href="${t('url')}">\n<meta property="og:url" content="${t('url')}">` : ''}
<meta property="og:title" content="${escapar(titulo)}">
<meta property="og:description" content="${escapar(props.descripcion || props.subtitulo || '')}">
<meta property="og:type" content="book">
<meta property="og:locale" content="es_CL">
<meta name="twitter:card" content="summary">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Book', name: titulo, inLanguage: props.idioma || 'es', description: props.descripcion || props.subtitulo || '', genre: props.subtitulo || '', ...(props.url ? { url: props.url } : {}) })}</script>
<meta name="theme-color" content="#f5efe2">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${rutaLib}/book.css">
<link rel="stylesheet" href="${rutaLib}/themes/${escapar(props.tema || 'libro-antiguo')}.css">
<script>document.documentElement.classList.add('visor');</script>
</head>
<body>
<article id="texto" lang="${t('idioma', 'es')}">

<section class="portada" id="portada">
  <div class="marco">
    <p class="antetitulo">${t('antetitulo')}</p>
    <div class="ornamento" aria-hidden="true">❦</div>
    <h1 class="titulo">${tituloHtml}</h1>
    <div class="filete" aria-hidden="true"></div>
    <p class="subtitulo">${t('subtitulo')}</p>
    ${props.autor ? `<p class="autor">${t('autor')}</p>` : ''}
    <div class="ornamento ornamento-pie" aria-hidden="true">✦ ✦ ✦</div>
    <p class="pie">${t('pie')}</p>
  </div>
</section>

<nav class="indice" id="indice" aria-label="Índice">
  <h2 class="indice-titulo">Índice</h2>
  <ol>
${filasIndice}
  </ol>
</nav>

${cuerpoHtml}

<p class="colofon">❦</p>
</article>
<script src="https://cdn.jsdelivr.net/npm/page-flip@2.0.7/dist/js/page-flip.browser.js" integrity="sha384-L4eWrYFdqQ+LoGA0MMuqLqzV13x7SKkQaqacy4MED8e815dS37tTKlO/6xBEUpZW" crossorigin="anonymous"></script>
<script src="${rutaLib}/reader.js"></script>
</body>
</html>
`;
}

// ---------------------------------------------------------------------------

const resultado = compilar(readFileSync(FUENTE, 'utf8'));

let poemas = 0, cuentos = 0;
console.log('Recuento por capítulo (versos · líneas de prosa):');
for (const r of resultado.recuento) {
  const marca = r.cuenta ? ' ' : '·';
  console.log(`  ${marca} ${r.titulo.padEnd(38)} ${String(r.versos).padStart(4)} · ${String(r.lineasProsa).padStart(3)}`);
  if (r.cuenta) { poemas += r.versos; cuentos += r.lineasProsa; }
}
const total = poemas + cuentos;
console.log(`  (· = fuera del recuento)`);
console.log(`Total: ${poemas} versos en poemas + ${cuentos} líneas en cuentos = ${total} (faltan ${Math.max(0, META - total)} para ${META}).`);

if (!process.argv.includes('--revisar')) {
  const props = resultado.props;
  // «salida»: carpeta de los artefactos generados («.» = la raíz del repositorio).
  const salida = (props.salida || 'artefactos').replace(/^\.?\/+|\/+$/g, '') || '.';
  const carpeta = resolve(raiz, salida);
  const enRaiz = carpeta === raiz;
  rutaLib = (relative(carpeta, join(raiz, 'chillka-js')) || '.').split(sep).join('/');
  mkdirSync(carpeta, { recursive: true });
  writeFileSync(join(carpeta, 'index.html'), pagina(resultado));

  // robots.txt y sitemap.xml tienen que estar en la raíz del sitio. «sitio» es esa URL base;
  // si no se indica, se deduce quitando «salida» del final de «url».
  const url = props.url;
  const sitio = props.sitio || (url && !enRaiz ? url.replace(new RegExp(salida.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/?$'), '') : url) || '';
  writeFileSync(join(raiz, 'robots.txt'), `User-agent: *\nAllow: /\n${sitio ? `Sitemap: ${sitio}sitemap.xml\n` : ''}`);
  if (url) writeFileSync(join(raiz, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${url}</loc></url>\n</urlset>\n`);

  // «redireccion»: si el libro no está en la raíz, un index.html mínimo en la raíz redirige a él (por defecto, sí).
  const redirige = !enRaiz && String(props.redireccion ?? 'si').toLowerCase() !== 'no';
  if (redirige) {
    const destino = salida + '/';
    writeFileSync(join(raiz, 'index.html'), `<!DOCTYPE html>\n<html lang="${escapar(props.idioma || 'es')}"><head><meta charset="utf-8"><title>${escapar(props.titulo || 'Libro')}</title>\n<meta http-equiv="refresh" content="0; url=${destino}">\n<link rel="canonical" href="${url || destino}">\n<meta name="robots" content="noindex">\n</head><body><p><a href="${destino}">Abrir el libro</a></p></body></html>\n`);
  }
  console.log(`Escrito ${join(salida, 'index.html')}${redirige ? ' (+ index.html de redirección en la raíz)' : ''} · ${resultado.indice.length} capítulos.`);
}
