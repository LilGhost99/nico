"""Datos oficiales que usa Consulta. Lo corre .github/workflows/datos.yml.
- datos/dolar.json: {"L": [["2026-12-31", 20.0067], ...]}, el dólar que publica el Diario Oficial (SIDOF, indicador 158). Últimos 75 días.
- datos/tarifa.json: fracciones, arancel y NICO del Excel del SNICE. Solo se rehace si hay una edición nueva. El Excel no trae los títulos de
  capítulo, partida y subpartida: salen de fuente/tarifa-titulos.json, que se sacó una vez del texto oficial.
Si algo no cuadra (faltan fracciones, un número raro), no guarda ese archivo y la tarea falla, para que GitHub avise por correo."""
import io, json, os, re, sys, time, urllib.request
from datetime import datetime, timedelta, timezone

MX = timezone(timedelta(hours=-6))
SNICE = 'https://www.snice.gob.mx/cs/avi/snice/ligie.info22.html'


def pide(url, seg=90):
    for n in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Nico, app de estudio)'}), timeout=seg) as r:
                return r.read()
        except Exception as e:
            print('Intento', n + 1, url, e)
            if n == 2:
                raise
            time.sleep(8 * (n + 1))


def lee(ruta):
    try:
        with open(ruta, encoding='utf8') as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


def guarda(ruta, d):
    os.makedirs('datos', exist_ok=True)
    with open(ruta, 'w', encoding='utf8') as f:
        json.dump(d, f, ensure_ascii=False, separators=(',', ':'))


def dolar():
    hoy = datetime.now(MX)
    f = lambda d: d.strftime('%d-%m-%Y')
    j = json.loads(pide(f'https://sidof.segob.gob.mx/dof/sidof/indicadores/158/{f(hoy - timedelta(days=75))}/{f(hoy)}'))
    L = {}
    for x in j['ListaIndicadores']:
        if x['codTipoIndicador'] == 158:
            L[datetime.strptime(x['fecha'], '%d-%m-%Y').strftime('%Y-%m-%d')] = float(x['valor'])
    L = [[k, v] for k, v in sorted(L.items())]
    if len(L) < 20 or any(not 8 < v < 60 for _, v in L) or any(abs(b[1] / a[1] - 1) > .15 for a, b in zip(L, L[1:])):
        raise SystemExit(f'El dólar no cuadra: {L[-3:]}')
    if (lee('datos/dolar.json') or {}).get('L') != L:
        guarda('datos/dolar.json', {'L': L})
    print('Dólar', L[-1])


def tarifa():
    import openpyxl
    H = pide(SNICE).decode('utf8', 'replace')
    E = sorted((m[1], m[0]) for m in re.finditer(r'/~oracle/SNICE_DOCS/FRACCIONESARANCELARIAS-LIGIE_(\d{8})-\d{8}\.xlsx', H))
    if not E:
        raise SystemExit('La página del SNICE ya no trae el Excel de fracciones')
    ed, ruta = E[-1]
    ya = lee('datos/tarifa.json')
    T = lee('fuente/tarifa-titulos.json')
    if ya and ya['ed'] >= ed and ya.get('v') == T['v']:  # v: sube en los títulos si los corriges
        return print('Tarifa al día', ya['ed'])
    w = openpyxl.load_workbook(io.BytesIO(pide('https://www.snice.gob.mx' + ruta)))
    lim = lambda s: re.sub(r'\s+', ' ', str('' if s is None else s).replace('\xad', '')).strip()

    def filas(hoja):  # desde la columna de la fracción; lo tachado ya no vale
        for r in hoja.iter_rows():
            i = next((i for i, c in enumerate(r) if re.fullmatch(r'\d{4}\.\d\d\.\d\d', lim(c.value))), None)
            if i is not None:
                yield [None if c.font and c.font.strike else c.value for c in r[i:i + 5]]

    def tasa(v):
        if isinstance(v, (int, float)):
            return round(v, 2)
        v = lim(v)
        return 0 if re.fullmatch(r'Ex\.?', v) else float(v) if re.fullmatch(r'\d+(\.\d+)?', v) else v

    N = {}
    for f, n, d, *_ in filas(w['NICO']):
        if f and n is not None and lim(n) and lim(d):
            N.setdefault(lim(f), []).append([lim(n).zfill(2), lim(d).rstrip('.')])
    F, falta = {}, []
    for f, d, u, imp, exp in filas(w['FA']):
        if not f:
            continue
        f = lim(f)
        if not lim(d) or imp is None or exp is None or f[:4] not in T['par'] or f[:7].replace('.', '') not in T['sub']:
            falta.append(f)
        F[f] = [f, lim(d).rstrip('.'), lim(u), tasa(imp), tasa(exp), N.get(f, [])]
    nums = [x[3] for x in F.values() if not isinstance(x[3], str)]
    if not 7000 < len(F) < 10000 or len(falta) > 60 or sum(len(v) for v in N.values()) < 9000 or len(nums) < 7000 or max(nums) > 300 or len({f[:2] for f in F}) < 96:
        raise SystemExit(f'La tarifa no cuadra: {len(F)} fracciones, {len(falta)} sin título o arancel, {falta[:10]}')
    if ya and len(set(F) ^ {x[0] for x in ya['F']}) > 1500:
        raise SystemExit('Cambiaron demasiadas fracciones de golpe: revísalo a mano')
    guarda('datos/tarifa.json', {'ed': ed, 'v': T['v'], 'cap': T['cap'], 'par': T['par'], 'sub': T['sub'], 'F': sorted(F.values())})
    print('Tarifa nueva', ed, len(F), 'sin título o arancel:', falta)


mal = 0
for f in (dolar, tarifa):
    try:
        f()
    except (Exception, SystemExit) as e:
        mal = 1
        print(f'::error::{f.__name__}: {e}')
sys.exit(mal)
