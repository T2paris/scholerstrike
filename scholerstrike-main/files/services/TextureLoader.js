// ═══════════════════════════════════════════════════════════
// SCHOLAR STRIKE — services/TextureLoader.js
// Carregamento de todas as texturas (sprites, tiles, etc.)
// ═══════════════════════════════════════════════════════════
'use strict';

const canvas = document.getElementById('gameCanvas');
const ctx    = canvas.getContext('2d');
let raf = null, lastT = 0;

// ── TEXTURAS ────────────────────────────────────────────────
const TEX = {
  grassImg:null, grassReady:false,
  pathImg:null,  pathReady:false,
  treeTiles:[], treesReady:false,
  houseTiles:[], housesReady:false,
  waterTiles:[], waterReady:false,
  portalImg:null, portalReady:false,
  heroes:{},
};

// Carrega texturas dos heróis apenas quando o jogo inicia
function _loadHeroTextures() {
  if (!window.IMG) return;

  HEROES.forEach(h => {
    if (window.IMG[h.img] && !TEX.heroes[h.img]) {
      const hi = new Image();
      hi.src = window.IMG[h.img];
      TEX.heroes[h.img] = hi;
    }
  });
  for (let i = 0; i < 5; i++) {
    const k = `h1_walk_${i}`;
    if (window.IMG[k] && !TEX.heroes[k]) {
      const hi = new Image(); hi.src = window.IMG[k]; TEX.heroes[k] = hi;
    }
  }
  for (let i = 0; i < 4; i++) {
    const k = `h1_idle_${i}`;
    if (window.IMG[k] && !TEX.heroes[k]) {
      const hi = new Image(); hi.src = window.IMG[k]; TEX.heroes[k] = hi;
    }
  }
}

(function loadTextures() {
  // Relva
  const img = new Image();
  img.onload = () => { TEX.grassImg = img; TEX.grassReady = true; };
  img.src = (window.IMG && window.IMG['grass']) || 'assets/world/grass.png';

  // Caminho
  const pImg = new Image();
  pImg.onload = () => { TEX.pathImg = pImg; TEX.pathReady = true; };
  pImg.src = (window.IMG && window.IMG['path']) || 'assets/world/path.png';

  // Água — usa window.WATER_FRAMES (40 frames) se disponível, com fallback para window.IMG['water_0..9']
  const waterSources = (window.WATER_FRAMES && window.WATER_FRAMES.length)
    ? window.WATER_FRAMES
    : Array.from({ length: 10 }, (_, i) => window.IMG && window.IMG[`water_${i}`]).filter(Boolean);

  let waterLoadedCount = 0;
  waterSources.forEach(src => {
    const wi = new Image();
    wi.onload = () => {
      waterLoadedCount++;
      if (waterLoadedCount >= waterSources.length) TEX.waterReady = true;
    };
    wi.src = src;
    TEX.waterTiles.push(wi);
  });
  console.log(`%c[TEX] Water assets: ${TEX.waterTiles.length}`, 'color:#00d2ff;font-weight:bold');

  // Árvores (preserva transparência existente ou remove fundo branco se opaco)
  if (window.TREE_IMGS) {
    TEX.treeMeta = window.TREE_META || [];
    let count = 0;
    for (let i = 0; i < window.TREE_IMGS.length; i++) {
      const tImg = new Image();
      tImg.onload = () => {
        const tc = document.createElement('canvas');
        tc.width = tImg.width; tc.height = tImg.height;
        const ctxT = tc.getContext('2d');
        ctxT.drawImage(tImg, 0, 0);
        const imgD = ctxT.getImageData(0, 0, tc.width, tc.height);
        const d = imgD.data;
        // Só remove fundo branco se o canto superior esquerdo for opaco e branco
        if (d[3] > 200 && d[0] > 235 && d[1] > 235 && d[2] > 235) {
          for (let p = 0; p < d.length; p += 4) {
            if (d[p] > 235 && d[p+1] > 235 && d[p+2] > 235) d[p+3] = 0;
          }
          ctxT.putImageData(imgD, 0, 0);
          const fi = new Image();
          fi.onload = () => {
            TEX.treeTiles[i] = fi; count++;
            if (count === window.TREE_IMGS.length) TEX.treesReady = true;
          };
          fi.src = tc.toDataURL('image/png');
        } else {
          TEX.treeTiles[i] = tImg; count++;
          if (count === window.TREE_IMGS.length) TEX.treesReady = true;
        }
      };
      tImg.src = window.TREE_IMGS[i];
    }
  }

  // Casas (com remoção de fundo branco)
  if (window.HOUSE_IMGS) {
    let count = 0;
    for (let i = 0; i < window.HOUSE_IMGS.length; i++) {
      const tImg = new Image();
      tImg.onload = () => {
        const tc = document.createElement('canvas');
        tc.width = tImg.width; tc.height = tImg.height;
        const ctxH = tc.getContext('2d');
        ctxH.drawImage(tImg, 0, 0);
        const imgD = ctxH.getImageData(0, 0, tc.width, tc.height);
        const d = imgD.data;
        let minX = tc.width, minY = tc.height, maxX = -1, maxY = -1;
        for (let p = 0; p < d.length; p += 4) {
          if (d[p] > 235 && d[p+1] > 235 && d[p+2] > 235) { d[p+3] = 0; continue; }
          if (d[p+3] === 0) continue;
          const px = (p / 4) % tc.width, py = Math.floor((p / 4) / tc.width);
          if (px < minX) minX = px; if (px > maxX) maxX = px;
          if (py < minY) minY = py; if (py > maxY) maxY = py;
        }
        ctxH.putImageData(imgD, 0, 0);
        // Recorta à área real da casa (sem margens transparentes)
        if (maxX < 0) { minX = 0; minY = 0; maxX = tc.width - 1; maxY = tc.height - 1; }
        const cw = maxX - minX + 1, chh = maxY - minY + 1;
        const cc = document.createElement('canvas');
        cc.width = cw; cc.height = chh;
        cc.getContext('2d').drawImage(tc, minX, minY, cw, chh, 0, 0, cw, chh);
        const fi = new Image();
        fi.onload = () => {
          TEX.houseTiles[i] = fi; count++;
          if (count === window.HOUSE_IMGS.length) TEX.housesReady = true;
        };
        fi.src = cc.toDataURL('image/png');
      };
      tImg.src = window.HOUSE_IMGS[i];
    }
  }

  // Portal: desenhado proceduralmente em views/PortalFx.js (sem imagem)
})();

// Exports globais
window.canvas = canvas;
window.ctx    = ctx;
window.TEX    = TEX;
window._loadHeroTextures = _loadHeroTextures;
// raf e lastT são geridos pelo GameController
window._raf   = { get() { return raf; }, set(v) { raf = v; } };
window._lastT = { get() { return lastT; }, set(v) { lastT = v; } };
