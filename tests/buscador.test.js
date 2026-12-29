// tests/buscador.test.js
const assert = require('assert');
const B = require('../components/buscador.js');
const prod = (id, name, colorway, price, us, suela, ts) => ({ id, name, colorway, price, sizes: { us, uk: [], eu: ['42'] }, images: [`assets/${ts}-x.webp`], spec: { suela, coleccion: '' } });
const items = B.lista({
  brands: [{ slug: 'nike', name: 'Nike', models: [{ slug: 'mercurial', name: 'Mercurial' }] }, { slug: 'puma', name: 'Puma', models: [{ slug: 'ultra', name: 'Ultra' }] }],
  products: {
    'nike/mercurial': [prod('a', 'Nike Mercurial Vapor 17', 'Negro / Verde', 600000, ['9', '10,5'], 'FG ', 1781802620669), prod('b', 'Nike Mercurial Superfly 11', 'Rosa', 800000, ['8'], 'Sg', 1795713082904)],
    'puma/ultra': [prod('c', 'Puma Ultra 6 Ultímate', 'Blanco', 500000, [], 'FG', 1790000000000)],
    'otra/cosa': [prod('z', 'Sin marca', '', 1, ['9'], 'FG', 1)],
  },
});
const ids = (f) => B.buscar(items, f).map(x => x.p.id).join('');
assert.strictEqual(ids({}), 'bca', 'más nuevos primero, sin modelos inexistentes');
assert.strictEqual(ids({ talle: '9' }), 'a');
assert.strictEqual(ids({ talle: '10.5' }), 'a', 'coma o punto');
assert.strictEqual(ids({ q: 'vapor NEGRO' }), 'a', 'todas las palabras, en cualquier orden');
assert.strictEqual(ids({ q: 'ultimate' }), 'c', 'sin acentos');
assert.strictEqual(ids({ suela: 'FG', orden: 'menor' }), 'ca', 'suela con espacios');
assert.strictEqual(ids({ suela: 'SG' }), 'b', 'suela en minúsculas');
assert.strictEqual(ids({ precio: 600000, marca: 'nike' }), 'a');
assert.deepStrictEqual(B.talles(items), ['8', '9', '10.5'], 'orden numérico');
const f = { q: 'vapor 17', talle: '9.5', marca: 'nike', suela: 'FG', precio: 650000, orden: 'menor' };
assert.deepStrictEqual(B.leer(B.escribir(f)), f, 'la dirección conserva los filtros');
console.log('OK buscador');
