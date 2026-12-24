// Ancrage : la petite usine de l'accueil, le curseur jour et nuit, les dormeurs, le calculateur.
(() => {
  const D = document, C = window.SITE || {}, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => D.querySelector(s), visible = (el, f) => new IntersectionObserver(e => f(e[0].isIntersecting), { rootMargin: '80px' }).observe(el);

  // --- la petite usine
  const cv = $('#usine');
  if (cv) {
    const g = cv.getContext('2d'), DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]], A = new Image(), T64 = 64;
    let W, H, T, cols, rows, sol, dpr, ents = [], tapis = new Map(), vif = false, tick = 0, livre = 0, eclats = [], reste = 0, main = null;
    const k = (x, y) => x + ',' + y, S = C.atlas, compte = $('#livre'), aide = $('#aide');
    const occupe = (x, y) => ents.find(e => x >= e.x && y >= e.y && x < e.x + e.n && y < e.y + e.n);
    const met = (x, y, d) => { const o = tapis.get(k(x, y)); tapis.set(k(x, y), { x, y, d, it: o ? o.it : [] }); };
    const dessin = (n, f, x, y, w, h, a = 0, flip = 1) => { const s = S[n]; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(a); g.scale(flip, 1); g.drawImage(A, s[0] + s[2] * (f % s[4]), s[1], s[2], s[3], -w / 2, -h / 2, w, h); g.restore(); };
    function plan() {
      const r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr;
      const petit = W < 820; T = petit ? Math.max(24, W / 14.2) : Math.min(60, Math.max(40, W / 27)); cols = Math.ceil(W / T); rows = Math.ceil(H / T);
      const x0 = petit ? 0 : Math.floor(cols * .45), ax = petit ? cols - 6 : cols - 7, n = petit ? 2 : 3, pas = Math.floor((rows - (petit ? 1 : 2)) / n);
      ents = []; tapis = new Map(); eclats = [];
      const yA = Math.max(0, Math.floor((rows - 5) / 2)); ents.push({ t: 'arche', x: ax, y: yA, n: 5 });
      for (let i = 0; i < n; i++) {
        const y = Math.min(rows - 3, (petit ? 1 : 2) + i * pas), fx = x0 + (petit ? 4 : 5), m = ['fer', 'cuivre', 'fer'][i];
        ents.push({ t: 'foreuse', x: x0, y, n: 3, m, c: i * 20 }); ents.push({ t: 'four', x: fx, y, n: 2, s: 0, m: null, c: 0 });
      }
      const [f1, u1] = [ents[1], ents[2]]; for (let x = f1.x + 3; x < u1.x; x++) met(x, f1.y + 1, 1);
      const cy = Math.max(f1.y + 1, yA); let x = u1.x + 2; for (let y = f1.y + 1; y < cy; y++) met(x, y, 2); for (; x < ax; x++) met(x, cy, 1);
      sol = D.createElement('canvas'); sol.width = W * dpr; sol.height = H * dpr; const q = sol.getContext('2d'); q.scale(dpr, dpr);
      const tuile = (nm, x, y) => { const s = S[nm]; q.drawImage(A, s[0], s[1], s[2], s[3], x * T, y * T, T + .6, T + .6); }, h = (x, y) => Math.abs((x * 73856093 ^ y * 19349663) >> 3);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { tuile('sol_' + h(x, y) % 4, x, y); if (h(x, y) % 37 === 0) tuile('deco_' + h(x, y) % 2, x, y); }
      for (const e of ents) if (e.t === 'foreuse') for (let y = -1; y < 4; y++) for (let x = -1; x < 4; x++) if (e.x + x >= 0 && (h(x + 7, y + e.y) % 5 || (x >= 0 && y >= 0 && x < 3 && y < 3))) tuile('ore_' + e.m, e.x + x, e.y + y);
    }
    const sortie = e => [e.x + e.n, e.y + 1];
    const libre = (x, y) => { const b = tapis.get(k(x, y)); return b && (!b.it.length || b.it[b.it.length - 1].p > .5) ? b : null; };
    function pousse(e, m) { const b = libre(...sortie(e)); if (b) b.it.push({ m, p: 0, de: 3 }); return !!b; }
    function donne(e, m) {
      if (e.t === 'arche') { livre++; compte.textContent = livre.toLocaleString(C.lang); compte.parentNode.classList.add('on'); eclats.push({ x: e.x + 2.5, y: e.y + 2.5, t: 0 }); return true; }
      if (e.t === 'four' && m.startsWith('minerai') && e.s < 4) { e.s++; e.m = m; return true; } return false;
    }
    function pas() {
      tick++;
      for (const e of ents) {
        if (e.t === 'foreuse' && ++e.c >= 55 && pousse(e, 'minerai_' + e.m)) e.c = 0;
        if (e.t === 'four' && e.s && ++e.c >= 50 && pousse(e, e.m.replace('minerai', 'plaque'))) { e.s--; e.c = 0; }
      }
      for (const b of tapis.values()) {
        for (let i = 0; i < b.it.length; i++) { const o = b.it[i], max = i ? b.it[i - 1].p - .5 : 1; o.p = Math.max(o.p, Math.min(o.p + .032, max)); }
        const o = b.it[0]; if (!o || o.p < 1) continue;
        const [dx, dy] = DIR[b.d], x = b.x + dx, y = b.y + dy, e = occupe(x, y), s = libre(x, y);
        if (e ? donne(e, o.m) : s && s.d !== (b.d + 2) % 4 && (s.it.push({ m: o.m, p: 0, de: (b.d + 2) % 4 }), true)) b.it.shift();
      }
    }
    const entree = b => { for (const r of [2, 3, 1]) { const c = (b.d + r) % 4, v = tapis.get(k(b.x + DIR[c][0], b.y + DIR[c][1])); if (v && (v.d + 2) % 4 === c) return c; } return (b.d + 2) % 4; };
    function peint() {
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(sol, 0, 0); g.scale(dpr, dpr); const f = Math.floor(tick / 7);
      for (const b of tapis.values()) { const c = entree(b), a = b.d * Math.PI / 2, dr = (c + 2) % 4 === b.d; dessin(dr ? 'tapis' : 'tapis_virage', f, b.x * T, b.y * T, T + .5, T + .5, a, dr || c === (b.d + 3) % 4 ? 1 : -1); }
      for (const b of tapis.values()) for (const o of b.it) {
        const v = o.p < .5 ? DIR[o.de] : DIR[b.d], q = o.p < .5 ? .5 - o.p : o.p - .5; dessin(o.m, 0, (b.x + .5 + v[0] * q - .27) * T, (b.y + .5 + v[1] * q - .27) * T, T * .54, T * .54);
      }
      for (const e of ents) { const n = e.t === 'four' ? (e.s ? 'four_on' : 'four') : e.t, l = e.n * T; dessin(n, Math.floor(tick / (e.t === 'arche' ? 30 : 8)), e.x * T, e.y * T, l, l); }
      let manque = 0;
      for (const e of ents) if (e.t !== 'arche' && !tapis.has(k(...sortie(e)))) { manque++; const [x, y] = sortie(e), p = (Math.sin(tick / 14) + 1) / 2; g.strokeStyle = '#ffe9bd'; g.lineWidth = 3; g.globalAlpha = .55 + .45 * p; g.beginPath(); g.arc((x + .5) * T, (y + .5) * T, T * (.34 + .12 * p), 0, 7); g.stroke(); g.fillStyle = '#f2b848'; g.beginPath(); g.arc((x + .5) * T, (y + .5) * T, T * .17, 0, 7); g.fill(); g.globalAlpha = 1; }
      eclats = eclats.filter(o => ++o.t < 34); for (const o of eclats) { g.globalAlpha = 1 - o.t / 34; g.strokeStyle = '#7fe9e4'; g.lineWidth = 4; g.beginPath(); g.arc(o.x * T, o.y * T, T * (2 + o.t / 22), 0, 7); g.stroke(); g.globalAlpha = 1; }
      if (!manque && !aide.dataset.fini) { aide.dataset.fini = 1; aide.textContent = C.fini; }
    }
    let avant = 0;
    function image(t) { if (!vif) return; reste = Math.min(100, reste + t - avant); avant = t; while (reste > 16.6) { pas(); reste -= 16.6; } peint(); requestAnimationFrame(image); }
    const marche = v => { if (v && !vif) { vif = true; avant = performance.now(); requestAnimationFrame(image); } else if (!v) vif = false; };
    // tracer un tapis : partir d'une machine, d'une pastille ou d'un tapis. Ailleurs, la page défile.
    const cel = e => { const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / T), Math.floor((e.clientY - r.top) / T)]; };
    function depart(e) {
      const [x, y] = cel(e), m = occupe(x, y); let c = null;
      if (m && m.t !== 'arche') c = sortie(m); else if (tapis.has(k(x, y))) c = [x, y];
      else for (const o of ents) if (o.t !== 'arche') { const s = sortie(o); if (Math.abs(s[0] - x) < 2 && Math.abs(s[1] - y) < 2) c = s; }
      if (!c) return false; if (!tapis.has(k(...c))) met(c[0], c[1], 1); main = [c]; if (calme) marche(true); return true;
    }
    function trace(e) {
      const but = cel(e); let garde = 60;
      while (main && garde--) {
        const [x, y] = main[main.length - 1], dx = but[0] - x, dy = but[1] - y; if (!dx && !dy) break;
        const d = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0), n = [x + DIR[d][0], y + DIR[d][1]], pr = main[main.length - 2];
        if (n[0] < 0 || n[1] < 0 || n[0] >= cols || n[1] >= rows) break;
        if (pr && pr[0] === n[0] && pr[1] === n[1]) { tapis.delete(k(x, y)); main.pop(); continue; }
        const m = occupe(...n); if (m) { if (m.t !== 'foreuse' && !(main.length === 1 && m.t === 'four' && d === 3)) { met(x, y, d); if (m.t === 'arche' || n[0] === m.x) main = null; } break; }
        met(x, y, d); met(n[0], n[1], d); main.push(n);
      }
    }
    cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && depart(e)) { cv.setPointerCapture(e.pointerId); e.preventDefault(); } });
    cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (main) trace(e); const [x, y] = cel(e), m = occupe(x, y); cv.style.cursor = main ? 'grabbing' : (m && m.t !== 'arche') || tapis.has(k(x, y)) ? 'grab' : ''; });
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => main = null);
    cv.addEventListener('touchstart', e => { if (e.touches.length === 1 && depart(e.touches[0])) e.preventDefault(); }, { passive: false });
    cv.addEventListener('touchmove', e => { if (main) { trace(e.touches[0]); e.preventDefault(); } }, { passive: false });
    cv.addEventListener('touchend', () => main = null);
    A.onload = () => { plan(); for (let i = 0; i < 700; i++) pas(); livre = 0; compte.textContent = '0'; eclats = []; peint(); cv.classList.add('pret'); if (!calme) visible(cv, marche); let l = W; addEventListener('resize', () => { if (cv.getBoundingClientRect().width !== l) { l = cv.getBoundingClientRect().width; plan(); peint(); } }); };
    A.src = C.r + 'img/atlas.webp';
    window.__usine = () => ({ T, ents, tapis: tapis.size, livre });
  }

  // --- le jour et la nuit
  const nuit = $('#heure');
  if (nuit) { const b = nuit.closest('.jour'), f = () => b.style.setProperty('--h', nuit.value + '%'); nuit.addEventListener('input', f); f(); }

  // --- 10 000 dormeurs, un point chacun
  const dc = $('#points');
  if (dc) {
    const g = dc.getContext('2d'), V = C.vagues, N = 10000, bt = $('#reveiller'), nb = $('#eveilles'), ef = $('#effet'), t0 = new Float32Array(N).fill(-1);
    let ordre = [], cx, cy, pas, vague = 0, eveil = 0, court = false, vu = false;
    function plan() {
      const r = dc.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2); dc.width = r.width * q; dc.height = r.height * q;
      cx = Math.ceil(Math.sqrt(N * r.width / r.height)); cy = Math.ceil(N / cx); pas = Math.min(dc.width / cx, dc.height / cy);
      const mx = cx / 2, my = cy / 2; ordre = Array.from({ length: N }, (_, i) => i).sort((a, b) => Math.hypot(a % cx - mx, (a / cx | 0) - my) - Math.hypot(b % cx - mx, (b / cx | 0) - my));
    }
    function peint(t) {
      g.clearRect(0, 0, dc.width, dc.height); const l = pas * .56, ox = (dc.width - pas * cx) / 2; let bouge = false;
      for (let r = 0; r < N; r++) { const i = ordre[r], a = t0[r], v = a < 0 ? 0 : Math.max(0, Math.min(1, (t - a) / 500)); if (a >= 0 && v < 1) bouge = true;
        g.fillStyle = v === 0 ? '#2c5a66' : v < 1 ? '#fff6dc' : '#f2b848'; const s = l * (v > 0 && v < 1 ? 1.7 : 1); g.fillRect(ox + (i % cx + .5) * pas - s / 2, ((i / cx | 0) + .5) * pas - s / 2, s, s); }
      court = bouge; if (bouge) requestAnimationFrame(peint);
    }
    const relance = () => { if (!court) { court = true; requestAnimationFrame(peint); } };
    function reveille() {
      if (vague >= V.length) { t0.fill(-1); eveil = 0; vague = 0; nb.textContent = '0'; ef.textContent = ''; bt.textContent = V[0][1]; return relance(); }
      const [n, , e] = V[vague++], t = performance.now(), d = calme ? 0 : Math.min(1800, 400 + n / 3); for (let i = 0; i < n; i++) t0[eveil + i] = calme ? t - 600 : t + d * i / n; eveil += n;
      nb.textContent = eveil.toLocaleString(C.lang); ef.textContent = e; bt.textContent = vague < V.length ? V[vague][1] : C.rendors; relance();
    }
    bt.addEventListener('click', reveille); plan(); peint(0);
    visible(dc, v => { if (v && !vu) { vu = true; setTimeout(() => { if (!vague) reveille(); }, 700); } });
    let l = innerWidth; addEventListener('resize', () => { if (l !== innerWidth) { l = innerWidth; plan(); relance(); } });
  }

  // --- le calculateur du jeu
  const ca = $('#calcul');
  if (ca) {
    const P = C.plans, out = $('#machines'), q = $('#debit'); let id = Object.keys(P)[0], n = 60;
    const nf = v => (Math.ceil(v * 10 - .001) / 10).toLocaleString(C.lang);
    const ligne = (src, a, b, c) => `<li><img src="${C.r}img/o/${src}.webp" alt="" width="56" height="56"><b>${a}</b><span>${b}<small>${c}</small></span></li>`;
    function f() {
      const p = P[id], x = n / 60; q.textContent = n.toLocaleString(C.lang);
      out.innerHTML = p.l.map(([m, o, k, d]) => ligne(m, Math.ceil(k * x - .001).toLocaleString(C.lang), C.noms[m], `${C.noms[o]}, ${nf(d * x)} ${C.min}`)).join('');
      $('#puissance').textContent = Math.ceil(p.kw * x).toLocaleString(C.lang) + ' kW';
      ca.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === id));
    }
    ca.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.o) { id = b.dataset.o; n = P[id].n; } else { const L = [1, 2, 5, 10, 20, 30, 60, 90, 120, 180, 240, 360, 600]; n = b.dataset.d === '+' ? L.find(v => v > n) || 600 : [...L].reverse().find(v => v < n) || 1; } f(); });
    n = P[id].n; f();
  }
})();
