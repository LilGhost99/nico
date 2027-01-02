/* Revisa js/busca-banco.js contra datos/tarifa.json. Corre: node fuente/busca-revisa.mjs (agrega --lista para leer cada producto junto a las fracciones vecinas). */
import { readFileSync } from 'fs';
const raiz = new URL('../', import.meta.url), lee = (f) => readFileSync(new URL(f, raiz), 'utf8'), w = {};
for (const f of ['js/productos.js', 'js/busca-banco.js']) new Function('window', lee(f))(w);
const T = JSON.parse(lee('datos/tarifa.json')), F = new Map(T.F.map(f => [f[0], f])), C = T.F.map(f => f[0].replace(/\./g, '')), mal = [], vistas = new Set();
for (const p of w.BUSCAS) {
  const di = (t) => mal.push(`${p.k}: ${t}`), f = F.get(p.f), c = p.f.replace(/\./g, '');
  if (vistas.has(p.k)) di('clave repetida'); vistas.add(p.k);
  if (!f) { di(`la fracción ${p.f} no existe`); continue; }
  if (!f[5].some(n => n[0] === p.i)) di(`el NICO ${p.i} no existe`);
  if ((f[5].length > 1) !== !!p.m) di('m va solo cuando hay varios NICO');
  if (![1, 2, 3].includes(p.v) || p.h.length !== 3 || p.r.length !== 2 || p.a.length < 5 || p.w.length < 2) di('faltan datos');
  if (!w.BUSCAS_DIB[p.d] && !w.PRODUCTOS.P[p.d]) di('sin dibujo');
  const par = new Set(C.filter(x => x.startsWith(c.slice(0, 4))).map(x => x.slice(0, 6))).size, sub = C.filter(x => x.startsWith(c.slice(0, 6))).length;
  if (par > 1 && !p.w[2]) di('falta por qué esa subpartida'); if (sub > 1 && !p.w[3]) di('falta por qué esa fracción');
  for (const k in p.x) { if (c.startsWith(k)) di(`x ${k} es parte de la respuesta`); if (k.length % 2 || !C.some(x => x.startsWith(k))) di(`x ${k} no existe`); }
  for (const t of JSON.stringify([p.h, p.w, p.r, p.x]).matchAll(/(?<![\d.])(\d\d)(\d\d)?\.(\d\d)(?:\.(\d\d))?(?![\d%])/g)) { const k = t[0].replace(/\./g, ''); if (!C.some(x => x.startsWith(k))) di(`el texto menciona ${t[0]}, que no existe`); }
  if (/[¡!]/.test(JSON.stringify(p))) di('lleva signos de exclamación');
  if (process.argv.includes('--lista')) console.log(`\n${p.k} ${p.f} ${p.i} | ${p.a.join(' / ')}\n` + T.F.filter(x => x[0].startsWith(p.f.slice(0, 7))).map(x => `   ${x[0]} ${x[1].slice(0, 110)}`).join('\n') + `\n   NICO: ${f[5].find(n => n[0] === p.i)?.[1].slice(0, 120)}`);
}
console.log(mal.length ? mal.join('\n') : `Bien: ${w.BUSCAS.length} productos, edición ${T.ed}`); process.exitCode = mal.length ? 1 : 0;
