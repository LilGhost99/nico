/* Simulador de pedimento: inventa una operación con sus documentos y dice qué va en cada campo.
   Claves según el Anexo 22 de las RGCE 2026 (apéndices 1, 2, 3, 4, 7 y 16). Está simplificado: ver NOTA. */
window.PEDIMENTO = (() => {
  const al = (L) => L[Math.random() * L.length | 0], ent = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const usd = (n) => 'USD ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), mxn = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const PRODS = [...Object.entries(PRODUCTOS.P).map(([id, p]) => ({ id, f: p.f, t: p.tasa, ...p.ped })),
    { id: 'lentes', n: 'Lentes de sol con armazón de plástico', f: '9004.10.01', fd: 'Gafas (anteojos) de sol', no: [['9003.11', 'Monturas de gafas, de plástico'], ['3926.90', 'Las demás manufacturas de plástico']], por: 'Son lentes completos, no solo el armazón. La subpartida 9004.10 los nombra.', t: 10, p: [4, 12], kg: .04, q: [8, 40] }];
  const RUTAS = {
    CHN: [['Ningbo', 'Manzanillo', '160', '1', 'Barco', 'Conocimiento de embarque'], ['Shanghái', 'Lázaro Cárdenas', '510', '1', 'Barco', 'Conocimiento de embarque'], ['Shenzhen', 'Aeropuerto de la Ciudad de México', '470', '4', 'Avión', 'Guía aérea']],
    VNM: [['Hai Phong', 'Manzanillo', '160', '1', 'Barco', 'Conocimiento de embarque']],
    USA: [['Laredo, Texas', 'Nuevo Laredo', '240', '7', 'Camión', 'Carta de porte'], ['El Paso, Texas', 'Ciudad Juárez', '070', '7', 'Camión', 'Carta de porte']] };
  const PAIS = { CHN: 'China', VNM: 'Vietnam', USA: 'Estados Unidos' };
  const ADU = [['160', 'Manzanillo'], ['510', 'Lázaro Cárdenas'], ['470', 'Aeropuerto CDMX'], ['240', 'Nuevo Laredo'], ['070', 'Ciudad Juárez'], ['430', 'Veracruz']], MED = [['1', 'Marítimo'], ['4', 'Aéreo'], ['6', 'Ferroviario'], ['7', 'Carretero']];
  const op = (L) => L.map(([c, t]) => [c, `${c}, ${t}`]);
  const nueva = (previo, mio, quien) => { // mio: el producto que eligió la persona; sale la mitad de las veces
    const p = (mio && previo !== mio && Math.random() < .8 && PRODS.find(x => x.id === mio)) || al(PRODS.filter(x => x.id !== previo)), ori = al(['CHN', 'CHN', 'VNM', 'USA', 'USA']), [de, a, adu, med, veh, doc] = al(RUTAS[ori]);
    const triang = ori !== 'USA' && Math.random() < .5, ven = triang ? 'USA' : ori, tmec = ori === 'USA';
    const q = ent(p.q[0], p.q[1]) * 50, pu = ent(p.p[0] * 4, p.p[1] * 4) / 4, pre = r2(q * pu), fle = ent(6, med === '7' ? 14 : 30) * 50, seg = Math.max(25, Math.round(pre * .005 / 5) * 5), aseg = r2(Math.round((pre + fle) * 1.1));
    const tc1 = ent(16800, 19200) / 1000, tc = Math.round((tc1 + al([-1, 1]) * ent(12, 34) / 100) * 1e4) / 1e4, neto = Math.round(q * p.kg), bruto = Math.round(neto * 1.12) + 6, nac = ent(9, 26) * 1000;
    const mP = Math.round(pre * tc), mF = Math.round(fle * tc), mS = Math.round(seg * tc), va = mP + mF + mS, vd = r2((pre + fle + seg)), igi = tmec ? 0 : Math.round(va * p.t / 100), dta = tmec ? 0 : Math.round(va * .008), iva = Math.round((va + igi + dta) * .16);
    const dia = ent(4, 12), F = (d) => `${d} de marzo de 2027`, vend = { CHN: 'Ningbo Homeware Co., Ltd.', VNM: 'Hai Phong Goods JSC', USA: triang ? 'Lone Star Trading LLC, Houston, Texas' : 'Lone Star Goods LLC, Dallas, Texas' }[ven];
    const docs = [
      ['Factura', [['Vendedor', vend], ['País del vendedor', PAIS[ven]], ['Comprador', `Comercializadora ${quien || 'Nico'}, Pachuca`], ['Relación entre las partes', 'Ninguna'], ['Fecha', F(dia)], ['Mercancía', p.n], ['Hecho en', PAIS[ori]], ['Cantidad', q.toLocaleString('en-US') + ' ' + (p.us || 'piezas')], [`Precio por ${p.u || 'pieza'}`, usd(pu)], ['Total', usd(pre)], ['Condición de venta', `${med === '1' ? 'FOB' : 'FCA'} ${de}: no incluye flete ni seguro`]]],
      [doc, [['Transporte', veh], ['Sale de', de], ['Llega a', a], ['Fecha de llegada', F(dia + (med === '1' ? 18 : 2))], ['Peso neto', neto.toLocaleString('en-US') + ' kg'], ['Peso bruto', bruto.toLocaleString('en-US') + ' kg'], ['Flete hasta México', usd(fle)]]],
      ['Otros datos', [['Para qué se importa', 'Venderse en México, se queda sin límite de tiempo'], ['Prima del seguro pagada', usd(seg)], ['Valor asegurado', usd(aseg)], [`Flete de ${a} a Pachuca`, mxn(nac) + ' (aparte)'], [`Tipo de cambio, ${F(dia)}`, tc1.toFixed(4)], [`Tipo de cambio, ${F(dia + (med === '1' ? 18 : 2))}`, tc.toFixed(4)], ['Tasa de IGI', p.t ? p.t + '%' : 'Ex. (exenta, 0%)'], ...(p.cuota && ori === 'CHN' ? [['Cuota compensatoria', p.cuota]] : []), ['Certificación de origen', tmec ? 'Sí, del T-MEC y válida' : 'No hay, no aplica trato preferencial']]]];
    const S = (id, l, a, o, donde, que, mal) => ({ id, l, a, o, donde, que, mal }), N = (id, l, a, donde, que, mal, dec) => ({ id, l, a, num: 1, dec, donde, que, mal });
    const secs = [
      { t: 'Encabezado', d: 'Qué operación es, por dónde entra y en qué llega.', f: [
        S('oper', 'T. OPER', 'IMP', op([['IMP', 'importación'], ['EXP', 'exportación'], ['TRA', 'tránsito']]), 'Otros datos', 'Tipo de operación.', () => 'La mercancía entra a México. Eso es importación.'),
        S('cve', 'CVE. PEDIMENTO', 'A1', op([['A1', 'importación o exportación definitiva'], ['IN', 'importación temporal IMMEX'], ['A4', 'depósito fiscal']]), 'Otros datos', 'Clave que dice qué clase de pedimento es.', () => 'Se va a vender aquí y se queda sin límite de tiempo: es definitiva, clave A1.'),
        S('reg', 'RÉGIMEN', 'IMD', op([['IMD', 'definitivo de importación'], ['EXD', 'definitivo de exportación'], ['ITE', 'temporal para elaboración'], ['DFI', 'depósito fiscal']]), 'Otros datos', 'Para qué entra la mercancía.', (v) => v === 'EXD' ? 'EXD es para lo que sale. Esto entra.' : 'Se queda para venderse: definitivo de importación, IMD.'),
        S('adu', 'ADUANA E/S', adu, op(ADU), doc, 'Clave de la aduana por donde entra.', () => `Mira "Llega a" en el documento de transporte: ${a}.`),
        S('med', 'MEDIO DE TRANSPORTE', med, op(MED), doc, 'En qué llega a México.', () => `Llega en ${veh.toLowerCase()}.`),
        N('peso', 'PESO BRUTO, kg', bruto, doc, 'Mercancía más empaque, en kilos.', (v) => v === neto ? 'Pusiste el peso neto, que es sin empaque. Aquí va el bruto.' : 'Busca "Peso bruto" en el documento de transporte.')] },
      { t: 'Valores', d: 'Pasa todo a pesos, sin centavos, y saca el valor en aduana.', f: [
        N('tc', 'TIPO CAMBIO', tc, 'Otros datos', 'Pesos por dólar el día que llegó la mercancía.', (v) => Math.abs(v - tc1) < .0002 ? 'Ese es el de la fecha de la factura. En este caso se usa el del día en que llegó.' : 'Revisa la fecha de llegada y busca el tipo de cambio de ese día.', 4),
        N('pre', 'PRECIO PAGADO', mP, 'Factura', 'Total de la factura en pesos, sin flete ni seguro.', (v) => v === pre ? 'Está en dólares. Multiplícalo por el tipo de cambio.' : `Total de la factura, ${usd(pre)}, por el tipo de cambio.`),
        N('seg', 'SEGUROS', mS, 'Otros datos', 'La prima que pagaste por asegurar, en pesos.', (v) => Math.abs(v - aseg * tc) < 3 || v === aseg ? 'Ese es el valor asegurado. Aquí va solo la prima, que es lo que pagaste.' : v === seg ? 'Está en dólares. Pásalo a pesos.' : `Prima pagada, ${usd(seg)}, por el tipo de cambio.`),
        N('fle', 'FLETES', mF, doc, 'El flete hasta México, en pesos.', (v) => v === nac || Math.abs(v - nac - mF) < 3 ? 'El flete dentro de México va aparte y no se suma.' : v === fle ? 'Está en dólares. Pásalo a pesos.' : `Flete hasta México, ${usd(fle)}, por el tipo de cambio.`),
        N('va', 'VALOR ADUANA', va, 'Lo que ya llenaste', 'Precio pagado más incrementables.', (v) => v === mP ? 'Te faltó sumar flete y seguro.' : 'Suma precio pagado, seguros y fletes, en pesos.'),
        N('vd', 'VALOR DÓLARES', vd, 'Lo que ya llenaste', 'El valor en aduana, pero en dólares.', (v) => v === pre ? 'Ese es solo el precio. Falta sumar flete y seguro.' : 'Divide el valor en aduana entre el tipo de cambio, o suma precio, flete y seguro en dólares.', 2)] },
      { t: 'Partida', d: 'Describe la mercancía: código, cantidad y países.', f: [
        S('fra', 'FRACCIÓN', p.f, [[p.f, `${p.f}, ${p.fd}`], ...p.no.map(([c, t]) => [c, `${c}, ${t}`])].sort(() => Math.random() - .5), 'Factura', 'El código de la mercancía.', () => p.por),
        N('can', 'CANTIDAD UMC', q, 'Factura', 'Cuántas unidades vienen, según la factura.', () => `Es la cantidad de ${p.us || 'piezas'} de la factura.`),
        S('umc', 'UMC', p.umc || '6', op([['1', 'kilo'], ['6', 'pieza'], ['9', 'par'], ['12', 'juego']]), 'Factura', 'En qué unidad se vende.', () => p.umc ? `La factura los vende por ${p.u}: clave ${p.umc}.` : 'La factura los vende por pieza: clave 6.'),
        S('vin', 'VINC', '0', op([['0', 'no hay vinculación'], ['1', 'sí hay, no afecta el valor'], ['2', 'sí hay, afecta el valor']]), 'Factura', 'Si comprador y vendedor están relacionados.', () => 'La factura dice que no hay relación entre las partes.'),
        S('pv', 'P. V/C', ven, op(Object.entries(PAIS)), 'Factura', 'País que te vende.', () => `Te vende ${vend.split(',')[0]}, que está en ${PAIS[ven]}. No es lo mismo que dónde se hizo.`),
        S('po', 'P. O/D', ori, op(Object.entries(PAIS)), 'Factura', 'País de origen: dónde se hizo.', () => `Dice "Hecho en ${PAIS[ori]}". El origen es donde se fabricó, aunque otro te lo venda.`)] },
      { t: 'Contribuciones', d: 'Calcula lo que se paga, en pesos sin centavos.', f: [
        N('igi', 'IGI', igi, 'Otros datos', 'Valor en aduana por la tasa.', (v) => tmec ? 'Es originaria y hay certificación T-MEC válida: el IGI es 0.' : !p.t ? 'La tasa dice Ex., o sea exenta. El IGI es 0.' : v > 0 && Math.abs(v - Math.round(mP * p.t / 100)) < 3 ? 'Lo calculaste sobre el precio. Va sobre el valor en aduana.' : `${mxn(va)} por ${p.t}%.`),
        N('dta', 'DTA', dta, 'Lo que ya llenaste', '8 al millar del valor en aduana.', (v) => tmec ? 'Con T-MEC comprobado, el DTA también es 0.' : Math.abs(v - Math.round(va * .08)) < 3 ? 'Eso es 8%. 8 al millar es 0.8%, o sea por 0.008.' : `${mxn(va)} por 0.008.`),
        N('iva', 'IVA', iva, 'Lo que ya llenaste', '16% de valor en aduana, IGI y DTA juntos.', (v) => igi && Math.abs(v - Math.round(va * .16)) < 3 ? 'Te faltó sumar IGI y DTA antes de sacar el 16%.' : 'Suma valor en aduana, IGI y DTA. A eso sácale 16%.'),
        N('tot', 'TOTAL', igi + dta + iva, 'Lo que ya llenaste', 'IGI más DTA más IVA.', () => 'Suma solo las tres contribuciones, no el valor.')] }];
    return { id: p.id, prod: p.n, docs, secs, tmec, triang };
  };
  // ¿Está bien? Los montos aceptan un poco de diferencia por el redondeo.
  const bien = (c, v) => c.num ? (c.dec === 4 ? Math.abs(v - c.a) < .00006 : c.id === 'peso' || c.id === 'can' ? v === c.a : c.a === 0 ? v === 0 : Math.abs(v - c.a) <= Math.max(2, c.a * .00005)) : v === c.a;
  const NOTA = 'Simplificado para aprender. Un pedimento real lleva más campos: identificadores, NICO, prevalidación y datos del agente, entre otros. Los datos de la operación son inventados. Las tasas son de la tarifa consultada en diciembre de 2026; revisa siempre la vigente.';
  return { nueva, bien, NOTA };
})();
