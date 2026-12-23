// Ceyling: Sunny Schoolyard — Main 3D Papercraft Scene
// Sunny elementary schoolyard pop-up diorama built on harness.js (untouched) + custom schoolyard pieces.
// MEB Grade 2 Units 1-3: Words · Friends · Classroom.

import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import {
  C,
  buildSchoolhouse,
  buildSchoolBus,
  buildMiloSchoolDoll,
  pieceTeacherAda,
  pieceFriendSam,
  pieceFriendToma,
  pieceSchoolBellParrot,
  buildSupplyCard,
  createSchoolyardFactories,
  pieceStarStage,
  buildClickMark,
} from './schoolyard-pieces.js';
import { initSchoolyardGame } from './game.js';

// ---- 1. Key Schoolyard Spots ----
const STAGE_SPOT = [1.0, 2.2];
const HERO_AT = [0.6, 8.2];

// ---- 2. Adaptive Quality Tier ----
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

// ---- 3. Papercraft Harness (autoOpen: false so taps control Milo & classroom discovery!) ----
const H = createHarness({
  ground: C.ground,
  stock: '#f7f1e3',
  view: { pitch: 46, dist: 58, target: [0.6, 1.5, -3.2], fov: 26, follow: [-5.5, -6.5] },
  bounds: { x0: -60, x1: 60, z0: -56, z1: 42 },
  light: {
    key: '#ffe9c4',
    keyIntensity: 2.95,
    keyDir: [-0.75, 0.95, 0.6],
    fill: '#ece6f2',
    fillIntensity: 0.88,
    sky: '#faf4e6',
    ground: '#bab592',
    skyIntensity: 0.44,
    leak: '#8f7a3e',
    softness: 0.25,
    maxPenumbra: 1.35,
    mapSize: isSoftGL ? 1024 : 2048,
  },
  lens: {
    haze: '#dfe3c8',
    hazeStart: 36,
    hazeEnd: 96,
    hazeAmount: 0.24,
    focusBand: 0.35,
    ramp: 0.3,
    maxBlur: isSoftGL ? 10 : 14,
    taps: isSoftGL ? 10 : 24,
    ao: isSoftGL ? 0 : 1.15,
    sharpen: isSoftGL ? 0 : 0.28,
    tint: [1.01, 1.0, 0.985],
    saturation: 0.96,
    greenDesat: 0.2,
    exposure: 0.86,
    contrast: 1.14,
    vignette: 0.025,
  },
  play: true,
  autoOpen: false,
  walkArea: { x0: -20, x1: 20, z0: -19, z1: 12 },
  camBox: { x0: -7, x1: 8, z0: -12, z1: 3 },
  subject: HERO_AT,
});

let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

// ---- 4. Print the Sunny Schoolyard Courtyard Sheet (sandstone plaza, brick paths, hopscotch!) ----
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, drifts }) => {
  // Warm sunny grass border around the courtyard
  washes([C.washGrass, C.washGrass, C.washSun, C.washSun, '#d4d9b5']);

  // Central sandstone schoolyard courtyard (big rounded torn cardstock sheet!)
  const yardPts = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    const w = 1 + 0.025 * Math.sin(a * 4) + 0.02 * Math.cos(a * 7);
    return [Math.cos(a) * 18.8 * w, -2.5 + Math.sin(a) * 12.6 * w];
  });
  torn(yardPts, C.courtyard, 'rgba(255,250,236,0.68)');

  // Slightly darker inner play circle in the courtyard
  const innerCircle = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    return [STAGE_SPOT[0] + Math.cos(a) * 5.2, STAGE_SPOT[1] + Math.sin(a) * 3.8];
  });
  torn(innerCircle, C.courtyardDark, 'rgba(255,250,236,0.45)');

  // Dashed celebration ring for the Paper Star Stage finale!
  g.save();
  g.strokeStyle = P2.rgba(C.flagRed, 0.45);
  g.lineWidth = 0.16 * ppu;
  g.setLineDash([0.55 * ppu, 0.42 * ppu]);
  g.beginPath();
  g.ellipse(X(STAGE_SPOT[0]), Z(STAGE_SPOT[1]), 3.3 * ppu, 2.3 * ppu, 0, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);
  g.restore();

  // Warm brick driveway along the south-west edge where the Yellow School Bus parks!
  const busRoadPts = [
    [-28, 8.8], [2, 10.6], [28, 12.0], [28, 15.8], [2, 14.4], [-28, 12.6],
  ];
  torn(busRoadPts, '#cbbba0', 'rgba(255,250,236,0.35)');
  // Cream painted road dashes
  g.save();
  g.strokeStyle = P2.rgba(C.cream, 0.72);
  g.lineWidth = 0.18 * ppu;
  g.setLineDash([1.1 * ppu, 0.9 * ppu]);
  g.beginPath();
  g.moveTo(X(-26), Z(10.7));
  g.lineTo(X(26), Z(13.8));
  g.stroke();
  g.setLineDash([]);
  g.restore();

  // Main brick walkway from Milo's entrance straight up to the Schoolhouse double doors
  torn([[-1.8, 10.6], [2.2, 10.6], [2.2, -9.8], [-1.8, -9.8]], C.brickPath, 'rgba(255,250,236,0.45)');
  // Soft flagstone seams on the walkway
  g.save();
  g.strokeStyle = P2.rgba(C.brickEdge, 0.32);
  g.lineWidth = 0.08 * ppu;
  for (let z = -9; z <= 10; z += 1.5) {
    g.beginPath();
    g.moveTo(X(-1.6), Z(z));
    g.lineTo(X(2.0), Z(z));
    g.stroke();
  }
  g.restore();

  // Lush green soccer pitch pad on the east side!
  torn([[7.8, -8.5], [18.8, -8.5], [18.8, 2.2], [7.8, 2.2]], '#9dbd7e', 'rgba(255,250,236,0.45)');
  g.save();
  g.strokeStyle = P2.rgba(C.cream, 0.75);
  g.lineWidth = 0.14 * ppu;
  g.strokeRect(X(8.6), Z(-7.6), (18.0 - 8.6) * ppu, (1.4 - -7.6) * ppu);
  g.beginPath();
  g.arc(X(13.3), Z(-3.1), 1.8 * ppu, 0, Math.PI * 2);
  g.stroke();
  g.restore();

  // Hand-drawn chalk Hopscotch Court (1-7) right in front of the Art Pavilion!
  const hx = -6.2, hz = 3.2, sq = 1.05;
  const cells = [
    [0, 0, '1'], [0, -1, '2'], [-0.52, -2, '3'], [0.52, -2, '4'],
    [0, -3, '5'], [-0.52, -4, '6'], [0.52, -4, '7'],
  ];
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `700 ${Math.round(sq * 0.56 * ppu)}px Georgia, serif`;
  for (const [ox, oz, num] of cells) {
    const cx = X(hx + ox * sq), cz = Z(hz + oz * sq);
    g.fillStyle = P2.rgba(C.cream, 0.45);
    g.fillRect(cx - (sq * 0.45) * ppu, cz - (sq * 0.45) * ppu, sq * 0.9 * ppu, sq * 0.9 * ppu);
    g.strokeStyle = P2.rgba(C.ink, 0.46);
    g.lineWidth = 0.08 * ppu;
    g.strokeRect(cx - (sq * 0.45) * ppu, cz - (sq * 0.45) * ppu, sq * 0.9 * ppu, sq * 0.9 * ppu);
    g.fillStyle = P2.rgba(C.flagRed, 0.72);
    g.fillText(num, cx, cz + 0.02 * ppu);
  }
  g.restore();

  // Outer grass tufts & sunny daisies
  drifts((x, y) => {
    const wx = (x / ppu) + H.bounds.x0;
    const wz = (y / ppu) + H.bounds.z0;
    if (Math.abs(wx) < 17 && wz > -12 && wz < 8.5) return; // keep courtyard clean!
    if (rnd() < 0.72) {
      g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#6d8a50' : '#8da562', 0.7);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5);
      g.stroke();
    } else {
      g.fillStyle = rnd() < 0.6 ? '#faf3e3' : '#e6bd56';
      for (let q = 0; q < 5; q++) {
        const t = (q / 5) * 6.283;
        g.beginPath();
        g.arc(x + Math.cos(t) * 2.0, y + Math.sin(t) * 2.0, 1.45, 0, 7);
        g.fill();
      }
      g.fillStyle = '#d99a3a';
      g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill();
    }
  });
}, { ppu: 14 });

// ---- 5. Placement Helpers & Registries ----
let rnd = P2.rng(602);
const K = createSchoolyardFactories(rnd);

const keepOut = [];
const mark = (x, z, r) => keepOut.push([x, z, r]);
const free = (x, z, m = 0) =>
  keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);

const LIFE = { flowers: [], creatures: [] };
const INTERACTABLES = [];
const FINALE_HINGES = [];

function registerInteractable({ id, wordId, type = 'discover', label, x, z, handle, questId = null, radius = 6.2 }) {
  const item = { id, wordId, type, label, x, z, handle, questId, radius, collected: false, bounceT: 0 };
  handle.group.userData.interactable = item;
  handle.group.traverse((o) => { o.userData.interactable = item; });
  INTERACTABLES.push(item);
  return item;
}

// ---- 6. Build the Sunny Schoolyard World ----
let miloHero = null;
const clickMark = buildClickMark();
H.scene.add(clickMark);

function buildWorld() {
  mark(STAGE_SPOT[0], STAGE_SPOT[1], 4.2);
  mark(HERO_AT[0], HERO_AT[1], 2.5);

  // 6A. Main Schoolhouse (North-Center anchor landmark!)
  const schoolPos = [0.2, -11.4];
  const schoolNode = buildSchoolhouse({
    paper: H.paper, seed: 101, print: H.cardOpts(schoolPos[0], schoolPos[1]),
  });
  const schoolH = popup(null, null, {
    node: schoolNode, height: 7.6, x: schoolPos[0], z: schoolPos[1], yaw: 0.0, solid: 4.5,
  });
  H.glowing(schoolH.group);
  mark(schoolPos[0], schoolPos[1], 6.4);
  registerInteractable({
    id: 'schoolhouse', wordId: 'schoolhouse', type: 'discover', label: 'The School',
    x: schoolPos[0], z: schoolPos[1], handle: schoolH, radius: 10.5,
  });

  // 6B. Yellow School Bus (South-West along the school road!)
  const busPos = [-12.6, 8.6];
  const busNode = buildSchoolBus(H.paper, 140);
  const busH = popup(null, null, {
    node: busNode, height: 3.0, x: busPos[0], z: busPos[1], yaw: 0.08, solid: 2.8,
  });
  mark(busPos[0], busPos[1], 4.2);
  registerInteractable({
    id: 'school_bus', wordId: 'school_bus', type: 'discover', label: 'Yellow School Bus',
    x: busPos[0], z: busPos[1], handle: busH, radius: 8.5,
  });

  // 6C. Art & Classroom Pavilion (North-West: Chalkboard, Desk, School Bag)
  const boardPos = [-10.8, -6.4];
  const boardH = popup(...K.chalkboard(), { x: boardPos[0], z: boardPos[1], yaw: 0.28, scale: 1.25, solid: 1.6 });
  mark(boardPos[0], boardPos[1], 3.2);
  registerInteractable({
    id: 'chalkboard', wordId: 'chalkboard', type: 'discover', label: 'Chalkboard',
    x: boardPos[0], z: boardPos[1], handle: boardH, radius: 7.4,
  });

  const deskPos = [-10.2, -2.8];
  const deskH = popup(...K.schoolDesk(), { x: deskPos[0], z: deskPos[1], yaw: 0.25, scale: 1.15, solid: 1.1 });
  mark(deskPos[0], deskPos[1], 2.4);
  registerInteractable({
    id: 'school_desk', wordId: 'school_desk', type: 'discover', label: 'Wooden Desk',
    x: deskPos[0], z: deskPos[1], handle: deskH, radius: 6.4,
  });

  const bagPos = [-14.2, -2.0];
  const bagH = popup(...K.schoolBag(), { x: bagPos[0], z: bagPos[1], yaw: 0.35, scale: 1.05, solid: 0.7 });
  mark(bagPos[0], bagPos[1], 1.8);
  registerInteractable({
    id: 'school_bag', wordId: 'school_bag', type: 'discover', label: 'School Bag',
    x: bagPos[0], z: bagPos[1], handle: bagH, radius: 6.0,
  });

  // 6D. Flagpole & School Bell Stand with Pipi the Parrot (Center Courtyard!)
  const flagPos = [5.2, -6.2];
  const flagH = popup(...K.flagpole(), { x: flagPos[0], z: flagPos[1], yaw: -0.18, scale: 1.18, sway: 0.28, solid: 0.7 });
  mark(flagPos[0], flagPos[1], 2.1);
  registerInteractable({
    id: 'flagpole', wordId: 'flagpole', type: 'discover', label: 'School Flag',
    x: flagPos[0], z: flagPos[1], handle: flagH, radius: 6.8,
  });

  const parrotPos = [-3.2, -3.2];
  const parrotH = popup(...pieceSchoolBellParrot(), { x: parrotPos[0], z: parrotPos[1], yaw: 0.16, scale: 1.16, solid: 0.9 });
  mark(parrotPos[0], parrotPos[1], 2.2);
  registerInteractable({
    id: 'npc_parrot', wordId: 'parrot', type: 'npc', label: 'Pipi the Parrot',
    x: parrotPos[0], z: parrotPos[1], handle: parrotH, questId: 'listen_parrot', radius: 6.6,
  });

  // 6E. East Soccer Pitch & Play Corner
  const goalPos = [14.2, -5.8];
  const goalH = popup(...K.soccerGoal(), { x: goalPos[0], z: goalPos[1], yaw: -0.25, scale: 1.18, solid: 1.9 });
  mark(goalPos[0], goalPos[1], 3.4);
  registerInteractable({
    id: 'soccer_goal', wordId: 'soccer_goal', type: 'discover', label: 'Soccer Goal',
    x: goalPos[0], z: goalPos[1], handle: goalH, radius: 7.8,
  });

  const slidePos = [-14.2, 2.8];
  const slideH = popup(...K.slide(), { x: slidePos[0], z: slidePos[1], yaw: 0.28, scale: 1.15, solid: 1.6 });
  mark(slidePos[0], slidePos[1], 3.0);
  registerInteractable({
    id: 'slide', wordId: 'slide', type: 'discover', label: 'Blue Slide',
    x: slidePos[0], z: slidePos[1], handle: slideH, radius: 7.2,
  });

  // Schoolyard Benches
  for (const [bx, bz, byaw] of [[7.8, 4.4, -0.35], [-7.4, -8.8, 0.32]]) {
    popup(...K.schoolBench(), { x: bx, z: bz, yaw: byaw, scale: 1.12, solid: 0.9 });
    mark(bx, bz, 2.2);
  }

  // 6F. Interactive NPCs (Ms. Ada, Sam, Toma)
  const adaPos = [0.2, -5.8];
  const adaH = popup(...pieceTeacherAda(), { x: adaPos[0], z: adaPos[1], yaw: 0.0, scale: 1.18, solid: 0.65 });
  mark(adaPos[0], adaPos[1], 2.1);
  registerInteractable({
    id: 'npc_ada', wordId: 'school_bell', type: 'npc', label: 'Ms. Ada',
    x: adaPos[0], z: adaPos[1], handle: adaH, questId: 'teacher_bag', radius: 6.4,
  });

  const samPos = [-5.8, 5.2];
  const samH = popup(...pieceFriendSam(), { x: samPos[0], z: samPos[1], yaw: 0.3, scale: 1.12, solid: 0.6 });
  mark(samPos[0], samPos[1], 2.0);
  registerInteractable({
    id: 'npc_sam', wordId: 'school_desk', type: 'npc', label: 'Sam',
    x: samPos[0], z: samPos[1], handle: samH, questId: 'friend_hello', radius: 6.2,
  });

  const tomaPos = [11.6, -1.6];
  const tomaH = popup(...pieceFriendToma(), { x: tomaPos[0], z: tomaPos[1], yaw: -0.35, scale: 1.12, solid: 0.6 });
  mark(tomaPos[0], tomaPos[1], 2.0);
  registerInteractable({
    id: 'npc_toma', wordId: 'soccer_goal', type: 'npc', label: 'Toma',
    x: tomaPos[0], z: tomaPos[1], handle: tomaH, questId: 'command_window', radius: 6.2,
  });

  // 6G. 3 Classroom Supply Collectibles on Pale Glue Tabs!
  const supplies = [
    { id: 'item_pencil', kind: 'pencil', wordId: 'yellow_pencil', label: 'Yellow Pencil', x: -7.8, z: -4.2, seed: 501 },
    { id: 'item_book',   kind: 'book',   wordId: 'red_book',      label: 'Red Book',      x: 6.8,  z: 2.8,  seed: 511 },
    { id: 'item_ruler',  kind: 'ruler',  wordId: 'blue_ruler',    label: 'Blue Ruler',    x: 4.0,  z: -8.6, seed: 521 },
  ];
  for (const s of supplies) {
    const node = buildSupplyCard(s.kind, H.paper, s.seed);
    const sh = popup(null, null, { node, height: 1.6, x: s.x, z: s.z, yaw: 0.08, level: true });
    mark(s.x, s.z, 1.8);
    registerInteractable({
      id: s.id, wordId: s.wordId, type: 'collectible', label: s.label,
      x: s.x, z: s.z, handle: sh, questId: 'teacher_bag', radius: 5.5,
    });
  }

  // 6H. Grand Finale Paper Star Stage Arch (hidden until 3 quests finish!)
  const stageH = popup(...pieceStarStage(), {
    x: STAGE_SPOT[0], z: STAGE_SPOT[1] - 0.5, yaw: 0.0, scale: 1.15, sway: 0.25,
  });
  FINALE_HINGES.push(stageH);
  FINALE_HINGES.forEach((fh) => { fh.group.visible = false; });

  // 6I. Schoolyard Fences along the northern and western perimeter
  for (const [fx, fz, fyaw] of [[-12, -13.5, 0.15], [-6.8, -14.2, 0.05], [7.2, -14.2, -0.05], [12.4, -13.5, -0.15], [-19.2, -4.5, 1.48], [-19.4, 1.2, 1.52]]) {
    popup(...K.fence(), { x: fx, z: fz, yaw: fyaw, scale: 0.95 });
    mark(fx, fz, 2.3);
  }

  // Distant rolling hills along the top horizon
  for (const [hx, hz] of [[-24, -30], [2, -31], [26, -29]]) {
    for (let k = 0; k < 3; k++) {
      popup(...K.hill(k), { x: hx + (k - 1) * 0.9, z: hz + k * 1.4 });
    }
    mark(hx, hz + 1.4, 5.8);
  }

  // 6J. Hero Milo with Blue School Tunic & Coral Backpack!
  const doll = buildMiloSchoolDoll(H.paper);
  miloHero = popup(null, null, { node: doll, height: 3.1, x: HERO_AT[0], z: HERO_AT[1], sway: 0.15, scale: 1.25 });
  H.setHero(miloHero, { stride: doll.userData.stride });

  // 6K. Featured Plane Tree (interactive discovery!) + Stamp Bank Perimeter Greenery
  const bigTreePos = [15.4, 4.6];
  const bigTreeH = popup(...K.planeTree(), { x: bigTreePos[0], z: bigTreePos[1], cross: true, scale: 1.25, sway: 0.7, solid: 1.1 });
  mark(bigTreePos[0], bigTreePos[1], 3.2);
  registerInteractable({
    id: 'plane_tree', wordId: 'plane_tree', type: 'discover', label: 'Big Plane Tree',
    x: bigTreePos[0], z: bigTreePos[1], handle: bigTreeH, radius: 7.2,
  });

  const makeBank = (fn, n, cross = false, res = 0.7) =>
    Array.from({ length: n }, () => {
      const [pts, paint] = fn();
      return { pts, materials: H.printed(pts, paint, { res, cross }) };
    });
  const STAMPS = {
    planeTree: makeBank(K.planeTree, 3, true, 0.7),
    flowerBush: makeBank(K.flowerBush, 3, false, 0.72),
    tuft: makeBank(K.tuft, 3, false, 0.72),
  };
  const stamp = (kind, o = {}) => {
    const arr = STAMPS[kind];
    const v = arr[Math.floor(rnd() * arr.length)];
    return popup(v.pts, null, { materials: v.materials, ...o });
  };

  // Ring of welcoming shade plane trees & flower bushes framing the courtyard
  const perimeterTrees = [
    [-20.5, -11.5], [-16.5, -16.8], [16.8, -16.2], [21.6, -10.8],
    [22.4, -2.5], [20.2, 6.2], [-21.5, 5.8], [-22.4, -1.8],
    [8.2, -19.2], [-8.4, -19.0],
  ];
  for (const [tx, tz] of perimeterTrees) {
    if (free(tx, tz, 1.5)) {
      stamp('planeTree', { x: tx, z: tz, cross: true, scale: 0.92 + rnd() * 0.25, sway: 0.7 });
      mark(tx, tz, 3.0);
    }
  }

  rnd = P2.rng(808);
  const placed = [];
  for (let gz = -26; gz <= 16; gz += 4.2) {
    for (let gx = -32; gx <= 32; gx += 4.2) {
      const x = gx + (rnd() - 0.5) * 2.2, z = gz + (rnd() - 0.5) * 2.2;
      // Keep the sunny schoolyard courtyard wide open for playing & reading!
      const inYard = Math.hypot(x / 18.2, (z + 2.2) / 11.8) < 1.0;
      const inRoad = z > 7.5 && z < 15.2;
      if (inYard || inRoad || !H.inFrame(x, z, 0.1, 3) || !free(x, z, 1.2)) continue;
      if (placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.4)) continue;
      placed.push([x, z]);
      const kind = rnd() < 0.45 ? 'flowerBush' : 'tuft';
      clusterLayout(x, z, { n: 2, size: 3.8, seed: Math.round(x * 11 + z * 5) & 1023 }).forEach((c) => {
        if (!free(c.x, c.z, 0.6)) return;
        stamp(kind, { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * 0.88, sway: 0.6 });
        if (kind === 'flowerBush') LIFE.flowers.push([c.x, c.z]);
      });
    }
  }

  // Framing foreground leaves at bottom corners for tilt-shift miniature charm
  for (const [sx, dz, s, kind] of [[-1.02, 5.2, 1.75, 'planeTree'], [1.02, 6.2, 1.8, 'planeTree']]) {
    const p = H.groundAt(sx, -1);
    if (!p) continue;
    stamp(kind, { x: p.x, z: p.z + dz, cross: true, scale: s, sway: 0.55 });
  }
}

buildWorld();

// ---- 7. Living Schoolyard World ----
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 77, wind: [0.85, 0.34] });
life.fallers({ count: 32, cut: 'petal', colors: ['#faf2df', '#f0d890', '#d8e3b8', '#e6b8a2'], size: [0.16, 0.25], land: 6 });
life.flock({ size: 4, height: 4.0, colors: ['#faf4e6', '#ebe2cf'] });
life.flyers({ count: 6, colors: ['#fff6dc', '#f5c74c', '#e68c82', '#7cb7d4'], anchors: LIFE.flowers.slice(0, 6), roam: 1.6 });
life.cloudShadows({ count: 3 });

const confetti = life.bursts({
  capacity: 96,
  cut: 'confetti',
  colors: [C.busYellow, C.flagRed, C.slideBlue, C.cream, C.leafB],
  size: [0.15, 0.25],
});
const spawnConfetti = (x, z, count = 16) => confetti.spawn([x, 1.8, z], { count, upBoost: 1.25 });

life.reset(H.target);
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));

// ---- 8. Open Schoolyard on Hinges (keep Finale Star Arch folded until quests finish!) ----
const finaleSet = new Set(FINALE_HINGES);
function openSchoolyard(open = true, includeFinale = false) {
  const list = includeFinale ? H.hinges : H.hinges.filter((h) => !finaleSet.has(h));
  const maxOrder = list.length ? Math.max(...list.map((h) => h.order)) : 0;
  for (const h of list) {
    const k = open ? h.order : maxOrder - h.order;
    const delay = open && h === miloHero ? 0 : (open ? Math.min(0.55, 0.04 + k * 0.032) : 0.04 + k * 0.025) + h.jit * 0.5;
    H.fold(h, open, delay);
  }
}

let stageUnfolded = false;
function unfoldStarStage() {
  if (stageUnfolded) return;
  stageUnfolded = true;
  FINALE_HINGES.forEach((h, i) => {
    h.group.visible = true;
    h.reset(0);
    H.fold(h, true, 0.1 + i * 0.25);
  });
  spawnConfetti(STAGE_SPOT[0], STAGE_SPOT[1], 38);
}

H.cue(0.05, () => openSchoolyard(true, stageUnfolded));
H.start();

// ---- 9. Wire Interactive English Schoolyard Engine ----
initSchoolyardGame({
  H,
  miloHero,
  interactables: INTERACTABLES,
  clickMark,
  stageSpot: STAGE_SPOT,
  openSchoolyard,
  unfoldStarStage,
  isStageUnfolded: () => stageUnfolded,
  spawnConfetti,
});
