// ═══════════════════════════════════════════════════════════
// SCHOLAR STRIKE — views/BattleView.js
// Elementos visuais do ecrã de batalha
// ═══════════════════════════════════════════════════════════
'use strict';

// ── BARRAS DE BATALHA ──────────────────────────────────────
function updateBattleBars() {
  const S  = window.S;
  const pp = (S.hp / S.maxHp * 100).toFixed(1);
  const ep = Math.max(0, S.enemyHp / S.enemy.hp * 100).toFixed(1);
  document.getElementById('playerHpBar').style.width = pp + '%';
  document.getElementById('enemyHpBar').style.width  = ep + '%';
  document.getElementById('playerHpVal').textContent = `${S.hp}/${S.maxHp}`;
  document.getElementById('enemyHpVal').textContent  = `${Math.max(0, S.enemyHp)}/${S.enemy.hp}`;
  window.updateHud && window.updateHud();
}

// Efeito de shake no ecrã inteiro quando o jogador sofre dano
function _shakePlayer() {
  const screen = document.getElementById('battleScreen');
  if (!screen) return;
  screen.classList.remove('battle-screen-shake');
  void screen.offsetWidth;
  screen.classList.add('battle-screen-shake');
  setTimeout(() => screen.classList.remove('battle-screen-shake'), 450);
}

// Efeito de dano no inimigo (flash branco + recuo)
function _shakeEnemy() {
  const el = document.querySelector('.enemy-platform');
  if (!el) return;
  el.classList.remove('enemy-hit');
  void el.offsetWidth;
  el.classList.add('enemy-hit');
  setTimeout(() => el.classList.remove('enemy-hit'), 500);
}

// Efeito de ataque do jogador (lunge para a frente)
function _lungePlayer() {
  const el = document.querySelector('.player-platform');
  if (!el) return;
  el.classList.remove('player-attack');
  void el.offsetWidth;
  el.classList.add('player-attack');
  setTimeout(() => el.classList.remove('player-attack'), 450);
}

// Flash na barra de HP
function _flashHpBar(type) {
  const bar = document.getElementById('playerHpBar');
  if (!bar) return;
  bar.classList.remove('hp-flash-hit', 'hp-flash-heal');
  void bar.offsetWidth;
  bar.classList.add(type === 'hit' ? 'hp-flash-hit' : 'hp-flash-heal');
  setTimeout(() => bar.classList.remove('hp-flash-hit', 'hp-flash-heal'), 450);
}

// Log de batalha
function setLog(html) {
  const log    = document.getElementById('battleLog');
  const screen = document.getElementById('battleScreen');
  log.innerHTML = html;
  log.classList.remove('hidden');
  screen.classList.add('showing-log');
}

// Exports globais
window.updateBattleBars = updateBattleBars;
window._shakePlayer     = _shakePlayer;
window._shakeEnemy      = _shakeEnemy;
window._lungePlayer     = _lungePlayer;
window._flashHpBar      = _flashHpBar;
window.setLog           = setLog;
