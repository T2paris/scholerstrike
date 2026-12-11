// ═══════════════════════════════════════════════════════════
// SCHOLAR STRIKE — views/PortalFx.js
// Portal animado com os frames de assets/portal
// (empacotados em data/portal.js por tools/inject_portal.js):
//  • portal_longe        → no mapa: invisível até o jogador chegar perto;
//                          depois os frames avançam com a proximidade
//  • portal_teleportando → ao entrar: ecrã inteiro, frame a frame
//  Chegada ao novo mapa com estilhaços de píxeis
// ═══════════════════════════════════════════════════════════
'use strict';

const PortalFx = (() => {
  const T_FADE   = 250;   // fade-in do primeiro frame de teletransporte
  const T_SWAP   = 2200;  // troca de região (frames já terminaram)
  const T_REVEAL = 2600;  // mapa novo visível
  const T_END    = 3100;  // fim dos píxeis
  const WORLD_SCALE = 0.25;   // frames 1280x720 → tamanho no mundo (portal ≈ 2.5 tiles)
  const IDLE_FPS = 8;         // loop do portal aberto (últimos frames de "longe")

  const frames = { far: [], tele: [], ready: false };
  let fx = null;

  const rand = (a, b) => a + Math.random() * (b - a);

  // ── Carregamento ──────────────────────────────────────────
  // Remove ruído de fundo (alfa baixo) e marcas nos cantos dos frames "longe".
  function _clean(img) {
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const id = g.getImageData(0, 0, c.width, c.height);
    const d = id.data, m = 70;
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const p = (y * c.width + x) * 4;
        if (d[p + 3] < 90 || x < m || y < m || x >= c.width - m || y >= c.height - m) d[p + 3] = 0;
      }
    }
    g.putImageData(id, 0, 0);
    return c;
  }

  function _load() {
    const src = window.PORTAL_FRAMES;
    if (!src) return;
    let pending = src.far.length + src.tele.length;
    const done = () => { if (--pending === 0) frames.ready = true; };
    src.far.forEach((s, i) => {
      const im = new Image();
      im.onload = () => { frames.far[i] = _clean(im); done(); };
      im.onerror = done;
      im.src = s;
    });
    src.tele.forEach((s, i) => {
      const im = new Image();
      im.onload = () => { frames.tele[i] = im; done(); };
      im.onerror = done;
      im.src = s;
    });
  }
  _load();

  // ── Portal no mapa ────────────────────────────────────────
  // prox: 0 = longe (invisível), 1 = jogador mesmo ao lado
  function drawWorld(ctx, cx, cy, R, prox, now) {
    if (prox <= 0 || !frames.ready) return;
    const far = frames.far;
    const n = far.length;
    if (!n) return;

    // últimos 2 frames = portal aberto (loop); os anteriores avançam com a proximidade
    const idleN = Math.min(2, n);
    const progN = n - idleN;
    let img;
    if (prox >= .98 || progN <= 0) {
      img = far[progN + (Math.floor(now / (1000 / IDLE_FPS)) % idleN)];
    } else {
      img = far[Math.min(progN - 1, Math.floor((prox / .98) * progN))];
    }
    if (!img) return;

    const w = img.width * WORLD_SCALE, h = img.height * WORLD_SCALE;
    ctx.save();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = Math.min(1, prox * 4);   // aparece suavemente
    ctx.drawImage(img, Math.round(cx - w / 2), Math.round(cy - h / 2), Math.round(w), Math.round(h));
    ctx.restore();
  }

  // ── Entrar no portal ──────────────────────────────────────
  function start(onSwap) {
    const shards = [];
    for (let i = 0; i < 26; i++) shards.push({ ox: rand(-22, 22), oy: rand(-30, 18), s: Math.random() < .6 ? 4 : 3, c: Math.random() < .7 ? '#ffffff' : (Math.random() < .5 ? '#9a9a9a' : '#1b1b1b'), d: rand(0, .5) });
    fx = { t0: performance.now(), onSwap, swapped: false, shards };
  }

  function active() { return !!fx; }

  // Chamado depois de drawScene, com a posição de câmara
  function draw(ctx, camX, camY, now) {
    if (!fx) return;
    const t = now - fx.t0;

    if (!fx.swapped && t >= T_SWAP) {
      fx.swapped = true;
      fx.onSwap && fx.onSwap();
    }

    // Frames de teletransporte, repartidos pelo tempo até à troca de região
    if (t < T_SWAP + (T_REVEAL - T_SWAP) && frames.tele.length) {
      const n = frames.tele.length;
      const fadeOut = t > T_SWAP ? 1 - (t - T_SWAP) / (T_REVEAL - T_SWAP) : 1;
      const idx = Math.min(n - 1, Math.floor(Math.min(t, T_SWAP - 1) / T_SWAP * n));
      const img = frames.tele[idx];
      if (img) {
        ctx.save();
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.globalAlpha = Math.min(1, t / T_FADE) * Math.max(0, fadeOut);
        ctx.drawImage(img, 0, 0, VIEW_W, VIEW_H);
        ctx.restore();
      }
    } else if (t < T_REVEAL) {
      // sem frames: fade para preto simples
      const k = t < T_SWAP ? Math.min(1, t / T_FADE) : 1 - (t - T_SWAP) / (T_REVEAL - T_SWAP);
      ctx.fillStyle = `rgba(0,0,0,${k})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    // chegada — estilhaços de píxeis à volta da heroína
    if (t >= T_SWAP + 100 && t < T_END) {
      const S = window.S;
      const hx = S.px - camX + 16, hy = S.py - camY + TILE - 20;
      const p = (t - T_SWAP - 100) / (T_END - T_SWAP - 100);
      fx.shards.forEach(sh => {
        const q = Math.max(0, Math.min(1, (p - sh.d) / (1 - sh.d)));
        if (q >= 1) return;
        const spread = 1 - q;                 // convergem para a heroína
        ctx.globalAlpha = 1 - q * q;
        ctx.fillStyle = sh.c;
        ctx.fillRect(Math.round(hx + sh.ox * (.4 + spread)), Math.round(hy + sh.oy * (.4 + spread)), sh.s, sh.s);
      });
      ctx.globalAlpha = 1;
    }

    if (t >= T_END) fx = null;
  }

  return { start, draw, active, drawWorld };
})();

window.PortalFx = PortalFx;
