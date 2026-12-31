// Ceyling: Happy Playground — Main 3D Papercraft Scene
// Sunny spring park pop-up diorama built on harness.js (untouched) + custom playground pieces.
// MEB Grade 2 Units 6-7: At the Playground · Body Parts.

import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import {
  C,
  buildSwingSet,
  pieceYellowSlide,
  buildSeesaw,
  buildSandbox,
  buildParkSignCard,
  buildMiloPlayDoll,
  pieceCoachEce,
  pieceFriendZeynep,
  pieceHoppityFrog,
  createPlaygroundFactories,
  pieceStarArch,
  buildClickMark,
} from './playground-pieces.js';
import { initPlaygroundGame } from './game.js';

const STAGE_SPOT = [0.6, 1.8];
const HERO_AT = [0.4, 8.6];

const isSoftGL = (() => {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const r = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    return /swiftshader|llvmpipe|software|mesa offscreen/i.test(r);
  } catch { return false; }
})();

const H = createHarness({
  ground: C.ground,
  stock: '#f7f1e3',
  view: { pitch: 46, dist: 58, target: [0.4, 1.4, -3.0], fov: 26, follow: [-5.5, -6.5] },
  bounds: { x0: -60, x1: 60, z0: -56, z1: 42 },
  light: {
    key: '#ffedd0',
    keyIntensity: 2.95,
    keyDir: [-0.72, 0.96, 0.62],
    fill: '#ede7f2',
    fillIntensity: 0.88,
    sky: '#faf5ea',
    ground: '#b3bc93',
    skyIntensity: 0.45,
    leak: '#7c8b43',
    softness: 0.25,
    maxPenumbra: 1.35,
    mapSize: isSoftGL ? 1024 : 2048,
  },
  lens: {
    haze: '#dbe5d6',
    hazeStart: 36,
    hazeEnd: 96,
    hazeAmount: 0.22,
    focusBand: 0.36,
    ramp: 0.3,
    maxBlur: isSoftGL ? 10 : 14,
    taps: isSoftGL ? 10 : 24,
    ao: isSoftGL ? 0 : 1.12,
    sharpen: isSoftGL ? 0 : 0.26,
    tint: [1.01, 1.0, 0.99],
    saturation: 0.97,
    greenDesat: 0.18,
    exposure: 0.88,
    contrast: 1.13,
    vignette: 0.024,
  },
  play: true,
  autoOpen: false,
  walkArea: { x0: -20, x1: 20, z0: -18, z1: 12 },
  camBox: { x0: -7, x1: 8, z0: -12, z1: 3 },
  subject: HERO_AT,
});

let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

// ---- Print the Sunny Park Meadow Ground Sheet ----
H.printGround(({ g, ppu, X, Z, washes, torn }) => {
  washes([C.washGrass, C.washGrass, C.washLight, C.ground, '#cbd3b2']);

  // Outer curved garden lawn pad (torn cardstock)
  const lawnPts = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    const w = 1 + 0.03 * Math.sin(a * 4) + 0.02 * Math.cos(a * 6);
    return [Math.cos(a) * 19.2 * w, -2.0 + Math.sin(a) * 13.0 * w];
  });
  torn(lawnPts, '#ced8ae', 'rgba(255,250,236,0.58)');

  // Gentle sandy cobblestone curved path meandering through the park!
  const pathPts = [
    [-2.0, 12.2], [-1.2, 6.2], [-4.8, 0.5], [-2.5, -6.5],
    [1.8, -9.8], [3.6, -6.0], [1.4, -0.5], [2.4, 5.8], [1.8, 12.2],
  ];
  torn(pathPts, C.sandPath, 'rgba(255,250,236,0.55)');

  // Soft stepping-stone circles along the path
  g.save();
  g.fillStyle = P2.rgba(C.sandEdge, 0.25);
  for (const [sx, sz, sr] of [[0, 9.8, 0.8], [-0.4, 7.2, 0.65], [-1.8, 3.6, 0.75], [-2.4, -0.4, 0.65], [-0.6, -4.6, 0.72], [0.8, -7.8, 0.7], [1.2, 2.2, 0.68]]) {
    g.beginPath(); g.ellipse(X(sx), Z(sz), sr * ppu, sr * 0.72 * ppu, 0.2, 0, Math.PI * 2); g.fill();
  }
  g.restore();

  // Celebration center circle (Paper Star Arch unfolds here!)
  const ringPts = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    return [STAGE_SPOT[0] + Math.cos(a) * 4.4, STAGE_SPOT[1] + Math.sin(a) * 3.1];
  });
  torn(ringPts, '#ece1c6', 'rgba(255,250,236,0.5)');
  g.save();
  g.strokeStyle = P2.rgba(C.seesawRed, 0.42);
  g.lineWidth = 0.15 * ppu;
  g.setLineDash([0.52 * ppu, 0.4 * ppu]);
  g.beginPath();
  g.ellipse(X(STAGE_SPOT[0]), Z(STAGE_SPOT[1]), 3.0 * ppu, 2.0 * ppu, 0, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);
  g.restore();

  // Little blue pond corner on the south-east side for Hoppity Frog!
  const pondPts = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const w = 1 + 0.06 * Math.sin(a * 3);
    return [13.2 + Math.cos(a) * 4.6 * w, 5.2 + Math.sin(a) * 3.2 * w];
  });
  torn(pondPts, C.pondBlue, P2.rgba(C.pondFoam, 0.75));
  g.save();
  g.strokeStyle = P2.rgba(C.pondFoam, 0.55);
  g.lineWidth = 0.12 * ppu;
  g.beginPath();
  g.ellipse(X(12.8), Z(4.8), 2.8 * ppu, 1.7 * ppu, -0.2, 0, Math.PI * 2);
  g.stroke();
  g.restore();

  // Soft fallen pink blossom petals printed on the meadow under trees
  g.save();
  g.fillStyle = P2.rgba(C.blossomLight, 0.65);
  for (const [px, pz] of [[-12, -4], [-10, -2], [-14, -1], [11, -8], [13, -7], [9.5, -10]]) {
    g.beginPath(); g.ellipse(X(px), Z(pz), 0.25 * ppu, 0.18 * ppu, 0.4, 0, Math.PI * 2); g.fill();
  }
  g.restore();
});

const INTERACTABLES = [];
const FINALE_HINGES = [];
const LIFE = { flowers: [] };
let miloHero = null;
let swingNode = null;
let seesawNode = null;
const clickMark = buildClickMark();
H.scene.add(clickMark);

const registerInteractable = (def) => { INTERACTABLES.push(def); return def; };

function buildWorld() {
  let rnd = P2.rng(303);
  const K = createPlaygroundFactories(rnd);
  const used = [];
  const mark = (x, z, r) => used.push([x, z, r]);
  const free = (x, z, r) => used.every(([ux, uz, ur]) => Math.hypot(x - ux, z - uz) >= r + ur);

  // 1. Wooden A-Frame Swing Set (North-West Hero Attraction!)
  swingNode = buildSwingSet(H.paper, 101);
  const swingPos = [-7.8, -7.8];
  const swingH = popup(null, null, { node: swingNode, height: 4.6, x: swingPos[0], z: swingPos[1], yaw: 0.22, solid: 2.6 });
  mark(swingPos[0], swingPos[1], 4.2);
  registerInteractable({
    id: 'play_swing', wordId: 'swing', type: 'ride', label: 'Wooden Swing',
    x: swingPos[0], z: swingPos[1], handle: swingH, questId: 'try_rides', radius: 7.4,
  });

  // 2. Sunny Yellow Slide (North-East Hero Attraction!)
  const slidePos = [7.6, -7.4];
  const slideH = popup(...pieceYellowSlide(), { x: slidePos[0], z: slidePos[1], yaw: -0.25, scale: 1.18, solid: 2.4 });
  mark(slidePos[0], slidePos[1], 3.8);
  registerInteractable({
    id: 'play_slide', wordId: 'slide', type: 'ride', label: 'Yellow Slide',
    x: slidePos[0], z: slidePos[1], handle: slideH, questId: 'try_rides', radius: 7.2,
  });

  // 3. Red & Cream Seesaw (West Meadow Ride!)
  seesawNode = buildSeesaw(H.paper, 120);
  const seesawPos = [-10.4, 2.2];
  const seesawH = popup(null, null, { node: seesawNode, height: 1.9, x: seesawPos[0], z: seesawPos[1], yaw: 0.16, solid: 2.1 });
  mark(seesawPos[0], seesawPos[1], 3.6);
  registerInteractable({
    id: 'play_seesaw', wordId: 'seesaw', type: 'ride', label: 'Red Seesaw',
    x: seesawPos[0], z: seesawPos[1], handle: seesawH, questId: 'try_rides', radius: 6.8,
  });

  // 4. Wooden Sandbox (East-North Play Zone!)
  const sandPos = [11.6, -1.0];
  const sandH = popup(null, null, { node: buildSandbox(H.paper, 140), height: 1.5, x: sandPos[0], z: sandPos[1], yaw: -0.18, solid: 2.3 });
  mark(sandPos[0], sandPos[1], 3.4);
  registerInteractable({
    id: 'play_sandbox', wordId: 'sandbox', type: 'discover', label: 'Sandbox',
    x: sandPos[0], z: sandPos[1], handle: sandH, radius: 6.6,
  });

  // 5. Jump Rope & 4 Body Parts Signposts (Nose, Hands, Ears, Feet!)
  const signSpots = [
    { id: 'item_rope',  kind: 'jump_rope', wordId: 'jump_rope', label: 'Jump Rope', x: -3.8, z: -2.4, seed: 201 },
    { id: 'body_nose',  kind: 'nose',      wordId: 'nose',      label: 'Nose',      x: -2.6, z: -10.8, seed: 211 },
    { id: 'body_hands', kind: 'hands',     wordId: 'hands',     label: 'Hands',     x: 0.6,  z: -11.4, seed: 221 },
    { id: 'body_ears',  kind: 'ears',      wordId: 'ears',      label: 'Ears',      x: 3.8,  z: -10.8, seed: 231 },
    { id: 'body_feet',  kind: 'feet',      wordId: 'feet',      label: 'Feet',      x: 6.4,  z: -2.4, seed: 241 },
  ];
  for (const s of signSpots) {
    const node = buildParkSignCard(s.kind, H.paper, s.seed);
    const sh = popup(null, null, { node, height: 1.85, x: s.x, z: s.z, yaw: s.x < 0 ? 0.14 : -0.14, level: true, solid: 0.7 });
    mark(s.x, s.z, 2.0);
    registerInteractable({
      id: s.id, wordId: s.wordId, type: 'discover', label: s.label,
      x: s.x, z: s.z, handle: sh, radius: 5.5,
    });
  }

  // 6. Park Bench (Discoverable!)
  const benchPos = [-5.4, 7.6];
  const benchH = popup(...K.parkBench(), { x: benchPos[0], z: benchPos[1], yaw: 0.25, scale: 1.15, solid: 1.2 });
  mark(benchPos[0], benchPos[1], 2.5);
  registerInteractable({
    id: 'park_bench', wordId: 'park_bench', type: 'discover', label: 'Park Bench',
    x: benchPos[0], z: benchPos[1], handle: benchH, radius: 5.8,
  });

  // 7. Featured Blossom Tree (Discoverable!)
  const blossomPos = [12.4, -9.2];
  const blossomH = popup(...K.blossomTree(), { x: blossomPos[0], z: blossomPos[1], cross: true, scale: 1.18, sway: 0.7, solid: 1.2 });
  mark(blossomPos[0], blossomPos[1], 3.3);
  registerInteractable({
    id: 'blossom_tree', wordId: 'blossom_tree', type: 'discover', label: 'Blossom Tree',
    x: blossomPos[0], z: blossomPos[1], handle: blossomH, radius: 7.2,
  });

  // 8. NPCs: Coach Ece, Zeynep & Hoppity Frog!
  const coachPos = [1.8, -6.2];
  const coachH = popup(...pieceCoachEce(), { x: coachPos[0], z: coachPos[1], yaw: -0.12, scale: 1.18, solid: 0.6 });
  mark(coachPos[0], coachPos[1], 2.2);
  registerInteractable({
    id: 'npc_coach', wordId: 'hands', type: 'npc', label: 'Coach Ece',
    x: coachPos[0], z: coachPos[1], handle: coachH, questId: 'body_coach', radius: 6.2,
  });

  const zeynepPos = [-5.8, 3.6];
  const zeynepH = popup(...pieceFriendZeynep(), { x: zeynepPos[0], z: zeynepPos[1], yaw: 0.28, scale: 1.15, solid: 0.6 });
  mark(zeynepPos[0], zeynepPos[1], 2.1);
  registerInteractable({
    id: 'npc_zeynep', wordId: 'swing', type: 'npc', label: 'Zeynep',
    x: zeynepPos[0], z: zeynepPos[1], handle: zeynepH, questId: 'zeynep_play', radius: 6.2,
  });

  const frogPos = [11.2, 4.8];
  const frogH = popup(...pieceHoppityFrog(), { x: frogPos[0], z: frogPos[1], yaw: -0.35, scale: 1.1, solid: 0.6 });
  mark(frogPos[0], frogPos[1], 2.1);
  registerInteractable({
    id: 'npc_frog', wordId: 'frog', type: 'npc', label: 'Hoppity Frog',
    x: frogPos[0], z: frogPos[1], handle: frogH, questId: 'listen_frog', radius: 6.2,
  });

  // 9. Finale Star Arch (hidden until 3 quests finish!)
  const archH = popup(...pieceStarArch(), { x: STAGE_SPOT[0], z: STAGE_SPOT[1] - 0.5, scale: 1.15, sway: 0.22 });
  FINALE_HINGES.push(archH);
  FINALE_HINGES.forEach((fh) => { fh.group.visible = false; });

  // 10. Hero Milo (Mustard Play Tee & Teal Shorts!)
  const doll = buildMiloPlayDoll(H.paper);
  miloHero = popup(null, null, { node: doll, height: 3.1, x: HERO_AT[0], z: HERO_AT[1], sway: 0.14, scale: 1.25 });
  H.setHero(miloHero, { stride: doll.userData.stride });

  // 11. Distant Hills
  for (const [hx, hz] of [[-24, -29], [1, -31], [25, -28]]) {
    for (let k = 0; k < 3; k++) popup(...K.hill(k), { x: hx + (k - 1) * 0.9, z: hz + k * 1.4 });
    mark(hx, hz + 1.4, 5.8);
  }

  // 12. Perimeter Blossom & Green Cross Trees + Flower Bushes
  const makeBank = (fn, n, cross = false, res = 0.7) =>
    Array.from({ length: n }, () => {
      const [pts, paint] = fn();
      return { pts, materials: H.printed(pts, paint, { res, cross }) };
    });
  const STAMPS = {
    blossomTree: makeBank(K.blossomTree, 3, true, 0.7),
    greenTree: makeBank(K.greenTree, 3, true, 0.7),
    flowerBush: makeBank(K.flowerBush, 3, false, 0.72),
    tuft: makeBank(K.tuft, 3, false, 0.72),
  };
  const stamp = (kind, o = {}) => {
    const arr = STAMPS[kind];
    const v = arr[Math.floor(rnd() * arr.length)];
    return popup(v.pts, null, { materials: v.materials, ...o });
  };

  for (const [tx, tz, isBlossom] of [
    [-19.5, -10.5, true], [-15.2, -16.0, false], [-8.0, -17.8, true], [8.5, -17.8, false],
    [17.2, -14.5, true], [21.2, -8.0, false], [21.6, 1.0, false], [19.5, 7.6, true],
    [-20.5, 4.5, false], [-21.5, -2.5, true],
  ]) {
    if (free(tx, tz, 1.4)) {
      stamp(isBlossom ? 'blossomTree' : 'greenTree', { x: tx, z: tz, cross: true, scale: 0.92 + rnd() * 0.25, sway: 0.7 });
      mark(tx, tz, 3.0);
    }
  }

  rnd = P2.rng(404);
  const placed = [];
  for (let gz = -24; gz <= 16; gz += 4.2) {
    for (let gx = -30; gx <= 30; gx += 4.2) {
      const x = gx + (rnd() - 0.5) * 2.0, z = gz + (rnd() - 0.5) * 2.0;
      const inPark = Math.hypot(x / 18.0, (z + 1.8) / 11.8) < 1.0;
      if (inPark || !H.inFrame(x, z, 0.1, 3) || !free(x, z, 1.1)) continue;
      if (placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.4)) continue;
      placed.push([x, z]);
      const kind = rnd() < 0.48 ? 'flowerBush' : 'tuft';
      clusterLayout(x, z, { n: 2, size: 3.6, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c) => {
        if (!free(c.x, c.z, 0.6)) return;
        stamp(kind, { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * 0.88, sway: 0.6 });
        if (kind === 'flowerBush') LIFE.flowers.push([c.x, c.z]);
      });
    }
  }

  for (const [sx, dz, s, kind] of [[-1.02, 5.2, 1.72, 'blossomTree'], [1.02, 6.0, 1.75, 'greenTree']]) {
    const p = H.groundAt(sx, -1);
    if (!p) continue;
    stamp(kind, { x: p.x, z: p.z + dz, cross: true, scale: s, sway: 0.55 });
  }
}

buildWorld();

// ---- Living Spring Playground (Cherry Petals, Butterflies, Birds, Animated Swing & Seesaw!) ----
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 88, wind: [0.95, 0.3] });
life.fallers({ count: 38, cut: 'petal', colors: [C.blossomLight, C.blossomPink, '#faf2df', '#f0d890'], size: [0.16, 0.24], land: 6 });
life.flock({ size: 4, height: 4.1, colors: ['#faf4e6', '#ebe2cf'] });
life.flyers({ count: 6, colors: ['#fff6dc', C.blossomPink, C.slideYellow, C.sky], anchors: LIFE.flowers.slice(0, 6), roam: 1.8 });
life.cloudShadows({ count: 3 });

const confetti = life.bursts({
  capacity: 96,
  cut: 'confetti',
  colors: [C.slideYellow, C.seesawRed, C.blossomPink, C.teal, C.cream],
  size: [0.15, 0.25],
});
const spawnConfetti = (x, z, count = 16) => confetti.spawn([x, 1.8, z], { count, upBoost: 1.25 });

life.reset(H.target);
H.onStep((t, dt) => {
  life.update(dt, H.target);
  swingNode?.userData.swaySeats?.(t);
  seesawNode?.userData.rock?.(t);
});
H.onRestart(() => life.reset(H.target));

const finaleSet = new Set(FINALE_HINGES);
function openPlayground(open = true, includeFinale = false) {
  const list = includeFinale ? H.hinges : H.hinges.filter((h) => !finaleSet.has(h));
  const maxOrder = list.length ? Math.max(...list.map((h) => h.order)) : 0;
  for (const h of list) {
    const k = open ? h.order : maxOrder - h.order;
    const delay = open && h === miloHero ? 0 : (open ? Math.min(0.55, 0.04 + k * 0.032) : 0.04 + k * 0.025) + h.jit * 0.5;
    H.fold(h, open, delay);
  }
}

let stageUnfolded = false;
function unfoldStarArch() {
  if (stageUnfolded) return;
  stageUnfolded = true;
  FINALE_HINGES.forEach((h, i) => {
    h.group.visible = true;
    h.reset(0);
    H.fold(h, true, 0.1 + i * 0.25);
  });
  spawnConfetti(STAGE_SPOT[0], STAGE_SPOT[1], 38);
}

H.cue(0.05, () => openPlayground(true, stageUnfolded));
H.start();

initPlaygroundGame({
  H,
  interactables: INTERACTABLES,
  clickMark,
  stageSpot: STAGE_SPOT,
  openPlayground,
  unfoldStarArch,
  isStageUnfolded: () => stageUnfolded,
  spawnConfetti,
});
