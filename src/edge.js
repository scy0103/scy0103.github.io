import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { lang, onLang } from './i18n.js';

// Edge data center model viewer (#edge inside the data center section).
// public/model/edge.glb is the Revit model with every name removed: one node per element, called e0000, e0001, ...
// public/model/edge.meta.json lists the same elements in order: category, kind, nominal size, length, connected line.
// Size, length and the grouping into lines were computed from the geometry, not read from Revit.
const $ = (id) => document.getElementById(id);
const T = (pair) => pair[lang === 'ko' ? 1 : 0];

const KIND = {
  pipe: ['Pipe', '배관(직관)'], elbow: ['Elbow', '엘보'], tee: ['Tee', '티'], flange: ['Flange', '플랜지'],
  duct: ['Rectangular duct', '각형 덕트'], ductelbow: ['Duct elbow', '덕트 엘보'], damper: ['Control damper', '제어 댐퍼'],
  chiller: ['Chiller', '칠러'], crac10: ['Cooling unit, 10 RT', '냉방 유닛 10RT'], crac20: ['Cooling unit, 20 RT', '냉방 유닛 20RT'], crac30: ['Cooling unit, 30 RT', '냉방 유닛 30RT'],
  server: ['Server rack', '서버 랙'], rack: ['Large rack', '대형 랙'], tray: ['Cable tray', '케이블 트레이'],
  steel: ['Steel frame', '철골 가대'], misc: ['Accessory', '부속 설비'], room: ['Room volume', '실 구획'], arch: ['Building', '건축'],
};
// chips: what a visitor can switch on and off
const CATS = [
  { id: 'pipe', n: ['Piping', '배관'], c: ['pipe'] },
  { id: 'duct', n: ['Ducts', '덕트'], c: ['duct'] },
  { id: 'equip', n: ['Cooling units', '냉각 장비'], c: ['equip'] },
  { id: 'rack', n: ['Server racks', '서버 랙'], c: ['rack'] },
  { id: 'tray', n: ['Cable trays', '케이블 트레이'], c: ['tray'] },
  { id: 'etc', n: ['Frames, accessories', '가대, 부속'], c: ['steel', 'misc'] },
  { id: 'arch', n: ['Building', '건축'], c: ['arch', 'room'] },
];
const CAT_COLOR = { duct: '#B9C6D8', equip: '#E6EBF2', rack: '#6E7F99', tray: '#D6B55A', steel: '#8B95A3', misc: '#A7B1BF', arch: '#8FB0D8', room: '#8FB0D8' };
const LINE_COLORS = ['#22D3EE', '#E879F9', '#4ADE80', '#FACC15', '#A78BFA', '#F87171', '#60A5FA', '#34D399', '#FDA4AF'];
const SIZE_COLORS = { 20: '#FDE68A', 25: '#FACC15', 65: '#4ADE80', 80: '#22D3EE', 100: '#60A5FA', 125: '#818CF8', 150: '#E879F9' };
const SELECT = '#FF7A1A';
const GHOST_CATS = new Set(['arch', 'room']);

export function initEdge() {
  const root = $('edge'), canvas = $('edge-gl');
  if (!root || !canvas) return;
  let started = false;
  // the model (1.7 MB) is fetched only when the card comes near the viewport
  new IntersectionObserver((en, io) => { if (en[0].isIntersecting && !started) { started = true; io.disconnect(); start(root, canvas); } }, { rootMargin: '700px' }).observe(root);
}

function start(root, canvas) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { root.classList.add('no-gl'); return; }
  const small = window.matchMedia('(max-width:760px)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 600);
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x2a3242, 2.4));
  const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.position.set(-30, 60, 40); scene.add(sun);

  const base = import.meta.env.BASE_URL;
  const info = $('edge-info'), tip = $('edge-tip'), lineBox = $('edge-lines'), catBox = $('edge-cats'), modeBox = $('edge-mode'), clearBtn = $('edge-clear'), legend = $('edge-legend');
  let els = [], lines = [], pos, master, solidIdx, ghostIdx, colAttr, solid, ghost, ready = false, ver = 0, drawn = -1, idle = 0;
  const off = new Set(), sel = { line: null, el: null };
  let mode = 'line';

  /* ---------- camera rig: orbit around a target, eased toward a goal ---------- */
  const rig = { t: new THREE.Vector3(), r: 60, th: 0.9, ph: 0.5 }, goal = { t: new THREE.Vector3(), r: 60, th: 0.9, ph: 0.5 };
  const home = { t: new THREE.Vector3(), rad: 20 };
  const angles = () => { const v = camera.fov * Math.PI / 360; return [v, Math.atan(Math.tan(v) * camera.aspect)]; };
  const fitDist = (rad) => { const [v, h] = angles(); return rad / Math.sin(Math.min(v, h)) * 1.02; };
  const homeDist = () => { const [v, h] = angles(); return Math.max(home.rad * 0.7 / Math.sin(v), home.rad * (small ? 0.8 : 0.95) / Math.tan(h)); };
  const frame = (center, rad) => { goal.t.copy(center); goal.r = fitDist(Math.max(rad, 1.6)); };
  const goHome = () => { goal.t.copy(home.t); goal.r = homeDist(); };
  const resize = () => {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); ver++;
    if (ready && sel.line === null && sel.el === null) goHome();
  };
  new ResizeObserver(resize).observe(canvas); resize();
  let visible = false;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; ver++; }, { rootMargin: '120px' }).observe(canvas);

  /* ---------- load and merge: one geometry, one index range per element ---------- */
  Promise.all([
    fetch(base + 'model/edge.meta.json').then((r) => r.json()),
    new Promise((res, rej) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(base + 'model/edge.glb', res, undefined, rej)),
  ]).then(([meta, gltf]) => {
    gltf.scene.updateMatrixWorld(true);
    const meshes = [];
    gltf.scene.traverse((o) => { if (o.isMesh && /^e\d+$/.test(o.name)) meshes.push(o); });
    meshes.sort((a, b) => +a.name.slice(1) - +b.name.slice(1));
    let nv = 0, ni = 0;
    meshes.forEach((o) => { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    pos = new Float32Array(nv * 3); const nrm = new Float32Array(nv * 3), col = new Float32Array(nv * 3);
    master = new Uint32Array(ni);
    const v = new THREE.Vector3(), nm = new THREE.Matrix3(), all = new THREE.Box3();
    let vo = 0, io = 0;
    const kept = meta.lines.filter((l) => l.n > 1), lineOf = meta.lines.map((l) => (l.n > 1 ? kept.indexOf(l) : undefined));
    meshes.forEach((o) => {
      const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, m = meta.els[+o.name.slice(1)];
      nm.getNormalMatrix(o.matrixWorld);
      const box = new THREE.Box3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); pos.set([v.x, v.y, v.z], (vo + i) * 3); box.expandByPoint(v);
        if (n) { v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nrm.set([v.x, v.y, v.z], (vo + i) * 3); }
      }
      const cnt = g.index ? g.index.count : p.count;
      for (let i = 0; i < cnt; i++) master[io + i] = vo + (g.index ? g.index.getX(i) : i);
      els.push({ ...m, i0: io, n: cnt, v0: vo, vn: p.count, box, line: lineOf[m.n] });
      if (!GHOST_CATS.has(m.c)) all.union(box);
      vo += p.count; io += cnt;
    });
    lines = kept.map((l, i) => {
      const box = new THREE.Box3(); els.forEach((e) => { if (e.line === i) box.union(e.box); });
      const sizes = Object.keys(l.sizes).map(Number).sort((a, b) => b - a);
      return { ...l, i, box, sizes, color: LINE_COLORS[i % LINE_COLORS.length] };
    });

    const mk = (idx) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', posAttr); g.setAttribute('normal', nrmAttr); g.setAttribute('color', colAttr);
      g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setDrawRange(0, 0);
      return g;
    };
    const posAttr = new THREE.BufferAttribute(pos, 3), nrmAttr = new THREE.BufferAttribute(nrm, 3);
    colAttr = new THREE.BufferAttribute(col, 3);
    solidIdx = new Uint32Array(ni); ghostIdx = new Uint32Array(ni);
    solid = new THREE.Mesh(mk(solidIdx), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.25, roughness: 0.5, side: THREE.DoubleSide }));
    ghost = new THREE.Mesh(mk(ghostIdx), new THREE.MeshBasicMaterial({ color: 0x8fb0d8, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide }));
    ghost.renderOrder = 2; solid.frustumCulled = ghost.frustumCulled = false;
    scene.add(solid, ghost);

    const sph = all.getBoundingSphere(new THREE.Sphere());
    home.t.copy(sph.center); home.rad = sph.radius;
    goHome(); rig.t.copy(goal.t); rig.r = goal.r;
    ready = true; root.classList.add('ready');
    buildUi(); apply();
    window.__edge.ready = true;
  }).catch(() => { root.classList.add('no-gl', 'fail'); });

  /* ---------- what is drawn solid, ghosted or hidden, and in which colour ---------- */
  const hiddenCat = (c) => CATS.some((k) => off.has(k.id) && k.c.includes(c));
  const c3 = new THREE.Color();
  const baseColor = (e) => {
    if (e.c !== 'pipe') return CAT_COLOR[e.c] || '#A7B1BF';
    return mode === 'size' ? (SIZE_COLORS[e.a] || '#C9CFD6') : lines[e.line] ? lines[e.line].color : '#C9CFD6';
  };
  function apply() {
    if (!ready) return;
    let ns = 0, ng = 0;
    const col = colAttr.array;
    els.forEach((e, id) => {
      if (hiddenCat(e.c)) return;
      const isGhost = GHOST_CATS.has(e.c) || (sel.line !== null && !(e.c === 'pipe' && e.line === sel.line));
      const src = master.subarray(e.i0, e.i0 + e.n);
      if (isGhost && sel.el !== id) { ghostIdx.set(src, ng); ng += e.n; return; }
      solidIdx.set(src, ns); ns += e.n;
      c3.set(sel.el === id ? SELECT : baseColor(e));
      for (let i = e.v0, end = e.v0 + e.vn; i < end; i++) { col[i * 3] = c3.r; col[i * 3 + 1] = c3.g; col[i * 3 + 2] = c3.b; }
    });
    solid.geometry.setDrawRange(0, ns); ghost.geometry.setDrawRange(0, ng);
    solid.geometry.index.needsUpdate = true; ghost.geometry.index.needsUpdate = true; colAttr.needsUpdate = true;
    // a selected line reads better against a slightly stronger ghost of the rest
    ghost.material.opacity = sel.line !== null ? 0.1 : 0.07;
    drawInfo(); syncUi(); ver++;
  }

  /* ---------- text ---------- */
  const m = (x) => (x >= 10 ? Math.round(x) : x.toFixed(1)) + '\u00a0m';
  const lineName = (i) => T([`Line ${i + 1}`, `라인 ${i + 1}`]);
  const sizeText = (l) => l.sizes.slice(0, 3).map((a) => a + 'A').join(', ');
  function drawInfo() {
    const e = sel.el !== null ? els[sel.el] : null, l = sel.line !== null ? lines[sel.line] : null;
    let h = '';
    if (e) {
      const bits = [T(KIND[e.k] || KIND.misc)];
      if (e.a) bits.push(e.a + 'A');
      if (e.l) bits.push(T(['length ', '길이 ']) + m(e.l));
      h += `<b>${bits.join(' · ')}</b>`;
    }
    if (l) h += `<span><i style="background:${l.color}"></i>${lineName(l.i)}: ${sizeText(l)} · ${T(['total ', '총 '])}${m(l.len)} · ${T([`${l.n} part${l.n === 1 ? '' : 's'}`, `부재 ${l.n}개`])}</span>`;
    if (!h) h = `<span>${T(['Select a pipe to see its size, its length and the line it belongs to.', '배관을 누르면 관경과 길이, 연결된 라인을 볼 수 있습니다.'])}</span>`;
    info.innerHTML = h;
    clearBtn.hidden = sel.el === null && sel.line === null;
  }
  function buildUi() {
    lineBox.innerHTML = lines.map((l) => `<button type="button" class="edge-line" data-line="${l.i}" aria-pressed="false"><i style="background:${l.color}"></i><b></b><span></span><em></em></button>`).join('');
    catBox.innerHTML = CATS.map((c) => `<button type="button" class="lab-chip" data-cat="${c.id}" aria-pressed="true"></button>`).join('');
    modeBox.innerHTML = ['line', 'size'].map((k) => `<button type="button" class="lab-chip" data-mode="${k}" aria-pressed="${k === mode}"></button>`).join('');
    label();
  }
  function label() {
    if (!ready) return;
    lineBox.querySelectorAll('[data-line]').forEach((b) => { const l = lines[+b.dataset.line]; b.children[1].textContent = lineName(l.i); b.children[2].textContent = sizeText(l); b.children[3].textContent = m(l.len); });
    catBox.querySelectorAll('[data-cat]').forEach((b) => { b.textContent = T(CATS.find((c) => c.id === b.dataset.cat).n); });
    modeBox.querySelectorAll('[data-mode]').forEach((b) => { b.textContent = b.dataset.mode === 'line' ? T(['By line', '라인별']) : T(['By pipe size', '관경별']); });
    const sizes = [...new Set(els.filter((e) => e.k === 'pipe').map((e) => e.a))].sort((x, y) => y - x);
    legend.innerHTML = sizes.map((a) => `<span><i style="background:${SIZE_COLORS[a] || '#C9CFD6'}"></i>${a}A</span>`).join('');
    drawInfo();
  }
  function syncUi() {
    legend.hidden = mode !== 'size';
    lineBox.querySelectorAll('[data-line]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.line === sel.line));
    catBox.querySelectorAll('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', !off.has(b.dataset.cat)));
    modeBox.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === mode));
  }
  onLang(label);

  /* ---------- selection ---------- */
  const sphOf = (box) => box.getBoundingSphere(new THREE.Sphere());
  const pickLine = (i) => {
    if (sel.line === i && sel.el === null) { clear(); return; }
    sel.line = i; sel.el = null; off.delete('pipe');
    const s = sphOf(lines[i].box); frame(s.center, s.radius * 0.8); apply();
  };
  const pickEl = (id) => {
    const e = els[id]; sel.el = id; sel.line = e.c === 'pipe' ? e.line : null;
    const s = sphOf(e.box); frame(s.center, Math.max(s.radius * 2.4, 3)); apply();
  };
  function clear() { sel.line = sel.el = null; goHome(); apply(); }
  lineBox.addEventListener('click', (e) => { const b = e.target.closest('[data-line]'); if (b) pickLine(+b.dataset.line); });
  catBox.addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (!b) return; if (off.has(b.dataset.cat)) off.delete(b.dataset.cat); else off.add(b.dataset.cat); apply(); });
  modeBox.addEventListener('click', (e) => { const b = e.target.closest('[data-mode]'); if (b) { mode = b.dataset.mode; apply(); } });
  clearBtn.addEventListener('click', clear);

  /* ---------- picking: element boxes first, then the triangles of the boxes that were hit ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hitP = new THREE.Vector3();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  function pick(cx, cy) {
    if (!ready) return -1;
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    let best = -1, bestD = Infinity;
    for (let id = 0; id < els.length; id++) {
      const e = els[id];
      if (GHOST_CATS.has(e.c) || hiddenCat(e.c) || !ray.ray.intersectBox(e.box, hitP)) continue;
      if (hitP.distanceTo(ray.ray.origin) > bestD) continue;
      for (let i = e.i0, end = e.i0 + e.n; i < end; i += 3) {
        a.fromArray(pos, master[i] * 3); b.fromArray(pos, master[i + 1] * 3); c.fromArray(pos, master[i + 2] * 3);
        if (!ray.ray.intersectTriangle(a, b, c, false, hitP)) continue;
        const d = hitP.distanceTo(ray.ray.origin);
        if (d < bestD) { bestD = d; best = id; }
      }
    }
    return best;
  }

  /* ---------- pointer: drag to orbit, right-drag to pan, pinch or Ctrl+wheel to zoom, click to select ---------- */
  const pts = new Map(); let drag = null, pinch = 0;
  const zoom = (k) => { goal.r = Math.min(homeDist() * 1.8, Math.max(2.5, goal.r * k)); };
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    pts.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId);
    if (pts.size === 2) { const p = [...pts.values()]; pinch = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); drag = null; return; }
    drag = { x: e.clientX, y: e.clientY, th: goal.th, ph: goal.ph, t: goal.t.clone(), pan: e.button === 2 || e.shiftKey, moved: false, touch: e.pointerType === 'touch' };
    tip.hidden = true;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2 && pinch) { const p = [...pts.values()], d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); if (d > 0) { zoom(pinch / d); pinch = d; } return; }
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 5) drag.moved = true;
      if (drag.pan) {
        const k = goal.r / canvas.clientHeight * 1.2, right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
        goal.t.copy(drag.t).addScaledVector(right, -dx * k).addScaledVector(up, dy * k);
      } else {
        goal.th = drag.th + dx * 0.008;
        if (!drag.touch) goal.ph = Math.min(1.45, Math.max(-0.3, drag.ph + dy * 0.006)); // on touch a vertical swipe scrolls the page
      }
      return;
    }
    if (e.pointerType === 'mouse') hover(e.clientX, e.clientY);
  });
  const up = (e) => {
    pts.delete(e.pointerId); pinch = 0;
    const d = drag; drag = null;
    if (!d || d.moved || e.type === 'pointercancel') return;
    const id = pick(e.clientX, e.clientY);
    if (id >= 0) pickEl(id); else if (sel.el !== null || sel.line !== null) clear();
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => { tip.hidden = true; canvas.style.cursor = ''; });
  canvas.addEventListener('wheel', (e) => { if (!e.ctrlKey) return; e.preventDefault(); zoom(e.deltaY > 0 ? 1.12 : 0.89); }, { passive: false });
  root.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.zoom; if (k === 'home') { goal.th = 0.9; goal.ph = 0.5; clear(); } else zoom(k === 'in' ? 0.78 : 1.28); }));
  let hoverAt = 0;
  function hover(cx, cy) {
    const now = performance.now(); if (now - hoverAt < 60) return; hoverAt = now;
    const id = pick(cx, cy), r = canvas.getBoundingClientRect();
    canvas.style.cursor = id >= 0 ? 'pointer' : '';
    if (id < 0) { tip.hidden = true; return; }
    const e = els[id];
    tip.textContent = [T(KIND[e.k] || KIND.misc), e.a ? e.a + 'A' : '', e.c === 'pipe' && lines[e.line] ? lineName(e.line) : ''].filter(Boolean).join(' · ');
    tip.hidden = false; tip.style.transform = `translate(${Math.min(r.width - 12, Math.max(12, cx - r.left))}px,${cy - r.top}px) translate(-50%,-150%)`;
  }

  /* ---------- draw when the view changed, and one frame in thirty otherwise so the canvas never stays stale ---------- */
  const loop = () => {
    requestAnimationFrame(loop);
    if (!visible && ready && ++idle % 30 === 0) { const r = canvas.getBoundingClientRect(); visible = r.width > 0 && r.bottom > -120 && r.top < innerHeight + 120; }
    if (!visible || !ready) return;
    const k = reduced ? 1 : 0.16;
    const moving = rig.t.distanceToSquared(goal.t) > 1e-6 || Math.abs(rig.r - goal.r) > 1e-3 || Math.abs(rig.th - goal.th) > 1e-4 || Math.abs(rig.ph - goal.ph) > 1e-4;
    if (!moving && drawn === ver && ++idle % 30) return;
    drawn = ver;
    rig.t.lerp(goal.t, k); rig.r += (goal.r - rig.r) * k; rig.th += (goal.th - rig.th) * k; rig.ph += (goal.ph - rig.ph) * k;
    const cp = Math.cos(rig.ph);
    camera.position.set(rig.t.x + rig.r * cp * Math.cos(rig.th), rig.t.y + rig.r * Math.sin(rig.ph), rig.t.z + rig.r * cp * Math.sin(rig.th));
    camera.lookAt(rig.t); camera.updateMatrixWorld();
    renderer.render(scene, camera);
  };
  requestAnimationFrame(loop);

  // test hook, same idea as window.__lab
  window.__edge = { ready: false, line: pickLine, el: pickEl, clear, pick, mode: (k) => { mode = k; apply(); }, cat: (id, on) => { if (on) off.delete(id); else off.add(id); apply(); },
    state: () => ({ line: sel.line, el: sel.el, mode, off: [...off], els: els.length, lines: lines.length }),
    // screen position of an element's centre, for click tests
    screen: (id) => { const p = els[id].box.getCenter(new THREE.Vector3()).project(camera), r = canvas.getBoundingClientRect(); return [r.left + (p.x * 0.5 + 0.5) * r.width, r.top + (-p.y * 0.5 + 0.5) * r.height]; } };
}
