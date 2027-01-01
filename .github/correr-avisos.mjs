/* Lo corre .github/workflows/avisos.yml: racha, reportes y timbres de amigos. Va aparte porque timbres.mjs usa piezas de avisos.mjs.
   El registro es público: solo cantidades. */
import { corre, reportes } from './avisos.mjs';
import { timbres } from './timbres.mjs';

if (!process.env.FIREBASE_CUENTA) console.log('Falta el secreto FIREBASE_CUENTA. No se mandó nada.');
else { let c; try { c = JSON.parse(process.env.FIREBASE_CUENTA); } catch { console.log('FIREBASE_CUENTA no es el archivo completo. Cópialo otra vez, de la primera llave { a la última }.'); process.exit(1); }
  const n = await corre(c), T = await timbres(c).catch(e => ({ mal: e.message, fallas: 1 }));
  console.log(T.mal || `Timbres: ${T.timbres}. Avisos de amigos: ${T.enviados}. Para la mañana: ${T.guardados}. Sin enviar: ${T.sobran}. Quitados: ${T.quitados}. Fallas: ${T.fallas}.`); console.log(`Avisos de reportes: ${await reportes(c).catch(e => e.message)}.`); console.log(`Personas revisadas: ${n.personas}. Teléfonos: ${n.telefonos}. Enviados: ${n.enviados}. Quitados: ${n.quitados}. Fallas: ${n.fallas}.`); if (n.fallas || T.fallas) process.exit(1); }
