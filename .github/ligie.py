"""Saca del texto oficial de la LIGIE (un PDF de 1,300 páginas del SNICE) lo que el Excel de fracciones no trae. Lo corre .github/workflows/ligie.yml.
- fuente/tarifa-titulos.json: títulos de partidas y subpartidas. Los de capítulo se escriben a mano ahí y aquí se conservan.
- datos/notas.json: notas legales y nacionales. N['c64'] capítulo, N['sXI'] sección: [[título, [[nivel, marca, texto], ...]], ...]
- datos/claves.json: regulaciones y programas de cada fracción. C['01012999'] = 'SAD SEM'. X trae las que dependen del NICO. Las siglas se explican en js/tarifa.js.
Solo trabaja si el SNICE subió otra edición. Si algo no cuadra no guarda nada y la tarea falla. Para probar sin bajar nada: python3 .github/ligie.py texto.txt tablas.json 20261230"""
import json, os, re, subprocess, sys, urllib.request
from collections import defaultdict
from multiprocessing import Pool

SNICE = 'https://www.snice.gob.mx/cs/avi/snice/ligie.info22.html'
lim = lambda s: re.sub(r'\s+', ' ', (s or '').replace('\xad', '')).strip()
SIGLAS = {'PERM', 'AZU', 'CE', 'CICLO', 'CUL', 'CUP', 'CHT', 'EMB', 'FR_I', 'FR_II', 'IM_SEN', 'IM_PR', 'NOM', 'PS4', 'PS5', 'SAD', 'SAL', 'SED', 'SEM', 'SEN', 'CC', 'PACIC'}


def pide(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Nico, app de estudio)'}), timeout=300) as r:
        return r.read()


def hojas(r):
    import pdfplumber
    o = []
    with pdfplumber.open('/tmp/ligie.pdf', pages=list(r)) as p:
        for g in p.pages:
            o += [[g.page_number, t] for t in g.extract_tables()]
            g.close()
    return o


def titulos(T):
    P={};S={};pila=[];ult=None;cab=False;union=0
    for pg,t in T:
        for r in t:
            if len(r)<5: continue
            r=list(r)+['']*3;c=lim(r[0]).replace(' ','');n=lim(r[1]).replace(' ','');d=lim(r[2])
            if c=='CÓDIGO': cab=True; continue
            g=re.fullmatch(r'-+',n)
            if not c and not n and d and not any(lim(x) for x in r[3:]):
                if cab and ult and not d.startswith('SUBCAP') and not d.isupper(): ult[0][ult[1]]+=' '+d; union+=1
                cab=False; continue
            if re.fullmatch(r'\d\d\.\d\d',c) and d: P[c.replace('.','')]=d; ult=(P,c.replace('.','')); pila=[]
            elif re.fullmatch(r'\d{4}\.\d\d',c) and d:
                k=len(n) if g else 1; pila=[x for x in pila if x[0]<k]; e=[k,d]; S[c.replace('.','')]=(list(pila),e); pila.append(e); ult=(e,1)
            elif not c and g and d: k=len(n); pila=[x for x in pila if x[0]<k]; e=[k,d]; pila.append(e); ult=(e,1)
            elif re.match(r'\d{4}\.\d\d\.',c) or n.isdigit(): ult=None
            if d: cab=False
    pu = lambda s: s.strip().rstrip('.:').strip()
    return {k: pu(v) for k, v in sorted(P.items())}, {k: [pu(x[1]) for x in a] + [pu(e[1])] for k, (a, e) in sorted(S.items())}


def notas(txt):
    L=txt.split('\n'); i0=next(i for i,x in enumerate(L) if x.strip()=='TARIFA'); i1=next(i for i,x in enumerate(L) if i>i0 and x.strip()=='ANEXOS')
    N={};cur=None;blo=None
    fuera=re.compile(r'Calle Pachuca|Dirección General de Facilitación|Comercial y de Comercio Exterior|^\s*\d+\s*$')
    for x in L[i0:i1]:
        s=re.sub(r'\s+',' ',x).strip()
        if not s or fuera.search(x): continue
        m=re.fullmatch(r'Sección ([IVX]+)\.?',s)
        if m: cur='s'+m[1]; blo=None; continue
        m=re.fullmatch(r'Cap[íi]tulo (\d\d)\.?',s)
        if m: cur='c'+m[1]; blo=None; continue
        if re.search(r'CUOTA|^CÓDIGO|^NICO/',s) or re.match(r'\d\d\.\d\d\s{3,}',x.strip()) : blo=None; continue
        m=re.fullmatch(r'(Notas?|Notas? Nacional(?:es)?|Notas? de [Ss]ubpartidas?|Notas? [Aa]claratorias?|Notas? [Ee]xplicativas?)( de [^.:]{3,60})?\s*[.:]*',s)
        if m and cur: blo=[s.rstrip('.: '),[]]; N.setdefault(cur,[]).append(blo); cn=0; cl=''; continue
        if not blo: continue
        # puntos que quedaron pegados en el mismo renglón: "84.37); 3°) los..."
        for k,p in enumerate(re.split(r'(?<=[;.]) (?=\d°\) )',s)):
            q=blo[1]
            if q and q[-1][2].endswith((',',' a)',' incisos',' inciso',' partidas',' nota')): q[-1][2]+=' '+p; continue
            m=re.match(r'(\d{1,2})[.)] (.+)',p)
            if m and int(m[1])==cn+1 and not re.match(r'\d',m[2]): cn+=1; cl=''; q.append([0,m[1]+'.',m[2]]); continue
            m=re.match(r'(\d{1,2})°\)\s?(.+)',p)
            if m: q.append([2,m[1]+'°)',m[2]]); continue
            m=re.match(r'([a-zñ]|[A-ZÑ]|[ivx]{1,4})\)\s?(.+)',p)
            if m: q.append([2 if re.fullmatch('[ivx]{2,4}',m[1]) else 1,m[1]+')',m[2]]); continue
            m=re.match(r'([A-F]\.|[a-f]{2}\)) (.+)',p)
            if m: q.append([2,m[1],m[2]]); continue
            m=re.match(r'[–—•\-] ?(.+)',p)
            if m: q.append([2,'–',m[1]]); continue
            if q and not (q[-1][2].endswith(('.',':')) and p[0].isupper() and len(q[-1][2])>0 and not re.match(r'(Capítulo|Sección|Nota|Partida)',p)): q[-1][2]+=' '+p
            else: q.append([0 if not q else q[-1][0] if q[-1][1]=='' else 0,'',p])
    return N


def claves(T):
    C, cur, raras, nic, U = defaultdict(list), None, set(), None, defaultdict(set)
    def junta(k, n, s):
        for x in re.split(r'[;:,\s]+', s):
            x = x.strip('.').upper()
            if x in SIGLAS: C[k].append((n, x))
            elif x: raras.add(x)
    for _, t in T:
        if not any(len(r) >= 7 and re.search('REG', lim(r[-1])) for r in t[:3]) and not (t and len(t[0]) in (10, 11, 13)): continue
        for r in t:
            if len(r) < 7: continue
            c, n, g = lim(r[0]).replace(' ', ''), lim(r[1]), lim(r[-1])
            if re.fullmatch(r'\d{4}\.\d\d\.\d\d', c): cur, nic = c.replace('.', ''), n if re.fullmatch(r'\d\d', n) and n != '00' else ''; C[cur]; U[cur] |= {nic} - {''}
            elif re.fullmatch(r'\d\d', n):
                nic = n
                if cur: U[cur].add(n)
            elif c or re.fullmatch('-+', n): cur = None if c else cur
            if cur and g and g != 'REG/ PROG': junta(cur, nic or '', g)
    A, X = {}, {}
    for k, L in C.items():
        A[k] = ' '.join(dict.fromkeys(x for n, x in L)); d = defaultdict(set)
        for n, x in L:
            if n: d[x].add(n)
        d = {x: sorted(v) for x, v in d.items() if v != U[k]}  # si los NICO traen sus propias claves, aquí quedan las que no son de todos
        if d: X[k] = d
    return A, X, raras


def main():
    if len(sys.argv) > 3:
        txt, T, ed = open(sys.argv[1], encoding='utf8').read(), json.load(open(sys.argv[2])), sys.argv[3]
    else:
        H = pide(SNICE).decode('utf8', 'replace'); E = sorted((m[1], m[0]) for m in re.finditer(r'/~oracle/SNICE_DOCS/LIGIE-LIGIE_(\d{8})-\d{8}\.pdf', H))
        if not E: raise SystemExit('La página del SNICE ya no trae el PDF de la LIGIE')
        ed, ruta = E[-1]
        try: ya = json.load(open('datos/claves.json'))['ed']
        except OSError: ya = ''
        if ya >= ed: return print('Texto al día', ya)
        open('/tmp/ligie.pdf', 'wb').write(pide('https://www.snice.gob.mx' + ruta)); subprocess.run(['pdftotext', '-layout', '/tmp/ligie.pdf', '/tmp/ligie.txt'], check=True); txt = open('/tmp/ligie.txt', encoding='utf8').read()
        n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', '/tmp/ligie.pdf'], capture_output=True, text=True).stdout)[1])
        with Pool(4) as q: T = [t for r in q.map(hojas, [range(i, min(i + 20, n + 1)) for i in range(1, n + 1, 20)], chunksize=1) for t in r]
    fin = next(p for p, t in T if any('ACOTACIÓN' in lim(c) for r in t for c in r)) # los anexos repiten fracciones con otras columnas
    T = [x for x in T if x[0] < fin]
    vt = json.load(open('fuente/tarifa-titulos.json')); P, S = titulos(T); N = notas(txt); C, X, raras = claves(T)
    F = {f[0].replace('.', '') for f in json.load(open('datos/tarifa.json'))['F']}; cla = sum(1 for k in F if C.get(k))
    print(ed, 'partidas', len(P), 'subpartidas', len(S), 'notas', len(N), 'con claves', cla, 'de', len(F), 'por NICO', len(X), 'siglas raras', sorted(raras)[:20])
    if len(P) < 1200 or len(S) < 5500 or len(N) < 95 or cla < 7000 or len(raras) > 25 or any(k[:4] not in P or k[:6] not in S for k in F): raise SystemExit('El texto de la LIGIE no cuadra: revísalo a mano')
    def g(r, d):
        with open(r, 'w', encoding='utf8') as f: json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
    g('fuente/tarifa-titulos.json', {**vt, 'v': int(ed), 'de': 'LIGIE, texto del SNICE, edición ' + ed, 'par': P, 'sub': S}); g('datos/notas.json', {'ed': ed, 'N': N}); g('datos/claves.json', {'ed': ed, 'C': dict(sorted(C.items())), 'X': X})


if __name__ == '__main__':
    main()
