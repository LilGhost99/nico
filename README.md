# Nico

App para aprender comercio exterior un poco cada día. Es un proyecto de LilGhost Studio. Antes se llamaba Cruce.

El nombre viene del NICO, el Número de Identificación Comercial: los dos dígitos que van después de la fracción arancelaria.

- Curso México: 15 unidades, 105 lecciones y 28 productos para clasificar
- Curso Legislación Aduanera: 9 unidades, 63 lecciones, 51 artículos clave y casos, según la reforma del DOF 23-10-2026
- Curso Estados Unidos, en inglés: 12 unidades y 84 lecciones
- Repaso espaciado, casos, racha diaria y respaldo del avance
- Funciona sin internet después de la primera visita

Es HTML, CSS y JavaScript, sin instalación. El contenido está en `js/curso-mx.js`, `js/curso-ley.js`, `js/curso-1.js` y `js/curso-2.js`.
Las explicaciones que van antes de los ejercicios están en `js/clases.js`.

La mascota es un títere: las piezas están en `img/n/` y las poses en `js/dibujos.js` (`CARAS` y `OBJ`).

Al publicar cambios, sube `V` en `sw.js` y los `?v=` de `index.html` al mismo número. La clave `nico:v2` guarda el avance de los usuarios: no la cambies.

Es material de estudio. Las fracciones, las tasas y las subpartidas del curso México se compararon con la tarifa vigente el 1 de enero de 2027 (LIGIE, con los decretos del DOF hasta el 13-10-2026). Las tasas y las cuotas cambian: vuelve a revisarlas cuando salga un decreto.

## Movimiento
`js/anim.js` y `css/anim.css` siguen 19 reglas:

- Tocar: aplastar y estirar, anticipación (el botón se encoge antes de abrir), respuesta en menos de 400 ms, botones de 44 px o más.
- Hojas y menús: salen de donde tocas, se jalan con el asa, tienen banda elástica y se pueden detener a medio camino.
- Acertar: estrella en arco hasta la barra y chispas. Fallar: sacudida exagerada.
- Duración: de 100 a 500 ms, con frenado suave. Los adornos continuos y el confeti son la excepción.
- Frecuencia: cambiar de pestaña no se anima y pasar de ejercicio dura 180 ms.
- Final: lo que aprendiste, y más fiesta en examen o lección perfecta.
- Todo se apaga con "reducir movimiento".

## Práctica, grupos y recordatorio
- `js/otra.js`: segunda explicación de cada clase ("No le entendí"). Mismo orden que `js/clases.js`; si cambia una, cambia la otra.
- `js/pedimento.js`: simulador de pedimento. Claves del Anexo 22 de las RGCE 2026. Está simplificado.
- `js/busca.js` y `css/busca.css`: "Búscala en la tarifa", en Casos. Los productos y sus explicaciones están en `js/busca-banco.js`. Después de cambiar el banco, o si sale otra edición de la tarifa, corre `node fuente/busca-revisa.mjs`. Un producto cuya fracción ya no exista no sale.
- `js/taller.js`: enseña el pedimento parte por parte antes del simulador, y la ayuda de cada campo.
- `avisos/*.ics`: recordatorio diario para el calendario, uno por cada media hora.
- `fuente/firestore.rules`: reglas de Firestore. Subirlas al repo no las activa: corre Actions > "Publicar reglas", que primero las prueba y solo publica si todo pasa.
- `js/barco.js`: el barco de los exámenes. Un contenedor por examen aprobado, en orden de carga.
- Amigos, perfiles y chat: `js/app.js` y `fuente/nube.js`. No hay tiempo real: el chat abierto pregunta cada 3.5 s, y cada 12 s si nadie escribe, para no gastar la cuota gratis.

## Modo de prueba

Siete toques en "Nico, versión N", al final de Perfil, Ajustes. Trabaja con una copia (`nico:dev:v2`) y no sincroniza la cuenta. Cualquiera puede activarlo, pero solo cambia su propia copia.

## Funciones de la versión 33

`js/app.js` vive dentro de un bloque `{ }`, así que sus variables no se ven desde otros archivos. Cada función las recibe en una línea (`PLAN.usa`, `SALON.usa`, `HISTORIA.app`, `PORQUE.liga`, `COMPARTIR.con`) antes del primer `render()`. Los estilos van en `css/extras.css`, una sección por función.

- `js/clases-us.js`: clases del curso de Estados Unidos. Las comillas dobles son solo para inglés y la pronunciación va entre paréntesis justo después: de eso depende el audio en dos idiomas.
- `js/porque.js`: explica cada error con contenido de la app, sin red. Si cambias el orden de conceptos, preguntas o clases, revisa `DONDE`, `AMANO` y `GEMELOS`.
- `js/plan.js`: plan de estudio para un examen. `PLAN.planear` es puro y se prueba en node. Los minutos están en `MIN` y `MOCK`.
- `js/historias.js`: casos con decisiones. El formato está arriba del archivo. Cada escena lleva exactamente una opción marcada con 2, la mejor.
- `js/salon.js`: salones. Los datos están explicados al inicio del archivo y necesitan las reglas de `fuente/firestore.rules`.
- `js/compartir.js`: carteles. Cada tipo es una función en `CARTEL` y cada cielo una entrada en `TONOS`.
- `js/album.js` y `js/productos.js`: cargas que se desbloquean.

## Intro animada

`js/intro.js` y `css/intro.css`: un mundo que se desliza, con cinco paradas y un ejemplo en cada una. Cada parada mide 360 y el piso está en 318. El movimiento es un resorte que se puede agarrar con el dedo. Con "reducir movimiento" todo aparece ya terminado. Los textos están en `TX`.

## Sonidos
`js/sonido.js`: todo se hace en el momento con Web Audio, sin archivos. Una sola familia en fa pentatónica. Lo que se repite mucho casi no se oye y nada suena encima de la voz, del micrófono ni con la app escondida.

- Agregar uno: su función en `SON`, su volumen en `NIVEL` y `SONIDO.toca('nombre')` donde pasa. Los volúmenes están medidos para que suenen parejos.
- El ambiente de cada ciudad está en `DONDE`. Si agregas una parada, ponla ahí.
- Lo que elige la persona (con ambiente, solo efectos, silencio) se guarda en `nico:sonido`, por teléfono. No se sincroniza.
- El contexto de audio se duerme a los 6 segundos sin sonidos y el ambiente a los 90 sin toques.

## El planeta de Ruta
`js/planeta.js`: Ruta es un mundo 3D a pantalla completa. Cada parada es una ciudad de juguete; la tuya trae un camino con sus 7 lecciones y el camión en la que sigue. Se gira con el dedo y el botón del mundo aleja la cámara. Al terminar una parada, la carga viaja a la siguiente en avión, barco o camión. También cierra la bienvenida ("Tu primera parada").

- **Agregar o cambiar una parada:** pon su `place` y su `por` en el curso, su función en `LUGARES` (mira hacia +z, cabe en 3 de radio) y su sitio en `SITIO`. Las posiciones ya están separadas para que no se encimen: no son coordenadas reales.
- Las ciudades son lugares importantes para el comercio, y `por` dice por qué. Si pones un dato, compruébalo.
- `img/mundo.webp`: mapa de Natural Earth (dominio público) con Norteamérica agrandada. Rojo es la distancia a la costa, verde el desierto y azul la nieve.
- `js/tres.js` es three.js (MIT) recortado. Se compila de `fuente/tres.js` con esbuild. Sin WebGL queda el cielo con la tarjeta.
- En Ruta el encabezado son dos botones: curso y racha. La ayuda está en las demás pestañas.
- **Apertura:** al abrir la app, el planeta llega girando desde el espacio y la cámara baja a tu ciudad. Sale una vez por apertura, un toque la salta y dura `APD` segundos (`js/planeta.js`). Ciudad y planeta se arman detrás del cargador: `app.js` espera `PLANETA.listo()`, hasta 6 segundos, y la empieza con `PLANETA.abreYa()`. Con "reducir movimiento" no sale.
- **Entrar y salir:** al entrar a una parada la cámara se clava hacia ella (`clavate`) y las nubes se cierran a media caída, según el avance y no por reloj. Al salir despega (`CIUDAD.despega`). Dentro de la ciudad se arrastra como un mapa con un dedo; con dos se acerca y se gira. `ANCHO` es cuánto te puedes alejar de la avenida.
- **Selector:** en el planeta, la parada que queda en la mira se marca y su letrero trae "Entrar" (`apunta`). Con dos dedos te acercas (`cz`) y nunca se entra solo.
- No pongas brillos ni efectos de CSS que sigan al dedo encima del mapa: repintan toda la pantalla y lo traban.

- **La cámara no se mueve sola.** `render()` corre cada que se guarda. Si nada del mapa cambió, `PLANETA.usa` regresa el mismo mapa a su lugar (`previo`, `puesta`). Si agregas un dato que cambie lo que se dibuja, súmalo a `llave()`.

## Gente nueva
Se puede empezar sin cuenta (`nico:sin`). Al terminar la primera lección salen, una cosa a la vez: guardar el avance con Google (`pideCuenta`), ponerla en el inicio (`instala`) y los avisos (`ofrece`). En iPhone, Safari y el ícono del inicio no comparten lo guardado: por eso la cuenta va primero. `img/compartir.jpg` es la imagen que sale al mandar el enlace.

## Novedades
`novedades()` y el recorrido corto (`recorrido(true)`) en `js/app.js`. Se abre sola una vez a quien ya usaba la app; después está en Perfil, Ajustes, Ayuda. Para anunciar algo nuevo, cambia la lista y los pasos, y sube `NOV`. `?abre=novedades` la abre desde un enlace.

## Amigos en el planeta y carrera de la semana
`js/vecinos.js` y `css/vecinos.css`. El camión de cada amigo sale en la ciudad donde va y cada lunes se escoge solo un rival parejo; sin amigos corres contra tu semana pasada. El formato de los datos está al inicio del archivo.
- No agrega lecturas: usa las de `traeAmigos`. Un perfil se vuelve a leer hasta los 20 minutos, a lo más 20 por vuelta, y se guarda en el teléfono (`nico:vec`).
- `img/carrera.webp` (pista) y `img/carrera-c.webp` (seis camiones) se sacaron de las piezas de `js/planeta.js`.
- Modo de prueba: "Amigos de ejemplo".

## Tu camión
`js/camion.js` y `css/camion.css`: el taller 3D donde se arma el camión que rueda en Ruta. Se abre desde Perfil, desde Ruta y manteniendo presionado el camión en el planeta.
- **Agregar una pieza:** súmala al final de su lista en `PIEZAS`, con su meta, y dibújala en su función. No cambies el orden: el código del camión guarda el lugar en la lista.
- Las mismas funciones dibujan la versión del taller (`K.fino`) y la ligera del planeta. En el planeta el camión no debe pasar de 9,000 triángulos: `t/camion.py planeta` lo revisa.
- Las metas se cuentan con datos que ya existen (`CUENTA`) y no deben repetir las del álbum.
- El camión de otra persona se dibuja con `CAMION.modeloDe(codigo, kit)`. La placa no va en el código.

## Evento del día
`js/evento.js` (motor y escenas 3D), `js/eventos.js` (los 36 casos) y `css/evento.css`. Cada día sale uno por curso, el mismo para todos: depende de la fecha y no se repite hasta que salieron todos.
- Para agregar uno, copia una entrada de `EVENTOS`; el formato de cada tipo está arriba del archivo. Agregar o quitar casos cambia el orden de los días que siguen.
- Son casos inventados. Si usan una ley, el dato va en `EVENTOS_FUENTES` con su enlace.
- Modo de prueba, "Eventos del día": abre cualquiera sin guardar.

## Torneo semanal
`js/torneo.js` y `css/torneo.css`: el barco del grupo y la carrera contra otro grupo. Una caja son 10 puntos de la semana, la meta son 5 cajas por persona y gana quien complete más de su meta.
- El barco es un documento por semana con un renglón por persona: abrir la pantalla cuesta una lectura, no una por persona. Las reglas obligan a que el total se mueva lo mismo que tu renglón.
- El código de un grupo permite entrar a él, así que nunca va en `torneos/` a la vista: vive en `llaves`, que nadie puede leer.
- Los puntos los manda cada teléfono: las reglas limitan (30 cajas por persona a la semana), pero no impiden que alguien invente sus propias cajas.

## Cerrar y subir el contenedor
`js/sello.js` y `css/sello.css`: la primera vez que se aprueba el examen de una unidad se cierran las puertas, se pone el sello y la grúa sube el contenedor al barco, en 3D. Usa `js/tres.js` (three.js recortado; lo que trae está en `fuente/tres.js`), que se baja al abrir el examen y no al arrancar. Los puntos ya están guardados cuando empieza. Sin WebGL, sin el archivo o con "reducir movimiento" sale el final de siempre con `js/barco.js`. Al terminar suelta el WebGL y deja una imagen del barco en la pantalla final.

## Nico Panel y reportes

- `panel/` es otra app, con su propio ícono. Solo abre datos para quien tenga un documento con su uid en la colección `duenos` de Firestore, que se crea a mano en la consola. Su `?v=` también se sube en cada versión.
- `.github/panel.mjs` calcula los números cada seis horas y guarda `panel/resumen`, sin nombres ni identificadores. Gasta una lectura por persona cada vez.
- `js/reporte.js`: la bandera de cada pregunta manda a la colección `reportes` (diez al día por persona). `.github/avisos.mjs` avisa al dueño cuando llegan.

## Avisos

- `.github/workflows/avisos.yml` corre `.github/correr-avisos.mjs` cada diez minutos y `.github/avisos.mjs` decide a quién avisar. Necesita el secreto `FIREBASE_CUENTA` (cuenta de servicio de Firebase) en GitHub > Settings > Secrets and variables > Actions. Nunca lo pongas en el código.
- Los textos están en `js/frases.mjs`: cada día sale uno distinto. Para agregar, suma renglones.
- `proximo` en cada usuario dice cuándo revisarlo: una lectura y una escritura por persona al día.
- Mensajes, retos y solicitudes: al mandarlos, `fuente/nube.js` deja un timbre en `timbres/de_para` (quién, a quién, tipo y hora, sin texto) y `.github/timbres.mjs` avisa a los teléfonos que lo activaron (`avisos.<teléfono>.m`). Uno por conversación en cada vuelta, de 8 a 22 h de quien recibe; a las 24 h se descarta. Si `leido` en su avance ya alcanza la hora del timbre, no avisa. Los grupos no timbran.
- Tras avisar de una solicitud, el timbre se queda 7 días como `fue`, para que pedir y cancelar no repita el aviso.
- Costo sin nada pendiente: 3 lecturas por vuelta (racha, reportes y timbres), unas 430 al día de las 50,000 gratis. Cada mensaje entre amigos escribe un documento más.
- `js/timbre.js`: interruptores, ofrecimiento único (`sugM`) y abrir con `?abre=`.
- El registro de Actions es público: no imprimir nombres, correos ni identificadores.
- GitHub apaga las tareas programadas de un repo público tras 60 días sin cambios. Se encienden otra vez en la pestaña Actions.

## Tu carga, el viaje y los exámenes

- `js/productos.js`: los cuatro productos que se pueden elegir. Los textos de las clases llevan marcas como `{p}` y se llenan con el producto elegido. Para agregar otro, copia una entrada con todas sus marcas y su dibujo.
- Cada unidad tiene `place` (la parada) y `por` (qué hace la carga ahí). Con eso se arma el mapa de Ruta.
- Examen como en la escuela, examen de ubicación y retos viven en `js/app.js`, cada uno con su comentario.
- Un reto viaja como mensaje de chat: `::reto|id|curso|semilla|unidades|aciertos|segundos`. La semilla arma las mismas preguntas en los dos teléfonos, así que los dos necesitan la misma versión de Nico. El resultado lo manda cada teléfono: no está protegido contra trampas.

## El pasaporte

`js/pasaporte.js`, `js/pasaporte-dibujos.js` y `css/pasaporte.css`. Cada examen de unidad aprobado deja un sello por poner; la persona lo estampa con el dedo o con el botón.

- **Agregar una unidad:** su dibujo en `D`, su dato con fuente en `DATO` (los dos en `pasaporte-dibujos.js`) y su contorno y tinta en `SELLO`. Los datos se comprobaron en enero de 2027; si cambias uno, compruébalo y pon el año si la cifra cambia.
- Sale después del resultado del examen, al tocar Continuar, y luego arranca el viaje. Si ese día también toca carga del álbum, constancia o recorrido, el sello espera: queda una marca en Perfil, una tarjeta en Ruta y el letrero del planeta.
- `S.pas.f` es la fecha real de cada examen y solo existe desde esta versión: los sellos de antes dicen el número de parada, sin fecha inventada. `S.pas.p` dice cuáles ya se pusieron.
- No es un documento: sin escudos, nacionalidad, número ni firma; no le pongas eso. La primera hoja enseña la ruta de tu curso y el próximo sello.

## La constancia

`js/constancia.js` y `css/constancia.css`. Sale al terminar un curso: todas las lecciones hechas y los exámenes en 80 o más; lo saltado no cuenta. `SABE` resume la meta de cada unidad en el mismo orden: si cambia una meta o se agrega una unidad, cambia su renglón. La fecha real se guarda en `S.cons.f` al pasar el último examen. Si agregas una unidad a un curso que ya existía, pon en `ANTES` cuántas tenía y qué día creció: quien ya terminó conserva su constancia con esas unidades y se actualiza cuando hace las nuevas. Dice solo que la otorga Nico (así lo pidió el dueño): sin escudos, folio ni nombres de autoridades. En modo de prueba dice MUESTRA: no quites eso. La letra es Playfair Display (`fonts/playfair.woff2`, licencia OFL) y solo se carga aquí.

## Tanque y Nico Premium
- `js/premio.js`: la entrega. Sale una vez al abrir la app después de activar Premium; `<KEY>:premf` queda puesto hasta que se ve. Para verla: modo de prueba, botón de Premium.
- `js/tanque.js`: cinco litros al día (`LLENO`), uno por lección nueva terminada; no se recarga hasta el día siguiente. No gastan la primera parada de cada curso, los exámenes ni los repasos. Un examen de práctica gratis al día (`EXAMENES`). Guarda `S.tan`.
- Premium vive en `premium/{uid}` y solo lo escribe quien está en `duenos`, desde `panel/` > Premium. La persona lo pide (`pedidos/{uid}`), paga fuera de la app con su clave y se activa a mano. Precios y forma de pago: `ajustes/premium`, también desde el panel.
- El límite se revisa en el teléfono: alguien con conocimientos puede saltárselo. Para las tiendas hace falta su sistema de cobro y un servidor que confirme los pagos.
- Condiciones: `terminos.html`. Pruebas: `t/tanque.py` y la sección premium de `.github/reglas-prueba.mjs`.

## Dos cuentas en un teléfono
Si entra otra cuenta, lo que la anterior no alcanzó a subir se guarda en `nico:resto:UID` y se junta cuando vuelve (`sinc` en `js/app.js`). Si no cabe o la nube falla, no se cambia de cuenta. "Borrar mi cuenta" también borra esa copia.

## Ciudades
Ruta tiene tres niveles: mundo (`js/planeta.js`), y dentro de la ciudad (`js/ciudad.js`), con el mismo lienzo y nubes de paso. Cada lugar tiene su archivo en `js/ciudades/` y se carga al entrar. `js/ciudades/manzanillo.js` es el modelo.

`CIUDAD.pon('Lugar', { ... })`:
- `suelo`: color del suelo. `yaw`: ángulo inicial de la cámara (.25 a .55).
- `via`: puntos [x, z] de la avenida, del frente (z = 10) al fondo (z = -28 o más). El motor la alarga sola por los dos lados, le pone farolas y una entrada a cada lugar.
- `calles`: otras calles. Que salgan del mapa o terminen en otra calle.
- `trafico`: [{ p, n, v, camion, rev, lado, f }]. `gente`: [{ p, n, casco }]. `f(k, i)` dibuja otra cosa que se mueva (tranvía, lancha), mirando a +x.
- `base(k)`: todo lo que siempre tiene color: agua, cerros, casas, árboles, fondo.
- `sitios`: los 7 lugares, uno por lección: { n: nombre, d: para qué sirve (una frase), p: [x, z], h: altura del número, ry, s, r: radio que ocupa (2.3), entrada: 0 para no dibujar el acceso, f(k): lo dibuja alrededor de (0, 0) }. Sin terminar se ven en color papel.
- `vida(k, movil)`: devuelve (t, dt) => mueve cosas. Lo de `vida` no pasa a papel: revisa `k.o.hechas[i]`. Agua que toca la avenida: `mar(p, { y: .06 })`. `mar: 1`: la avenida es una ruta en el agua y el camión es barco.

Medidas: el suelo está en y = .06; el camión mide 1.9; una casa, 1 con s = 1.5; una persona, .5. En un teléfono se ven 11.5 de ancho. Lo que importa va entre x = -9 y 9; más lejos, relleno. Meta: menos de 170 mil triángulos.
Piezas: las del planeta (B caja redondeada, Q caja simple, C cilindro, S bola, figura, techo, arcos, edificio, casa, arbol, pino, palma...) y las de ciudad (mar, piso, calle, tira, cerro, siembra, manchon, reserva, letrero, carguero, pila, puesto, persona, casco...). `k.azar()` en lugar de Math.random.


## Perfil: el cuarto en 3D y la foto
- `js/cuarto.js` y `css/cuarto.css`. Perfil tiene tres pantallas (`vistaYo`): `yo` (el cuarto), `amigos` y `ajustes`. Para agregar un objeto, súmalo a `OBJ`; sus datos salen de `miCuarto()` y sus hojas de `HOJAS`, en `js/app.js`.
- **De cerca:** tocar un objeto lleva la cámara ahí y se queda; su tarjeta (`.cua-i`) trae el botón que lo abre. `ORDEN` es el orden de las flechas y `TAPA` dice qué se encoge si estorba. Los dibujos finos están en `js/cuarto-trofeos.js`, `js/cuarto-mesa.js` y `js/cuarto-puerto.js`, puestos con `CUARTO.cosa('clave', { arma, v, vive, f, h })`. Meta: 14 mil triángulos y 9 llamadas por objeto.
- La escena sobrevive a `render()` y solo rehace lo que cambió. Sin WebGL, o con el teléfono acostado, los mismos botones van en cuadrícula.
- `js/foto.js`: la foto se recorta a 256 por 256 en el teléfono y se guarda en `fotos/UID`. La leen la persona, sus amigos y quien cuida Nico. Grupos, salones y códigos usan el dibujo: no les pases `img` a `avatar()`.
- `S.perfil.ft` dice cuándo se puso. La imagen nunca va en el avance. A los amigos se les anuncia solo cuando ya subió.
- Reportes: `fotorep`. Nico Panel, Reportes: "Quitar foto" la borra y deja la marca en `fotosno`, que impide subir otra.

## La tarifa completa y el dólar del día
- `js/tarifa.js` y `css/tarifa.css`: buscador, ficha por fracción, costo de ejemplo y dólar, en Consulta del curso México.
- Los datos están en `datos/tarifa.json` y `datos/dolar.json`. No los edites: los hace `.github/datos.py`, que corre de lunes a viernes tres veces al día con Actions > "Tarifa y dólar". También se puede correr a mano ahí.
- Fuentes: el Excel de fracciones del SNICE y el servicio del Diario Oficial (SIDOF, indicador 158). Ninguna pide clave. La tarifa solo se rehace cuando el SNICE sube otra edición.
- Si los datos no cuadran, la tarea no los publica y falla; GitHub manda un correo y la app sigue con los anteriores.
- El Excel no trae títulos de capítulo, partida ni subpartida. Están en `fuente/tarifa-titulos.json`, sacados del texto oficial. Si cambia una partida, corrígelos ahí y sube su `v`.
- Palabras de todos los días que no usa la tarifa (tenis, refri, cobija): agrégalas a `VOZ` en `js/tarifa.js`.
- El costo de ejemplo usa la tasa general, sin tratados, programas ni cuotas.
- Permisos, programas y notas legales: `datos/claves.json` y `datos/notas.json`, que saca `.github/ligie.py` del PDF oficial (Actions > "Notas y permisos de la tarifa", martes y viernes). Qué significa cada sigla está en `CLAVE`, en `js/tarifa.js`.
- **Escrito a mano, hay que revisarlo:** las vigencias de los decretos (frontera norte 31-dic-2030; canasta básica y Chetumal 31-dic-2027), la lista `CAN` de canasta básica y las excepciones del T-MEC `TMX`. Comprobado el 1 de enero de 2027.
- Tratados: solo el T-MEC. No hay una tabla oficial única por fracción para los demás; cada uno tiene su acuerdo en el DOF.
- `js/guia.js` y `css/guia.css`: las seis reglas generales y las claves del pedimento (Anexo 22). Cada diciembre sale un Anexo 22 nuevo: coteja `TABLAS` y cambia `ED`.

## Mi carrera
Escondida desde la versión 66: es para ofrecerla a una escuela. Se ve en modo de prueba o con `nico:escuela` = `1` (`sale` en `js/carrera.js`). Las unidades siguen para todos y a quien ya eligió le siguen abiertas las suyas.

`js/carrera.js`: materias de los dos TSU (Clasificación y Logística) por cuatrimestre y las unidades de cada una. Se abre desde el selector de curso y desde Perfil, Tu curso. Para cambiar qué cubre una materia o agregar una unidad nueva, edita `MATERIAS`. Las unidades del cuatrimestre elegido quedan abiertas.
