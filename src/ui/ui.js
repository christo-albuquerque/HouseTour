import * as THREE from 'three';
import { byCategory, categories, getDef } from '../catalog/index.js';
import { pointOnWall, wallMetrics } from '../core/geometry.js';
import { downloadLayout, shareUrl } from '../core/storage.js';

const CATEGORY_COLORS = {
  Window: '#9fd0e3',
  Door: '#c8a88b',
  Furniture: '#d8b98f',
  Item: '#6b9d8d',
  'Plug point': '#c9a961',
  'Water tap': '#4aa3c7',
};

export class UI {
  constructor({ state, nav, placement }) {
    this.state = state;
    this.nav = nav;
    this.placement = placement;
    this.category = 'Furniture';
    this.toastTimer = null;
    // Position/rotation of the selected object when it was picked, used by the
    // floating confirm (✓) and revert (✕) buttons.
    this.snapshot = null;
    this._proj = new THREE.Vector3();

    this.el = {
      roomNav: document.getElementById('room-nav'),
      floorSwitch: document.getElementById('floor-switch'),
      modeSwitch: document.getElementById('mode-switch'),
      tools: document.getElementById('editor-tools'),
      inspector: document.getElementById('inspector'),
      inspectorBody: document.getElementById('inspector-body'),
      tabs: document.getElementById('category-tabs'),
      palette: document.getElementById('palette'),
      snap: document.getElementById('snap-toggle'),
      hint: document.getElementById('hint-bar'),
      status: document.getElementById('save-status'),
      toast: document.getElementById('toast'),
      help: document.getElementById('help-modal'),
      selActions: document.getElementById('selection-actions'),
      selConfirm: document.getElementById('sel-confirm'),
      selCancel: document.getElementById('sel-cancel'),
    };

    this.buildRoomNav();
    this.buildCategoryTabs();
    this.buildPalette();
    this.bindActions();
    this.state.on('selection', () => this.onSelectionChange());
    this.state.on('change', () => this.renderInspector());
    this.setMode(this.nav.mode);
    this.updateFloorButtons();
    this.renderInspector();
  }

  onSelectionChange() {
    const p = this.state.selected;
    if (!p) {
      this.snapshot = null;
    } else if (this.snapshot?.id !== p.id) {
      // Remember where the object was when it was selected.
      const { id, ...data } = p;
      this.snapshot = { id, data };
    }
    this.renderInspector();
    this.updateSelectionOverlay();
  }

  confirmSelection() {
    if (!this.snapshot) return;
    this.snapshot = null;
    this.state.select(null);
    this.placement.onChange?.('confirm');
    this.updateSelectionOverlay();
  }

  cancelSelection() {
    const snap = this.snapshot;
    this.snapshot = null;
    this.state.select(null);
    const target = snap ? this.state.get(snap.id) : null;
    if (target) {
      this.state.update(snap.id, snap.data);
      this.placement.onChange?.('revert');
    }
    this.updateSelectionOverlay();
  }

  /** Keep the floating tick/cancel buttons pinned above the selected object. */
  updateSelectionOverlay() {
    const p = this.state.selected;
    const anchor = this.nav.world.selectionAnchor;
    const show = !!p && this.nav.mode === 'edit' && this.snapshot?.id === p.id
      && (p.level ?? 0) === (this.nav.activeLevel ?? 0) && !!anchor;
    if (!show) {
      this.el.selActions.hidden = true;
      return;
    }
    const cam = this.nav.camera;
    cam.updateMatrixWorld();
    this._proj.copy(anchor).applyMatrix4(cam.matrixWorldInverse);
    if (this._proj.z > -0.1) {
      this.el.selActions.hidden = true;
      return;
    }
    this._proj.copy(anchor).project(cam);
    const x = (this._proj.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-this._proj.y * 0.5 + 0.5) * window.innerHeight;
    const w = this.el.selActions.offsetWidth || 66;
    const left = THREE.MathUtils.clamp(x, w / 2 + 8, window.innerWidth - w / 2 - 8);
    const top = THREE.MathUtils.clamp(y, 46, window.innerHeight - 48);
    this.el.selActions.style.left = `${left}px`;
    this.el.selActions.style.top = `${top}px`;
    this.el.selActions.hidden = false;
  }

  toast(message) {
    this.el.toast.textContent = message;
    this.el.toast.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { this.el.toast.hidden = true; }, 2400);
  }

  setStatus(text) {
    this.el.status.textContent = text;
  }

  buildRoomNav() {
    this.el.roomNav.innerHTML = '';
    for (const room of this.nav.roomsOnLevel(this.nav.activeLevel ?? 0)) {
      const btn = document.createElement('button');
      btn.textContent = room.name;
      btn.dataset.room = room.id;
      if (room.id === this.nav.activeRoomId) btn.classList.add('active');
      btn.onclick = () => {
        this.nav.focusRoom(room, this.nav.mode === 'walk');
        this.updateRoomButtons();
        this.renderInspector();
      };
      this.el.roomNav.appendChild(btn);
    }
  }

  updateRoomButtons() {
    for (const btn of this.el.roomNav.querySelectorAll('button')) {
      btn.classList.toggle('active', btn.dataset.room === this.nav.activeRoomId);
    }
  }

  updateFloorButtons() {
    for (const btn of this.el.floorSwitch.querySelectorAll('button')) {
      btn.classList.toggle('active', Number(btn.dataset.level) === (this.nav.activeLevel ?? 0));
    }
  }

  setLevel(level) {
    if (level === (this.nav.activeLevel ?? 0)) return;
    const room = this.state.rooms.find((r) => (r.level ?? 0) === level);
    if (!room) return;
    this.nav.exitWalkLock();
    this.nav.focusRoom(room, this.nav.mode === 'walk');
    this.buildRoomNav();
    this.updateFloorButtons();
    this.renderInspector();
  }

  buildCategoryTabs() {
    this.el.tabs.innerHTML = '';
    for (const cat of categories) {
      const btn = document.createElement('button');
      btn.textContent = cat;
      btn.classList.toggle('active', cat === this.category);
      btn.onclick = () => {
        this.category = cat;
        this.buildCategoryTabs();
        this.buildPalette();
      };
      this.el.tabs.appendChild(btn);
    }
  }

  buildPalette() {
    this.el.palette.innerHTML = '';
    for (const def of byCategory(this.category)) {
      const btn = document.createElement('button');
      btn.className = 'palette-item';
      btn.draggable = true;
      btn.dataset.type = def.type;
      btn.title = `Click to add, or drag into the house: ${def.label}`;
      btn.innerHTML = `<span class="dot" style="background:${CATEGORY_COLORS[def.category]}"></span>
        <span>${def.label}</span><span class="tag">${def.mount === 'wall' ? 'wall' : 'floor'}</span>`;
      btn.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', def.type));
      btn.onclick = () => this.spawnInCurrentRoom(def.type);
      this.el.palette.appendChild(btn);
    }
  }

  spawnInCurrentRoom(type) {
    const def = getDef(type);
    const room = this.nav.currentRoom;
    const { x, z, w, d } = room.bounds;
    if (def.mount === 'wall') {
      const level = room.level ?? 0;
      const roomWalls = this.state.walls.filter((w) => (w.level ?? 0) === level);
      const wall = roomWalls.find((wa) => wa.aliases.includes(`${room.id}:north`))
        ?? roomWalls.find((wa) => wa.roomId === room.id);
      if (!wall) return;
      const m = wallMetrics(wall);
      const offset = m.length / 2;
      const pt = pointOnWall(wall, offset);
      this.state.add({
        type,
        level,
        roomId: room.id,
        wallId: wall.id,
        x: pt.x,
        z: pt.z,
        side: -1,
        elevation: def.defaultElevation ?? 0.95,
      });
    } else {
      this.state.add({ type, level: room.level ?? 0, roomId: room.id, x: x + w / 2, z: z + d / 2, rotation: 0 });
    }
    this.toast(`Added ${def.label} — drag it into place`);
  }

  setMode(mode) {
    this.nav.setMode(mode);
    const edit = mode === 'edit';
    for (const btn of this.el.modeSwitch.querySelectorAll('button')) {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    }
    this.el.tools.hidden = !edit;
    this.el.inspector.hidden = !edit;
    this.el.hint.innerHTML = edit
      ? '<b>Edit:</b> drag objects · <b>W A S D</b> pan · right-drag orbit · wheel zoom · <b>R</b> rotate · <b>Del</b> remove · <b>Tab</b> walk'
      : '<b>Walk:</b> click view to look around · <b>W A S D</b> to move · <b>Shift</b> to run · <b>Tab</b> to edit';
    this.updateSelectionOverlay();
  }

  bindActions() {
    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.code === 'Tab') {
        e.preventDefault();
        this.setMode(this.nav.mode === 'walk' ? 'edit' : 'walk');
      } else if (e.code === 'KeyG') {
        this.setLevel((this.nav.activeLevel ?? 0) === 0 ? 1 : 0);
      } else if (this.nav.mode === 'edit' && this.state.selected) {
        if (e.code === 'Enter') {
          e.preventDefault();
          this.confirmSelection();
        } else if (e.code === 'Escape') {
          this.cancelSelection();
        }
      }
    });

    this.el.selConfirm.onclick = () => this.confirmSelection();
    this.el.selCancel.onclick = () => this.cancelSelection();

    for (const btn of this.el.modeSwitch.querySelectorAll('button')) {
      btn.onclick = () => this.setMode(btn.dataset.mode);
    }

    for (const btn of this.el.floorSwitch.querySelectorAll('button')) {
      btn.onclick = () => this.setLevel(Number(btn.dataset.level));
    }

    this.el.snap.onchange = () => {
      this.placement.snapEnabled = this.el.snap.checked;
    };

    document.getElementById('help-btn').onclick = () => { this.el.help.hidden = false; };
    document.getElementById('help-close').onclick = () => { this.el.help.hidden = true; };
    this.el.help.addEventListener('click', (e) => {
      if (e.target === this.el.help) this.el.help.hidden = true;
    });

    document.getElementById('share-btn').onclick = async () => {
      const url = shareUrl(this.state.exportLayout());
      history.replaceState(null, '', url);
      try {
        await navigator.clipboard.writeText(url);
        this.toast('Share link copied to clipboard');
      } catch {
        this.toast('Link is in the address bar — copy it from there');
      }
    };

    document.getElementById('export-btn').onclick = () => {
      downloadLayout(this.state.exportLayout());
      this.toast('Layout exported as JSON');
    };

    const fileInput = document.getElementById('import-file');
    document.getElementById('import-btn').onclick = () => fileInput.click();
    fileInput.onchange = async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      try {
        this.state.loadLayout(JSON.parse(await file.text()), 'file');
        this.toast('Layout imported');
      } catch (err) {
        console.error(err);
        this.toast('Could not read that JSON file');
      }
      fileInput.value = '';
    };

    document.getElementById('reset-btn').onclick = () => {
      if (confirm('Reset all changes back to the original room plan?')) {
        this.state.reset();
        history.replaceState(null, '', window.location.href.split('#')[0]);
        this.toast('Reset to original plan');
      }
    };

    document.getElementById('clear-data-btn').onclick = () => {
      if (!confirm('Clear all saved data in this browser and reload the original house plan?')) return;
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (err) {
        console.warn('Could not clear browser storage:', err);
      }
      history.replaceState(null, '', window.location.href.split('#')[0]);
      window.location.reload();
    };
  }

  renderInspector() {
    const p = this.state.selected;
    const body = this.el.inspectorBody;
    if (!p) {
      body.innerHTML = '<div class="meta">Select any window, door, furniture, plug point or tap to adjust it.</div>';
      return;
    }
    const def = getDef(p.type);
    const room = this.state.rooms.find((r) => r.id === p.roomId);
    const wallFields = def.mount === 'wall' ? `
      <label>Wall</label>
      <select id="i-wall">${this.state.walls.filter((w) => (w.level ?? 0) === (p.level ?? 0)).map((w) =>
        `<option value="${w.id}" ${w.id === p.wallId ? 'selected' : ''}>${w.aliases[0]}</option>`).join('')}</select>
      <label>Elevation (m)</label>
      <input id="i-elev" type="number" step="0.05" min="0" max="2.6" value="${(p.elevation ?? def.defaultElevation ?? 0).toFixed(2)}" />
    ` : `
      <label>X (m)</label><input id="i-x" type="number" step="0.1" value="${(p.x ?? 0).toFixed(2)}" />
      <label>Z (m)</label><input id="i-z" type="number" step="0.1" value="${(p.z ?? 0).toFixed(2)}" />
      <label>Rotation (°)</label><input id="i-rot" type="number" step="15" value="${Math.round(((p.rotation ?? 0) * 180) / Math.PI)}" />
    `;

    body.innerHTML = `
      <div class="type-name">${def.label}</div>
      <div class="meta">${def.category} · ${room?.name ?? 'House'}</div>
      ${wallFields}
      <div class="btn-row">
        <button id="i-rotate">${def.mount === 'wall' ? 'Flip side (R)' : 'Rotate 90° (R)'}</button>
      </div>
      <div class="btn-row">
        <button id="i-dup">Duplicate</button>
        <button id="i-del" class="danger">Delete</button>
      </div>
    `;

    body.querySelector('#i-rotate').onclick = () => {
      if (def.mount === 'wall') this.state.update(p.id, { side: p.side === 1 ? -1 : 1 });
      else this.state.update(p.id, { rotation: (p.rotation ?? 0) + Math.PI / 2 });
    };
    body.querySelector('#i-dup').onclick = () => this.state.duplicate(p.id);
    body.querySelector('#i-del').onclick = () => this.state.remove(p.id);

    if (def.mount === 'wall') {
      body.querySelector('#i-elev').onchange = (e) => {
        this.state.update(p.id, { elevation: Number(e.target.value) });
      };
      body.querySelector('#i-wall').onchange = (e) => {
        const wall = this.state.walls.find((w) => w.id === e.target.value);
        if (!wall) return;
        const m = wallMetrics(wall);
        const offset = THREE.MathUtils.clamp(
          (p.x - wall.a.x) * m.tx + (p.z - wall.a.z) * m.tz,
          def.dimensions.w / 2 + 0.02,
          Math.max(def.dimensions.w / 2 + 0.02, m.length - def.dimensions.w / 2 - 0.02)
        );
        const pt = pointOnWall(wall, offset);
        this.state.update(p.id, { wallId: wall.id, x: pt.x, z: pt.z });
      };
    } else {
      body.querySelector('#i-x').onchange = (e) => this.state.update(p.id, { x: Number(e.target.value) });
      body.querySelector('#i-z').onchange = (e) => this.state.update(p.id, { z: Number(e.target.value) });
      body.querySelector('#i-rot').onchange = (e) =>
        this.state.update(p.id, { rotation: (Number(e.target.value) * Math.PI) / 180 });
    }
  }
}
