/* De abstrakte tingene i 3D-print-delen på Støff-siden. Hver <canvas data-form="…" data-farge="#…"> blir en form som
   snurrer rolig og kan gripes og vris i alle retninger. På mobil: finger på figuren vrir, finger ved siden av ruller siden. */
(() => {
  const TAU = Math.PI * 2, rolig = matchMedia('(prefers-reduced-motion: reduce)');
  const FORM = {
    // avrundet firkant som vris oppover, smal på midten
    tarn: { st: .56, nu: 160, nv: 150, lukk: true, p(u, v) {
      const a = u * TAU, k = 2 * v - 1, r = (.4 + .3 * k * k) / Math.pow(Math.cos(a) ** 6 + Math.sin(a) ** 6, 1 / 6), b = a + v * 3.6;
      return [Math.cos(b) * r, k * 1.32, Math.sin(b) * r];
    } },
    // kløverbladknute
    knute: { nu: 40, nv: 360, p(u, v) {
      const c = (t) => { const r = .74 + .34 * Math.cos(3 * t); return [r * Math.cos(2 * t), r * Math.sin(2 * t) + .02, .42 * Math.sin(3 * t)]; };
      const t = v * TAU, o = c(t), q = c(t + .001), enh = (x) => { const l = Math.hypot(...x); return x.map((e) => e / l); };
      const kryss = (x, y) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
      const T = enh([q[0] - o[0], q[1] - o[1], q[2] - o[2]]), ut = [Math.cos(2 * t), Math.sin(2 * t), 0], B = enh(kryss(T, ut)), N = kryss(B, T), a = -u * TAU;
      return [0, 1, 2].map((i) => (o[i] + .235 * (Math.cos(a) * N[i] + Math.sin(a) * B[i])) * 1.02);
    } },
    // nesten rund, med riller som vrir seg
    kule: { nu: 260, nv: 150, p(u, v) {
      const f = v * Math.PI, a = u * TAU, r = 1.08 + .15 * Math.sin(f) * Math.sin(9 * a + 5 * (v - .5) * 2);
      return [Math.sin(f) * Math.cos(a) * r, -Math.cos(f) * 1.1, Math.sin(f) * Math.sin(a) * r];
    } },
  };
  const VS = 'attribute vec3 p,n;attribute float q;uniform mat3 m;uniform float s;varying vec3 N,P;varying float y;void main(){N=m*n;P=m*p;y=q;float w=5.2-P.z;gl_Position=vec4(P.xy*s*5.2/w,-P.z*.2,1.)*vec4(1.);}';
  const FS = 'precision highp float;uniform vec3 f;varying vec3 N,P;varying float y;void main(){float l=y*150.;vec3 n=normalize(N+vec3(0.,cos(l)*.3,0.));vec3 L=normalize(vec3(-.5,.8,.7)),V=vec3(0.,0.,1.);float d=max(dot(n,L),0.),r=pow(1.-max(dot(n,V),0.),3.),g=pow(max(dot(n,normalize(L+V)),0.),34.);vec3 c=f*(.36+.86*d)*(.93+.07*sin(l))+f*r*.3+vec3(1.)*g*.24;gl_FragColor=vec4(c,1.);}';

  document.querySelectorAll('canvas[data-form]').forEach((lerret, nr) => {
    const F = FORM[lerret.dataset.form], g = lerret.getContext('webgl', { alpha: true, antialias: true });
    if (!g || !F) return;
    // nettet: posisjon, normal og printlinje (høyden, eller avstanden fra midten på topp og bunn) i hvert punkt
    const data = [], ix = [], E = 1e-3, sv = F.nv + (F.lukk ? 2 : 0);
    const punkt = (u, v) => { const a = F.p(u, v), b = F.p(u + E, v), c = F.p(u, v + E), d = F.p(u, v - E), x = b.map((q, i) => q - a[i]), y = c.map((q, i) => q - d[i]);
      const n = [y[1] * x[2] - y[2] * x[1], y[2] * x[0] - y[0] * x[2], y[0] * x[1] - y[1] * x[0]], l = Math.hypot(...n) || 1; return [a, n.map((q) => q / l)]; };
    for (let j = 0; j <= F.nv; j++) for (let i = 0; i <= F.nu; i++) { const [a, n] = punkt(i / F.nu, Math.min(1 - 1e-4, Math.max(1e-4, j / F.nv))); data.push(...a, ...n, a[1]); }
    const B = F.nu + 1;
    for (let j = 0; j < F.nv; j++) for (let i = 0; i < F.nu; i++) { const a = j * B + i; ix.push(a, a + 1, a + B, a + 1, a + B + 1, a + B); }
    if (F.lukk) for (const [v, ny] of [[0, -1], [1, 1]]) { const m = data.length / 7, y = F.p(0, v)[1]; data.push(0, y, 0, 0, ny, 0, 0);
      for (let i = 0; i <= F.nu; i++) data.push(...F.p(i / F.nu, v), 0, ny, 0, .8);
      for (let i = 1; i <= F.nu; i++) ix.push(m, m + i, m + i + 1); }
    const lag = (t, k) => { const s = g.createShader(t); g.shaderSource(s, k); g.compileShader(s); return s; }, pr = g.createProgram();
    g.attachShader(pr, lag(g.VERTEX_SHADER, VS)); g.attachShader(pr, lag(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(data), g.STATIC_DRAW);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), g.STATIC_DRAW);
    [['p', 3, 0], ['n', 3, 12], ['q', 1, 24]].forEach(([navn, ant, o]) => { const a = g.getAttribLocation(pr, navn); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, ant, g.FLOAT, false, 28, o); });
    const U = (n) => g.getUniformLocation(pr, n), um = U('m'), farge = lerret.dataset.farge.match(/\w\w/g).map((x) => parseInt(x, 16) / 255);
    g.uniform3fv(U('f'), farge); g.uniform1f(U('s'), F.st || .63); g.enable(g.DEPTH_TEST);

    // stillingen er en rotasjonsmatrise (kolonnevis). vri() dreier om en akse på skjermen, spinn() om figurens egen akse
    let R = [1, 0, 0, 0, 1, 0, 0, 0, 1], fx = 0, fy = 0, sist = 0, synlig = false, gar = false, tak = null;
    const gang = (a, b) => b.map((_, i) => { const k = i - i % 3, r = i % 3; return a[r] * b[k] + a[r + 3] * b[k + 1] + a[r + 6] * b[k + 2]; });
    const omY = (w) => { const c = Math.cos(w), z = Math.sin(w); return [c, 0, -z, 0, 1, 0, z, 0, c]; };
    const omX = (w) => { const c = Math.cos(w), z = Math.sin(w); return [1, 0, 0, 0, c, z, 0, -z, c]; };
    const vri = (x, y) => { R = gang(omX(y), gang(omY(x), R));
      // små regnefeil hoper seg opp, så aksene rettes opp igjen
      const n = (v) => { const l = Math.hypot(...v); return v.map((e) => e / l); }, X = n(R.slice(0, 3)), q = R.slice(3, 6), d = X[0] * q[0] + X[1] * q[1] + X[2] * q[2], Y = n(q.map((e, i) => e - d * X[i]));
      R = [...X, ...Y, X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]; };
    const spinn = (w) => { R = gang(R, omY(w)); };
    vri(nr * .9 + .4, .3);
    const tegn = () => {
      const b = Math.round(lerret.clientWidth * Math.min(2, devicePixelRatio || 1));
      if (b && lerret.width !== b) { lerret.width = lerret.height = b; }
      g.viewport(0, 0, lerret.width, lerret.height); g.uniformMatrix3fv(um, false, R); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      g.drawElements(g.TRIANGLES, ix.length, g.UNSIGNED_SHORT, 0);
    };
    const ramme = (t) => {
      const dt = Math.min(.05, (t - sist) / 1000); sist = t;
      if (!tak) { vri(fx * dt, fy * dt); if (!rolig.matches) spinn(.45 * dt); const b = Math.pow(.12, dt); fx *= b; fy *= b; }
      tegn();
      if (synlig && (!rolig.matches || tak || Math.hypot(fx, fy) > .02)) requestAnimationFrame(ramme); else gar = false;
    };
    const vekk = () => { if (!gar && synlig) { gar = true; sist = performance.now(); requestAnimationFrame(ramme); } };
    new IntersectionObserver((e) => { synlig = e[e.length - 1].isIntersecting; vekk(); }).observe(lerret);
    addEventListener('resize', vekk);
    // treffer fingeren selve figuren? (med litt slingringsmonn)
    const traff = (x, y) => { tegn(); const k = lerret.getBoundingClientRect(), f = lerret.width / k.width, n = Math.round(28 * f), px = new Uint8Array(n * n * 4);
      g.readPixels(Math.round((x - k.left) * f - n / 2), Math.round((k.bottom - y) * f - n / 2), n, n, g.RGBA, g.UNSIGNED_BYTE, px);
      for (let i = 3; i < px.length; i += 4) if (px[i]) return true; return false; };
    lerret.addEventListener('touchstart', (e) => { if (e.touches.length === 1 && e.cancelable && traff(e.touches[0].clientX, e.touches[0].clientY)) e.preventDefault(); }, { passive: false });
    lerret.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button || (e.pointerType === 'touch' && !traff(e.clientX, e.clientY))) return;
      tak = { x: e.clientX, y: e.clientY, t: e.timeStamp }; fx = fy = 0; lerret.setPointerCapture(e.pointerId); vekk(); });
    lerret.addEventListener('pointermove', (e) => { if (!tak || !e.isPrimary) return;
      const dx = (e.clientX - tak.x) * .011, dy = (e.clientY - tak.y) * .011, dt = Math.max(8, e.timeStamp - tak.t) / 1000, m = (q) => Math.max(-14, Math.min(14, q));
      vri(dx, dy); fx = m(dx / dt); fy = m(dy / dt); tak = { x: e.clientX, y: e.clientY, t: e.timeStamp }; });
    ['pointerup', 'pointercancel'].forEach((n) => lerret.addEventListener(n, (e) => { if (!tak || !e.isPrimary) return; if (e.timeStamp - tak.t > 90) fx = fy = 0; tak = null; vekk(); }));
    tegn();
  });
})();
