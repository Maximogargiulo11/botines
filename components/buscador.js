/* Lógica del buscador de botines (sin pantalla): se usa desde SearchScreen.jsx y desde tests/buscador.test.js.
   Se filtra por talle US porque es el que se carga por producto; los EU vienen iguales en casi todos. */
(function (raiz) {
  /* Equivalencia aproximada, tomada de la tabla de talles de Nike */
  const ARG = { 4.5: '35.5', 5: '36', 5.5: '37', 6: '37.5', 6.5: '38', 7: '39', 7.5: '39.5', 8: '40', 8.5: '41', 9: '41.5', 9.5: '42', 10: '43', 10.5: '43.5', 11: '44', 11.5: '44.5', 12: '45', 12.5: '46', 13: '46.5', 13.5: '47', 14: '47.5' };
  const normal = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const talle = (s) => String(s == null ? '' : s).trim().replace(',', '.');
  /* Las fotos se guardan como assets/<momento de carga>-nombre: sirve para ordenar por lo más nuevo */
  const cargado = (p) => { const m = /(\d{13})-/.exec((p.images && p.images[0]) || ''); return m ? Number(m[1]) : 0; };

  function lista(datos) {
    const marcas = {};
    (datos.brands || []).forEach(b => { marcas[b.slug] = b; });
    return Object.keys(datos.products || {}).flatMap(clave => {
      const [marca, modelo] = clave.split('/');
      const b = marcas[marca], m = b && b.models.find(x => x.slug === modelo);
      if (!m) return [];
      return datos.products[clave].map(p => {
        const spec = p.spec || {};
        return {
          p, marca, modelo, ruta: `/marcas/${marca}/${modelo}/${p.id}`,
          talles: ((p.sizes && p.sizes.us) || []).map(talle),
          suela: normal(spec.suela).toUpperCase(), precio: Number(p.price) || 0, cargado: cargado(p),
          texto: normal([b.name, m.name, p.name, p.colorway, spec.coleccion, spec.suela].join(' ')),
        };
      });
    });
  }

  function buscar(items, f) {
    const palabras = normal(f.q).split(/\s+/).filter(Boolean);
    const r = items.filter(x =>
      palabras.every(w => x.texto.includes(w)) &&
      (!f.talle || x.talles.includes(f.talle)) &&
      (!f.marca || x.marca === f.marca) &&
      (!f.suela || x.suela === f.suela) &&
      (!f.precio || x.precio <= f.precio));
    const orden = { menor: (a, b) => a.precio - b.precio, mayor: (a, b) => b.precio - a.precio }[f.orden] || ((a, b) => b.cargado - a.cargado);
    return r.sort(orden);
  }

  const talles = (items) => [...new Set(items.flatMap(x => x.talles))].filter(t => Number(t) > 0).sort((a, b) => a - b);

  /* Los filtros viajan en la dirección, para poder compartir una búsqueda o volver atrás sin perderla */
  function leer(query) {
    const q = new URLSearchParams(query);
    return {
      q: q.get('q') || '', talle: talle(q.get('talle')), marca: q.get('marca') || '', suela: (q.get('suela') || '').toUpperCase(),
      precio: Number(q.get('hasta')) || 0, orden: q.get('orden') || '',
    };
  }
  function escribir(f) {
    const q = new URLSearchParams();
    if (f.q.trim()) q.set('q', f.q.trim());
    if (f.talle) q.set('talle', f.talle);
    if (f.marca) q.set('marca', f.marca);
    if (f.suela) q.set('suela', f.suela);
    if (f.precio) q.set('hasta', f.precio);
    if (f.orden) q.set('orden', f.orden);
    const s = q.toString();
    return s ? '?' + s : '';
  }

  const CLAVE = 'bag:talle';
  const guardado = () => { try { return localStorage.getItem(CLAVE) || ''; } catch (e) { return ''; } };
  const guardar = (t) => { try { t ? localStorage.setItem(CLAVE, t) : localStorage.removeItem(CLAVE); } catch (e) {} };

  const api = { ARG, lista, buscar, talles, leer, escribir, guardado, guardar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.BAG_BUSCADOR = api;
})(typeof window !== 'undefined' ? window : this);
