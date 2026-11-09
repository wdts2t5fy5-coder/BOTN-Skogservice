/* Studio-halvdelen på forsiden: fjellet fra skogbildet fortsetter som digitale høydelinjer.
   Terrenget er en fjelltopp på samme sted som toppen i fotoet, en lavere nabotopp til høyre (som i fotoet),
   og litt støy for rygger og daler. Linjene tegnes én gang på et lerret, og bare på nytt når vinduet endrer størrelse.

   Verdier som er greie å justere:
   - TOPP:      hvor fjelltoppen er i skogbildet (piksler i img/forside-skog.jpg, 1672×941). Flytter hele fjellryggen.
   - NABO:      nabotoppen, relativt til TOPP (andel av bildebredden) og hvor høy den er (0–1).
   - UTBREDELSE: hvor bredt fjellet er, som andel av skjermens korteste side. Større = slakere og glissnere.
   - TRINN:     høydeforskjell mellom linjene. Mindre = tettere linjer (0.03 tett, 0.06 glissent).
   - SVAK / STERK: opasitet på vanlige linjer og på hver femte linje (høydepunktene).
   - VRI:       hvor uregelmessige linjene er. 0 gir runde ringer, 0.15 gir svært oppbrutt terreng.
   - TEKSTRO:   hvor mye linjene tones ned bak JOTAX STUDIO (0 = ingen nedtoning, 1 = helt borte midt bak teksten). */
(() => {
  const TOPP = { x: 1040, y: 150 };
  const NABO = { dx: 0.17, dy: 0.012, hoyde: 0.78 };
  const UTBREDELSE = 0.62;
  const TRINN = 0.036;
  const SVAK = 0.24, STERK = 0.42;
  const VRI = 0.09;                          // hvor mye støyen vrir terrenget (0 = runde ringer)
  const TEKSTRO = 0.85;
  const FARGE = '141,181,200';               // samme lyseblå som kanten på Studio-merket (#8DB5C8)
  const BILDE = { b: 1672, h: 941, posX: 0.3, posY: 0.5 }; // skogbildet og object-position i forside.css

  const hjem = document.querySelector('.hjem');
  const lerret = document.querySelector('.bak-r .topo');
  if (!hjem || !lerret) return;
  const ctx = lerret.getContext('2d');

  // enkel verdistøy med myk interpolering, fast frø så terrenget er likt hver gang
  const hash = (x, y) => { let h = x * 374761393 + y * 668265263; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const myk = (t) => t * t * (3 - 2 * t);
  const stoy = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    const u = myk(xf), v = myk(yf);
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
  };
  const fbm = (x, y) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { s += a * stoy(x * f, y * f); f *= 2.03; a *= 0.5; } return s; };
  const rygg = (x, y) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 3; i++) { s += a * (1 - Math.abs(stoy(x * f, y * f) * 2 - 1)); f *= 2.1; a *= 0.5; } return s; };

  const tegn = () => {
    const B = hjem.clientWidth, H = hjem.clientHeight;
    if (!B || !H) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    lerret.width = Math.round(B * dpr); lerret.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, B, H);

    // hvor fjelltoppen havner på skjermen, med samme beskjæring som skogbildet (object-fit: cover)
    const s = Math.max(B / BILDE.b, H / BILDE.h);
    const ox = (B - BILDE.b * s) * BILDE.posX, oy = (H - BILDE.h * s) * BILDE.posY;
    const px = ox + TOPP.x * s, py = oy + TOPP.y * s;
    const nx = px + NABO.dx * BILDE.b * s, ny = py + NABO.dy * BILDE.b * s;
    const R = UTBREDELSE * Math.min(B, H) + 0.18 * Math.max(B, H);
    const skala = 1 / Math.max(260, Math.min(B, H) * 0.55); // støyens målestokk følger skjermen

    const hoyde = (x0, y0) => {
      // vri koordinatene litt med støy, så toppene får rygger og skar i stedet for runde ringer
      const x = x0 + R * VRI * (fbm(x0 * skala * 0.9 + 40, y0 * skala * 0.9) - 0.5) * 2;
      const y = y0 + R * VRI * (fbm(x0 * skala * 0.9, y0 * skala * 0.9 + 60) - 0.5) * 2;
      const dx = (x - px) / R, dy = (y - py) / R;
      const d1 = Math.sqrt(dx * dx * (dx > 0 ? 0.55 : 1) + dy * dy * 1.5);   // slakere mot høyre, brattere ned
      const ex = (x - nx) / R, ey = (y - ny) / R;
      const d2 = Math.sqrt(ex * ex * 1.4 + ey * ey * 1.7);
      const fjell = Math.max(Math.exp(-d1 * 2.6), NABO.hoyde * Math.exp(-d2 * 3.2));
      return fjell * (0.78 + 0.32 * rygg(x * skala * 1.6 + 3.1, y * skala * 1.6 + 7.4)) + 0.16 * fbm(x * skala + 11, y * skala + 5);
    };

    // høydene på et rutenett, så marching squares
    const c = Math.max(5, Math.round(Math.min(B, H) / 150));
    const kol = Math.ceil(B / c) + 1, rad = Math.ceil(H / c) + 1;
    const v = new Float32Array(kol * rad);
    let maks = 0;
    for (let j = 0; j < rad; j++) for (let i = 0; i < kol; i++) { const h = hoyde(i * c, j * c); v[j * kol + i] = h; if (h > maks) maks = h; }

    const nivaer = [];
    // på smale skjermer ligger toppen utenfor bildet, så linjene legges litt tettere der
    const trinn = TRINN * Math.min(1, Math.max(0.6, Math.min(B, H) / 700));
    for (let n = 1, l = trinn; l < maks; n++, l += trinn) nivaer.push([l, n % 5 === 0]);

    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const sterk of [false, true]) {
      ctx.beginPath();
      for (const [l, erSterk] of nivaer) {
        if (erSterk !== sterk) continue;
        for (let j = 0; j < rad - 1; j++) for (let i = 0; i < kol - 1; i++) {
          const a = v[j * kol + i], b = v[j * kol + i + 1], d = v[(j + 1) * kol + i + 1], e = v[(j + 1) * kol + i];
          const k = (a > l ? 8 : 0) | (b > l ? 4 : 0) | (d > l ? 2 : 0) | (e > l ? 1 : 0);
          if (k === 0 || k === 15) continue;
          const x = i * c, y = j * c;
          const T = [x + c * (l - a) / (b - a), y], Hh = [x + c, y + c * (l - b) / (d - b)];
          const Bn = [x + c * (l - e) / (d - e), y + c], V = [x, y + c * (l - a) / (e - a)];
          const linje = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
          switch (k) {
            case 1: case 14: linje(V, Bn); break;
            case 2: case 13: linje(Bn, Hh); break;
            case 3: case 12: linje(V, Hh); break;
            case 4: case 11: linje(T, Hh); break;
            case 5: linje(V, T); linje(Bn, Hh); break;
            case 6: case 9: linje(T, Bn); break;
            case 7: case 8: linje(V, T); break;
            case 10: linje(T, Hh); linje(V, Bn); break;
          }
        }
      }
      ctx.strokeStyle = `rgba(${FARGE},${sterk ? STERK : SVAK})`;
      ctx.lineWidth = sterk ? 1.5 : 1;
      ctx.stroke();
    }

    // ton ned bak JOTAX STUDIO (plassert av skriptet i index.html via --r-x/--r-y) og ut mot hjørnet nede til høyre
    const st = getComputedStyle(hjem);
    const tx = parseFloat(st.getPropertyValue('--r-x')) || B * 0.75, ty = parseFloat(st.getPropertyValue('--r-y')) || H * 0.7;
    ctx.globalCompositeOperation = 'destination-out';
    const r = Math.max(180, Math.min(B, H) * 0.42);
    const g = ctx.createRadialGradient(tx, ty + r * 0.15, 0, tx, ty + r * 0.15, r);
    g.addColorStop(0, `rgba(0,0,0,${TEKSTRO})`); g.addColorStop(0.55, `rgba(0,0,0,${TEKSTRO * 0.6})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, B, H);
    const h2 = ctx.createLinearGradient(B * 0.45, H * 0.45, B, H);
    h2.addColorStop(0, 'rgba(0,0,0,0)'); h2.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = h2; ctx.fillRect(0, 0, B, H);
    ctx.globalCompositeOperation = 'source-over';
  };

  // tegn når navnene er plassert (skriptet i index.html setter --r-x/--r-y), og på nytt ved ny størrelse
  // på mobil endres høyden når adresselinja glir inn og ut; da tegnes det ikke på nytt for små høydeendringer
  let venter, sist = [0, 0];
  const igjen = () => {
    clearTimeout(venter);
    venter = setTimeout(() => {
      const B = hjem.clientWidth, H = hjem.clientHeight;
      if (B === sist[0] && Math.abs(H - sist[1]) < 120) return;
      sist = [B, H]; tegn();
    }, 150);
  };
  requestAnimationFrame(() => { sist = [hjem.clientWidth, hjem.clientHeight]; tegn(); });
  addEventListener('resize', igjen);
  if (document.fonts) document.fonts.ready.then(igjen);
})();
