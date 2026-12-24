/* Giro 3D del Mambacurial atado al scroll.
   iniciarGiro3D(raiz) arranca sobre el markup de Home3DScreen y devuelve la función que lo apaga. */
window.iniciarGiro3D = function (raiz) {
  const $ = id => raiz.querySelector('#m3d-' + id);
  const BASE = 'hero3d/mambacurial-3/';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const seg = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const suave = t => t * t * (3 - 2 * t);

  const celu = matchMedia('(max-width:860px)');
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches ||
    (navigator.connection && navigator.connection.saveData) || !('createImageBitmap' in window);

  /* Son 325 cuadros del video (30 por segundo), sin la parte en que la suela queda quieta: 0-245 y 272-350.
     Se usa 1 de cada 2 en escritorio y todos en celular, donde son más chicos y el dedo mueve el giro de a poco. */
  const paso = celu.matches ? 1 : 2;
  const carpeta = BASE + (celu.matches ? 'm/' : 'd/');
  const TOTAL = 324 / paso + 1;
  const url = i => carpeta + String(i).padStart(3, '0') + '.webp';

  /* [avance del scroll, número de cuadro]. Nunca se frena del todo: mientras se lee cada texto sigue girando despacio. */
  const GIRO = [[0, 0], [.04, 3], [.18, 55], [.25, 65], [.39, 101], [.46, 112], [.63, 240], [.70, 248], [.81, 318], [.86, 324], [.88, 324], [.96, 290], [1, 286]];
  /* Curva suave que pasa por todos los puntos sin pasarse (cúbica monótona) */
  const PEND = (() => {
    const n = GIRO.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d[i] = (GIRO[i + 1][1] - GIRO[i][1]) / (GIRO[i + 1][0] - GIRO[i][0]);
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    return m;
  })();
  function giro(s) {
    let i = 0; while (i < GIRO.length - 2 && s > GIRO[i + 1][0]) i++;
    const [a, ya] = GIRO[i], [b, yb] = GIRO[i + 1], h = b - a, t = clamp((s - a) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ya + (t3 - 2 * t2 + t) * h * PEND[i] + (3 * t2 - 2 * t3) * yb + (t3 - t2) * h * PEND[i + 1];
  }
  /* [entra desde, visible desde, sale desde, oculto desde] */
  const TEXTOS = { p1: [-2, -1, .04, .09], p2: [.14, .18, .25, .29], p3: [.35, .40, .46, .50], p4: [.58, .63, .70, .73], p6: [.76, .81, .88, .91], p5: [.93, .97, 2, 3] };

  /* La barra del sitio cambia de alto según la pantalla: la escena ocupa justo lo que queda */
  function alturas() {
    const barra = document.querySelector('.bag-nav__inner'), aviso = document.querySelector('.bag-benefits-bar');
    raiz.style.setProperty('--nav', (barra ? barra.offsetHeight + 1 : 0) + 'px');
    raiz.style.setProperty('--barra', (aviso ? aviso.offsetHeight : 0) + 'px');
  }

  function quieta() {
    raiz.classList.add('static');
    for (const p of raiz.querySelectorAll('.paso')) {
      p.style.cssText = '';
      if (p.querySelector('img')) continue;
      const im = new Image();
      im.src = url(p.dataset.cuadro / paso | 0); im.alt = ''; im.width = 1336; im.height = 772;
      p.append(im);
    }
  }

  function animada() {
    raiz.classList.remove('static');
    const corte = new AbortController();
    const historia = $('historia'), escena = $('escena'), botin = $('botin'), lienzo = $('lienzo'), poster = $('poster'), avance = $('avance');
    const ctx = lienzo.getContext('2d', { alpha: false });
    lienzo.width = celu.matches ? 800 : 1336;
    lienzo.height = celu.matches ? 462 : 772;

    /* ----- Carga: primero cuadros salteados, para que el scroll responda enseguida ----- */
    const blobs = new Array(TOTAL), mapas = new Map(), pidiendo = new Set();
    let fallas = 0, muerto = false, dir = 1, dibujado = -1;
    const orden = [], visto = new Set();
    for (const salto of [16, 8, 4, 2, 1]) for (let i = 0; i < TOTAL; i += salto) if (!visto.has(i)) { visto.add(i); orden.push(i); }
    async function bajar() {
      while (orden.length && !muerto) {
        const i = orden.shift();
        try {
          const r = await fetch(url(i), { signal: corte.signal });
          /* El hosting devuelve la portada, con estado 200, si falta un archivo */
          if (!r.ok || !(r.headers.get('content-type') || '').startsWith('image/')) throw 0;
          blobs[i] = await r.blob();
          pedir();
        } catch {
          if (muerto) return;
          if (++fallas > TOTAL / 5) { muerto = true; quieta(); }
        }
      }
    }
    for (let n = 0; n < 10; n++) bajar();

    /* Siempre quedan listos unos cuadros salteados y, alrededor de la posición actual, todos.
       Así un deslizamiento rápido tiene qué mostrar sin decodificar de más. */
    const FIJO = celu.matches ? 8 : 6, VENTANA = 14, ATRAS = 5, JUNTOS = 4;
    let objetivo = 0;
    const hacen = i => i >= 0 && i < TOTAL && blobs[i] && !mapas.has(i) && !pidiendo.has(i);
    function pedir() {
      while (pidiendo.size < JUNTOS) {
        let i = -1;
        if (hacen(objetivo)) i = objetivo;
        for (let d = 1; i < 0 && d <= VENTANA; d++) {
          if (hacen(objetivo + d * dir)) i = objetivo + d * dir;
          else if (d <= ATRAS && hacen(objetivo - d * dir)) i = objetivo - d * dir;
        }
        for (let k = 0; i < 0 && k < TOTAL; k += FIJO) if (hacen(k)) i = k;
        if (i < 0) return;
        const n = i;
        pidiendo.add(n);
        createImageBitmap(blobs[n]).then(b => { if (muerto) b.close(); else mapas.set(n, b); }, () => { blobs[n] = null; })
          .finally(() => { pidiendo.delete(n); if (muerto) return; limpiar(); despertar(); pedir(); });
      }
    }
    function limpiar() {
      for (const [k, b] of mapas) {
        if (k % FIJO === 0 || k === dibujado || Math.abs(k - objetivo) <= VENTANA + 4) continue;
        b.close(); mapas.delete(k);
      }
    }
    /* Elige el cuadro listo más cercano al objetivo, pero solo entre el que se ve y el objetivo:
       si alguno falta, el botín espera un instante en vez de ir y volver. */
    function elegir(i) {
      if (dibujado < 0) { for (let d = 0; d < TOTAL; d++) { if (mapas.has(i - d)) return i - d; if (mapas.has(i + d)) return i + d; } return -1; }
      const v = Math.sign(dibujado - i);
      for (let k = i; k !== dibujado; k += v) if (mapas.has(k)) return k;
      return dibujado;
    }
    function dibujar(i) {
      objetivo = i;
      pedir();
      const k = elegir(i);
      if (k < 0 || k === dibujado) return;
      ctx.drawImage(mapas.get(k), 0, 0, lienzo.width, lienzo.height);
      if (dibujado < 0) poster.style.visibility = 'hidden';
      dibujado = k;
    }

    /* ----- Dónde está el botín en cada momento: centro x, centro y, ancho ----- */
    let W, H, LUGAR, inicio, largo;
    function medir() {
      alturas(); W = escena.clientWidth; H = escena.clientHeight;
      inicio = historia.offsetTop - parseFloat(getComputedStyle(escena).top); largo = historia.offsetHeight - H;
      const c = celu.matches, m = (a, b) => Math.min(a * W, b * H);
      const A = c ? [.5, .5, m(1.04, 1.1)] : [.5, .645, m(.84, 1.06)];
      const B = c ? [.5, .55, m(1.9, .86)] : [.72, .5, m(1.05, 1.62)];
      const C = c ? [.5, .52, m(1.04, 1)] : [.34, .5, m(.62, 1.3)];
      const D = c ? [.5, .48, m(1.06, 1)] : [.5, .38, m(.92, 1.5)];
      const F = c ? [.5, .52, m(1.04, 1)] : [.5, .42, m(.84, 1.4)];
      const E = c ? [.5, .415, m(1.02, .54)] : [.32, .5, m(.6, 1.3)];
      LUGAR = [[0, A], [c ? .11 : .04, A], [.18, B], [.25, B], [.39, C], [.46, C], [.61, D], [.71, D], [.81, F], [.88, F], [.96, E], [1, E]];
    }
    function entre(tabla, s, mezcla) {
      let i = 1; while (i < tabla.length - 1 && s > tabla[i][0]) i++;
      const [a, va] = tabla[i - 1], [b, vb] = tabla[i];
      return mezcla(va, vb, seg(s, a, b));
    }

    const SUAVIDAD = celu.matches ? .14 : .1; /* segundos que tarda en alcanzar al dedo */
    let s = 0, ultimo = 0, corriendo = false;
    const leer = () => clamp((scrollY - inicio) / largo, 0, 1);
    function pintar() {
      dibujar(Math.round(giro(s) / paso));
      const [x, y, w] = entre(LUGAR, s, (a, b, t) => a.map((v, i) => v + (b[i] - v) * suave(t)));
      botin.style.transform = `translate(${x * W - w / 2}px,${y * H - w * 772 / 1336 / 2}px) scale(${w / 1000})`;
      for (const id in TEXTOS) {
        const [a, b, c, d] = TEXTOS[id], en = suave(seg(s, a, b)), sa = suave(seg(s, c, d)), o = en * (1 - sa), e = $(id).style;
        e.opacity = o; e.visibility = o > .01 ? 'visible' : 'hidden';
        e.transform = `translateY(${(1 - en) * 28 - sa * 60}px)`;
      }
      avance.style.transform = `scaleX(${s})`;
    }
    function cuadro(t) {
      if (muerto) return;
      const meta = leer(), dt = Math.min(.05, (t - ultimo) / 1000 || .016); ultimo = t;
      if (Math.abs(meta - s) > .0002) dir = giro(s + Math.sign(meta - s) * .004) >= giro(s) ? 1 : -1;
      s += (meta - s) * (1 - Math.exp(-dt / SUAVIDAD));
      const llego = Math.abs(meta - s) < .0002; if (llego) s = meta;
      pintar();
      if (llego || muerto) corriendo = false; else requestAnimationFrame(cuadro);
    }
    function despertar() { if (!corriendo && !muerto) { corriendo = true; ultimo = performance.now(); requestAnimationFrame(cuadro); } }

    medir(); s = leer(); pintar();
    addEventListener('scroll', despertar, { passive: true });
    const tam = new ResizeObserver(() => { if (!muerto) { medir(); pintar(); despertar(); } });
    tam.observe(escena);
    return () => {
      muerto = true; corte.abort(); tam.disconnect(); removeEventListener('scroll', despertar);
      for (const b of mapas.values()) b.close();
      mapas.clear();
    };
  }

  if (quieto) { quieta(); return () => {}; }
  return animada();
};
