import './ui/styles.css';
import { rooms } from './rooms/manifest.js';
import { HouseState } from './core/state.js';
import { HouseWorld } from './core/world.js';
import { Navigation } from './core/navigation.js';
import { PlacementController } from './core/placementController.js';
import { readHashLayout, readSavedLayout, saveLayout } from './core/storage.js';
import { UI } from './ui/ui.js';

const canvas = document.getElementById('view');
const state = new HouseState(rooms);

// A shared link wins over the browser's saved layout.
const hashLayout = readHashLayout();
const savedLayout = hashLayout ?? readSavedLayout();
if (savedLayout) state.loadLayout(savedLayout, hashLayout ? 'link' : 'local');

const world = new HouseWorld(canvas, state);
const nav = new Navigation(canvas, world, state);

let saveTimer = null;
const placement = new PlacementController(canvas, world, state, nav, () => {
  ui.setStatus('Saving…');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveLayout(state.exportLayout());
    ui.setStatus(hashLayout ? 'Shared layout · edits saved locally' : 'Saved locally');
  }, 350);
});

state.on('change', () => {
  world.rebuild();
  ui.setStatus('Saving…');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveLayout(state.exportLayout());
    ui.setStatus('Saved locally');
  }, 350);
});
state.on('selection', () => world.updateSelection());

const ui = new UI({ state, nav, placement });
ui.setStatus(hashLayout ? 'Loaded shared layout' : state.layoutSource === 'local' ? 'Restored your layout' : 'Saved locally');

nav.onLockChange = (locked) => {
  if (nav.mode === 'walk') {
    document.getElementById('hint-bar').innerHTML = locked
      ? '<b>Walk:</b> W A S D to move · Shift to run · Esc to release mouse · <b>Tab</b> to edit'
      : '<b>Walk:</b> click view to look around · <b>W A S D</b> to move · <b>Tab</b> to edit';
  }
};

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  world.resize(w, h);
  nav.resize(w, h);
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = (now - last) / 1000;
  last = now;
  nav.update(dt);
  world.render(nav.camera);
  ui.updateSelectionOverlay();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Helpful handle for tinkering in the browser console.
window.houseTour = { state, world, nav, placement, ui };
