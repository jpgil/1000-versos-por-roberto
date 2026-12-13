/*
 * Lector del libro: convierte el texto compilado (#texto) en hojas.
 * Sin dependencias, a la manera de Prezzme.
 *
 * Marcado que espera (lo genera build.mjs desde content/libro.md):
 *   <article id="texto">
 *     <section class="portada">…</section>   portada, hoja propia
 *     <nav class="indice">…</nav>             índice, hoja propia; se le agregan los números de página
 *     <h2 class="capitulo" id="cap-N">        cada capítulo empieza en hoja nueva
 *     <h3 class="pieza">, <p class="nota">, <p class="marca">   no quedan solos al pie de una hoja
 *     <div class="estrofa"><span class="verso">…</span>…</div>  nunca se corta, salvo que no quepa en una hoja entera
 *     <p class="parrafo">                     prosa: se corta entre palabras si hace falta
 *     <hr class="salto">                      salto de hoja forzado
 *   </article>
 *
 * Modos (se eligen solos y se recalculan al cambiar el tamaño de la ventana):
 *   doble   pantalla ancha y apaisada: libro abierto, dos hojas, la hoja gira al pasar.
 *   simple  celular o pantalla angosta: una hoja a la vez; se desliza o se toca.
 *
 * Teclas: → Espacio AvPág siguiente · ← Mayús+Espacio RePág anterior · Inicio / Fin ·
 *         I índice · F pantalla completa · H o ? ayuda · Esc cierra la ayuda.
 * Ratón: clic en la hoja derecha avanza, en la izquierda retrocede.
 * Táctil: deslizar a la izquierda o a la derecha; tocar el borde izquierdo retrocede.
 *
 * Dirección: #pag=N abre la página N; #cap-N abre el capítulo N.
 * Impresión: Cmd+P (Ctrl+P) o el botón Imprimir usan el texto continuo con
 * book.css @media print (A5). ?imprimir muestra en pantalla el texto continuo.
 */
(function () {
  'use strict';

  const raiz = document.documentElement;
  const texto = document.getElementById('texto');
  if (!texto) return;

  const parametros = new URLSearchParams(location.search);
  if (parametros.has('imprimir') || parametros.has('print')) {
    raiz.classList.remove('visor');
    raiz.classList.add('vista-impresion');
    return;
  }
  raiz.classList.add('visor');

  const PROPORCION = 0.68;               // ancho / alto de la hoja
  const ARRASTRE = '.capitulo, .pieza, .nota, .marca'; // no quedan al pie de una hoja
  const PALABRAS_MIN = 6;                // mínimo de palabras para cortar un párrafo
  const tituloLibro = document.title;
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

  const fuentes = Array.from(texto.children);
  fuentes.forEach((b, i) => { b.dataset.src = i; });

  // ---------------------------------------------------------------- DOM

  const visor = document.createElement('div');
  visor.id = 'visor';
  visor.setAttribute('aria-hidden', 'true'); // el texto completo sigue en #texto, legible por buscadores y lectores de pantalla
  visor.innerHTML =
    '<div id="escena"><div id="hojas"><div class="hoja izq"></div><div class="hoja der"></div></div></div>' +
    '<nav id="barra" aria-label="Navegación del libro">' +
    '<button type="button" data-accion="anterior" aria-label="Página anterior" title="Página anterior (←)">‹</button>' +
    '<span id="indicador" aria-live="polite"></span>' +
    '<button type="button" data-accion="siguiente" aria-label="Página siguiente" title="Página siguiente (→)">›</button>' +
    '<span class="sep"></span>' +
    '<button type="button" data-accion="indice" title="Índice (I)">Índice</button>' +
    '<button type="button" data-accion="pantalla" title="Pantalla completa (F)">⤢<span class="texto-largo"> Pantalla</span></button>' +
    '<button type="button" data-accion="imprimir" title="Imprimir o guardar en PDF">⎙<span class="texto-largo"> Imprimir</span></button>' +
    '<button type="button" data-accion="ayuda" aria-label="Ayuda" title="Ayuda (H)">?</button>' +
    '</nav>';
  const ayuda = document.createElement('div');
  ayuda.id = 'ayuda';
  ayuda.hidden = true;
  ayuda.innerHTML =
    '<div class="caja" role="dialog" aria-label="Cómo leer este libro"><h2>Cómo leer</h2><dl>' +
    '<dt><kbd>→</kbd> <kbd>Espacio</kbd></dt><dd>Página siguiente (o clic en la hoja derecha)</dd>' +
    '<dt><kbd>←</kbd></dt><dd>Página anterior (o clic en la hoja izquierda)</dd>' +
    '<dt><kbd>Inicio</kbd> <kbd>Fin</kbd></dt><dd>Portada · última página</dd>' +
    '<dt><kbd>I</kbd></dt><dd>Índice</dd>' +
    '<dt><kbd>F</kbd></dt><dd>Pantalla completa</dd>' +
    '<dt>Celular</dt><dd>Desliza la hoja, o toca el borde derecho o izquierdo</dd>' +
    '<dt>Papel</dt><dd>Botón Imprimir o <kbd>Cmd</kbd>+<kbd>P</kbd>: hojas A5, un capítulo por página</dd>' +
    '</dl><p>Toca en cualquier parte para cerrar</p></div>';
  const aviso = document.createElement('div');
  aviso.id = 'aviso';
  const medidor = document.createElement('div');
  medidor.id = 'medidor';
  medidor.setAttribute('aria-hidden', 'true');
  const sonda = document.createElement('div');
  sonda.id = 'sonda';
  document.body.append(visor, ayuda, aviso, medidor, sonda);

  const hojas = visor.querySelector('#hojas');
  const ranuraIzq = visor.querySelector('.hoja.izq');
  const ranuraDer = visor.querySelector('.hoja.der');
  const indicador = visor.querySelector('#indicador');
  const botonAnt = visor.querySelector('[data-accion="anterior"]');
  const botonSig = visor.querySelector('[data-accion="siguiente"]');
  if (!document.fullscreenEnabled) visor.querySelector('[data-accion="pantalla"]').remove();

  // ---------------------------------------------------------------- estado

  let paginas = [];      // elementos .pagina
  let capituloEn = {};   // id de capítulo → índice de página
  let medida = null;     // { doble, w, h, fuente }
  let pos = 0;           // primera página visible
  let girando = null;    // función que termina el giro en curso

  // ---------------------------------------------------------------- medidas

  function medir() {
    const W = document.documentElement.clientWidth;
    const H = sonda.offsetHeight || window.innerHeight;
    const barra = 48;
    const doble = W >= 860 && W / H >= 1.2;
    let w, h;
    if (doble) {
      h = Math.min(H - barra - 36, (W - 72) / 2 / PROPORCION, 980);
      w = h * PROPORCION;
    } else if (W <= 600) {
      w = W;
      h = H - barra;
    } else {
      h = Math.min(H - barra - 32, (W - 48) / PROPORCION, 980);
      w = h * PROPORCION;
    }
    w = Math.floor(w);
    h = Math.floor(h);
    const fuente = doble ? w * 0.043 : Math.max(15, Math.min(21, w * 0.047));
    return { doble, w, h, fuente: Math.round(fuente * 10) / 10 };
  }

  function aplicarMedida(m) {
    raiz.style.setProperty('--pag-w', m.w + 'px');
    raiz.style.setProperty('--pag-h', m.h + 'px');
    raiz.style.setProperty('--fuente', m.fuente + 'px');
    visor.classList.toggle('doble', m.doble);
    visor.classList.toggle('simple', !m.doble);
  }

  // ---------------------------------------------------------------- paginación

  function nuevaPagina(clase) {
    const p = document.createElement('div');
    p.className = 'pagina' + (clase ? ' ' + clase : '');
    p.innerHTML = '<header class="cabeza"></header><div class="cuerpo"></div><footer class="folio"></footer>';
    return p;
  }

  function clonar(fuente) {
    const c = fuente.cloneNode(true);
    if (c.id) c.dataset.ancla = c.id;
    c.removeAttribute('id');
    c.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
    return c;
  }

  function paginar() {
    paginas = [];
    capituloEn = {};
    medidor.textContent = '';
    let pag = null;
    let capitulo = '';

    const cuerpo = () => pag.querySelector('.cuerpo');
    const abrir = (clase) => {
      pag = nuevaPagina(clase);
      pag.dataset.capitulo = capitulo;
      medidor.appendChild(pag);
    };
    const cerrar = () => {
      if (pag && cuerpo().children.length) paginas.push(pag);
      if (pag) pag.remove();
      pag = null;
    };
    const cabe = () => {
      const c = cuerpo();
      const u = c.lastElementChild;
      return !u || u.getBoundingClientRect().bottom <= c.getBoundingClientRect().bottom + 0.5;
    };
    const vacia = () => cuerpo().children.length === 0;

    // Corta un párrafo en la última palabra que cabe; devuelve [parte, resto] o null.
    function cortarParrafo(n) {
      const cortes = [];
      const recorrido = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
      let t;
      while ((t = recorrido.nextNode())) {
        for (let i = 0; i < t.data.length; i++) if (t.data[i] === ' ') cortes.push({ nodo: t, i });
      }
      const partir = (k) => {
        const r1 = document.createRange();
        r1.setStart(n, 0);
        r1.setEnd(cortes[k].nodo, cortes[k].i);
        const r2 = document.createRange();
        r2.setStart(cortes[k].nodo, cortes[k].i + 1);
        r2.setEnd(n, n.childNodes.length);
        const a = n.cloneNode(false);
        a.appendChild(r1.cloneContents());
        a.classList.add('cortado');
        const b = n.cloneNode(false);
        b.appendChild(r2.cloneContents());
        b.classList.remove('primero');
        b.classList.add('continua');
        delete b.dataset.ancla;
        return [a, b];
      };
      let lo = PALABRAS_MIN - 1, hi = cortes.length - 1, mejor = -1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        const [a] = partir(mid);
        cuerpo().appendChild(a);
        const ok = cabe();
        a.remove();
        if (ok) { mejor = mid; lo = mid + 1; } else hi = mid - 1;
      }
      return mejor < 0 ? null : partir(mejor);
    }

    // Corta una estrofa por versos (solo si no cabe ni en una hoja entera).
    function cortarEstrofa(n) {
      const versos = Array.from(n.children);
      for (let k = versos.length - 1; k >= 1; k--) {
        const a = n.cloneNode(false);
        versos.slice(0, k).forEach((v) => a.appendChild(v.cloneNode(true)));
        cuerpo().appendChild(a);
        const ok = cabe();
        a.remove();
        if (ok) {
          const b = n.cloneNode(false);
          versos.slice(k).forEach((v) => b.appendChild(v.cloneNode(true)));
          b.classList.add('continua');
          delete b.dataset.ancla;
          return [a, b];
        }
      }
      return null;
    }

    function colocar(bloque) {
      const cola = [bloque];
      let intentos = 0;
      while (cola.length && intentos++ < 500) {
        const n = cola.shift();
        cuerpo().appendChild(n);
        if (cabe()) continue;
        n.remove();

        // Títulos y notas al final de la hoja: se van con el bloque que sigue.
        const hijos = Array.from(cuerpo().children);
        let desde = hijos.length;
        while (desde > 0 && hijos[desde - 1].matches(ARRASTRE)) desde--;
        const soloTitulos = desde === 0 && hijos.length > 0;

        if (n.matches('.parrafo')) {
          const partes = cortarParrafo(n);
          if (partes) {
            cuerpo().appendChild(partes[0]);
            cerrar(); abrir();
            cola.unshift(partes[1]);
            continue;
          }
        }
        if (!vacia() && !soloTitulos) {
          const arrastre = hijos.slice(desde);
          arrastre.forEach((e) => e.remove());
          cerrar(); abrir();
          arrastre.forEach((e) => cuerpo().appendChild(e));
          cola.unshift(n);
          continue;
        }
        // Hoja vacía (o solo con títulos): el bloque no cabe entero en ninguna hoja.
        const partes = n.matches('.estrofa') ? cortarEstrofa(n) : null;
        if (partes) {
          cuerpo().appendChild(partes[0]);
          cerrar(); abrir();
          cola.unshift(partes[1]);
        } else {
          cuerpo().appendChild(n); // se acepta que desborde
          cerrar(); abrir();
        }
      }
    }

    for (const fuente of fuentes) {
      if (fuente.matches('.portada')) {
        cerrar(); abrir('pagina-portada'); cuerpo().appendChild(clonar(fuente)); cerrar();
        continue;
      }
      if (fuente.matches('.indice')) {
        cerrar(); abrir('pagina-indice'); cuerpo().appendChild(clonar(fuente)); cerrar();
        continue;
      }
      if (fuente.matches('hr.salto')) { cerrar(); continue; }
      if (fuente.matches('.capitulo')) {
        cerrar();
        capitulo = (fuente.querySelector('.cap-nombre') || fuente).textContent.trim();
        abrir('inicio-capitulo');
      }
      if (!pag) abrir();
      colocar(clonar(fuente));
    }
    cerrar();

    // Folios, cabezas, lados y números del índice.
    paginas.forEach((p, i) => {
      const especial = p.matches('.pagina-portada, .pagina-indice');
      p.classList.add(i % 2 ? 'impar' : 'par');
      p.dataset.n = i;
      p.querySelector('.folio').textContent = especial ? '' : String(i);
      let cabeza = '';
      if (!especial && !p.matches('.inicio-capitulo')) {
        cabeza = medida.doble && i % 2 ? tituloLibro : p.dataset.capitulo;
      }
      p.querySelector('.cabeza').textContent = cabeza;
      p.querySelectorAll('.capitulo[data-ancla]').forEach((c) => { capituloEn[c.dataset.ancla] = i; });
    });
    paginas.forEach((p) => {
      p.querySelectorAll('.indice a[data-ir]').forEach((a) => {
        const n = capituloEn[a.dataset.ir];
        a.querySelector('.ind-pagina').textContent = n === undefined ? '' : String(n);
      });
    });
  }

  // ---------------------------------------------------------------- vista

  const total = () => paginas.length;
  const ultima = () => total() - 1;

  // Primera página visible del pliego que contiene la página i.
  function normalizar(i) {
    i = Math.max(0, Math.min(ultima(), i));
    if (!medida.doble) return i;
    return i === 0 ? 0 : (i % 2 ? i : i - 1);
  }

  function visibles(p) {
    if (!medida.doble) return { izq: null, der: paginas[p] };
    if (p === 0) return { izq: null, der: paginas[0] };
    return { izq: paginas[p] || null, der: paginas[p + 1] || null };
  }

  function siguienteDe(p) { return medida.doble ? (p === 0 ? 1 : p + 2) : p + 1; }
  function anteriorDe(p) { return medida.doble ? (p <= 1 ? 0 : p - 2) : p - 1; }

  function poner(ranura, pagina) {
    ranura.textContent = '';
    if (pagina) ranura.appendChild(pagina);
  }

  function actualizarHojas(p) {
    const v = visibles(p);
    hojas.classList.toggle('solo-der', medida.doble && !v.izq);
    hojas.classList.toggle('solo-izq', medida.doble && !!v.izq && !v.der);
  }

  function actualizarBarra() {
    const v = visibles(pos);
    let txt;
    if (pos === 0) txt = 'Portada';
    else if (medida.doble && v.izq && v.der) txt = `${pos}–${pos + 1} de ${ultima()}`;
    else txt = `${pos} de ${ultima()}`;
    indicador.textContent = txt;
    botonAnt.disabled = pos === 0;
    botonSig.disabled = siguienteDe(pos) > ultima();
    const hash = pos === 0 ? ' ' : '#pag=' + pos;
    if (location.hash !== hash.trim()) history.replaceState(null, '', hash === ' ' ? location.pathname + location.search : hash);
  }

  function mostrar(p, efecto) {
    if (girando) girando();
    p = normalizar(p);
    const anterior = pos;
    pos = p;
    const v = visibles(p);
    const animar = !sinMovimiento.matches && efecto;

    if (medida.doble && animar && (efecto === 'sig' || efecto === 'ant') && Math.abs(p - anterior) <= 2) {
      girar(anterior, p, efecto);
    } else {
      poner(ranuraIzq, v.izq);
      poner(ranuraDer, v.der);
      [v.izq, v.der].forEach((pg) => {
        if (!pg) return;
        pg.classList.remove('entra-sig', 'entra-ant', 'aparece');
        if (animar) {
          void pg.offsetWidth;
          pg.classList.add(medida.doble ? 'aparece' : (efecto === 'ant' ? 'entra-ant' : efecto === 'sig' ? 'entra-sig' : 'aparece'));
        }
      });
    }
    actualizarHojas(p);
    actualizarBarra();
  }

  // Giro de hoja en doble página: una hoja con frente y dorso rota sobre el lomo.
  function girar(desde, hasta, sentido) {
    const antes = visibles(desde);
    const despues = visibles(hasta);
    const giro = document.createElement('div');
    giro.className = 'giro ' + (sentido === 'sig' ? 'desde-der' : 'desde-izq');
    const frente = document.createElement('div');
    frente.className = 'cara frente';
    const dorso = document.createElement('div');
    dorso.className = 'cara dorso';
    giro.append(frente, dorso);

    if (sentido === 'sig') {
      poner(ranuraIzq, antes.izq);
      poner(ranuraDer, despues.der);
      if (antes.der) frente.appendChild(antes.der);
      if (despues.izq) dorso.appendChild(despues.izq);
    } else {
      poner(ranuraDer, antes.der);
      poner(ranuraIzq, despues.izq);
      if (antes.izq) frente.appendChild(antes.izq);
      if (despues.der) dorso.appendChild(despues.der);
    }
    hojas.appendChild(giro);
    void giro.offsetWidth;
    giro.style.transform = `rotateY(${sentido === 'sig' ? -180 : 180}deg)`;

    let hecho = false;
    const terminar = () => {
      if (hecho) return;
      hecho = true;
      girando = null;
      giro.remove();
      poner(ranuraIzq, despues.izq);
      poner(ranuraDer, despues.der);
    };
    girando = terminar;
    giro.addEventListener('transitionend', terminar, { once: true });
    setTimeout(terminar, 1000);
  }

  // ---------------------------------------------------------------- navegación

  const siguiente = () => { const p = siguienteDe(pos); if (p <= ultima()) mostrar(p, 'sig'); };
  const anterior = () => { if (pos > 0) mostrar(anteriorDe(pos), 'ant'); };
  const irA = (p) => mostrar(p, 'salto');
  const paginaIndice = () => Math.max(0, paginas.findIndex((p) => p.matches('.pagina-indice')));

  function pantallaCompleta() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  }

  function alternarAyuda(mostrarla) {
    ayuda.hidden = mostrarla === undefined ? !ayuda.hidden : !mostrarla;
  }

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!ayuda.hidden && e.key !== 'h' && e.key !== 'H' && e.key !== '?') {
      if (e.key === 'Escape') alternarAyuda(false);
      return;
    }
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': siguiente(); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': anterior(); break;
      case ' ': e.shiftKey ? anterior() : siguiente(); break;
      case 'Home': irA(0); break;
      case 'End': irA(ultima()); break;
      case 'i': case 'I': irA(paginaIndice()); break;
      case 'f': case 'F': pantallaCompleta(); break;
      case 'h': case 'H': case '?': alternarAyuda(); break;
      default: return;
    }
    e.preventDefault();
  });

  visor.querySelector('#barra').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const accion = b.dataset.accion;
    if (accion === 'anterior') anterior();
    else if (accion === 'siguiente') siguiente();
    else if (accion === 'indice') irA(paginaIndice());
    else if (accion === 'pantalla') pantallaCompleta();
    else if (accion === 'imprimir') window.print();
    else if (accion === 'ayuda') alternarAyuda();
    b.blur();
  });

  ayuda.addEventListener('click', () => alternarAyuda(false));

  let toque = null;
  let ignorarClic = false;
  visor.querySelector('#escena').addEventListener('click', (e) => {
    if (ignorarClic) { ignorarClic = false; return; }
    const enlace = e.target.closest('a[data-ir]');
    if (enlace) {
      e.preventDefault();
      const n = capituloEn[enlace.dataset.ir];
      if (n !== undefined) irA(n);
      return;
    }
    if (e.target.closest('a')) return;
    if (String(window.getSelection())) return;
    if (medida.doble) {
      const caja = hojas.getBoundingClientRect();
      if (e.clientX < caja.left + caja.width / 2) anterior(); else siguiente();
    } else {
      if (e.clientX < window.innerWidth * 0.3) anterior(); else siguiente();
    }
  });

  document.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) { toque = null; return; }
    toque = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!toque || !ayuda.hidden) return;
    const dx = e.changedTouches[0].clientX - toque.x;
    const dy = e.changedTouches[0].clientY - toque.y;
    toque = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      ignorarClic = true;
      setTimeout(() => { ignorarClic = false; }, 400);
      dx < 0 ? siguiente() : anterior();
    }
  }, { passive: true });

  // ---------------------------------------------------------------- inicio y cambios de tamaño

  function anclaActual() {
    const pg = paginas[pos];
    const primero = pg && pg.querySelector('.cuerpo > *');
    return primero ? Number(primero.dataset.src) : 0;
  }

  function paginaDeAncla(src) {
    let mejor = 0;
    paginas.forEach((p, i) => {
      const primero = p.querySelector('.cuerpo > *');
      if (primero && Number(primero.dataset.src) <= src) mejor = i;
    });
    return mejor;
  }

  function maquetar(conservar) {
    const nueva = medir();
    if (medida && nueva.doble === medida.doble && nueva.w === medida.w && nueva.h === medida.h && nueva.fuente === medida.fuente) return;
    const ancla = conservar ? anclaActual() : null;
    if (girando) girando();
    medida = nueva;
    aplicarMedida(medida);
    paginar();
    pos = 0;
    mostrar(ancla === null ? posicionInicial() : paginaDeAncla(ancla), null);
  }

  function posicionInicial() {
    const h = decodeURIComponent(location.hash.slice(1));
    const m = h.match(/^pag=(\d+)$/);
    if (m) return Number(m[1]);
    if (h && capituloEn[h] !== undefined) return capituloEn[h];
    return 0;
  }

  let espera = null;
  window.addEventListener('resize', () => {
    clearTimeout(espera);
    espera = setTimeout(() => maquetar(true), 180);
  });
  window.addEventListener('hashchange', () => {
    const p = posicionInicial();
    if (p !== pos) irA(p);
  });

  function avisar(mensaje) {
    aviso.textContent = mensaje;
    aviso.classList.add('visible');
    setTimeout(() => aviso.classList.remove('visible'), 4000);
  }

  let iniciado = false;
  function iniciar() {
    if (iniciado) return;
    iniciado = true;
    maquetar(false);
    avisar(medida.doble ? 'Usa ← → o haz clic en las hojas para pasar las páginas' : 'Desliza la hoja para pasar las páginas');
    // Si una fuente llega tarde, las medidas del texto cambian: se vuelve a paginar.
    if (document.fonts) document.fonts.addEventListener('loadingdone', () => { medida = null; maquetar(true); });
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(iniciar);
    setTimeout(iniciar, 2500);
  } else {
    iniciar();
  }
})();
