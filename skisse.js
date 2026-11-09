/* Studio-halvdelen på forsiden: skogbildet fortsetter over skillet, men som en enkel, skarp strektegning.
   Skriptet legger det samme bildet med samme beskjæring som på Skog-siden (object-fit: cover, object-position 30% 50%),
   glatter det kraftig ut så bare de store formene står igjen (fjellrygger, skylag, tregrense, elvebredd),
   finner kantene (Sobel), tynner dem til én piksel brede streker og tegner dem i Studio-blått i full oppløsning.
   Det skjer én gang, og på nytt bare ved ny størrelse.

   Verdier som er greie å justere:
   - FORENKLING: hvor mye bildet glattes ut før kantene finnes. Høyere = færre detaljer, mer minimalistisk (3–10).
   - TERSKEL:    hvor tydelig en kant må være for å starte en strek (0–1). Høyere = færre, lengre streker.
   - STYRKE:     opasitet på de sterkeste strekene.
   - TEKSTRO:    hvor mye tegningen tones ned bak JOTAX STUDIO (0 = ingen nedtoning, 1 = helt borte midt bak teksten). */
(() => {
  const FORENKLING = 5;
  const TERSKEL = 0.36;
  const STYRKE = 0.7;
  const TEKSTRO = 0.85;
  const FARGE = [141, 181, 200];               // samme lyseblå som kanten på Studio-merket (#8DB5C8)
  const BILDE = { posX: 0.3, posY: 0.5 };      // object-position for skogbildet i forside.css

  const hjem = document.querySelector('.hjem');
  const lerret = document.querySelector('.bak-r .skisse');
  const foto = document.querySelector('.bak-l img');
  if (!hjem || !lerret || !foto) return;
  const ctx = lerret.getContext('2d');
  const arbeid = document.createElement('canvas');
  const actx = arbeid.getContext('2d', { willReadFrequently: true });

  const tegn = () => {
    const B = hjem.clientWidth, H = hjem.clientHeight;
    if (!B || !H || !foto.naturalWidth) return;

    // 1. bildet i skjermens oppløsning, glattet kraftig ut (tre runder boksuttjevning ≈ gaussisk), så bare de store formene står igjen
    const w = B, h = H;
    arbeid.width = w; arbeid.height = h;
    const s = Math.max(w / foto.naturalWidth, h / foto.naturalHeight);
    const bw = foto.naturalWidth * s, bh = foto.naturalHeight * s;
    actx.drawImage(foto, (w - bw) * BILDE.posX, (h - bh) * BILDE.posY, bw, bh);
    const px = actx.getImageData(0, 0, w, h);
    let M = new Float32Array(w * h);
    for (let i = 0, p = 0; i < M.length; i++, p += 4) M[i] = 0.299 * px.data[p] + 0.587 * px.data[p + 1] + 0.114 * px.data[p + 2];
    const rad = Math.max(1, Math.round(FORENKLING * Math.min(1, Math.max(0.8, Math.max(w, h) / 1400))));
    const T = new Float32Array(w * h);
    for (let gang = 0; gang < 3; gang++) {
      for (let y = 0; y < h; y++) {            // vannrett
        let sum = 0; const o = y * w;
        for (let x = -rad; x <= rad; x++) sum += M[o + Math.min(w - 1, Math.max(0, x))];
        for (let x = 0; x < w; x++) { T[o + x] = sum / (2 * rad + 1); sum += M[o + Math.min(w - 1, x + rad + 1)] - M[o + Math.max(0, x - rad)]; }
      }
      for (let x = 0; x < w; x++) {            // loddrett
        let sum = 0;
        for (let y = -rad; y <= rad; y++) sum += T[Math.min(h - 1, Math.max(0, y)) * w + x];
        for (let y = 0; y < h; y++) { M[y * w + x] = sum / (2 * rad + 1); sum += T[Math.min(h - 1, y + rad + 1) * w + x] - T[Math.max(0, y - rad) * w + x]; }
      }
    }

    // 2. kantstyrke og retning (Sobel)
    const G = new Float32Array(w * h), R = new Uint8Array(w * h);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = -M[i - w - 1] - 2 * M[i - 1] - M[i + w - 1] + M[i - w + 1] + 2 * M[i + 1] + M[i + w + 1];
      const gy = -M[i - w - 1] - 2 * M[i - w] - M[i - w + 1] + M[i + w - 1] + 2 * M[i + w] + M[i + w + 1];
      G[i] = Math.sqrt(gx * gx + gy * gy);
      R[i] = Math.round((Math.atan2(gy, gx) * 4 / Math.PI + 8) % 4) % 4;   // 0 vannrett, 1 skrå, 2 loddrett, 3 andre skrå
    }
    const utvalg = [];
    for (let i = 0; i < G.length; i += 11) utvalg.push(G[i]);
    utvalg.sort((a, b) => a - b);
    const norm = utvalg[Math.floor(utvalg.length * 0.99)] || 1;

    // 3. tynne strekene (behold toppen på tvers av streken), og behold bare streker som henger sammen med en tydelig kant
    const nabo = [1, w + 1, w, w - 1];
    const V = new Float32Array(w * h);
    for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
      const i = y * w + x, g = G[i], d = nabo[R[i]];
      if (g >= G[i + d] && g >= G[i - d]) V[i] = g / norm;
    }
    const lav = TERSKEL * 0.45, med = new Uint8Array(w * h), ko = [];
    for (let i = 0; i < V.length; i++) if (V[i] >= TERSKEL) { med[i] = 1; ko.push(i); }
    const rundt = [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1];
    while (ko.length) {
      const i = ko.pop();
      for (const d of rundt) { const j = i + d; if (!med[j] && V[j] >= lav) { med[j] = 1; ko.push(j); } }
    }
    const ut = actx.createImageData(w, h);
    for (let i = 0; i < V.length; i++) {
      if (!med[i]) continue;
      const p = i * 4;
      ut.data[p] = FARGE[0]; ut.data[p + 1] = FARGE[1]; ut.data[p + 2] = FARGE[2];
      ut.data[p + 3] = Math.round(Math.min(1, 0.45 + V[i]) * STYRKE * 255);
    }
    actx.putImageData(ut, 0, 0);

    // 4. over på lerretet i skjermens oppløsning
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    lerret.width = Math.round(B * dpr); lerret.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.clearRect(0, 0, B, H);
    ctx.drawImage(arbeid, 0, 0, B, H);

    // 6. ton ned bak JOTAX STUDIO (plassert av skriptet i index.html via --r-x/--r-y) og ut mot hjørnet nede til høyre
    const st = getComputedStyle(hjem);
    const tx = parseFloat(st.getPropertyValue('--r-x')) || B * 0.75, ty = parseFloat(st.getPropertyValue('--r-y')) || H * 0.7;
    ctx.globalCompositeOperation = 'destination-out';
    const r = Math.max(180, Math.min(B, H) * 0.42);
    const g = ctx.createRadialGradient(tx, ty + r * 0.15, 0, tx, ty + r * 0.15, r);
    g.addColorStop(0, `rgba(0,0,0,${TEKSTRO})`); g.addColorStop(0.55, `rgba(0,0,0,${TEKSTRO * 0.6})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, B, H);
    const h2 = ctx.createLinearGradient(B * 0.45, H * 0.45, B, H);
    h2.addColorStop(0, 'rgba(0,0,0,0)'); h2.addColorStop(1, 'rgba(0,0,0,.5)');
    ctx.fillStyle = h2; ctx.fillRect(0, 0, B, H);
    ctx.globalCompositeOperation = 'source-over';
  };

  // på mobil endres høyden når adresselinja glir inn og ut; da tegnes det ikke på nytt for små høydeendringer
  let venter, sist = [0, 0];
  const start = () => { sist = [hjem.clientWidth, hjem.clientHeight]; tegn(); };
  const igjen = () => {
    clearTimeout(venter);
    venter = setTimeout(() => {
      const B = hjem.clientWidth, H = hjem.clientHeight;
      if (B === sist[0] && Math.abs(H - sist[1]) < 120) return;
      start();
    }, 150);
  };
  if (foto.complete && foto.naturalWidth) requestAnimationFrame(start);
  else foto.addEventListener('load', start, { once: true });
  addEventListener('resize', igjen);
})();
