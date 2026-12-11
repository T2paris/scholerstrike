// ═══════════════════════════════════════════════════════════
// SCHOLAR STRIKE — controllers/InputController.js
// Gestão de input do teclado
// ═══════════════════════════════════════════════════════════
'use strict';

const keys = {};

window.addEventListener('keydown', e => {
  keys[e.key] = true;
  if (e.key.length === 1) {
    keys[e.key.toLowerCase()] = true;
    keys[e.key.toUpperCase()] = true;
  }
  if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key)) e.preventDefault();
  if (e.key==='e'||e.key==='E') handleInteract();
  if (e.key==='Shift') window.S.running = true;
  if (e.key==='Escape') window.closeDialogue();
});

window.addEventListener('keyup', e => {
  keys[e.key] = false;
  if (e.key.length === 1) {
    keys[e.key.toLowerCase()] = false;
    keys[e.key.toUpperCase()] = false;
  }
  if (e.key==='Shift') window.S.running = false;
});

window.addEventListener('blur', () => {
  for (const k in keys) {
    keys[k] = false;
  }
  if (window.S) window.S.running = false;
});

function handleInteract() {
  const S = window.S;
  if (S.inBattle) return;
  if (S.dialogNpc) { window.advanceDialogue(); return; }
  if (S.nearNpc)   window.openDialogue(S.nearNpc.npc);
}

// Exports globais
window.keys           = keys;
window.handleInteract = handleInteract;
