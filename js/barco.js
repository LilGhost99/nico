/* El barco de los exámenes. Una regla: cada examen aprobado carga un contenedor, en orden, de abajo hacia arriba y de popa a proa.
   BARCO(total, [{n, k}], {sig, baja}): n es el número de la unidad y k su color. sig: número del que cuelga del gancho. baja: anima el último. */
window.BARCO = (total, carga, { sig = 0, baja = false } = {}) => {
  const cols = Math.ceil(total / 2), an = Math.min(50, 214 / cols), al = 27, x0 = 80 + (218 - an * cols) / 2, piso = 134;
  const lugar = (i) => [x0 + (i % cols) * an, piso - al * (1 + (i / cols | 0))], lleno = carga.length >= total;
  const caja = ([x, y], n, k, cls = '') => { const w = an - 2, l = Math.max(3, Math.floor(w / 7)); return `<g class="cj ${cls}"><rect x="${x + 1}" y="${y + 1}" width="${w}" height="${al - 2}" rx="2" fill="var(--k${k})"/><path d="M${x + 1} ${y + 4}h${w}M${x + 1} ${y + al - 4}h${w}" stroke="#1e202640" stroke-width="1.500"/>${[...Array(l)].map((_, j) => `<path d="M${x + 5 + j * (w - 8) / (l - 1)} ${y + 6}v${al - 12}" stroke="#1e202626" stroke-width="1.500"/>`).join('')}<rect x="${x + an / 2 - 9}" y="${y + 6}" width="18" height="15" rx="3" fill="#fff"/><text x="${x + an / 2}" y="${y + 17.5}" text-anchor="middle" font-size="12" font-weight="800" fill="#1E2026">${n}</text></g>`; };
  const g = lugar(carga.length), gx = g[0] + an / 2, hunde = 7 * carga.length / total, u = carga.length - 1, uk = u >= 0 && lugar(u);
  return `<svg class="barco ${lleno ? 'zarpa' : ''} ${baja ? 'baja' : ''}" viewBox="0 0 360 206" role="img" aria-label="Barco con ${carga.length} de ${total} contenedores${lleno ? '. Va completo y ya zarpó' : ''}">
    <g class="casco" style="--h:${hunde.toFixed(1)}px"><g class="mece">
      ${lleno ? '<g class="humo" fill="var(--mut)"><circle cx="46" cy="34" r="5"/><circle cx="40" cy="24" r="7"/><circle cx="30" cy="13" r="9"/></g>' : ''}
      <path d="M40 44h14v18H40z" fill="var(--ros)"/><path d="M40 44h14v5H40z" fill="#1E2026"/>
      <path d="M30 62h40v72H30z" fill="#fff"/><path d="M24 62h52v8H24z" fill="#E4E7EE"/><path d="M34 74h7v7h-7zM46 74h7v7h-7zM58 74h7v7h-7z" fill="#4C8DF0"/><path d="M34 90h31v3H34zM34 104h31v3H34zM34 118h31v3H34z" fill="#D5D9E3"/>
      ${[...Array(total)].map((_, i) => { const [x, y] = lugar(i); return i < carga.length ? '' : `<rect x="${x + 2}" y="${y + 2}" width="${an - 4}" height="${al - 4}" rx="3" fill="none" stroke="var(--mut)" stroke-opacity=".55" stroke-width="1.500" stroke-dasharray="4 4"/>`; }).join('')}
      ${carga.map((c, i) => caja(lugar(i), c.n, c.k, baja && i === u ? 'cae' : '')).join('')}
      ${baja && uk ? `<path class="cable" d="M${uk[0] + an / 2} -140V${uk[1] + 1}" stroke="var(--ink)" stroke-width="2"/>` : ''}
      <path d="M12 134h292l38-14c-3 24-12 40-24 56H40c-16 0-25-14-28-42z" fill="#1E2B66"/><path d="M12 134h292l38-14-1 7-36 14H13z" fill="#33459B"/><path d="M26 164h301l-9 12H40q-8 0-14-12z" fill="#D9455F"/>
      <g fill="#fff" fill-opacity=".85"><circle cx="286" cy="150" r="3"/><circle cx="298" cy="147" r="3"/><circle cx="310" cy="143" r="3"/></g><text x="96" y="157" font-size="13" font-weight="800" letter-spacing="3" fill="#fff">NICO</text>
      ${lleno ? '<path d="M312 104v26" stroke="var(--ink)" stroke-width="2"/><path d="M312 104h22l-6 6 6 6h-22z" fill="var(--men)"/>' : ''}
    </g></g>
    ${!lleno && sig && !baja ? `<g class="gancho"><path d="M${gx} 0V24" stroke="var(--ink)" stroke-width="2"/><path d="M${gx - an / 2 + 6} 34L${gx} 24l${an / 2 - 6} 10" fill="none" stroke="var(--ink)" stroke-width="2"/><g opacity=".96">${caja([g[0], 33], sig, (sig - 1) % 5)}</g></g>` : ''}
    <g class="olas"><path d="M-40 176q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0V206H-40z" fill="var(--mar)"/><path d="M-40 188q20-7 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V206H-40z" fill="#fff" fill-opacity=".22"/></g>
  </svg>`;
};
