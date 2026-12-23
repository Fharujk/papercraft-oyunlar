// Ceyling: Milo's Paper Village — Main 3D Papercraft Scene
// Sunny spring storybook diorama built on harness.js (kept untouched) + custom spring pieces.

import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import {
  C,
  buildVillageHouse,
  buildVillageBridge,
  buildMiloDoll,
  piecePipCat,
  pieceBellaBaker,
  pieceOttoGardener,
  buildCollectibleCard,
  createPieceFactories,
  buildBushStack,
  piecePicnicTable,
  piecePicnicBunting,
  piecePicnicBasket,
  buildClickMark,
} from './village-pieces.js';
import { initVillageGame } from './game.js';

// ---- 1. Winding Village Geography (Brook + Main Lane + Orchard Path) ----
// Brook runs diagonally down-left; lane winds from bottom-right, crosses brook once at bridge, goes to Bakery
const brookX = (z) => -11.5 - z * 0.42 + Math.sin(z * 0.16 + 0.5) * 1.9 + Math.sin(z * 0.26 + 1.4) * 1.1;
const pathX = (z) => 3.5 + z * 0.65 + Math.sin(z * 0.15 + 0.8) * 2.1 + Math.sin(z * 0.24) * 1.5;

// Find exact brook-lane crossing for the built wooden bridge
let BRIDGE_Z = -10;
for (let z = -30; z < 10; z += 0.05) {
  if (Math.sign(pathX(z) - brookX(z)) !== Math.sign(pathX(z + 0.05) - brookX(z + 0.05))) {
    BRIDGE_Z = z;
    break;
  }
}
const BRIDGE_X = brookX(BRIDGE_Z);

// Secondary orchard footpath branching east from the main lane toward Otto's Apple Orchard
const orchardPath = P2.pathLine([
  [pathX(-4.5), -4.5],
  [5.5, -7.2],
  [9.4, -10.2],
  [12.2, -13.6],
  [8.0, -16.2],
], { step: 0.45 });

// Bakery footpath connecting bridge west exit down to Bella's Bakery plaza
const bakeryPath = P2.pathLine([
  [pathX(BRIDGE_Z - 2.6), BRIDGE_Z - 2.6],
  [brookX(-8.5) - 4.8, -8.5],
  [brookX(-5.2) - 5.2, -5.2],
  [brookX(-2.8) - 4.2, -2.8],
], { step: 0.45 });

const PICNIC_SPOT = [1.8, 3.0];
const HERO_AT = [pathX(5.2), 5.2];

// ---- 2. Adaptive Quality Tier (full crisp tier on GPUs; lighter tier on software/low-end renderers) ----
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

// ---- 3. Create Papercraft Harness (autoOpen: false so canvas clicks control Milo & discovery!) ----
const H = createHarness({
  ground: C.ground,
  stock: '#f7f1e3',
  view: { pitch: 47, dist: 62, target: [1.5, 1.5, -4.5], fov: 26, follow: [-5.5, -6.5] },
  bounds: { x0: -62, x1: 62, z0: -60, z1: 42 },
  light: {
    key: '#ffe5be',
    keyIntensity: 2.95,
    keyDir: [-0.8, 0.95, 0.55],
    fill: '#eae5f0',
    fillIntensity: 0.88,
    sky: '#f8f3e6',
    ground: '#b3b08e',
    skyIntensity: 0.44,
    leak: '#8f7a3e',
    softness: 0.26,
    maxPenumbra: 1.35,
    mapSize: isSoftGL ? 1024 : 2048,
  },
  lens: {
    haze: '#d8dfc4',
    hazeStart: 36,
    hazeEnd: 96,
    hazeAmount: 0.26,
    focusBand: 0.34,
    ramp: 0.3,
    maxBlur: isSoftGL ? 10 : 14,
    taps: isSoftGL ? 10 : 24,
    ao: isSoftGL ? 0 : 1.2,
    sharpen: isSoftGL ? 0 : 0.3,
    tint: [1.01, 1.0, 0.985],
    saturation: 0.96,
    greenDesat: 0.22,
    exposure: 0.85,
    contrast: 1.15,
    vignette: 0.025,
  },
  play: true,
  autoOpen: false, // we open initial village hinges via H.cue while keeping finale picnic folded!
  walkArea: { x0: -19, x1: 20, z0: -22.5, z1: 11 },
  camBox: { x0: -7, x1: 9, z0: -13, z1: 2 },
  subject: HERO_AT,
});

const { walk, flags } = H;
let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

// ---- 3. Print the Spring Village Ground Sheet ----
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, bandOf, line, drifts }) => {
  // Soft pale spring meadow washes
  washes([C.washSage, C.washSage, C.washClover, C.washClover, '#cdd6ab']);

  // Sunny clover picnic clearing beside the lane (torn circular patch)
  const clearingPts = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const w = 1 + 0.08 * Math.sin(a * 3 + 0.5) + 0.05 * Math.cos(a * 5);
    return [PICNIC_SPOT[0] + Math.cos(a) * 4.4 * w, PICNIC_SPOT[1] + Math.sin(a) * 3.5 * w];
  });
  torn(clearingPts, C.clearing, 'rgba(255,250,236,0.75)');

  // Painted picnic blanket ring waiting in the clearing (invites curiosity!)
  g.save();
  g.strokeStyle = P2.rgba(C.awningRed, 0.42);
  g.lineWidth = 0.16 * ppu;
  g.setLineDash([0.55 * ppu, 0.42 * ppu]);
  g.beginPath();
  g.ellipse(X(PICNIC_SPOT[0]), Z(PICNIC_SPOT[1] - 0.5), 2.8 * ppu, 2.0 * ppu, 0, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);
  g.restore();

  // Spring brook: pale torn bank, sky-teal water, deep center, sparkling foam ripples
  torn(band(brookX, (z) => 3.05 + Math.sin(z * 0.35) * 0.16), '#f2ead2');
  torn(band(brookX, (z) => 2.48 + Math.sin(z * 0.28 + 1) * 0.18), C.brook, 'rgba(250,245,232,0.4)');
  ribbon(brookX, 2.2, P2.rgba(C.brookDeep, 0.5), undefined, undefined, 0.35);
  for (let k = 0, n = Math.round(2.5 * (H.bounds.z1 - H.bounds.z0)); k < n; k++) {
    const z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0);
    const x = brookX(z) + (rnd() - 0.5) * 3.5;
    const l = (0.55 + rnd() * 1.0) * ppu;
    const pale = k % 3 !== 0;
    g.strokeStyle = pale ? P2.rgba(C.foam, 0.85) : P2.rgba(C.brookDeep, 0.65);
    g.lineWidth = (pale ? 0.11 : 0.08) * ppu;
    g.beginPath();
    g.moveTo(X(x) - l / 2, Z(z));
    g.quadraticCurveTo(X(x), Z(z) - 0.11 * ppu, X(x) + l / 2, Z(z));
    g.stroke();
  }

  // Main village lane (torn cream paper strip + soft grass fringe + pebble grit)
  torn(band(pathX, (z) => 1.35 + Math.sin(z * 0.45) * 0.12), C.path);
  ribbon(pathX, 0.72, P2.rgba('#fbf3e2', 0.5), undefined, undefined, 0.18);
  for (const sd of [-1, 1]) {
    ribbon((z) => pathX(z) + sd * 1.56, 0.34, P2.rgba(C.pathEdge, 0.26), undefined, undefined, 0.14);
  }
  for (let k = 0, n = Math.round(18 * (H.bounds.z1 - H.bounds.z0)); k < n; k++) {
    const z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0);
    const x = pathX(z) + (rnd() - 0.5) * 2.2;
    const r = (0.045 + rnd() * 0.055) * ppu;
    g.fillStyle = rnd() < 0.58 ? P2.rgba(P2.shade(C.path, -0.28), 0.5) : P2.rgba('#fff9eb', 0.7);
    g.beginPath();
    g.ellipse(X(x), Z(z), r * 1.3, r, rnd() * 3, 0, 7);
    g.fill();
  }

  // Secondary orchard & bakery footpaths (curved polylines)
  torn(bandOf(orchardPath.pts, 1.08), C.path);
  line(orchardPath.pts, 0.52, P2.rgba('#fbf3e2', 0.45));
  torn(bandOf(bakeryPath.pts, 1.05), C.path);
  line(bakeryPath.pts, 0.5, P2.rgba('#fbf3e2', 0.45));

  // Bakery stone plaza pad across the bridge (sunny west bank, clearly visible in overview)
  const plazaCenter = [brookX(-5.2) - 5.8, -5.2];
  const plazaPts = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const w = 1 + 0.06 * Math.sin(a * 4);
    return [plazaCenter[0] + Math.cos(a) * 5.2 * w, plazaCenter[1] + Math.sin(a) * 4.2 * w];
  });
  torn(plazaPts, '#eadfc8', 'rgba(255,250,236,0.65)');

  // Clustered spring meadow grass ticks & tiny daisies
  drifts((x, y) => {
    if (rnd() < 0.68) {
      g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#6d8a50' : '#8da562', 0.72);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5);
      g.stroke();
    } else {
      g.fillStyle = rnd() < 0.65 ? '#faf3e3' : '#e6bd56';
      for (let q = 0; q < 5; q++) {
        const t = (q / 5) * 6.283;
        g.beginPath();
        g.arc(x + Math.cos(t) * 2.1, y + Math.sin(t) * 2.1, 1.55, 0, 7);
        g.fill();
      }
      g.fillStyle = '#d99a3a';
      g.beginPath();
      g.arc(x, y, 1.2, 0, 7);
      g.fill();
    }
  });
}, { ppu: 15 });

// ---- 4. Placement Helpers & World Registries ----
let rnd = P2.rng(305);
const K = createPieceFactories(rnd);

const brookDist = (x, z) => {
  let d = 1e9;
  for (let s = -6; s <= 6; s += 0.25) d = Math.min(d, Math.hypot(x - brookX(z + s), s));
  return d;
};
const pathDist = (x, z) => {
  let d = 1e9;
  for (let s = -5; s <= 5; s += 0.25) d = Math.min(d, Math.hypot(x - pathX(z + s), s));
  return Math.min(d, orchardPath.dist(x, z), bakeryPath.dist(x, z));
};

const keepOut = [];
const mark = (x, z, r) => keepOut.push([x, z, r]);
const free = (x, z, m = 0) =>
  brookDist(x, z) > 3.2 + m &&
  pathDist(x, z) > 1.9 + m &&
  keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);

const LIFE = { chimneys: [], flowers: [], floaters: [], creatures: [] };
const INTERACTABLES = [];
const FINALE_HINGES = [];

function registerInteractable({ id, wordId, type = 'discover', label, x, z, handle, questId = null, radius = 6.2 }) {
  const item = { id, wordId, type, label, x, z, handle, questId, radius, collected: false, bounceT: 0 };
  handle.group.userData.interactable = item;
  handle.group.traverse((o) => { o.userData.interactable = item; });
  INTERACTABLES.push(item);
  return item;
}

// ---- 5. Build the Village Landmarks, NPCs, Collectibles & Fill ----
let miloHero = null;
let bridgeRoute = null;
const clickMark = buildClickMark();
H.scene.add(clickMark);

function buildWorld() {
  // Keep picnic clearing open for the finale!
  mark(PICNIC_SPOT[0], PICNIC_SPOT[1], 4.6);
  mark(HERO_AT[0], HERO_AT[1], 2.6);

  // 5A. Built Walkable Bridge over the Brook
  const dxp = pathX(BRIDGE_Z + 0.5) - pathX(BRIDGE_Z - 0.5);
  const dxb = brookX(BRIDGE_Z + 0.5) - brookX(BRIDGE_Z - 0.5);
  const yawB = Math.atan2(dxp, 1);
  const crossSin = Math.abs(Math.sin(yawB - Math.atan2(dxb, 1)));
  const bridgeSpan = Math.min(13.5, (2 * 3.1) / Math.max(0.45, crossSin) + 1.8);

  const bridgeNode = buildVillageBridge({
    span: bridgeSpan, width: 3.3, paper: H.paper, seed: 91, print: H.cardOpts(BRIDGE_X, BRIDGE_Z),
  });
  bridgeNode.name = 'wooden-bridge';
  const bridgeH = popup(null, null, {
    node: bridgeNode, height: 3.8, x: BRIDGE_X, z: BRIDGE_Z, yaw: yawB, self: true,
  });
  walk.add(bridgeNode);
  mark(BRIDGE_X, BRIDGE_Z, bridgeSpan / 2 + 1.4);
  H.spots.bridge = [BRIDGE_X, BRIDGE_Z, yawB, bridgeSpan];
  const dirX = Math.sin(yawB), dirZ = Math.cos(yawB), reach = bridgeSpan * 0.5 + 1.5;
  bridgeRoute = {
    east: [BRIDGE_X + dirX * reach, BRIDGE_Z + dirZ * reach],
    mid: [BRIDGE_X, BRIDGE_Z],
    west: [BRIDGE_X - dirX * reach, BRIDGE_Z - dirZ * reach],
    westBank: [brookX(-10.5) - 5.2, -10.5],
  };
  registerInteractable({
    id: 'bridge', wordId: 'wooden_bridge', type: 'discover', label: 'Wooden Bridge',
    x: BRIDGE_X, z: BRIDGE_Z, handle: bridgeH, radius: 7.5,
  });

  // Brook blocks walking everywhere except on the bridge deck!
  walk.block((x, z) => brookDist(x, z) < 2.55);

  // 5B. Three Storybook Cottages (Bakery, Yellow Cottage, Garden House)
  // Bakery (west of brook, striped red awning, prominently visible below the top-left HUD!)
  const bakeryPos = [brookX(-6.0) - 6.6, -6.0];
  const bakeryNode = buildVillageHouse({
    w: 5.5, d: 4.1, wallH: 3.6, roofH: 2.5,
    wall: C.plaster, roof: C.roofRed, door: C.doorBlue,
    bakery: true, paper: H.paper, seed: 71, print: H.cardOpts(bakeryPos[0], bakeryPos[1]),
  });
  const bakeryH = popup(null, null, {
    node: bakeryNode, height: 6.1, x: bakeryPos[0], z: bakeryPos[1], yaw: 0.42, solid: 3.3,
  });
  if (bakeryNode.userData.chimneyTop) LIFE.chimneys.push(bakeryNode.userData.chimneyTop);
  H.glowing(bakeryH.group);
  H.lamp(bakeryPos[0] + 1.4, 2.2, bakeryPos[1] + 2.4, 1, 11);
  mark(bakeryPos[0], bakeryPos[1], 4.6);
  H.spots.bakery = bakeryPos;
  registerInteractable({
    id: 'bakery', wordId: 'bakery', type: 'discover', label: 'The Bakery',
    x: bakeryPos[0], z: bakeryPos[1], handle: bakeryH, radius: 8.5,
  });

  // Yellow Cottage (sunny east side, near the village plaza)
  const yellowPos = [12.8, -0.8];
  const yellowNode = buildVillageHouse({
    w: 4.8, d: 3.8, wallH: 3.3, roofH: 2.3,
    wall: C.yellowWall, roof: C.roofTerracotta, door: C.doorRed, windows: 2,
    paper: H.paper, seed: 73, print: H.cardOpts(yellowPos[0], yellowPos[1]),
  });
  const yellowH = popup(null, null, {
    node: yellowNode, height: 5.6, x: yellowPos[0], z: yellowPos[1], yaw: -0.42, solid: 3.0,
  });
  if (yellowNode.userData.chimneyTop) LIFE.chimneys.push(yellowNode.userData.chimneyTop);
  H.glowing(yellowH.group);
  mark(yellowPos[0], yellowPos[1], 4.2);
  registerInteractable({
    id: 'yellow_house', wordId: 'yellow_house', type: 'discover', label: 'Yellow House',
    x: yellowPos[0], z: yellowPos[1], handle: yellowH, radius: 7.5,
  });

  // Garden House (north-east, beside the Apple Orchard)
  const gardenPos = [14.6, -13.6];
  const gardenNode = buildVillageHouse({
    w: 4.6, d: 3.6, wallH: 3.1, roofH: 2.2,
    wall: C.gardenWall, roof: C.roofSage, door: C.doorWood, windows: 1,
    paper: H.paper, seed: 79, print: H.cardOpts(gardenPos[0], gardenPos[1]),
  });
  const gardenH = popup(null, null, {
    node: gardenNode, height: 5.3, x: gardenPos[0], z: gardenPos[1], yaw: -0.28, solid: 2.9,
  });
  if (gardenNode.userData.chimneyTop) LIFE.chimneys.push(gardenNode.userData.chimneyTop);
  H.glowing(gardenH.group);
  mark(gardenPos[0], gardenPos[1], 4.0);

  // 5C. Quest NPCs (Pip the Cat, Bella the Baker, Otto the Gardener)
  // Pip the Cat — right beside the eastern side of the bridge!
  const pipPos = [BRIDGE_X + 5.6, BRIDGE_Z + 3.2];
  const pipH = popup(...piecePipCat(), { x: pipPos[0], z: pipPos[1], yaw: -0.15, scale: 1.15, solid: 0.55 });
  mark(pipPos[0], pipPos[1], 2.0);
  H.spots.pip = pipPos;
  registerInteractable({
    id: 'npc_pip', wordId: 'sleepy_cat', type: 'npc', label: 'Pip the Cat',
    x: pipPos[0], z: pipPos[1], handle: pipH, questId: 'cat_ball', radius: 6.2,
  });

  // Bella the Baker — welcoming right in front of the Bakery!
  const bellaPos = [bakeryPos[0] + 2.4, bakeryPos[1] + 3.2];
  const bellaH = popup(...pieceBellaBaker(), { x: bellaPos[0], z: bellaPos[1], yaw: 0.35, scale: 1.05, solid: 0.65 });
  mark(bellaPos[0], bellaPos[1], 2.2);
  H.spots.bella = bellaPos;
  registerInteractable({
    id: 'npc_bella', wordId: 'warm_bread', type: 'npc', label: 'Bella the Baker',
    x: bellaPos[0], z: bellaPos[1], handle: bellaH, questId: 'baker_bread', radius: 6.6,
  });

  // Otto the Gardener — by the Apple Orchard path!
  const ottoPos = [9.2, -10.0];
  const ottoH = popup(...pieceOttoGardener(), { x: ottoPos[0], z: ottoPos[1], yaw: -0.25, scale: 1.05, solid: 0.65 });
  mark(ottoPos[0], ottoPos[1], 2.2);
  H.spots.otto = ottoPos;
  registerInteractable({
    id: 'npc_otto', wordId: 'red_apple', type: 'npc', label: 'Otto the Gardener',
    x: ottoPos[0], z: ottoPos[1], handle: ottoH, questId: 'gardener_apples', radius: 6.4,
  });

  // 5D. Collectibles on Pale Glue Tabs!
  // Blue Ball — tucked right beside the bridge arch on the walkable eastern bank ("under the bridge!")
  const ballPos = [BRIDGE_X + 3.2, BRIDGE_Z + 4.9];
  const ballNode = buildCollectibleCard('ball', H.paper, 501);
  const ballH = popup(null, null, { node: ballNode, height: 1.5, x: ballPos[0], z: ballPos[1], yaw: 0.1, level: true });
  mark(ballPos[0], ballPos[1], 1.7);
  H.spots.ball = ballPos;
  registerInteractable({
    id: 'item_ball', wordId: 'blue_ball', type: 'collectible', label: 'Blue Ball',
    x: ballPos[0], z: ballPos[1], handle: ballH, questId: 'cat_ball', radius: 5.2,
  });

  // Apple Orchard: 3 fruit-laden Apple Trees + 3 Collectible Red Apples tucked around/behind them!
  const orchardTrees = [
    [10.8, -16.8],
    [4.4, -17.4],
    [17.2, -8.2],
  ];
  orchardTrees.forEach(([tx, tz], idx) => {
    const th = popup(...K.appleTree(), { x: tx, z: tz, cross: true, sway: 0.75, solid: 1.0 });
    mark(tx, tz, 3.0);
    if (idx === 0) {
      registerInteractable({
        id: 'orchard_tree', wordId: 'tall_tree', type: 'discover', label: 'Tall Tree',
        x: tx, z: tz, handle: th, radius: 6.5,
      });
    }
  });

  const applePositions = [
    [9.4, -14.8],
    [4.6, -14.6],
    [15.2, -7.2],
  ];
  applePositions.forEach(([ax, az], idx) => {
    const aNode = buildCollectibleCard('apple', H.paper, 520 + idx * 10);
    const aH = popup(null, null, { node: aNode, height: 1.5, x: ax, z: az, yaw: (idx - 1) * 0.2, level: true });
    mark(ax, az, 1.6);
    registerInteractable({
      id: `item_apple_${idx + 1}`, wordId: 'red_apple', type: 'collectible', label: 'Red Apple',
      x: ax, z: az, handle: aH, questId: 'gardener_apples', radius: 5.2,
    });
  });

  // 5E. Grand Finale Pop-Up Picnic Pieces (hidden until all 3 quests finish, then rise on hinges!)
  const tableH = popup(...piecePicnicTable(), {
    x: PICNIC_SPOT[0], z: PICNIC_SPOT[1] - 0.4, yaw: 0.08, scale: 1.08, solid: 0,
  });
  const buntingH = popup(...piecePicnicBunting(), {
    x: PICNIC_SPOT[0], z: PICNIC_SPOT[1] - 2.2, yaw: 0.05, scale: 1.05, sway: 0.35,
  });
  const basketH = popup(...piecePicnicBasket(), {
    x: PICNIC_SPOT[0] + 2.3, z: PICNIC_SPOT[1] + 0.6, yaw: -0.2, scale: 0.95,
  });
  FINALE_HINGES.push(tableH, buntingH, basketH);
  FINALE_HINGES.forEach((fh) => { fh.group.visible = false; });
  registerInteractable({
    id: 'finale_basket', wordId: 'picnic_basket', type: 'discover', label: 'Picnic Basket',
    x: PICNIC_SPOT[0] + 2.3, z: PICNIC_SPOT[1] + 0.6, handle: basketH, radius: 6.0,
  });

  // 5F. Interactive Village Discovery Landmarks (Well, Bench, Boat, Ducks, Flower Bushes, Hens)
  // Stone Well in the village center
  const wellPos = [5.8, -3.2];
  const wellH = popup(...K.well(), { x: wellPos[0], z: wellPos[1], yaw: -0.22, scale: 1.32, solid: 1.2 });
  mark(wellPos[0], wellPos[1], 2.5);
  registerInteractable({
    id: 'stone_well', wordId: 'stone_well', type: 'discover', label: 'Stone Well',
    x: wellPos[0], z: wellPos[1], handle: wellH, radius: 6.0,
  });

  // Wooden Bench by the sunny Yellow Cottage (well clear of Milo on the lane)
  const benchPos = [12.0, 2.7];
  const benchH = popup(...K.bench(), { x: benchPos[0], z: benchPos[1], yaw: -0.35, scale: 1.15, solid: 0.9 });
  mark(benchPos[0], benchPos[1], 2.2);
  registerInteractable({
    id: 'wooden_bench', wordId: 'wooden_bench', type: 'discover', label: 'Wooden Bench',
    x: benchPos[0], z: benchPos[1], handle: benchH, radius: 6.0,
  });

  // Blue Sailboat bobbing on the spring brook!
  const boatPos = [brookX(2.4) + 0.2, 2.4];
  const boatH = popup(...K.boat(), { x: boatPos[0], z: boatPos[1], yaw: 0.3, scale: 1.25, sway: 0.4 });
  LIFE.floaters.push([boatH, 0.3]);
  registerInteractable({
    id: 'blue_boat', wordId: 'blue_boat', type: 'discover', label: 'Blue Boat',
    x: boatPos[0], z: boatPos[1], handle: boatH, radius: 8.5,
  });

  // White Ducks floating along the brook
  const duck1Pos = [brookX(-2.5) - 0.3, -2.5];
  const duck1H = popup(...K.duck(), { x: duck1Pos[0], z: duck1Pos[1], yaw: 0.45, scale: 1.05 });
  LIFE.floaters.push([duck1H, 0.45]);
  registerInteractable({
    id: 'white_duck', wordId: 'white_duck', type: 'discover', label: 'White Duck',
    x: duck1Pos[0], z: duck1Pos[1], handle: duck1H, radius: 8.2,
  });
  const duck2H = popup(...K.duck(), { x: brookX(-18) + 0.4, z: -18, yaw: -0.4, scale: 0.9 });
  LIFE.floaters.push([duck2H, 0.35]);

  // Featured Flower Bush beside the lane (easy first discovery for kids!)
  const bushPos = [4.6, 7.2];
  const bushH = buildBushStack(bushPos[0], bushPos[1], rnd, H, { yaw: -0.15, scale: 0.85, sway: 0.65 });
  mark(bushPos[0], bushPos[1], 2.5);
  LIFE.flowers.push(bushPos);
  registerInteractable({
    id: 'flower_bush', wordId: 'flower_bush', type: 'discover', label: 'Flower Bush',
    x: bushPos[0], z: bushPos[1], handle: bushH, radius: 6.0,
  });

  // Lulu the Listening Owl perched on the central village signpost!
  const signPos = [pathX(-5.2) + 2.2, -5.2];
  const luluH = popup(...K.signpost(), { x: signPos[0], z: signPos[1], yaw: -0.22, scale: 1.12, solid: 0.5 });
  mark(signPos[0], signPos[1], 1.7);
  H.spots.lulu = signPos;
  registerInteractable({
    id: 'npc_lulu', wordId: 'lulu_owl', type: 'npc', label: 'Lulu the Owl',
    x: signPos[0], z: signPos[1], handle: luluH, questId: 'listen_owl', radius: 6.4,
  });

  for (const [fx, fz, fyaw] of [[10.6, -4.6, -0.35], [16.2, -3.2, 0.25], [bakeryPos[0] - 4.2, bakeryPos[1] + 1.8, 0.45]]) {
    if (free(fx, fz, 0.5)) {
      popup(...K.fence(), { x: fx, z: fz, yaw: fyaw, scale: 0.82 });
      mark(fx, fz, 2.2);
    }
  }

  // Cheerful pecking hens near the Garden House
  for (const [hx, hz] of [[11.8, -9.8], [13.2, -10.8]]) {
    const hh = popup(...K.hen(), { x: hx, z: hz, yaw: (rnd() - 0.5) * 0.8, scale: 0.92 });
    LIFE.creatures.push([hh, 'peck']);
  }

  // Reeds along the brook banks
  for (const [z, sd] of [[-24, -1], [-16, 1], [-4, -1], [0.5, 1], [6.5, -1], [8.5, 1]]) {
    const rx = brookX(z) + sd * 3.8;
    if (Math.hypot(rx - BRIDGE_X, z - BRIDGE_Z) > 5.5) {
      popup(...K.reeds(), { x: rx, z, yaw: (rnd() - 0.5) * 0.5, sway: 0.7 });
      mark(rx, z, 1.5);
    }
  }

  // Layered spring hills along the far background edge
  for (const [hx, hz] of [[-24, -31], [2, -32], [26, -30]]) {
    for (let k = 0; k < 3; k++) {
      popup(...K.hill(k), { x: hx + (k - 1) * 0.9, z: hz + k * 1.4 });
    }
    mark(hx, hz + 1.4, 5.8);
  }

  // 5G. Milo (Hero 3D Paper Model)
  const doll = buildMiloDoll(H.paper);
  miloHero = popup(null, null, { node: doll, height: 3.1, x: HERO_AT[0], z: HERO_AT[1], sway: 0.16, scale: 1.25 });
  H.setHero(miloHero, { stride: doll.userData.stride });

  // 5H. Pre-Printed Stamp Bank (Papercraft performance best practice: 3-4 seeded variants per kind, varied scale & turn)
  const makeBank = (fn, n, cross = false, res = 0.72) =>
    Array.from({ length: n }, () => {
      const [pts, paint] = fn();
      return { pts, materials: H.printed(pts, paint, { res, cross }) };
    });
  const STAMPS = {
    springTree: makeBank(K.springTree, 4, true, 0.7),
    pine: makeBank(K.pine, 3, true, 0.7),
    flowerPatch: makeBank(K.flowerPatch, 3, false, 0.72),
    tuft: makeBank(K.tuft, 3, false, 0.72),
    rock: makeBank(K.rock, 3, false, 0.72),
  };
  const stamp = (kind, o = {}) => {
    const arr = STAMPS[kind];
    const v = arr[Math.floor(rnd() * arr.length)];
    return popup(v.pts, null, { materials: v.materials, ...o });
  };

  // Dense, Chunky Storybook Fill (trees, flower bushes, meadow tufts, rocks)
  rnd = P2.rng(412);
  const cellSeed = (gx, gz, salt) =>
    (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const lush = (x, z) =>
    0.5 +
    0.24 * Math.sin(x * 0.12 + ph[0]) * Math.sin(z * 0.14 + ph[1]) +
    0.16 * Math.sin(x * 0.2 + z * 0.16 + ph[2]) +
    0.1 * Math.sin(x * 0.06 - z * 0.28 + ph[3]);

  const trees = [], placed = [];
  const corridor = (x, z) => z > HERO_AT[1] - 2 && z < HERO_AT[1] + 15 && Math.abs(x - HERO_AT[0]) < 7.5;
  const DRESS = ['flowerPatch', 'tuft', 'rock', 'flowerPatch', 'tuft'];

  function placeGroup(x, z, count) {
    clusterLayout(x, z, { n: count, size: 5.0, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
      if (!free(c.x, c.z, 0.35)) return;
      const k = DRESS[(i + Math.floor(rnd() * DRESS.length)) % DRESS.length];
      stamp(k, { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * (0.88 + rnd() * 0.22), sway: k === 'rock' ? 0 : 0.6 });
      if (k === 'flowerPatch') LIFE.flowers.push([c.x, c.z]);
    });
  }

  let taggedExtraTree = false;
  const fillGroups = (see) => {
    for (let gz = -38; gz <= 18; gz += 4.1) {
      for (let gx = -40; gx <= 40; gx += 4.1) {
        rnd = P2.rng(cellSeed(gx, gz, 23));
        const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6;
        const l = lush(x, z);
        if (!see(x, z, 0.1, 4) || l < 0.28 || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.4)) continue;
        placed.push([x, z]);
        if (l > 0.52 && free(x, z, 1.8) && !corridor(x, z) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > 5.4)) {
          trees.push([x, z]);
          const isPine = rnd() < 0.28;
          const sc = 0.88 + rnd() * 0.24;
          const th = stamp(isPine ? 'pine' : 'springTree', {
            x, z, cross: true, scale: sc, sway: isPine ? 0.45 : 0.75, solid: 0.9,
          });
          if (!taggedExtraTree && !isPine && x > -8 && x < 14 && z > -6 && z < 6) {
            taggedExtraTree = true;
            registerInteractable({
              id: 'village_tree', wordId: 'tall_tree', type: 'discover', label: 'Tall Tree',
              x, z, handle: th, radius: 6.5,
            });
          }
        } else if (free(x, z, 1.1)) {
          placeGroup(x, z, 3 + Math.floor(rnd() * 2));
        }
      }
    }
  };
  fillGroups(H.inFrame);

  // Small meadow fillers in overview
  const fillSmall = (see) => {
    for (let gz = -26; gz <= 13; gz += 3.2) {
      for (let gx = -34; gx <= 34; gx += 3.2) {
        rnd = P2.rng(cellSeed(gx, gz, 71));
        const x = gx + (rnd() - 0.5) * 1.8, z = gz + (rnd() - 0.5) * 1.8;
        if (!see(x, z, 0.04, 1) || lush(x, z) < 0.28 || !free(x, z, 0.45) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.2)) continue;
        placed.push([x, z]);
        const k = ['tuft', 'flowerPatch', 'tuft', 'rock'][Math.floor(rnd() * 4)];
        stamp(k, { x, z, yaw: (rnd() - 0.5) * 0.6, scale: 0.68 + rnd() * 0.24, sway: k === 'rock' ? 0 : 0.6 });
      }
    }
  };
  fillSmall(H.inFrame);

  // Outer walk-reach ring (uses same fast pre-printed Stamp Bank!)
  const ring = (x, z, m, y) => H.inReach(x, z, m, y) && !H.inFrame(x, z, m, y);
  fillGroups(ring);

  // Big blurred foreground framing trees/bushes overlapping the bottom edge (sells miniature scale!)
  rnd = P2.rng(509);
  for (const [sx, dz, s, kind] of [[-1.02, 5.2, 1.9, 'springTree'], [-0.36, 6.8, 1.45, 'flowerPatch'], [1.02, 6.4, 1.95, 'springTree']]) {
    const p = H.groundAt(sx, -1);
    if (!p) continue;
    stamp(kind, { x: p.x, z: p.z + dz, cross: kind === 'springTree', scale: s, sway: 0.55 });
  }
}

buildWorld();

// ---- 6. Living Spring World (petals, butterflies, chimney smoke, cloud shadows, ducks, hens) ----
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 52, wind: [0.9, 0.36] });
life.fallers({ count: 44, cut: 'petal', colors: ['#faf2e0', '#f0c6ca', '#f2da7d', '#c4d9a3'], size: [0.16, 0.26], land: 8 });
life.flock({ size: 4, height: 3.6, colors: ['#faf4e6', '#ebe2cf'] });
life.flyers({ count: 7, colors: ['#fff6dc', '#f5c74c', '#e68c82', '#7cb7d4'], anchors: LIFE.flowers.slice(0, 7), roam: 1.5 });
life.puffs({ at: LIFE.chimneys, perEmitter: 3, life: 4.6, rise: 0.42, size: [0.22, 0.44], colors: ['#f6eedb', '#ece2ce'] });
life.cloudShadows({ count: 4 });
for (const [h, roam] of LIFE.floaters) life.critter(h.group, { behaviour: 'float', roam });
for (const [h, behaviour] of LIFE.creatures) life.critter(h.group, { behaviour, hero: miloHero.group.position, walk: H.walk, roam: 1.1 });
const confetti = life.bursts({
  capacity: 96,
  cut: 'confetti',
  colors: [C.appleRed, C.buttercup, C.doorBlue, C.cream, C.berryPink],
  size: [0.14, 0.24],
});
const spawnConfetti = (x, z, count = 14) => confetti.spawn([x, 1.8, z], { count, upBoost: 1.25 });

life.reset(H.target);
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));

// ---- 7. Open Initial Village on Hinges (keeping Finale Picnic folded flat until quests finish!) ----
const finaleSet = new Set(FINALE_HINGES);
function openVillage(open = true, includeFinale = false) {
  const list = includeFinale ? H.hinges : H.hinges.filter((h) => !finaleSet.has(h));
  const maxOrder = list.length ? Math.max(...list.map((h) => h.order)) : 0;
  for (const h of list) {
    const k = open ? h.order : maxOrder - h.order;
    const delay = open && h === miloHero ? 0 : (open ? Math.min(0.55, 0.04 + k * 0.032) : 0.04 + k * 0.025) + h.jit * 0.5;
    H.fold(h, open, delay);
  }
}

let picnicUnfolded = false;
function unfoldPicnicFinale() {
  if (picnicUnfolded) return;
  picnicUnfolded = true;
  FINALE_HINGES.forEach((h, i) => {
    h.group.visible = true;
    h.reset(0);
    H.fold(h, true, 0.1 + i * 0.28);
  });
  // Celebratory burst of spring paper confetti right over the picnic clearing!
  spawnConfetti(PICNIC_SPOT[0], PICNIC_SPOT[1], 36);
}

H.cue(0.05, () => openVillage(true, picnicUnfolded));

// Start the Papercraft harness
H.start();

// ---- 8. Wire Interactive English Discovery & Story Game Engine ----
initVillageGame({
  H,
  miloHero,
  interactables: INTERACTABLES,
  clickMark,
  picnicSpot: PICNIC_SPOT,
  brookX,
  bridgeRoute,
  openVillage,
  unfoldPicnicFinale,
  isPicnicUnfolded: () => picnicUnfolded,
  spawnConfetti,
});
