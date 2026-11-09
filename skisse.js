/* Studio-halvdelen på forsiden: skogbildet fortsetter over skillet, men som en røff digital strektegning.
   Skriptet legger det samme bildet med samme beskjæring som på Skog-siden (object-fit: cover, object-position 30% 50%),
   finner kantene i bildet (Sobel) og tegner dem i Studio-blått på et lerret. Det skjer én gang, og på nytt bare ved ny størrelse.

   Verdier som er greie å justere:
   - PIKSEL:    hvor grov tegningen er. 1 = skarp, 2 = tydelig pikselert og «digital».
   - TERSKEL:   hvor sterk en kant må være for å bli tegnet (0–1). Høyere = færre, renere streker.
   - STYRKE:    opasitet på de sterkeste strekene.
   - TRINN:     antall gråtoner strekene får. Få trinn (3–4) gir et røffere, mer digitalt uttrykk.
   - TEKSTRO:   hvor mye tegningen tones ned bak JOTAX STUDIO (0 = ingen nedtoning, 1 = helt borte midt bak teksten). */
(() => {
  const PIKSEL = 1.6;
  const TERSKEL = 0.22;
  const STYRKE = 0.62;
  const TRINN = 4;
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

    // 1. bildet i lav oppløsning, med samme beskjæring som skogbildet
    const w = Math.round(B / PIKSEL), h = Math.round(H / PIKSEL);
    arbeid.width = w; arbeid.height = h;
    const s = Math.max(w / foto.naturalWidth, h / foto.naturalHeight);
    const bw = foto.naturalWidth * s, bh = foto.naturalHeight * s;
    actx.drawImage(foto, (w - bw) * BILDE.posX, (h - bh) * BILDE.posY, bw, bh);
    const px = actx.getImageData(0, 0, w, h);

    // 2. lysstyrke, mykt utglattet så småstøy i løv og vann ikke blir streker
    const L = new Float32Array(w * h);
    for (let i = 0, p = 0; i < L.length; i++, p += 4) L[i] = 0.299 * px.data[p] + 0.587 * px.data[p + 1] + 0.114 * px.data[p + 2];
    let M = L;
    for (let gang = 0; gang < 2; gang++) {           // to runder utglatting
      const N = new Float32Array(w * h);
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        N[i] = (M[i] * 4 + M[i - 1] + M[i + 1] + M[i - w] + M[i + w]) / 8;
      }
      M = N;
    }

    // 3. kantstyrke (Sobel), normalisert mot de sterkeste kantene i bildet
    const G = new Float32Array(w * h);
    let maks = 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = -M[i - w - 1] - 2 * M[i - 1] - M[i + w - 1] + M[i - w + 1] + 2 * M[i + 1] + M[i + w + 1];
      const gy = -M[i - w - 1] - 2 * M[i - w] - M[i - w + 1] + M[i + w - 1] + 2 * M[i + w] + M[i + w + 1];
      const g = Math.sqrt(gx * gx + gy * gy);
      G[i] = g; if (g > maks) maks = g;
    }
    // bruk 98-persentilen i stedet for maks, så noen få ekstreme kanter ikke gjør resten svak
    const utvalg = [];
    for (let i = 0; i < G.length; i += 7) utvalg.push(G[i]);
    utvalg.sort((a, b) => a - b);
    const norm = utvalg[Math.floor(utvalg.length * 0.98)] || maks || 1;

    // 4. streker i Studio-blått, med få gråtoner for et røft, digitalt uttrykk
    const ut = actx.createImageData(w, h);
    for (let i = 0, p = 0; i < G.length; i++, p += 4) {
      let v = (G[i] / norm - TERSKEL) / (1 - TERSKEL);
      if (v <= 0) continue;
      v = Math.ceil(Math.min(1, v) * TRINN) / TRINN;
      ut.data[p] = FARGE[0]; ut.data[p + 1] = FARGE[1]; ut.data[p + 2] = FARGE[2];
      ut.data[p + 3] = Math.round(v * STYRKE * 255);
    }
    actx.putImageData(ut, 0, 0);

    // 5. skalert opp uten utjevning, så pikslene står igjen
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    lerret.width = Math.round(B * dpr); lerret.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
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
