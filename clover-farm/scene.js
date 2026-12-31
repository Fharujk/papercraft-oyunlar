// Ceyling: Clover Pet Farm — Main 3D Papercraft Scene
// Warm red-barn farmyard pop-up diorama built on harness.js (untouched) + custom farm pieces.
// MEB Grade 2 Units 8 & 10: Pets · Animals.

import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import {
  C,
  buildRedBarn,
  buildWoodenBoxWithCat,
  piecePet,
  pieceFarmerAli,
  pieceFriendMina,
  buildMiloFarmDoll,
  createFarmFactories,
  pieceCloverArch,
  buildClickMark,
} from './farm-pieces.js';
import { initFarmGame } from './game.js';

const STAGE_SPOT = [0.6, 2.0];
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
  view: { pitch: 46, dist: 58, target: [0.4, 1.4, -3.2], fov: 26, follow: [-5.5, -6.5] },
  bounds: { x0: -60, x1: 60, z0: -56, z1: 42 },
  light: {
    key: '#ffe9c6',
    keyIntensity: 2.95,
    keyDir: [-0.74, 0.95, 0.6],
    fill: '#ede6f0',
    fillIntensity: 0.88,
    sky: '#faf4e6',
    ground: '#b8be95',
    skyIntensity: 0.45,
    leak: '#8b7e3c',
    softness: 0.25,
    maxPenumbra: 1.35,
    mapSize: isSoftGL ? 1024 : 2048,
  },
  lens: {
    haze: '#dde4ce',
    hazeStart: 36,
    hazeEnd: 96,
    hazeAmount: 0.23,
    focusBand: 0.36,
    ramp: 0.3,
    maxBlur: isSoftGL ? 10 : 14,
    taps: isSoftGL ? 10 : 24,
    ao: isSoftGL ? 0 : 1.12,
    sharpen: isSoftGL ? 0 : 0.26,
    tint: [1.01, 1.0, 0.985],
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

H.printGround(({ g, ppu, X, Z, washes, torn }) => {
  washes([C.washGrass, C.washGrass, C.washLight, C.ground, '#cdd5b2']);

  // Main farmyard clover pasture sheet
  const yardPts = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    const w = 1 + 0.025 * Math.sin(a * 4) + 0.02 * Math.cos(a * 6);
    return [Math.cos(a) * 19.4 * w, -2.0 + Math.sin(a) * 13.0 * w];
  });
  torn(yardPts, C.pasture, 'rgba(255,250,236,0.58)');

  // Cobblestone lane from Milo's entry to the Red Barn double doors
  torn([[-2.2, 12.2], [-1.8, -1.0], [-2.0, -9.8], [2.4, -9.8], [2.2, -1.0], [2.2, 12.2]], C.cobble, 'rgba(255,250,236,0.52)');
  g.save();
  g.fillStyle = P2.rgba(C.cobbleEdge, 0.28);
  for (let z = -8.5; z <= 10.5; z += 1.65) {
    g.beginPath(); g.ellipse(X((z % 3 === 0 ? -0.5 : 0.4)), Z(z), 0.72 * ppu, 0.52 * ppu, 0.15, 0, Math.PI * 2); g.fill();
  }
  g.restore();

  // Celebration center circle (Clover Arch unfolds here!)
  const ringPts = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    return [STAGE_SPOT[0] + Math.cos(a) * 4.3, STAGE_SPOT[1] + Math.sin(a) * 3.0];
  });
  torn(ringPts, '#ece1c4', 'rgba(255,250,236,0.5)');
  g.save();
  g.strokeStyle = P2.rgba(C.barnRed, 0.42);
  g.lineWidth = 0.15 * ppu;
  g.setLineDash([0.52 * ppu, 0.4 * ppu]);
  g.beginPath();
  g.ellipse(X(STAGE_SPOT[0]), Z(STAGE_SPOT[1]), 3.0 * ppu, 2.0 * ppu, 0, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);
  g.restore();

  // Cozy duck pond on the south-east meadow
  const pondPts = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const w = 1 + 0.07 * Math.sin(a * 3);
    return [12.4 + Math.cos(a) * 4.5 * w, 4.6 + Math.sin(a) * 3.1 * w];
  });
  torn(pondPts, C.pondBlue, P2.rgba(C.pondFoam, 0.75));
  g.save();
  g.strokeStyle = P2.rgba(C.pondFoam, 0.55);
  g.lineWidth = 0.12 * ppu;
  g.beginPath();
  g.ellipse(X(12.2), Z(4.3), 2.7 * ppu, 1.65 * ppu, -0.2, 0, Math.PI * 2);
  g.stroke();
  g.restore();
});

const INTERACTABLES = [];
const FINALE_HINGES = [];
const LIFE = { flowers: [] };
let miloHero = null;
const clickMark = buildClickMark();
H.scene.add(clickMark);

const registerInteractable = (def) => { INTERACTABLES.push(def); return def; };

function buildWorld() {
  let rnd = P2.rng(505);
  const K = createFarmFactories(rnd);
  const used = [];
  const mark = (x, z, r) => used.push([x, z, r]);
  const free = (x, z, r) => used.every(([ux, uz, ur]) => Math.hypot(x - ux, z - uz) >= r + ur);

  // 1. Iconic Folded Red Barn (North Hero Landmark!)
  const barnPos = [0.2, -10.8];
  const barnNode = buildRedBarn({ paper: H.paper, seed: 101, print: H.cardOpts(barnPos[0], barnPos[1]) });
  const barnH = popup(null, null, { node: barnNode, height: 6.4, x: barnPos[0], z: barnPos[1], solid: 3.6 });
  mark(barnPos[0], barnPos[1], 5.0);
  registerInteractable({
    id: 'red_barn', wordId: 'red_barn', type: 'discover', label: 'Red Barn',
    x: barnPos[0], z: barnPos[1], handle: barnH, radius: 8.4,
  });

  // 2. Wooden Box with Cat sitting ON TOP (Prepositions Quest!)
  const boxPos = [-6.6, 2.2];
  const boxH = popup(null, null, { node: buildWoodenBoxWithCat(H.paper, 130), height: 3.2, x: boxPos[0], z: boxPos[1], yaw: 0.2, solid: 1.4 });
  mark(boxPos[0], boxPos[1], 2.8);
  registerInteractable({
    id: 'cat_on_box', wordId: 'cat', type: 'discover', label: 'Cat on Box',
    x: boxPos[0], z: boxPos[1], handle: boxH, radius: 6.2,
  });

  // 3. Haystacks beside the Red Barn (Discoverable!)
  const hayPos = [-7.2, -8.2];
  const hayH = popup(...K.haystack(), { x: hayPos[0], z: hayPos[1], scale: 1.25, solid: 1.3 });
  mark(hayPos[0], hayPos[1], 2.8);
  popup(...K.haystack(), { x: 7.4, z: -8.6, scale: 1.15, yaw: -0.2 });
  mark(7.4, -8.6, 2.5);
  registerInteractable({
    id: 'haystack', wordId: 'haystack', type: 'discover', label: 'Haystack',
    x: hayPos[0], z: hayPos[1], handle: hayH, radius: 6.0,
  });

  // 4. Farm Animals & Lost Pets (3 lost pets to find for Farmer Ali: rabbit, turtle, duck!)
  const animals = [
    { id: 'pet_rabbit', kind: 'rabbit', wordId: 'rabbit', label: 'Rabbit',  x: -11.4, z: -2.0, type: 'lost_pet', scale: 1.08 },
    { id: 'pet_turtle', kind: 'turtle', wordId: 'turtle', label: 'Turtle',  x: 6.2,   z: 5.4,  type: 'lost_pet', scale: 1.15 },
    { id: 'pet_duck',   kind: 'duck',   wordId: 'duck',   label: 'Duck',    x: 11.4,  z: 4.4,  type: 'lost_pet', scale: 1.1 },
    { id: 'pet_dog',    kind: 'dog',    wordId: 'dog',    label: 'Puppy',   x: -4.2,  z: 7.2,  type: 'discover', scale: 1.08 },
    { id: 'pet_bird',   kind: 'bird',   wordId: 'bird',   label: 'Bird',    x: 7.2,   z: -2.2, type: 'npc', questId: 'can_fly', scale: 1.12 },
    { id: 'ani_cow',    kind: 'cow',    wordId: 'cow',    label: 'Cow',     x: 12.2,  z: -6.2, type: 'discover', scale: 1.15 },
    { id: 'ani_sheep',  kind: 'sheep',  wordId: 'sheep',  label: 'Sheep',   x: -12.6, z: -6.8, type: 'discover', scale: 1.15 },
    { id: 'pet_box',    kind: 'cat',    wordId: 'wooden_box', label: 'Wooden Box', x: -8.6, z: 3.4, type: 'hidden_alias', scale: 0 },
  ];
  for (const a of animals) {
    if (a.type === 'hidden_alias') continue;
    const ah = popup(...piecePet(a.kind), { x: a.x, z: a.z, yaw: a.x < 0 ? 0.16 : -0.16, scale: a.scale, solid: 0.9, sway: 0.25 });
    mark(a.x, a.z, 2.2);
    registerInteractable({
      id: a.id, wordId: a.wordId, type: a.type, label: a.label,
      x: a.x, z: a.z, handle: ah, questId: a.questId || (a.type === 'lost_pet' ? 'find_pets' : null), radius: 6.0,
    });
  }

  // 5. NPCs: Farmer Ali, Mina (Where is the cat?), Rooster Kuki (Listen & Find!)
  const aliPos = [-2.8, -5.2];
  const aliH = popup(...pieceFarmerAli(), { x: aliPos[0], z: aliPos[1], yaw: 0.18, scale: 1.18, solid: 0.6 });
  mark(aliPos[0], aliPos[1], 2.2);
  registerInteractable({
    id: 'npc_ali', wordId: 'red_barn', type: 'npc', label: 'Farmer Ali',
    x: aliPos[0], z: aliPos[1], handle: aliH, radius: 6.0,
  });

  const minaPos = [-4.6, 1.4];
  const minaH = popup(...pieceFriendMina(), { x: minaPos[0], z: minaPos[1], yaw: -0.25, scale: 1.15, solid: 0.6 });
  mark(minaPos[0], minaPos[1], 2.1);
  registerInteractable({
    id: 'npc_mina', wordId: 'wooden_box', type: 'npc', label: 'Mina',
    x: minaPos[0], z: minaPos[1], handle: minaH, questId: 'where_cat', radius: 6.2,
  });

  const kukiPos = [4.4, -5.4];
  const kukiH = popup(...piecePet('rooster'), { x: kukiPos[0], z: kukiPos[1], yaw: -0.22, scale: 1.16, solid: 0.6 });
  mark(kukiPos[0], kukiPos[1], 2.1);
  registerInteractable({
    id: 'npc_kuki', wordId: 'rooster', type: 'npc', label: 'Rooster Kuki',
    x: kukiPos[0], z: kukiPos[1], handle: kukiH, questId: 'listen_kuki', radius: 6.2,
  });

  // 6. White Picket Fences around the farm pasture!
  for (const [fx, fz, fy] of [
    [-12.2, -11.4, 0.08], [-7.6, -12.0, 0.04], [7.8, -12.0, -0.04], [12.4, -11.4, -0.08],
    [-16.8, -3.5, 1.5], [-16.6, 1.8, 1.46], [16.8, -3.5, -1.5],
  ]) {
    popup(...K.fence(), { x: fx, z: fz, yaw: fy, scale: 0.96 });
    mark(fx, fz, 2.4);
  }

  // 7. Finale Clover Arch (hidden until 3 quests finish!)
  const archH = popup(...pieceCloverArch(), { x: STAGE_SPOT[0], z: STAGE_SPOT[1] - 0.5, scale: 1.15, sway: 0.22 });
  FINALE_HINGES.push(archH);
  FINALE_HINGES.forEach((fh) => { fh.group.visible = false; });

  // 8. Hero Milo (Denim Overalls & Straw Hat!)
  const doll = buildMiloFarmDoll(H.paper);
  miloHero = popup(null, null, { node: doll, height: 3.1, x: HERO_AT[0], z: HERO_AT[1], sway: 0.14, scale: 1.25 });
  H.setHero(miloHero, { stride: doll.userData.stride });

  // 9. Distant Hills
  for (const [hx, hz] of [[-24, -29], [1, -31], [25, -28]]) {
    for (let k = 0; k < 3; k++) popup(...K.hill(k), { x: hx + (k - 1) * 0.9, z: hz + k * 1.4 });
    mark(hx, hz + 1.4, 5.8);
  }

  // 10. Stamp Bank Apple Trees & Clover Bushes
  const makeBank = (fn, n, cross = false, res = 0.7) =>
    Array.from({ length: n }, () => {
      const [pts, paint] = fn();
      return { pts, materials: H.printed(pts, paint, { res, cross }) };
    });
  const STAMPS = {
    farmTree: makeBank(K.farmTree, 3, true, 0.7),
    cloverBush: makeBank(K.cloverBush, 3, false, 0.72),
    tuft: makeBank(K.tuft, 3, false, 0.72),
  };
  const stamp = (kind, o = {}) => {
    const arr = STAMPS[kind];
    const v = arr[Math.floor(rnd() * arr.length)];
    return popup(v.pts, null, { materials: v.materials, ...o });
  };

  for (const [tx, tz] of [
    [-19.8, -10.0], [-15.8, -16.2], [16.5, -15.5], [20.8, -9.2],
    [21.2, 0.8], [19.2, 7.2], [-20.4, 4.8], [-21.5, -2.5],
  ]) {
    if (free(tx, tz, 1.4)) {
      stamp('farmTree', { x: tx, z: tz, cross: true, scale: 0.92 + rnd() * 0.24, sway: 0.7 });
      mark(tx, tz, 3.0);
    }
  }

  rnd = P2.rng(606);
  const placed = [];
  for (let gz = -24; gz <= 16; gz += 4.2) {
    for (let gx = -30; gx <= 30; gx += 4.2) {
      const x = gx + (rnd() - 0.5) * 2.0, z = gz + (rnd() - 0.5) * 2.0;
      const inFarm = Math.hypot(x / 18.2, (z + 1.8) / 11.8) < 1.0;
      if (inFarm || !H.inFrame(x, z, 0.1, 3) || !free(x, z, 1.1)) continue;
      if (placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.4)) continue;
      placed.push([x, z]);
      const kind = rnd() < 0.48 ? 'cloverBush' : 'tuft';
      clusterLayout(x, z, { n: 2, size: 3.6, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c) => {
        if (!free(c.x, c.z, 0.6)) return;
        stamp(kind, { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * 0.88, sway: 0.6 });
        if (kind === 'cloverBush') LIFE.flowers.push([c.x, c.z]);
      });
    }
  }

  for (const [sx, dz, s] of [[-1.02, 5.2, 1.72], [1.02, 6.0, 1.75]]) {
    const p = H.groundAt(sx, -1);
    if (!p) continue;
    stamp('farmTree', { x: p.x, z: p.z + dz, cross: true, scale: s, sway: 0.55 });
  }
}

buildWorld();

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 99, wind: [0.85, 0.3] });
life.fallers({ count: 32, cut: 'petal', colors: ['#faf2df', '#d8e3b8', C.hayGold, '#e8b6a2'], size: [0.16, 0.24], land: 6 });
life.flock({ size: 4, height: 4.1, colors: ['#faf4e6', '#ebe2cf'] });
life.flyers({ count: 6, colors: ['#fff6dc', C.hayGold, C.birdBlue, C.cream], anchors: LIFE.flowers.slice(0, 6), roam: 1.8 });
life.cloudShadows({ count: 3 });

const confetti = life.bursts({
  capacity: 96,
  cut: 'confetti',
  colors: [C.barnRed, C.hayGold, C.leafB, C.birdBlue, C.cream],
  size: [0.15, 0.25],
});
const spawnConfetti = (x, z, count = 16) => confetti.spawn([x, 1.8, z], { count, upBoost: 1.25 });

life.reset(H.target);
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));

const finaleSet = new Set(FINALE_HINGES);
function openFarm(open = true, includeFinale = false) {
  const list = includeFinale ? H.hinges : H.hinges.filter((h) => !finaleSet.has(h));
  const maxOrder = list.length ? Math.max(...list.map((h) => h.order)) : 0;
  for (const h of list) {
    const k = open ? h.order : maxOrder - h.order;
    const delay = open && h === miloHero ? 0 : (open ? Math.min(0.55, 0.04 + k * 0.032) : 0.04 + k * 0.025) + h.jit * 0.5;
    H.fold(h, open, delay);
  }
}

let stageUnfolded = false;
function unfoldCloverArch() {
  if (stageUnfolded) return;
  stageUnfolded = true;
  FINALE_HINGES.forEach((h, i) => {
    h.group.visible = true;
    h.reset(0);
    H.fold(h, true, 0.1 + i * 0.25);
  });
  spawnConfetti(STAGE_SPOT[0], STAGE_SPOT[1], 38);
}

H.cue(0.05, () => openFarm(true, stageUnfolded));
H.start();

initFarmGame({
  H,
  interactables: INTERACTABLES,
  clickMark,
  stageSpot: STAGE_SPOT,
  openFarm,
  unfoldCloverArch,
  isStageUnfolded: () => stageUnfolded,
  spawnConfetti,
});
