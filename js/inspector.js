/* Juego de inspector: se abre la caja, se pasa la lupa y se cruza la mercancía con la factura y el pedimento.
   INSPECTA genera las rondas y no toca la pantalla: se prueba en node. INSPECTOR dibuja la mesa y juega.
   Una ronda guarda lo que dice cada fuente: v.caja (lo que se ve), v.factura y v.pedimento. dif: {campo, fuente} o null; fuente es la que no coincide.
   Leyes cotejadas el 31 de diciembre de 2026: Ley Aduanera (reforma DOF 23-10-2026), Anexo 22 de las RGCE 2027, NOM-050-SCFI-2004 y 19 CFR. Marcas, empresas y números son inventados. */
window.INSPECTA = (() => {
  const azar = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const r1 = (n) => Math.round(n * 10) / 10, r2 = (n) => Math.round(n * 100) / 100;
  // [texto en español, en inglés, singular y plural en inglés, [material, en inglés], [otro material, en inglés], nombre en la etiqueta]
  const COSAS = {
    termo: ['Termos de {m}', 'Vacuum flasks, {m}', 'vacuum flask', 'vacuum flasks', ['acero inoxidable', 'stainless steel'], ['plástico', 'plastic'], 'Termo'],
    balon: ['Balones de {m}', 'Soccer balls, {m}', 'soccer ball', 'soccer balls', ['PVC', 'PVC'], ['cuero', 'leather'], 'Balón'],
    guitarra: ['Guitarras de {m}', 'Guitars, {m}', 'guitar', 'guitars', ['madera', 'wood'], ['plástico', 'plastic'], 'Guitarra'],
    paraguas: ['Paraguas de {m}', 'Umbrellas, {m}', 'umbrella', 'umbrellas', ['poliéster', 'polyester'], ['plástico', 'plastic'], 'Paraguas'],
    mochila: ['Mochilas de {m}', 'Backpacks, {m}', 'backpack', 'backpacks', ['poliéster', 'polyester'], ['cuero', 'leather'], 'Mochila'],
    audifonos: ['Audífonos de {m}', 'Headphones, {m}', 'pair of headphones', 'pairs of headphones', ['plástico', 'plastic'], ['aluminio', 'aluminum'], 'Audífonos'],
    oso: ['Osos de peluche de {m}', 'Teddy bears, {m}', 'teddy bear', 'teddy bears', ['poliéster', 'polyester'], ['algodón', 'cotton'], 'Oso de peluche'],
    lampara: ['Lámparas de {m}', 'Desk lamps, {m}', 'desk lamp', 'desk lamps', ['acero', 'steel'], ['plástico', 'plastic'], 'Lámpara'],
    taza: ['Tazas de {m}', 'Mugs, {m}', 'mug', 'mugs', ['gres', 'stoneware'], ['porcelana', 'porcelain'], 'Taza'],
    licuadora: ['Licuadoras con vaso de {m}', 'Blenders with a {m} jar', 'blender', 'blenders', ['vidrio', 'glass'], ['plástico', 'plastic'], 'Licuadora'] };
  const PAIS = { CHN: ['China', 'China'], VNM: ['Vietnam', 'Vietnam'], IND: ['India', 'India'], TUR: ['Turquía', 'Turkey'], USA: ['Estados Unidos', 'USA'], MEX: ['México', 'Mexico'] };
  const ORIGEN = { mx: ['CHN', 'VNM', 'IND', 'TUR', 'USA'], us: ['CHN', 'VNM', 'IND', 'TUR', 'MEX'] };
  const VENDE = { CHN: ['Lanhai', 'Ningbo, China'], VNM: ['Cat Linh', 'Hai Phong, Vietnam'], IND: ['Sundara', 'Chennai, India'], TUR: ['Karadal', 'Izmir, {Turquía|Turkey}'], USA: ['Mesa Verde', 'Dallas, {Estados Unidos|USA}'], MEX: ['Río Turbio', 'León, {México|Mexico}'] };
  const MARCAS = [['Tarvik', 'Tarvic'], ['Brumelo', 'Brunelo'], ['Nolvera', 'Nolvara'], ['Quintelo', 'Quintilo'], ['Zarpiko', 'Zarpico'], ['Velmora', 'Velnora']];
  const NIVEL = [0, 3, 8, 14, 22], nivel = (ok) => NIVEL.filter(n => (ok || 0) >= n).length; // aciertos que piden los niveles 1 a 5
  const TIPOS = [['cantidad', 1], ['origen', 1], ['material', 1], ['extra', 1], ['marca', 1], ['valor', 2], ['sello', 2], ['peso', 3], ['modelo', 3], ['moneda', 3], ['etiqueta', 3]];
  // Qué datos salen en cada lugar. El número es el nivel desde el que se ven
  const CAJA = { cantidad: 1, extra: 1, marca: 1, modelo: 3, material: 1, origen: 1, etiqueta: 3, peso: 3, sello: 2 }, FAC = { material: 1, cantidad: 1, origen: 1, marca: 1, modelo: 3, valor: 2, moneda: 2 }, PED = { material: 1, cantidad: 1, origen: 1, valor: 2, moneda: 2, peso: 3 };
  const VE = { mx: { caja: CAJA, factura: FAC, pedimento: { ...PED, sello: 2, etiqueta: 3 } }, us: { caja: CAJA, factura: { ...FAC, sello: 2 }, pedimento: PED } };
  const pais = (c) => c === 'us' ? 'us' : 'mx', FUENTES = ['caja', 'factura', 'pedimento'];
  const quien = (campo, c, n) => FUENTES.filter(f => VE[pais(c)][f][campo] <= n);
  // Cambia dos dígitos vecinos distintos: 482 por 428. null si no se puede
  const voltea = (t, R, desde = 0) => { const p = []; for (let i = desde; i < t.length - 1; i++) if (/\d\d/.test(t.slice(i, i + 2)) && t[i] !== t[i + 1] && !(i === desde && t[i + 1] === '0')) p.push(i); if (!p.length) return null; const i = p[R() * p.length | 0]; return t.slice(0, i) + t[i + 1] + t[i] + t.slice(i + 2); };

  // o: {s: semilla, c: curso, n: nivel, prod: tu producto, antes: tipos de las últimas rondas, fuerza: {campo, fuente} o 'cuadra'}
  const genera = (o) => {
    const R = azar(o.s), al = (L) => L[R() * L.length | 0], ent = (a, b) => a + Math.floor(R() * (b - a + 1)), c = pais(o.c), n = o.n || 1, antes = o.antes || [];
    const ids = Object.keys(COSAS), p = COSAS[o.prod] && R() < .35 ? o.prod : al(ids), P = PRODUCTOS.P[p].ped, sutil = n >= 4;
    let campo = null;
    if (o.fuerza) campo = o.fuerza === 'cuadra' ? null : o.fuerza.campo;
    else if (!(R() < .28 && antes.at(-1) !== 'cuadra')) { const L = TIPOS.filter(t => t[1] <= n && !antes.slice(-2).includes(t[0])), nuevos = L.filter(t => t[1] === n); campo = (n > 1 && nuevos.length && R() < .4 ? al(nuevos) : al(L))[0]; }
    const q = ent(n < 2 ? 4 : 5, [6, 8, 9, 11, 12][n - 1]) - (campo === 'extra' ? 1 : 0), ori = al(ORIGEN[c]), pu = ent(P.p[0] * 4, P.p[1] * 4) / 4, mon = c === 'us' || R() < .75 ? 'USD' : 'EUR', marca = al(MARCAS), dig = () => String(ent(1, 9)), letras = [...'ABCDEFGHJKLMNPRSTUVWXYZ'];
    const base = { cantidad: q, origen: ori, material: 0, marca: marca[0], modelo: `${marca[0][0]}${al(['K', 'R', 'X'])}-${dig()}${dig()}${dig()}`, valor: r2(q * pu), moneda: mon, etiqueta: c === 'us' ? 'marcada' : 'es', peso: 0, sello: al(letras) + al(letras) + Array.from({ length: 6 }, dig).join(''), extra: null };
    const fuente = campo && (o.fuerza?.fuente || al(campo === 'extra' || campo === 'etiqueta' ? ['caja'] : campo === 'valor' || campo === 'moneda' ? ['pedimento'] : quien(campo, c, n)));
    const hay = campo === 'cantidad' && fuente === 'caja' ? Math.max(3, q + (sutil ? al([-1, 1]) : al([-2, -1, 1, 2]))) : q; // piezas que de verdad vienen
    base.peso = r1(Math.max(hay, q) * P.kg * 1.08 + .6 + ent(1, 9) / 10);
    const neto = r1(q * P.kg), v = { caja: {}, factura: {}, pedimento: {} }, otros = (x) => ent(1, 9) * 100 + (x + 50) % 100; // tres dígitos que no se parecen a x
    for (const f of FUENTES) for (const k in VE[c][f]) if (VE[c][f][k] <= n) v[f][k] = base[k];
    if (campo) {
      const otro = (L, x) => al(L.filter(y => y !== x)), F = v[fuente];
      if (campo === 'cantidad') F.cantidad = fuente === 'caja' ? hay : Math.max(3, q + (sutil ? al([-1, 1]) : al([-2, 2, 3])));
      if (campo === 'origen') F.origen = otro(ORIGEN[c], ori);
      if (campo === 'material') F.material = 1;
      if (campo === 'marca') F.marca = sutil ? marca[1] : otro(MARCAS.map(m => m[0]), marca[0]);
      if (campo === 'modelo') { const [a, b] = base.modelo.split('-'); F.modelo = a + '-' + ((sutil && voltea(b, R)) || otros(+b)); }
      if (campo === 'valor') { const [e, d] = base.valor.toFixed(2).split('.'), t = sutil && voltea(e, R); F.valor = t ? +`${t}.${d}` : r2(base.valor * al([.5, .6, .7, 1.4])); }
      if (campo === 'moneda') (c === 'us' ? v.factura : F).moneda = mon === 'USD' ? 'EUR' : 'USD'; // el entry summary siempre va en dólares: lo malo es copiar los euros sin convertir
      if (campo === 'etiqueta') { F.etiqueta = c === 'us' ? 'sin' : 'en'; if (c === 'us') F.origen = null; }
      if (campo === 'peso') { const t = sutil && voltea(base.peso.toFixed(1).split('.')[0], R); F.peso = t ? r1(+t + base.peso % 1) : r1(base.peso * al([.6, .7, 1.4, 1.6])); }
      if (campo === 'sello') F.sello = (sutil && voltea(base.sello, R, 2)) || base.sello.slice(0, 5) + otros(+base.sello.slice(5));
      if (campo === 'extra') F.extra = otro(ids, p);
      // la factura siempre suma bien: si su cantidad es la equivocada, su total y el valor declarado salen de ahí
      if (campo === 'cantidad' && fuente === 'factura' && n > 1) v.factura.valor = v.pedimento.valor = r2(F.cantidad * pu);
    }
    // Datos que distraen pero son correctos: quién vende y el peso neto
    const vp = n >= 3 && R() < .5 ? al(Object.keys(VENDE).filter(k => k !== ori && k !== (c === 'us' ? 'USA' : 'MEX'))) : ori;
    const netoVa = n >= 3 && !['cantidad', 'extra'].includes(campo) && R() < .65 && Math.min(v.caja.peso, v.pedimento.peso) >= neto + .3;
    const total = v.caja.cantidad + (v.caja.extra ? 1 : 0), V = VENDE[vp];
    return { s: o.s, c, n, p, pu: n > 1 ? pu : null, neto: netoVa ? neto : null, vende: [V[0] + ' Trading', V[1].replace(/\{(.*)\|(.*)\}/, (_, a, b) => c === 'us' ? b : a), vp], v, dif: campo ? { campo, fuente } : null, lugar: v.caja.extra ? ent(0, total - 1) : -1, giro: Array.from({ length: total }, () => ent(-7, 7)), folio: ent(1204, 9876) };
  };
  // Cruza lo que se ve y devuelve los datos que no coinciden, como lo haría una persona. La prueba lo compara con dif
  const cruza = (r) => TIPOS.map(t => t[0]).filter(k => {
    if (k === 'extra') return !!r.v.caja.extra;
    if (k === 'etiqueta' && r.c === 'us') return r.v.caja.etiqueta === 'sin';
    return new Set(FUENTES.map(f => r.v[f][k]).filter(x => x !== undefined && x !== null)).size > 1; });
  // ¿Lo que marcó la persona es la diferencia? Vale tocar cualquiera de los lugares donde se nota
  const ETIQUETA = ['marca', 'modelo', 'material', 'origen', 'etiqueta'];
  const acierta = (r, { f, campo }) => { const d = r.dif?.campo; if (!d) return false; if (d === 'extra') return campo === 'cantidad' || campo === 'material' && f !== 'caja'; if (d === 'etiqueta') return f === 'caja' ? (r.c === 'us' ? campo === 'origen' : ETIQUETA.includes(campo)) : campo === (r.c === 'us' ? 'origen' : 'etiqueta'); if (d === 'moneda') return campo === 'valor' || campo === 'pu'; return campo === d; };

  const num = (x) => x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), may = (t) => t[0].toUpperCase() + t.slice(1);
  const mat = (r, f, en) => COSAS[r.p][4 + r.v[f].material][en ? 1 : 0];
  const cosas = (id, n, c) => { const T = PRODUCTOS.P[id].T, x = COSAS[id]; return `${n} ${c === 'us' ? x[n === 1 ? 2 : 3] : n === 1 ? T.s : id === 'audifonos' ? 'pares de audífonos' : T.p}`; };
  // El texto de un dato, tal como se lee en ese lugar
  const texto = (r, f, k) => { const V = r.v[f], us = r.c === 'us', en = us || (f === 'caja' && V.etiqueta === 'en'), x = V[k];
    if (k === 'cantidad') return `${x} ${us ? 'pieces' : 'piezas'}`;
    if (k === 'origen') return x ? PAIS[x][en ? 1 : 0] : us ? 'not shown' : 'no aparece';
    if (k === 'material') return f !== 'caja' ? COSAS[r.p][us ? 1 : 0].replace('{m}', mat(r, f, us)) : r.p === 'licuadora' ? (en ? `${may(mat(r, f, 1))} jar` : `Vaso de ${mat(r, f)}`) : may(mat(r, f, en));
    if (k === 'valor' || k === 'moneda') return `${V.moneda} ${num(V.valor)}`;
    if (k === 'pu') return `${r.v.factura.moneda} ${num(r.pu)}`;
    if (k === 'neto') return `${r.neto.toFixed(1)} kg`; if (k === 'peso') return `${x.toFixed(1)} kg`; if (k === 'vende') return `${r.vende[0]}, ${r.vende[1]}`;
    if (k === 'etiqueta') return f !== 'caja' ? 'Sí, puesta' : us ? '' : x === 'en' ? may(COSAS[r.p][2]) : COSAS[r.p][6];
    if (k === 'extra') return f === 'caja' ? `${cosas(r.p, V.cantidad, r.c)}${x ? ` ${us ? 'and' : 'y'} ${cosas(x, 1, r.c)}` : ''}` : cosas(r.p, V.cantidad, r.c);
    return String(x); };
  return { genera, cruza, acierta, texto, nivel, NIVEL, TIPOS, COSAS, PAIS, VE, FUENTES, quien };
})();

/* ---------- lo que se explica ---------- */
window.INSPECTA.TX = (() => {
  // mx: por qué importa, qué se hace y qué dice la ley (esto último solo sale en el curso ley). us: frase en inglés, en español, por qué, qué se hace, regla
  const sobra = (r) => r.v.caja.cantidad > r.v.pedimento.cantidad;
  const INEX = 'Poner un dato inexacto en el pedimento es una infracción (art. 184, fr. III). Antes de activar el semáforo se puede rectificar (art. 89).', DIEZ = 'Si lo no declarado pasa del 10% del valor declarado, la ley ordena el embargo (art. 151, fr. IV). Por eso conviene contar antes, mientras la carga espera en el almacén (art. 25).';
  const FACTURA = 'Aquí el pedimento no trae ese dato, así que se corrige la factura. Si también hubiera que cambiar el pedimento, se rectifica antes de activar el semáforo (art. 89).';
  const mx = {
    cantidad: ['Los impuestos se calculan con lo que de verdad llega. Un número equivocado hace que se pague de más o de menos.', 'Se cuenta otra vez y se corrige el papel equivocado antes de activar el semáforo. Si la aduana lo encuentra primero, puede iniciar un procedimiento.', (r) => sobra(r) ? DIEZ : INEX],
    origen: ['El país donde se fabricó puede cambiar lo que se paga. Lo que cuenta es dónde se hizo, no quién lo vendió.', 'Se le pide al fabricante una prueba del origen y se corrige el papel equivocado antes de activar el semáforo.', () => INEX],
    material: ['De qué está hecho un producto puede cambiar su código arancelario. Con el código cambian el impuesto y los permisos.', 'Se revisa la ficha técnica. Si queda duda, se analiza una muestra y se corrige la descripción.', () => INEX],
    marca: ['La marca ayuda a identificar la mercancía. Puede ser un error al escribirla, otro producto o una copia.', 'Se compara con el pedido y se le pregunta al proveedor. Si la factura está mal, se pide una corregida.', () => FACTURA],
    valor: ['Los impuestos salen del valor. Si se declara menos de lo que se pagó, se paga menos impuesto del que toca.', 'Se compara la factura con el comprobante de pago y se corrige el pedimento antes de activar el semáforo.', () => 'Si la corrección es espontánea no hay multa (art. 89). Por omitir impuestos, la multa va del 130% al 150% de lo omitido (art. 178, fr. I).'],
    moneda: ['Cien dólares y cien euros no valen lo mismo. Con la moneda equivocada, el cálculo de impuestos sale mal.', 'Se confirma en qué moneda se pagó y se corrige el pedimento.', () => INEX],
    peso: ['El peso ayuda a notar si falta o sobra algo. También pasa que alguien anotó el neto, que va sin la caja, en lugar del bruto.', 'Se pesa otra vez. Si la báscula está bien, se corrige el pedimento.', () => INEX],
    modelo: ['El modelo dice si llegó justo lo que se compró. De él pueden depender el precio y los permisos.', 'Se revisan el pedido y la ficha técnica, y se corrige el papel que esté mal.', () => FACTURA],
    etiqueta: ['Quien compra en México debe poder leer en español qué es y de dónde viene. En esta revisión la etiqueta se pide desde la entrada, y el pedimento decía que ya estaba puesta.', 'Se puede etiquetar en el almacén de la aduana, antes de activar el semáforo.', () => 'La NOM-050 pide la información en español. No cumplir una norma de información comercial es infracción (art. 184, fr. XIV) y causa de embargo (art. 151, fr. II). En el almacén se permite etiquetar (art. 25).'],
    sello: ['El candado, también llamado sello, cierra el contenedor y ayuda a notar si alguien lo abrió. Otro número puede ser un error al copiarlo o un candado cambiado.', 'Se revisa que la carga esté completa y se le pide una explicación al transportista. Si fue un error, se corrige el número.', () => 'Es una infracción que el número de candado del pedimento no sea el del candado que trae puesto (art. 186, fr. XVII).'],
    extra: ['Todo lo que entra al país se declara, aunque sea un regalo o una muestra.', 'Antes de activar el semáforo todavía se puede agregar al pedimento. Si la aduana lo encuentra sin declarar, puede iniciar un procedimiento.', () => DIEZ],
    cuadra: ['La mercancía, la factura y el pedimento dicen lo mismo. Revisar bien y no encontrar nada también es el trabajo.', 'La mercancía se entrega y sigue su camino.', () => 'Si no hay irregularidades, la mercancía se entrega de inmediato (art. 43).'] };
  const PAP = 'La factura debe decir qué es cada mercancía, cuánta viene, cuánto costó, en qué moneda y su país de origen (19 CFR 141.86).', AVISO = 'Avisar del error antes de que empiece una investigación, o sin saber de ella, se llama "prior disclosure" (práior disclóushur) y limita la multa (19 U.S.C. 1592 y 19 CFR 162.74).';
  const us = {
    cantidad: ['The quantity does not match.', 'La cantidad no coincide.', 'A CBP, la aduana de Estados Unidos, se le declara lo que de verdad llega.', 'Se cuenta otra vez. El "customs broker" (cástoms bróuker), que es el agente aduanal, corrige el papel equivocado.', PAP],
    origen: ['The country of origin does not match.', 'El país de origen no coincide.', 'El arancel puede cambiar según dónde se hizo el producto. Importa quién lo fabricó, no quién lo vendió.', 'Se le pide al fabricante una prueba del origen y se corrige el papel equivocado.', PAP],
    material: ['The description does not match the goods.', 'La descripción no coincide con la mercancía.', 'El material puede cambiar el código del producto y, con él, el arancel.', 'Se revisa la ficha técnica y se corrige la descripción.', PAP],
    marca: ['The brand does not match.', 'La marca no coincide.', 'Puede ser un error al escribirla, otro producto o una copia. Cuando confirma que es una copia, CBP la decomisa.', 'Se compara con el pedido y se pide la factura corregida.', 'Lo de las copias está en 19 CFR 133.21.'],
    valor: ['The value does not match the invoice.', 'El valor no coincide con la factura.', 'El "duty" (diúri), o arancel, suele calcularse sobre el valor. Un número menor significa pagar de menos.', 'El "customs broker" corrige el valor y se paga la diferencia.', AVISO],
    moneda: ['The currency does not match.', 'La moneda no coincide.', 'El "entry summary" lleva el valor en dólares. Aquí copiaron el total en euros sin convertirlo.', 'Se convierte el total a dólares y se corrige el "entry summary".', PAP],
    peso: ['The gross weight does not match.', 'El peso bruto no coincide.', '"Gross weight" (gróus uéit) es el peso con empaque. Si no coincide, puede faltar o sobrar algo.', 'Se pesa otra vez y se corrige el papel. A veces alguien anotó el "net weight", que va sin empaque.', ''],
    modelo: ['The model number does not match.', 'El número de modelo no coincide.', 'Con el modelo se comprueba que llegó justo lo que se compró.', 'Se revisa el pedido y se pide la factura corregida.', ''],
    etiqueta: ['The country of origin is not on the label.', 'El país de origen no está en la etiqueta.', 'Quien compra en Estados Unidos debe poder ver dónde se hizo. Por ejemplo: "Made in Vietnam".', 'CBP avisa al importador. Puede marcar bien la mercancía, sacarla del país o destruirla.', 'El país va en inglés, a la vista y de forma duradera (19 CFR 134.11). Las opciones están en 19 CFR 134.51.'],
    sello: ['The seal number is wrong.', 'El número de sello está mal.', 'El "seal" (siil) es el candado con número. Si no coincide, alguien pudo abrir la carga o copiar mal el número.', 'Se revisa que la carga esté completa y se le pregunta al transportista.', ''],
    extra: ['These goods were not declared.', 'Esta mercancía no se declaró.', 'Todo lo que entra se declara, aunque sea un regalo o una muestra.', 'El importador agrega lo que falta y paga lo que toca.', AVISO],
    cuadra: ['Everything matches.', 'Todo coincide.', 'La mercancía, la factura y el "entry summary" dicen lo mismo. Revisar bien y no encontrar nada también es el trabajo.', 'La carga sigue su camino.', ''] };
  const CAMPO = { cantidad: ['Cantidad', 'Quantity'], origen: ['País de origen', 'Country of origin'], material: ['Mercancía', 'Description of goods'], marca: ['Marca', 'Brand'], modelo: ['Modelo', 'Model'], valor: ['Valor de la factura', 'Entered value'], peso: ['Peso bruto', 'Gross weight'], sello: ['Número de candado', 'Seal number'], etiqueta: ['Etiqueta en español', ''], vende: ['Vendedor', 'Seller'], pu: ['Precio por pieza', 'Unit price'], neto: ['Peso neto', 'Net weight'] };
  const AYUDA = { cantidad: 'cantidad', origen: 'país de origen', material: 'qué es', marca: 'marca', modelo: 'modelo', valor: 'valor', peso: 'peso bruto', sello: 'número de sello', vende: 'quién vende', pu: 'precio por pieza', neto: 'peso neto', etiqueta: 'nombre del producto' };
  const NIV = ['', '', 'Desde ahora también revisas el valor y el candado.', 'Se suman el peso, el modelo, la moneda y la etiqueta.', 'Las diferencias ya son pequeñas: un dígito o una letra.', 'El último nivel: más piezas y diferencias pequeñas.'];
  return { mx, us, CAMPO, AYUDA, NIV };
})();

/* ---------- la mesa ---------- */
window.INSPECTOR = (() => {
  const I = window.INSPECTA, T = I.TX, W = 360, H = 240, Z = 2.3, ARO = 10; // ARO: grosor del metal de la lupa, igual que en css/inspector.css
  let X, $, $$, ic, esc, stage;
  const usa = (o) => { X = o; ({ $, $$, ic, esc, stage } = o); };
  const calma = () => A.calm.matches, lim = (n, a, b) => Math.max(a, Math.min(b, n)), us = () => r.c === 'us', vibra = (n) => { try { navigator.vibrate?.(n); } catch { /* no todos vibran */ } };
  const LUPA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"><circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/></svg>';
  const FLE = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? 'm14.500 6-6 6 6 6' : 'm9.500 6 6 6-6 6'}"/></svg>`;
  const datos = () => X.S.insp || {}, une = (a = {}, b = {}, nuevo = {}) => { const z = { ...a }; for (const k in b) z[k] = Math.max(z[k] || 0, b[k] || 0); z.ra = nuevo?.ra || 0; return z; };
  const entrada = () => { const d = datos(); return `<button class="caso" id="ins"><span class="ic">${LUPA}</span><span><b>Juego de inspector</b><small>${d.r > 1 ? `Cruza la mercancía con sus papeles. Tu mejor racha: ${d.r}.` : 'Abre la caja, pasa la lupa y encuentra lo que no cuadra.'}</small></span><em>${d.n || 0}</em></button>`; };

  let r, antes = [], abierta, sel, falla, listo, tut, frente, zonas;
  /* ----- dibujo. La luz entra por arriba a la izquierda: paredes de arriba e izquierda en sombra, sombras hacia abajo a la derecha.
     La mesa se dibuja dos veces: sin lupa los letreros son manchas de tinta; con lupa se leen ----- */
  const tx = (x, y, t, s, o = '') => `<text x="${x}" y="${y}" font-size="${s}" ${o}>${esc(t)}</text>`, raya = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${c}"/>`;
  const codigo = (x, y, w, h, s, c = '#23262F') => { let d = '', i = x; for (let n = s; i < x + w; n = (n * 7 + 3) % 31) { const g = .7 + n % 3 * .6; d += `M${i.toFixed(1)} ${y}h${g.toFixed(1)}v${h}h-${g.toFixed(1)}z`; i += g + .8 + n % 4 * .45; } return `<path d="${d}" fill="${c}"/>`; };
  const sombra = (d, dx, dy, t = 1) => [[1.35, .08], [1, .1], [.55, .14]].map(([m, o]) => `<g transform="translate(${dx * m} ${dy * m})" opacity="${o * t}">${d}</g>`).join('');
  const DEFS = `<defs>
    <linearGradient id="ipMe" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F6FA"/><stop offset=".45" stop-color="#C5CCD9"/><stop offset="1" stop-color="#98A2B6"/></linearGradient>
    <linearGradient id="ipCi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC08F"/><stop offset=".22" stop-color="#FF8A4C"/><stop offset=".7" stop-color="#E4622A"/><stop offset="1" stop-color="#A93F12"/></linearGradient>
    <linearGradient id="ipAc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8C94A6"/><stop offset=".3" stop-color="#F7F9FC"/><stop offset=".62" stop-color="#A9B1C2"/><stop offset="1" stop-color="#596176"/></linearGradient>
    <linearGradient id="ipLc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9DB59A"/><stop offset=".3" stop-color="#C3D8BC"/><stop offset="1" stop-color="#B2CAAB"/></linearGradient>
    <linearGradient id="ipPi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9C6A3B"/><stop offset="1" stop-color="#BD8750"/></linearGradient>
    <linearGradient id="ipSo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2B1605" stop-opacity=".62"/><stop offset=".55" stop-color="#2B1605" stop-opacity=".12"/><stop offset="1" stop-color="#2B1605" stop-opacity="0"/></linearGradient>
    <linearGradient id="ipTa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#F0EADC"/></linearGradient>
    <linearGradient id="ipKr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E0B27C"/><stop offset="1" stop-color="#C08C52"/></linearGradient>
    <pattern id="ipFi" width="46" height="38" patternUnits="userSpaceOnUse"><path d="M3 5l7 1M20 3l4-2M33 9l8-1M11 15l5 2M27 18l9 1M2 24l6-1M17 27l8 2M38 29l6-2M8 34l7-1M29 33l5 2" stroke="#7E5127" stroke-opacity=".34" stroke-width=".7" stroke-linecap="round"/><path d="M14 8l6 1M38 15l5-2M5 19l5 1M24 24l5-1M33 24l6 2M12 31l4 1M42 4l3 1" stroke="#FFE7C2" stroke-opacity=".5" stroke-width=".7" stroke-linecap="round"/></pattern>
    <pattern id="ipCo" width="5" height="4" patternUnits="userSpaceOnUse"><path d="M0 3.200q1.250-3.600 2.500 0t2.500 0" fill="none" stroke="#7B4D22" stroke-width=".8"/></pattern>
    <pattern id="ipCv" width="4" height="5" patternUnits="userSpaceOnUse"><path d="M3.200 0q-3.600 1.250 0 2.500t0 2.500" fill="none" stroke="#7B4D22" stroke-width=".8"/></pattern>
    <pattern id="ipBr" width="60" height="3" patternUnits="userSpaceOnUse"><path d="M0 .5h34M20 1.500h40M4 2.500h28" stroke="#fff" stroke-opacity=".3" stroke-width=".4"/><path d="M36 .5h22M0 1.500h16M38 2.500h20" stroke="#4A5266" stroke-opacity=".16" stroke-width=".4"/></pattern>
    <pattern id="ipGo" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0h6v6H0z" fill="#2C4054"/><path d="M0 6 6 0M-1 1l2-2M5 7l2-2" stroke="#3A5169" stroke-width="1"/><path d="M0 0l6 6" stroke="#22344A" stroke-width=".7"/></pattern></defs>`;
  const celdas = () => { // renglones de la etiqueta
    const V = r.v.caja, en = us() || V.etiqueta === 'en', L = [];
    L.push({ campo: 'marca', c: en ? 'Brand' : 'Marca', t: V.marca, m: V.modelo !== undefined }); if (V.modelo !== undefined) L.push({ campo: 'modelo', c: en ? 'Model' : 'Modelo', t: V.modelo, d: 1 });
    if (!us() && V.etiqueta) L.push({ campo: 'etiqueta', c: en ? 'Product' : 'Producto', t: I.texto(r, 'caja', 'etiqueta') });
    L.push({ campo: 'material', c: 'Material', t: I.texto(r, 'caja', 'material') }, { campo: 'origen', c: en ? 'Made in' : 'Hecho en', t: V.origen ? I.texto(r, 'caja', 'origen') : '' });
    const fil = L.filter(x => !x.d).length, alto = fil * 27 + 24, y0 = r.n > 1 ? Math.max(5, 74 - alto / 2) : 44; let y = y0 + 20;
    return { y0, alto, L: L.map(x => { const z = { ...x, f: 'caja', x: x.d ? 292 : 233, y: x.d ? y - 27 : y, w: x.m || x.d ? 57 : x.campo === 'origen' ? 84 : 114, h: 25 }; if (!x.d) y += 27; return z; }) };
  };
  const piezas = () => { const V = r.v.caja, n = V.cantidad + (V.extra ? 1 : 0), col = n <= 4 ? 2 : n <= 9 ? 3 : n <= 12 ? 4 : 5, fil = Math.ceil(n / col), cw = 150 / col, ch = 140 / fil, t = Math.min(cw - 1, ch - 3, 60); let k = 0;
    return Array.from({ length: n }, (_, i) => { const raro = i === r.lugar; return { raro, id: raro ? V.extra : r.p, cx: 38 + cw * (i % col + .5), cy: 36 + ch * ((i / col | 0) + .5), t, g: r.giro[i], num: raro ? 0 : ++k }; }); };
  const preparar = () => { const V = r.v.caja; zonas = [{ campo: 'cantidad', f: 'caja', x: 34, y: 32, w: 158, h: 146 }, ...celdas().L]; if (V.peso !== undefined) zonas.push({ campo: 'peso', f: 'caja', x: 60, y: 208, w: 106, h: 21 }); if (V.sello !== undefined) zonas.push({ campo: 'sello', f: 'caja', x: 240, y: 186, w: 98, h: 24 }); };
  const viruta = () => { let d = ['', '', ''], s = r.s >>> 0; const az = (n) => { s = (s * 1103515245 + 12345) >>> 0; return (s >>> 8) % n; }; for (let i = 0; i < 96; i++) { const x = 42 + az(138), y = 40 + az(130), a = az(26) - 13, b = az(26) - 13; d[i % 3] += `M${x} ${y}q${a} ${b / 2} ${a / 2 + b / 3} ${b}`; } return `<g fill="none" stroke-width="2.400" stroke-linecap="round"><path d="${d[0]}" stroke="#8A5A2C"/><path d="${d[1]}" stroke="#D3A063"/><path d="${d[2]}" stroke="#EBC48C"/></g>`; };
  const pintaMesa = (det) => {
    const V = r.v.caja, e = celdas(), pesa = V.peso !== undefined, ps = piezas(), tag = (o) => `<path d="M238 ${e.y0}h108l10 10v${e.alto - 14}q0 4-4 4H230q-4 0-4-4V${e.y0 + 10}z" ${o}/>`, caj = '<path d="M14 10h198v190H14z"/>';
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" class="ip-svg">${det ? '' : DEFS}${det ? '<path d="M-60-60h480v360H-60z" fill="url(#ipGo)"/>' : ''}
      ${pesa ? `${sombra('<rect x="8" y="4" width="210" height="232" rx="15"/>', 5, 6, 1.2)}<rect x="8" y="4" width="210" height="232" rx="15" fill="url(#ipMe)"/><rect x="8" y="4" width="210" height="232" rx="15" fill="url(#ipBr)"/><rect x="9" y="5" width="208" height="230" rx="14" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1"/><path d="M8 203h210v18q0 15-15 15H23q-15 0-15-15z" fill="#2A3146"/><path d="M8 203h210v1.500H8z" fill="#fff" opacity=".35"/>
        <rect x="57" y="206" width="112" height="25" rx="5" fill="#0E1220"/><rect x="60" y="208.500" width="106" height="20.500" rx="2.500" fill="url(#ipLc)"/><path d="M60 208.500h106v3H60z" fill="#22301F" opacity=".25"/>${det ? tx(113, 224, `${V.peso.toFixed(1)} kg`, 15, 'text-anchor="middle" fill="#1C2A1A" font-weight="800"') : raya(86, 214.500, 30, 8, '#4D6349') + raya(120, 217, 18, 5.500, '#4D6349')}
        ${[28, 42, 186, 200].map((x, i) => `<circle cx="${x}" cy="219" r="5" fill="#11162A"/><circle cx="${x}" cy="218" r="4.600" fill="${i === 3 ? '#58B395' : '#5B6580'}"/><path d="M${x - 3} 216.500q3-2.500 6 0" stroke="#fff" stroke-opacity=".5" stroke-width="1" fill="none"/>`).join('')}` : ''}
      ${pesa ? '' : `<path d="M14 232h198${Array.from({ length: 34 }, (_, i) => `M${14 + i * 6} 232v-${i % 5 ? 5 : 11}`).join('')}" stroke="#DCE6F2" stroke-opacity=".6" stroke-width="1" fill="none"/>`}
      ${sombra(caj, pesa ? 4 : 8, pesa ? 5 : 9, 1.3)}
      <path d="M24 20 14 10h198l-10 10z" fill="#CF9C63"/><path d="M14 10h198v2.600H14z" fill="#F2CF9C"/><path d="M14 10h198v2.600H14z" fill="url(#ipCo)"/><path d="m24 20-10-8v186l10-8z" fill="#D9A76D"/><path d="M14 12h2.600v186H14z" fill="url(#ipCv)"/><path d="m202 20 10-8v186l-10-8z" fill="#B98348"/><path d="M209.400 12h2.600v186h-2.600z" fill="url(#ipCv)"/><path d="M24 190 14 200h198l-10-10z" fill="#C48F55"/><path d="M14 197.400h198v2.600H14z" fill="url(#ipCo)"/>
      <path d="M24 20h178v170H24z" fill="#E9BF8B"/><path d="M26.500 22.500h173v165h-173z" fill="url(#ipPi)"/><path d="M26.500 22.500h173L187 36H39z" fill="#6E441D"/><path d="M26.500 22.500 39 36v138l-12.500 13.500z" fill="#7F5226"/><path d="M199.500 22.500 187 36v138l12.500 13.500z" fill="#D6A264"/><path d="M26.500 187.500 39 174h148l12.500 13.500z" fill="#E3B277"/><path d="M26.500 22.500h173v165h-173z" fill="url(#ipFi)"/>
      <path d="M39 36h148v138H39z" fill="#A87340"/>${viruta()}<path d="M39 36h148v138H39z" fill="url(#ipSo)"/><path d="M39 36h148v9l-139 4v125h-9z" fill="#2B1605" opacity=".3"/>
      <g class="ip-pzs">${ps.map(p => { const x = p.cx - p.t / 2, y = p.cy - p.t / 2; return `<g class="ip-pz"><g fill="#1F0F02">${[[.46, .16], [.4, .2], [.33, .24]].map(([q, o]) => `<ellipse cx="${p.cx + p.t * .07}" cy="${p.cy + p.t * .3}" rx="${p.t * q}" ry="${p.t * q * .5}" opacity="${o}"/>`).join('')}</g><svg x="${x}" y="${y}" width="${p.t}" height="${p.t}" viewBox="0 0 96 100"><g transform="rotate(${p.g} 48 50)">${PRODUCTOS.P[p.id].svg}</g></svg>${det && p.num ? `<circle cx="${p.cx + p.t * .36}" cy="${p.cy + p.t * .36}" r="6.800" fill="#fff"/><circle cx="${p.cx + p.t * .36}" cy="${p.cy + p.t * .36}" r="5.900" fill="#1E2026"/>${tx(p.cx + p.t * .36, p.cy + p.t * .36 + 2.900, p.num, 8.200, 'text-anchor="middle" fill="#fff" font-weight="800"')}` : ''}</g>`; }).join('')}</g>
      <path d="M292 ${e.y0 + 9}C262 ${e.y0 - 18} 236 ${e.y0 + 30} 200 ${e.y0 + 26}" fill="none" stroke="#0B1622" stroke-opacity=".34" stroke-width="2.600" transform="translate(2.500 3.500)"/>
      ${sombra(tag(''), 4, 5, 1.2)}${tag('fill="url(#ipTa)"')}${tag('fill="none" stroke="#B9AF98" stroke-width=".6"')}<path d="M230 ${e.y0 + 17}h122" stroke="#C9BFA8" stroke-width=".6"/>${codigo(322, e.y0 + e.alto - 27, 27, 17, r.s % 29 + 1)}
      <circle cx="292" cy="${e.y0 + 9}" r="5.400" fill="url(#ipAc)"/><circle cx="292" cy="${e.y0 + 9}" r="2.800" fill="#1B2A3A"/><path d="M292 ${e.y0 + 9}C262 ${e.y0 - 18} 236 ${e.y0 + 30} 200 ${e.y0 + 26}" fill="none" stroke="#F3E6CB" stroke-width="2" stroke-linecap="round"/><path d="M292 ${e.y0 + 9}C262 ${e.y0 - 18} 236 ${e.y0 + 30} 200 ${e.y0 + 26}" fill="none" stroke="#B59B6C" stroke-width="2" stroke-dasharray="1 2.400"/>
      ${e.L.map(c => !c.t ? '' : det ? tx(c.x + 2, c.y + 7.500, c.c, 6.400, 'fill="#5B5548" font-weight="600"') + tx(c.x + 2, c.y + 18, c.t, 8.200, 'fill="#1E2026" font-weight="800"') : raya(c.x + 2, c.y + 3.500, c.c.length * 2.700, 2.600, '#CFC6B2') + c.t.split(' ').reduce(([s, x], p) => [s + raya(x, c.y + 11, p.length * 4.400, 6, '#8B8678'), x + p.length * 4.400 + 3], ['', c.x + 2])[0]).join('')}
      ${V.sello !== undefined ? `<g fill="#06101C">${sombra('<rect x="228" y="178" width="122" height="38" rx="12"/><rect x="246" y="158" width="98" height="9" rx="3"/>', 4, 5, 1.2)}</g><path d="m246 160 5-2h84v9h-87z" fill="url(#ipAc)"/><path d="m246 160 5-2 1 9h-4z" fill="#fff"/><path d="M334 153h9q5 0 5 5v9q0 5-5 5h-9z" fill="url(#ipCi)"/>
        <rect x="228" y="178" width="122" height="38" rx="12" fill="url(#ipCi)"/><path d="M234 183.500h110" stroke="#fff" stroke-opacity=".55" stroke-width="1.600" stroke-linecap="round"/><path d="M233 186v22M235.800 186v22M343 186v22M345.800 186v22" stroke="#7C2C0A" stroke-opacity=".5" stroke-width="1"/><rect x="239.500" y="185.500" width="99" height="25" rx="4" fill="#8E3711"/><rect x="240" y="186.500" width="98" height="24" rx="3.500" fill="#FFF8EE"/>${det ? tx(289, 202.300, V.sello, 10.800, 'text-anchor="middle" fill="#1E2026" font-weight="800"') : raya(252, 194.500, 18, 8, '#8B8678') + raya(274, 194.500, 52, 8, '#8B8678')}` : ''}</svg>`;
  };
  // la tapa: dos hojas de cartón y una cinta que se despega
  const hojaCarton = (b) => `<svg viewBox="0 0 182 87" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h182v87H0z" fill="url(#ipKr)"/><path d="M0 0h182v87H0z" fill="url(#ipFi)"/>${b ? `<path d="M0 0h182v2H0z" fill="#6E441D"/><g fill="none" stroke="#7B4D22" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" opacity=".8"><path d="M22 70V46m-7 8 7-8 7 8M42 70V46m-7 8 7-8 7 8M13 75h38"/><path d="M146 45h16l-2 11q-1 6-6 6t-6-6zM154 62v10M147 75h14M152 45l-2 6 4 3-3 4"/></g><path d="M0 85h182v2H0z" fill="#7B4D22" opacity=".5"/>` : `<path d="M0 0h182v2.200H0z" fill="#FBE0B8"/><path d="M104 12h62v42h-62z" fill="#2B1605" opacity=".2" transform="translate(2 2.500)"/><path d="M104 12h62v42h-62z" fill="#FBF8F0"/><path d="M104 24h62M138 12v12" stroke="#8B8678" stroke-width=".8"/>${raya(108, 15.500, 24, 2.600, '#A9A393')}${raya(108, 19.800, 16, 2, '#CFC6B2')}${raya(142, 16.500, 18, 4, '#6B675B')}${codigo(109, 29, 52, 15, 9)}${raya(116, 47.500, 38, 2.600, '#A9A393')}<path d="M20 20q26-9 44 2" stroke="#8D5D2E" stroke-width="1.200" fill="none" opacity=".4"/>`}</svg>`;
  const TAPA = `<span class="ip-hc a">${hojaCarton(0)}</span><span class="ip-hc b">${hojaCarton(1)}</span><span class="ip-cinta"></span><span class="ip-rollo"></span>`;

  /* ----- documentos ----- */
  const nombre = (f) => f === 'factura' ? (us() ? 'Commercial invoice' : 'Factura') : us() ? 'Entry summary' : 'Pedimento';
  const campo = (f, k) => us() ? (k === 'valor' && f === 'factura' ? 'Total' : T.CAMPO[k][1]) : k === 'valor' && f === 'factura' ? 'Total' : k === 'origen' && f === 'factura' ? 'Hecho en' : T.CAMPO[k][0];
  const filas = (f) => { const V = r.v[f]; return (f === 'factura' ? ['material', 'cantidad', 'origen', 'marca', 'modelo', 'pu', 'valor', 'neto', 'sello'] : ['material', 'cantidad', 'origen', 'valor', 'peso', 'sello', 'etiqueta']).filter(k => k === 'pu' ? r.pu : k === 'neto' ? r.neto : V[k] !== undefined); };
  const dato = (f, k) => `<button class="ip-c k-${k}" data-f="${f}" data-k="${k}" aria-pressed="false"><small>${campo(f, k)}</small><b>${esc(I.texto(r, f, k))}</b></button>`;
  const LOGO = () => { const c = ['#B3243C', '#17694F', '#33459B', '#8A4B12'][r.folio % 4]; return `<svg viewBox="0 0 44 44" aria-hidden="true">${[`<path d="M4 30 22 6l18 24-18 8z" fill="${c}"/><path d="M22 6v32l18-8z" fill="#fff" opacity=".28"/>`, `<circle cx="22" cy="22" r="17" fill="${c}"/><path d="M6 24q8-7 16 0t16 0" stroke="#FDFBF4" stroke-width="3.500" fill="none"/>`, `<path d="M6 8h14v28H6z" fill="${c}"/><path d="M24 8h14v12H24zM24 24h14v12H24z" fill="${c}" opacity=".62"/>`][r.folio % 3]}</svg>`; };
  const SELLO = () => `<svg class="ip-tinta" viewBox="0 0 92 60" aria-hidden="true"><g fill="none" stroke="#33459B"><path d="M6 40c9-26 15-26 13-7s5 9 10-5 9-8 7 4 7 5 11-2 9-5 11 0 9 2 17-6" stroke-width="2.200" stroke-linecap="round"/><path d="M4 51h72" stroke-width="1" opacity=".5"/></g><g fill="none" stroke="#B3243C" opacity=".62" transform="rotate(-14 68 26)"><circle cx="68" cy="26" r="20" stroke-width="2.400"/><circle cx="68" cy="26" r="15" stroke-width="1" stroke-dasharray="3 1.600"/><path d="m61 26 5 5 9-10" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
  const hoja = (f) => `<section class="ip-hoja ${f}" data-h="${f}"><button class="ip-tab" data-tab="${f}">${nombre(f)}</button><div class="ip-papel">${f === 'factura' ? `<button class="ip-c ip-mem k-vende" data-f="factura" data-k="vende" aria-pressed="false">${LOGO()}<span><b>${esc(r.vende[0])}</b><small>${esc(r.vende[1])}</small></span><em>No. ${r.folio}</em></button>` : `<div class="ip-of"><svg viewBox="0 0 120 26" preserveAspectRatio="none" aria-hidden="true">${codigo(0, 0, 120, 26, r.folio % 29 + 1, '#2A3146')}</svg><p>${us() ? 'Simplificado para practicar' : 'Formato simplificado para practicar'}</p></div>`}<div class="ip-cs">${filas(f).map(k => dato(f, k)).join('')}${f === 'factura' ? SELLO() : ''}</div></div></section>`;
  const alFrente = (f, anima = true) => {
    frente = f; $$('.ip-hoja', stage).forEach(h => { const si = h.dataset.h === f; h.classList.toggle('fr', si); $('.ip-tab', h).setAttribute('aria-expanded', si); $('.ip-papel', h).inert = !si; });
    const d = f === 'factura' ? -1 : 1; if (anima) A.go($('.ip-hoja.fr', stage), [{ transform: 'rotate(.9deg)' }, { transform: `translate(${d * 52}px,-10px) rotate(${d * 5}deg)`, offset: .4 }, { transform: 'none' }], { duration: 360 }); revisa();
  };

  /* ----- lupa: x, y en unidades de la mesa ----- */
  let L = { x: 290, y: 196, tx: 290, ty: 196, v: 0 }, raf = 0, t0 = 0, dedo = null, rap = 14, zona = null;
  const esce = () => $('.ip-mesa', stage), k = () => esce().clientWidth / W;
  const cerca = (x, y) => { let m = null, d0 = 15; for (const z of zonas) { const d = Math.hypot(Math.max(z.x - x, 0, x - z.x - z.w), Math.max(z.y - y, 0, y - z.y - z.h)) + (z.campo === 'cantidad' ? 1 : Math.hypot(z.x + z.w / 2 - x, z.y + z.h / 2 - y) * .05); if (d < d0) { d0 = d; m = z; } } return m; };
  // en las orillas la lupa se detiene y lo que se mueve es la vista: así no se corta ni tapa los botones
  const centro = () => { const m = $('.ip-lupa', stage).offsetWidth / 2 / k(); return [lim(L.x, m - 10, W - m + 10), lim(L.y, m - 6, H - m + 6)]; };
  const colocaLupa = () => {
    const e = $('.ip-lupa', stage); if (!e) return; const s = k(), R = e.offsetWidth / 2, g = lim(L.v / 90, -9, 9), [cx, cy] = centro();
    e.style.transform = `translate(${cx * s - R}px,${cy * s - R}px) rotate(${g}deg)`; $('.ip-vidrio>div', e).style.transform = `rotate(${-g}deg) translate(${R - ARO - L.x * s * Z}px,${R - ARO - L.y * s * Z}px)`;
  };
  const medir = () => { const g = $('.ip-vidrio>div', stage); if (!g || !esce()) return; const R = $('.ip-lupa', stage).offsetWidth / 2 - ARO; g.style.width = W * k() * Z + 'px'; g.style.transformOrigin = `${R}px ${R}px`; colocaLupa(); };
  const mango = () => $('.ip-lupa', stage)?.style.setProperty('--g', (L.ty > 150 ? (L.tx > 190 ? -135 : -45) : L.tx > 190 ? 135 : 45) + 'deg');
  const paso = (t) => {
    raf = 0; if (!$('.ip-lupa', stage)) return; const dt = Math.max(.001, Math.min(.04, (t - (t0 || t - 16)) / 1000)), q = 1 - Math.exp(-dt * rap), x0 = L.x; t0 = t;
    if (dedo) { dedo.sube += (dedo.meta - dedo.sube) * (1 - Math.exp(-dt * 12)); L.ty = lim(dedo.y - dedo.sube, 0, H); }
    L.x += (L.tx - L.x) * q; L.y += (L.ty - L.y) * q; L.v += ((L.x - x0) / dt - L.v) * .2; colocaLupa();
    if (dedo || Math.hypot(L.tx - L.x, L.ty - L.y) > .2 || Math.abs(L.v) > 3) raf = requestAnimationFrame(paso); else { L.x = L.tx; L.y = L.ty; L.v = 0; colocaLupa(); }
  };
  const arranca = (v) => { rap = v; if (calma() && !dedo) { L.x = L.tx; L.y = L.ty; L.v = 0; return colocaLupa(); } if (!raf) { t0 = 0; raf = requestAnimationFrame(paso); } };
  const enfoca = (z, toca = true) => { if (z !== zona) { zona = z; if (toca && z) { vibra(6); window.SONIDO?.toca('lupa'); } const m = $('.ip-foco', stage); if (m) { m.hidden = !z || z.campo === 'cantidad'; if (z) m.style.cssText = `left:${(z.x - 1) / W * 100}%;top:${(z.y - .5) / H * 100}%;width:${(z.w + 2) / W * 100}%;height:${(z.h + 1) / H * 100}%`; } if (toca && z) elige(z.f, z.campo); } };
  const meta = (z) => { if (z.campo !== 'cantidad') { const t = z.t && $$('.ip-vidrio text', stage).find(e => e.textContent === z.t), a = t ? t.getComputedTextLength() : 0; return [a ? z.x + 2 + Math.max(a, 24) / 2 : z.x + z.w / 2, z.y + z.h / 2 + (a ? 2 : 0)]; } const p = piezas(), q = r.v.caja.extra && zona === z ? p[r.lugar] : p.filter(q => q.num).at(-1); return [q.cx, q.cy]; };
  const lleva = (z, toca = true) => { [L.tx, L.ty] = meta(z); mango(); enfoca(z, toca); if (toca) elige(z.f, z.campo); arranca(9); };
  const agarra = (e, el) => {
    if (dedo || !abierta) return; const b = esce().getBoundingClientRect(), s = k(), u = (m) => [(m.clientX - b.left) / s, (m.clientY - b.top) / s], [x, y] = u(e), R = el.offsetWidth / 2 / s, [cx, cy] = centro(), vidrio = Math.hypot(x - cx, y - cy) < R;
    // con el dedo sobre el cristal, la lupa sube para que no la tapes
    const alto = e.pointerType === 'mouse' || !vidrio ? y - L.y : R + 14; dedo = { id: e.pointerId, y, dx: x - L.x, sube: y - L.y, meta: y - L.y, n: 0 }; try { el.setPointerCapture(e.pointerId); } catch { /* sin captura también sirve */ }
    L.tx = L.x; L.ty = L.y; el.classList.add('en');
    el.onpointermove = (m) => { if (m.pointerId !== dedo?.id) return; const [a, c] = u(m); dedo.n = Math.max(dedo.n, Math.hypot(a - x, c - y) * s); if (dedo.n <= 5) return; dedo.meta = alto; dedo.y = c; L.tx = lim(a - dedo.dx, 0, W); if (calma()) dedo.sube = alto; L.ty = lim(c - dedo.sube, 0, H); enfoca(cerca(L.tx, L.ty)); arranca(calma() ? 400 : 26); };
    el.onpointerup = el.onpointercancel = (m) => { if (m.pointerId !== dedo?.id) return; dedo = null; el.onpointermove = null; el.classList.remove('en'); const z = cerca(L.tx, L.ty); if (z && z.campo !== 'cantidad') lleva(z); else { enfoca(z); mango(); if (z) elige(z.f, z.campo); arranca(14); } };
  };

  /* ----- qué dato está elegido ----- */
  const donde = (f, c) => f === 'factura' ? 'la factura' : f === 'pedimento' ? (us() ? 'el "entry summary"' : 'el pedimento') : c === 'cantidad' || c === 'extra' ? 'la caja' : c === 'peso' ? 'la báscula' : c === 'sello' ? 'el candado' : 'la etiqueta';
  const corto = (f, c) => f === 'caja' ? { cantidad: 'Caja', peso: 'Báscula', sello: 'Candado' }[c] || 'Etiqueta' : us() && f === 'factura' ? 'Invoice' : nombre(f);
  const llama = (f, c) => f === 'caja' ? { cantidad: 'piezas', material: 'material', etiqueta: 'producto', sello: 'número', origen: us() ? 'made in' : 'hecho en', peso: 'peso bruto' }[c] || c : us() ? T.AYUDA[c] : campo(f, c).toLowerCase();
  const leido = (f, c) => I.texto(r, f, f === 'caja' && c === 'cantidad' ? 'extra' : c);
  const elige = (f, c) => {
    if (listo) return; sel = { f, campo: c }; $$('.ip-c', stage).forEach(b => { b.setAttribute('aria-pressed', b.dataset.f === f && b.dataset.k === c); b.classList.toggle('ipar', r.n < 3 && f === 'caja' && b.dataset.k === c); });
    const d = $('#ipd'); if (d) d.innerHTML = `<b>${corto(f, c)}</b><span>${llama(f, c)}</span><span class="oculta">: ${esc(leido(f, c))}</span>`; const b = $('#ipno'); if (b) b.disabled = false; $('.ip-lupa', stage)?.classList.toggle('sel', f === 'caja'); if (f !== 'caja') { zona = null; const m = $('.ip-foco', stage); if (m) m.hidden = true; } revisa();
  };
  const gira = (n) => { if (!abierta) return; const i = zonas.indexOf(zona); lleva(zonas[(i < 0 ? (n > 0 ? 0 : zonas.length - 1) : i + n + zonas.length) % zonas.length]); };

  /* ----- abrir la caja: la cinta se despega siguiendo el dedo y las dos hojas se levantan ----- */
  const despega = (t, p) => { $('.ip-cinta', t).style.clipPath = p ? `inset(0 0 0 ${p * 100}%)` : ''; $('.ip-rollo', t).style.left = p ? p * 100 + '%' : ''; $('.ip-rollo', t).style.scale = p ? `${1 + p * .9} 1` : ''; };
  const abreCaja = () => {
    if (abierta) return; abierta = true; const t = $('.ip-tapa', stage); t.classList.add('ya'); t.tabIndex = -1; vibra(12); window.SONIDO?.toca('cinta');
    const c = $('.ip-cinta', t), b = $('.ip-rollo', t), [h1, h2] = $$('.ip-hc', t), p0 = b.style.left || '0%', fin = () => t.remove();
    A.go(c, [{ clipPath: `inset(0 0 0 ${p0})` }, { clipPath: 'inset(0 0 0 100%)' }], { duration: 200, fill: 'forwards', easing: 'ease-in' }); A.go(b, [{ left: p0, opacity: 1 }, { left: '104%', opacity: 1, offset: .8 }, { left: '112%', opacity: 0 }], { duration: 240, fill: 'forwards', easing: 'ease-in' });
    const gira1 = (g) => [{ transform: 'perspective(560px) rotateX(0)', opacity: 1, filter: 'brightness(1)' }, { transform: `perspective(560px) rotateX(${g * 92}deg)`, opacity: 1, filter: 'brightness(.72)', offset: .5 }, { transform: `perspective(560px) rotateX(${g * 158}deg)`, opacity: 1, filter: 'brightness(1.060)', offset: .84 }, { transform: `perspective(560px) rotateX(${g * 172}deg)`, opacity: 0, filter: 'brightness(1)' }];
    A.go(h1, gira1(1), { duration: 500, delay: 170, fill: 'both', easing: 'cubic-bezier(.5,0,.3,1)' }); const a = A.go(h2, gira1(-1), { duration: 500, delay: 220, fill: 'both', easing: 'cubic-bezier(.5,0,.3,1)' }); a ? a.onfinish = fin : fin();
    $$('.ip-mesa>.ip-svg .ip-pz', stage).forEach((p, i) => A.go(p, [{ transform: 'translateY(5px) scale(.9)' }, { transform: 'translateY(-4px) scale(1.060)', offset: .55 }, { transform: 'none' }], { duration: 320, delay: 420 + i * 20, fill: 'backwards' }));
    const l = $('.ip-lupa', stage); l.hidden = false; medir(); mango(); A.go($('.ip-aro', l), [{ translate: '60px 70px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 420, delay: 420, fill: 'backwards', easing: 'cubic-bezier(.2,1.2,.4,1)' });
    $$('.ip-tira button', stage).forEach(x => x.disabled = false); $('#ipd').textContent = 'Mueve la lupa'; if (!tut) pie(); revisa();
  };
  const tapa = (t) => {
    let p = null; const ancho = () => t.clientWidth * .62;
    t.onpointerdown = (e) => { if (p || abierta) return; p = { id: e.pointerId, x: e.clientX, y: e.clientY, n: 0 }; t.classList.add('en'); try { t.setPointerCapture(e.pointerId); } catch { /* igual sirve */ } };
    t.onpointermove = (e) => { if (e.pointerId !== p?.id) return; p.n = Math.hypot(e.clientX - p.x, e.clientY - p.y); despega(t, lim(p.n / ancho(), .01, 1) * .96); window.SONIDO?.cinta(p.n / ancho()); if (p.n > ancho()) { p = null; abreCaja(); } };
    t.onpointerup = t.onpointercancel = (e) => { if (e.pointerId !== p?.id) return; const n = p.n; p = null; t.classList.remove('en'); if (e.type === 'pointerup' && n > ancho() * .55) return abreCaja(); if (n > 6) t._no = Date.now(); despega(t, 0); };
    t.onclick = () => { if (Date.now() - (t._no || 0) > 300) abreCaja(); };
  };

  /* ----- pie: botones y avisos ----- */
  const pon = (h, cls = '') => { const f = $('.foot', stage); f.className = 'foot ip-pie ' + cls; f.firstElementChild.innerHTML = h; medir(); };
  const pie = () => {
    if (!abierta) { pon('<button class="btn" id="ipab">Abrir la caja</button>'); return $('#ipab').onclick = abreCaja; }
    pon(`<div class="two"><button class="btn sec" id="ipsi">Todo cuadra</button><button class="btn" id="ipno" ${sel ? '' : 'disabled'}>Esto no cuadra</button></div>`);
    $('#ipsi').onclick = () => responde(null); $('#ipno').onclick = () => sel && responde(sel);
  };
  const lista = (a) => a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' y ' + a.at(-1);
  const porqueSi = ({ f, campo: c }) => { // por qué el dato que marcó sí está bien
    if (c === 'vende') return 'Quien vende puede estar en otro país. Lo que se cruza es dónde se hizo la mercancía.'; if (c === 'neto') return 'El peso neto va sin la caja, por eso es menor que el bruto. No son el mismo dato.'; if (c === 'pu') return 'El precio por pieza, multiplicado por la cantidad, da el total de la factura.';
    if (c === 'etiqueta') return f === 'caja' ? 'La etiqueta dice en español qué producto es. Ese dato está bien.' : 'El pedimento dice que trae etiqueta en español, y sí la trae.';
    const Q = I.FUENTES.filter(q => r.v[q][c] !== undefined && r.v[q][c] !== null), t = c === 'material' ? I.COSAS[r.p][4 + r.v[Q[0]].material][us() ? 1 : 0] : I.texto(r, Q[0], c); return `Ese dato sí coincide: ${lista(Q.map(q => donde(q, c)))} dicen ${t}.`; };
  const responde = (s) => {
    if (listo) return; if (!s ? !r.dif : I.acierta(r, s)) return resuelto(falla ? 2 : 5);
    window.SONIDO?.toca('fallo'); falla++; if (falla > 1) return resuelto(0);
    pon(`<div role="status"><h3>${s ? 'Ahí no es' : 'Falta algo por cruzar'}</h3><p>${s ? esc(porqueSi(s)) : 'Hay un dato que no dice lo mismo en todos lados. Compara uno por uno.'}</p></div><div class="two"><button class="btn sec" id="ipver">Enséñame</button><button class="btn" id="ipseg">Seguir buscando</button></div>`, 'no');
    if (s && s.f !== 'caja') $(`.ip-c[data-f=${s.f}][data-k=${s.campo}]`, stage)?.scrollIntoView({ block: 'nearest' });
    if (s) A.sacude(s.f === 'caja' ? $('.ip-aro', stage) : $(`.ip-c[data-f=${s.f}][data-k=${s.campo}]`, stage)); $('#ipver').onclick = () => resuelto(0); $('#ipseg').onclick = pie; $('#ipseg').focus({ preventScroll: true });
  };
  const compara = () => { // los lugares donde sale el dato, uno junto a otro
    const d = r.dif; if (!d) return ''; const c = d.campo, en = us(), Q = c === 'etiqueta' && !en ? ['caja', 'pedimento'] : c === 'extra' || c === 'etiqueta' ? I.FUENTES : I.FUENTES.filter(f => r.v[f][c] !== undefined);
    return `<ul class="ip-vs">${Q.map(f => `<li class="${f === d.fuente ? 'mal' : ''}"><small>${corto(f, c === 'extra' ? 'cantidad' : c)}</small><b>${esc(c !== 'etiqueta' ? I.texto(r, f, c) : en ? (f === 'caja' ? 'No country' : I.texto(r, f, 'origen')) : f === 'caja' ? 'Solo en inglés' : 'En español')}</b></li>`).join('')}</ul>`; };
  const explica = () => { const c = r.dif?.campo || 'cuadra'; if (us()) { const [en, es, p, q, l] = T.us[c]; return { en, es, p, q, l }; } const [p, q, l] = T.mx[c]; return { p, q, l: X.S.curso === 'ley' ? l(r) : '' }; };
  const resuelto = (pts) => { // pts: 5 a la primera, 2 con una falla, 0 si se le enseñó
    listo = true; if (pts) window.SONIDO?.toca('acierto'); const d = { ...datos() }, n0 = I.nivel(d.ok), ens = tut, bien = pts > 0, f = r.dif;
    if (ens) { pts = d[tut.k] ? 0 : 5; d[tut.k] = 1; } else { d.n = (d.n || 0) + 1; if (pts === 5) { d.ok = (d.ok || 0) + 1; d.ra = (d.ra || 0) + 1; d.r = Math.max(d.r || 0, d.ra); } else d.ra = 0; antes = [...antes, f?.campo || 'cuadra'].slice(-3); }
    X.S.insp = d; pts ? X.earn(pts) : X.save(); const n1 = I.nivel(d.ok), x = explica();
    const z = f && zonas.find(z => z.campo === (f.campo === 'extra' ? 'cantidad' : f.campo === 'etiqueta' && us() ? 'origen' : f.campo)); if (z) { zona = f.campo === 'extra' ? z : null; lleva(z, false); }
    $('.ip-papeles', stage).innerHTML = `<div class="ip-res" tabindex="-1"><h2>${bien ? (f ? 'Encontraste la diferencia' : 'Sí, todo cuadra') : f ? 'La diferencia está aquí' : 'Aquí todo cuadraba'}</h2>${x.en ? `<div class="ip-en"><p><span lang="en">${esc(x.en)}</span><small>${esc(x.es)}</small></p>${X.canSay() ? X.sayBtn(x.en, 0, 'en') : ''}</div>` : ''}${compara()}<section><h3>Por qué importa</h3><p>${esc(x.p)}</p></section><section><h3>Qué se hace</h3><p>${esc(x.q)}</p></section>${x.l ? `<section><h3>${us() ? 'La regla' : 'En la ley'}</h3><p>${esc(x.l)}</p></section>` : ''}${n1 > n0 ? `<p class="ip-sube"><b>Subiste al nivel ${n1}.</b> ${T.NIV[n1]}</p>` : ''}<button class="liga" data-donde="inspector" data-reporta="${esc(`Inspector, ${f?.campo || 'cuadra'}, semilla ${r.s}, nivel ${r.n}. ${x.p} ${x.q} ${x.l || ''}`)}">Algo está mal aquí</button></div>`;
    tut = null; pon(`<div class="two"><button class="btn sec" id="ipfin">Terminar</button><button class="btn" id="go">${ens ? 'Ahora tú' : 'Otra revisión'}</button></div>`); $('#ipfin').onclick = X.quit; $('#go').onclick = () => ronda(); $('#go').focus({ preventScroll: true });
    const e = $('.ip-rac', stage); if (e) { $('b', e).textContent = d.ra || 0; e.setAttribute('aria-label', `Racha de aciertos: ${d.ra || 0}`); if (pts === 5) A.brinca(e); } A.escalon($$('.ip-res>*', stage), 50);
    if (pts) { esce().insertAdjacentHTML('beforeend', `<span class="ip-mas" aria-hidden="true">+${pts}</span>`); const m = esce().lastChild, a = A.go(m, [{ transform: 'translate(-50%,20px) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1.100)', opacity: 1, offset: .3 }, { transform: 'translate(-50%,-6px)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-34px)', opacity: 0 }], { duration: 1100, fill: 'forwards' }); a ? a.onfinish = () => m.remove() : m.remove(); }
  };

  /* ----- primera vez: cada paso espera a que la persona haga algo ----- */
  const PASOS = () => { const P = us(), o = I.texto(r, 'caja', 'origen'), m = I.texto(r, 'pedimento', 'origen'); return [
    { h: 'Abre la caja', p: 'Jala la cinta con el dedo, o usa el botón.', b: 'Abrir la caja', f: abreCaja, ya: () => abierta },
    { h: 'Esta hoja es la factura', p: P ? 'En inglés, "commercial invoice" (comérshal ínvois). La hace quien vende y dice qué mandó, cuánto y dónde se hizo.' : 'La factura comercial la hace quien vende. Dice qué mandó, cuánto y dónde se hizo.', b: 'Ya la vi', f: () => { tut.vio = 1; revisa(); }, al: () => frente !== 'factura' && alFrente('factura'), ya: () => tut.vio },
    { h: P ? 'Atrás está el entry summary' : 'Atrás está el pedimento', p: P ? 'Con el "entry summary" (éntri sámari), quien importa le declara a la aduana de Estados Unidos qué entra. Toca su pestaña.' : 'Con el pedimento, quien importa le declara a la aduana qué entra y cuánto vale. Toca su pestaña.', ya: () => frente === 'pedimento' },
    { h: 'Ahora usa la lupa', p: `Llévala a la etiqueta hasta leer ${P ? '"Made in"' : '"Hecho en"'}. Las flechas también la mueven.`, ya: () => !dedo && sel?.f === 'caja' && sel.campo === 'origen' },
    { h: 'Cruza los datos', p: `Cruzar es comparar el mismo dato en cada lugar. La etiqueta dice ${o}. Busca el país en ${donde('pedimento')} y tócalo.`, ya: () => sel?.f === 'pedimento' && sel.campo === 'origen' },
    { h: 'No dicen lo mismo', p: `La etiqueta y la factura dicen ${o}. ${P ? 'El "entry summary"' : 'El pedimento'} dice ${m}. Encontraste una diferencia.`, b: 'Esto no cuadra', f: () => resuelto(5) }]; };
  const revisa = () => { // avanza cuando ya se hizo lo que pide el paso
    if (!tut || listo) return; const P = PASOS(); let i = tut.i; while (P[i].ya?.()) i++; if (i === tut.i && tut.puesto) return; tut.i = i; tut.puesto = 1; const s = P[i];
    pon(`<div class="ip-guia" role="status"><h3>${s.h}</h3><p>${esc(s.p)}</p></div>${s.b ? `<button class="btn" id="go">${s.b}</button>` : ''}`); stage.dataset.ip = i; if (s.b) $('#go').onclick = s.f; s.al?.(); A.go($('.ip-guia', stage), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220 });
  };

  const ronda = (o = {}) => {
    const d = datos(), c = X.S.curso; X.calla?.(); cancelAnimationFrame(raf); raf = 0; dedo = null; abierta = listo = false; sel = zona = null; falla = 0; frente = 'factura'; tut = o.tut ? { i: 0, k: c === 'us' ? 'tu' : 'tm' } : null; delete stage.dataset.ip;
    r = I.genera({ s: o.s ?? Math.random() * 2 ** 31 | 0, c, n: tut ? 1 : o.n || I.nivel(d.ok), prod: X.S.prod, antes, fuerza: tut ? { campo: 'origen', fuente: 'pedimento' } : o.fuerza }); L = { x: 290, y: 196, tx: 290, ty: 196, v: 0 }; preparar();
    stage.innerHTML = `<div class="bar ip-bar"><button id="close" aria-label="Salir">${ic.x}</button><div><b>${tut ? 'Cómo se revisa' : 'Revisión ' + ((d.n || 0) + 1)}</b><small>${tut ? 'Un ejemplo para empezar' : 'Nivel ' + r.n}</small></div>${tut ? '' : `<span class="ip-rac" role="img" aria-label="Racha de aciertos: ${d.ra || 0}">${ic.fuego}<b>${d.ra || 0}</b></span><button id="ipay" aria-label="Cómo se juega">${ic.ayuda}</button>`}</div>
      <div class="body ip"><div class="ip-in"><div class="ip-mesa">${pintaMesa(false)}<button class="ip-tapa" aria-label="Caja cerrada con cinta. Jala la cinta o toca para abrir">${TAPA}</button><div class="ip-lupa" hidden><div class="ip-aro"><i class="ip-mango"></i><div class="ip-vidrio"><div>${pintaMesa(true)}<i class="ip-foco" hidden></i></div></div></div></div></div>
      <div class="ip-papeles"><div class="ip-tira"><button id="ipa" aria-label="Dato anterior" disabled>${FLE(-1)}</button><p id="ipd" role="status">Primero abre la caja</p><button id="ipb" aria-label="Dato siguiente" disabled>${FLE(1)}</button></div><div class="ip-docs">${hoja('pedimento')}${hoja('factura')}</div></div></div></div><div class="foot ip-pie"><div></div></div>`;
    $('#close').onclick = X.quit; if ($('#ipay')) $('#ipay').onclick = () => ronda({ tut: 1 }); $('#ipa').onclick = () => gira(-1); $('#ipb').onclick = () => gira(1);
    $$('.ip-tab', stage).forEach(b => b.onclick = () => { if (frente !== b.dataset.tab) alFrente(b.dataset.tab); }); $$('.ip-c', stage).forEach(b => b.onclick = () => abierta ? elige(b.dataset.f, b.dataset.k) : A.brinca($('.ip-tapa', stage)));
    tapa($('.ip-tapa', stage)); const l = $('.ip-lupa', stage); l.onpointerdown = (e) => agarra(e, l);
    esce().onclick = (e) => { if (!abierta || e.target.closest('.ip-lupa,.ip-tapa')) return; const b = esce().getBoundingClientRect(), s = k(), x = (e.clientX - b.left) / s, y = (e.clientY - b.top) / s, z = cerca(x, y); if (!z) return; if (z.campo !== 'cantidad') return lleva(z); L.tx = x; L.ty = y; mango(); enfoca(z); elige(z.f, z.campo); arranca(9); };
    alFrente('factura', false); tut ? revisa() : pie(); medir(); A.go($('.ip-tapa', stage), [{ transform: 'translateY(-22px) scale(1.050)' }, { transform: 'scale(1.020,.97)', offset: .6 }, { transform: 'none' }], { duration: 360 }); A.escalon($$('.ip-hoja', stage), 60);
  };
  const portada = () => {
    const P = X.S.curso === 'us';
    stage.innerHTML = `<div class="bar"><button id="close" aria-label="Salir">${ic.x}</button></div><div class="body ip-port"><div class="ip-pd"><div class="ip-bot">${D.bot('lupa')}</div><h1>Hoy revisas tú</h1><p>En la aduana, la mercancía y sus papeles deben decir lo mismo. Abre la caja, compara y encuentra lo que no cuadra.</p><p>${P ? 'Los papeles vienen en inglés y te explico cada uno. ' : ''}A veces todo está bien, y eso también se dice.</p></div></div><div class="foot"><div><button class="btn" id="go">Enséñame cómo</button><button class="link" id="ipya">Ya sé, empezar</button></div></div>`;
    $('#close').onclick = X.quit; $('#go').onclick = () => ronda({ tut: 1 }); $('#ipya').onclick = () => ronda(); $('#go').focus({ preventScroll: true });
  };
  const pop = () => { if (!X.R?.insp) return; if (!$('#sheet').hidden) { X.closeSheet(); history.pushState({ ip: 1 }, ''); } else X.quit(); };
  const abre = (o) => {
    X.views.inspector = () => { stage.onpointermove = stage.onpointerup = stage.onpointercancel = null; X.R.lock = X.R.over = true; X.R.insp = 1; const d = datos(); o ? ronda(o) : d[X.S.curso === 'us' ? 'tu' : 'tm'] || d.n ? ronda() : portada(); };
    X.start({ q: [{ k: 'inspector' }], log: [], mudo: true, stop: () => { cancelAnimationFrame(raf); raf = 0; dedo = null; delete stage.dataset.ip; removeEventListener('popstate', pop); removeEventListener('resize', medir); if (history.state?.ip) history.back(); } });
    history.pushState({ ip: 1 }, ''); addEventListener('popstate', pop); addEventListener('resize', medir);
  };
  return { usa, entrada, une, abre, liga: () => { const b = $('#ins'); if (b) b.onclick = () => abre(); }, get ronda() { return r; }, get lupa() { return { ...L, zona: zona?.campo }; } };
})();
