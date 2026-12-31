// Ceyling: Happy Playground — Custom Papercraft Playground Pieces
// Built exclusively on paperkit-2d and paperkit-3d (matte cardstock, cut edges, layered motifs).
// Tailored for MEB Grade 2 Units 6-7: At the Playground · Body Parts.

import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold } from 'papercraft/lib/paperkit-3d.js';

const D = P2.draw2;

// ---- 1. Original Happy Playground Palette (matched to world-happy_playground.jpg) ----
export const C = {
  // Ground & meadow (muted & pale so bright playground pieces pop cleanly)
  ground: '#ccd4a8',
  washGrass: '#bdca98',
  washLight: '#d8dec0',
  sandPath: '#e7d7b8',
  sandEdge: '#bca27c',
  sandBoxFill: '#efd8a2',
  pondBlue: '#8cb8bf',
  pondFoam: '#dcebe8',

  // Trees & blossoms
  blossomPink: '#eab7bb',
  blossomLight: '#f6d8d8',
  blossomDark: '#c98890',
  leafA: '#6c9655',
  leafB: '#85ac63',
  leafC: '#547b43',
  leafGold: '#c29a48',
  hill: '#8da784',
  hillLight: '#b3c7a7',

  // Playground structures & wood
  wood: '#a5744a',
  woodLight: '#c4966a',
  woodDark: '#6b4528',
  slideYellow: '#e8bc48',
  slideDark: '#c59224',
  ladderBlue: '#4f7a96',
  seesawRed: '#c85542',
  seesawDark: '#963729',
  cream: '#f6efe0',
  trim: '#efe2c7',
  ink: '#3d281a',
  teal: '#2a736e',
  coral: '#d96957',
  sky: '#75a6c2',
  frogGreen: '#6ca34f',
  frogLight: '#a9cf7e',
  shoeBlue: '#4a7fa3',
};

// ---- 2. Swing Set (Open 3D Wooden A-Frame + Gently Swinging Paper Seats!) ----
export function buildSwingSet(paper, seed = 101) {
  const g = new THREE.Group();
  const T = 0.08;
  const makePart = (piece, s, opts = {}) => {
    const m = makeCard(piece[0], { paint: piece[1], paper, thickness: T, edgeWidth: 0.045, pxPerUnit: 56, seed: s });
    m.position.set(opts.x || 0, opts.y || 0, opts.z || 0);
    if (opts.ry) m.rotation.y = opts.ry;
    if (opts.rx) m.rotation.x = opts.rx;
    g.add(m);
    return m;
  };

  // Left & Right A-Frame wooden side legs (open construction!)
  const aFrame = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.woodDark);
    D.poly(gg, [[-1.55, 0.06], [-1.18, 0.06], [-0.14, 4.42], [-0.46, 4.42]]);
    D.poly(gg, [[1.55, 0.06], [1.18, 0.06], [0.14, 4.42], [0.46, 4.42]]);
    gg.fillStyle = ink(C.wood);
    D.rect(gg, -1.02, 1.52, 2.04, 0.3, 0.06);
    gg.fillStyle = ink(C.woodLight, 'print');
    D.ell(gg, 0, 4.24, 0.34, 0.32);
    gg.fillStyle = ink(C.ink, 'print');
    D.ell(gg, 0, 4.24, 0.11, 0.11);
  }, { w: 3.4, h: 4.8, name: 'pg-swing-aframe' });

  makePart(aFrame, seed + 1, { x: -2.95, y: 0, z: 0, ry: Math.PI / 2 });
  makePart(aFrame, seed + 2, { x: 2.95, y: 0, z: 0, ry: Math.PI / 2 });

  // Top sturdy wooden crossbar
  const beam = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.wood);
    D.rect(gg, -3.25, 0.08, 6.5, 0.44, 0.12);
    gg.fillStyle = ink(C.woodLight, 'print');
    D.rect(gg, -3.1, 0.34, 6.2, 0.12, 0.05);
    gg.fillStyle = ink(C.ink, 'print');
    for (const bx of [-2.95, -1.45, -0.45, 0.45, 1.45, 2.95]) {
      D.ell(gg, bx, 0.28, 0.07, 0.07);
    }
  }, { w: 6.7, h: 0.7, name: 'pg-swing-beam' });
  makePart(beam, seed + 3, { x: 0, y: 3.98, z: 0 });

  // Two swinging seat pendulums
  const ropeSeat = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.trim);
    D.rect(gg, -0.58, 0.44, 0.11, 2.95, 0.04);
    D.rect(gg, 0.47, 0.44, 0.11, 2.95, 0.04);
    gg.fillStyle = ink(C.woodDark);
    D.rect(gg, -0.78, 0.12, 1.56, 0.36, 0.1);
    gg.fillStyle = ink(C.seesawRed, 'print');
    D.rect(gg, -0.66, 0.2, 1.32, 0.16, 0.06);
  }, { w: 1.8, h: 3.6, name: 'pg-swing-seat' });

  const seats = [-1.05, 1.05].map((sx, idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(sx, 4.18, 0);
    const m = makeCard(ropeSeat[0], { paint: ropeSeat[1], paper, thickness: 0.06, edgeWidth: 0.04, pxPerUnit: 56, seed: seed + 10 + idx });
    m.position.set(0, -3.45, 0);
    pivot.add(m);
    g.add(pivot);
    return pivot;
  });

  g.userData.swaySeats = (t) => {
    seats[0].rotation.x = Math.sin(t * 1.45) * 0.26;
    seats[1].rotation.x = Math.sin(t * 1.45 + 1.9) * 0.22;
  };
  return g;
}

// ---- 3. Sunny Yellow Slide with Slate-Blue Ladder ----
export function pieceYellowSlide() {
  return P2.drawnPiece((gg, ink) => {
    // Slate-blue ladder legs & rungs (right side)
    gg.fillStyle = ink(C.ladderBlue);
    D.poly(gg, [[1.4, 0.08], [1.74, 0.08], [1.22, 3.35], [0.88, 3.35]]);
    D.poly(gg, [[2.35, 0.08], [2.68, 0.08], [2.1, 3.35], [1.78, 3.35]]);
    for (const [ry, x1, x2] of [[0.7, 1.42, 2.42], [1.35, 1.32, 2.3], [2.0, 1.22, 2.18], [2.65, 1.12, 2.06]]) {
      D.rect(gg, x1, ry, x2 - x1, 0.16, 0.06);
    }
    // Rounded safety handrail arch at top
    gg.fillStyle = ink(C.ladderBlue);
    D.ell(gg, 1.3, 3.5, 0.65, 0.56);
    gg.fillStyle = ink(C.cream, 'print');
    D.ell(gg, 1.3, 3.45, 0.36, 0.32);
    // Support pillar under chute
    gg.fillStyle = ink(C.woodDark);
    D.rect(gg, 0.56, 0.08, 0.28, 2.9, 0.06);
    // Sweeping yellow slide chute
    gg.fillStyle = ink(C.slideDark);
    D.poly(gg, [[-2.48, 0.12], [-2.12, 0.08], [1.18, 2.75], [0.82, 3.12]]);
    gg.fillStyle = ink(C.slideYellow);
    D.poly(gg, [[-2.58, 0.34], [-2.05, 0.12], [1.22, 2.95], [0.76, 3.32]]);
    // Cream lip highlight along slide rail
    gg.fillStyle = ink(C.cream, 'print');
    D.poly(gg, [[-2.35, 0.42], [-2.0, 0.28], [0.95, 2.9], [0.72, 3.06]]);
    // Little star emblem
    gg.fillStyle = ink(C.seesawRed, 'print');
    D.ell(gg, 0.35, 2.25, 0.18, 0.18);
  }, { w: 5.8, h: 4.5, name: 'pg-yellow-slide' });
}

// ---- 4. Red & Cream Seesaw (Rocks Gently!) ----
export function buildSeesaw(paper, seed = 120) {
  const g = new THREE.Group();
  const base = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.seesawRed);
    D.rect(gg, -0.95, 0.08, 1.9, 0.28, 0.08);
    gg.fillStyle = ink(C.cream);
    D.poly(gg, [[-0.65, 0.3], [0.65, 0.3], [0.22, 1.18], [-0.22, 1.18]]);
    gg.fillStyle = ink(C.woodDark, 'print');
    D.ell(gg, 0, 1.0, 0.16, 0.16);
  }, { w: 2.3, h: 1.5, name: 'pg-seesaw-base' });
  const bm = makeCard(base[0], { paint: base[1], paper, thickness: 0.12, edgeWidth: 0.045, pxPerUnit: 56, seed });
  g.add(bm);

  const plank = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.seesawRed);
    D.rect(gg, -2.65, 0.14, 5.3, 0.34, 0.1);
    gg.fillStyle = ink(C.cream, 'print');
    D.rect(gg, -2.52, 0.32, 1.02, 0.14, 0.05);
    D.rect(gg, 1.5, 0.32, 1.02, 0.14, 0.05);
    // Tiny grip handles
    gg.fillStyle = ink(C.woodDark);
    D.rect(gg, -1.7, 0.44, 0.14, 0.42, 0.05);
    D.rect(gg, -1.86, 0.8, 0.44, 0.14, 0.06);
    D.rect(gg, 1.56, 0.44, 0.14, 0.42, 0.05);
    D.rect(gg, 1.42, 0.8, 0.44, 0.14, 0.06);
  }, { w: 5.7, h: 1.2, name: 'pg-seesaw-plank' });
  const pivot = new THREE.Group();
  pivot.position.set(0, 1.0, 0.12);
  const pm = makeCard(plank[0], { paint: plank[1], paper, thickness: 0.08, edgeWidth: 0.04, pxPerUnit: 56, seed: seed + 1 });
  pm.position.set(0, -0.3, 0);
  pivot.add(pm);
  g.add(pivot);

  g.userData.rock = (t) => { pivot.rotation.z = Math.sin(t * 1.1) * 0.16; };
  return g;
}

// ---- 5. Wooden Sandbox (Open 3D Cardstock Box + Sand Mound & Toy Shovel) ----
export function buildSandbox(paper, seed = 140) {
  const g = new THREE.Group();
  const W = 3.7, Dp = 3.1, Hh = 0.65;
  const sideFB = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.wood); D.rect(gg, -W / 2, 0.04, W, Hh, 0.06);
    gg.fillStyle = ink(C.woodDark, 'print');
    D.rect(gg, -W / 2 + 0.08, 0.14, W - 0.16, 0.12, 0.03);
    D.rect(gg, -W / 2 + 0.08, 0.44, W - 0.16, 0.12, 0.03);
  }, { w: W + 0.2, h: Hh + 0.2, name: 'pg-sb-fb' });
  const sideLR = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.woodLight); D.rect(gg, -Dp / 2, 0.04, Dp, Hh, 0.06);
    gg.fillStyle = ink(C.woodDark, 'print');
    D.rect(gg, -Dp / 2 + 0.08, 0.14, Dp - 0.16, 0.12, 0.03);
    D.rect(gg, -Dp / 2 + 0.08, 0.44, Dp - 0.16, 0.12, 0.03);
  }, { w: Dp + 0.2, h: Hh + 0.2, name: 'pg-sb-lr' });
  const sandCard = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.sandBoxFill); D.rect(gg, -W / 2 + 0.06, 0.06, W - 0.12, Dp - 0.12, 0.1);
    gg.fillStyle = ink('#f6e4b6', 'print'); D.ell(gg, 0.2, Dp / 2, 1.05, 0.65);
  }, { w: W + 0.2, h: Dp + 0.2, name: 'pg-sb-sand' });

  const mf = makeCard(sideFB[0], { paint: sideFB[1], paper, thickness: 0.1, edgeWidth: 0.04, pxPerUnit: 56, seed });
  mf.position.set(0, 0, Dp / 2); g.add(mf);
  const mb = makeCard(sideFB[0], { paint: sideFB[1], paper, thickness: 0.1, edgeWidth: 0.04, pxPerUnit: 56, seed: seed + 1 });
  mb.position.set(0, 0, -Dp / 2); mb.rotation.y = Math.PI; g.add(mb);
  const ml = makeCard(sideLR[0], { paint: sideLR[1], paper, thickness: 0.1, edgeWidth: 0.04, pxPerUnit: 56, seed: seed + 2 });
  ml.position.set(-W / 2, 0, 0); ml.rotation.y = -Math.PI / 2; g.add(ml);
  const mr = makeCard(sideLR[0], { paint: sideLR[1], paper, thickness: 0.1, edgeWidth: 0.04, pxPerUnit: 56, seed: seed + 3 });
  mr.position.set(W / 2, 0, 0); mr.rotation.y = Math.PI / 2; g.add(mr);
  const ms = makeCard(sandCard[0], { paint: sandCard[1], paper, thickness: 0.08, edgeWidth: 0.04, pxPerUnit: 56, seed: seed + 4 });
  ms.rotation.x = -Math.PI / 2; ms.position.set(0, 0.44, Dp / 2); g.add(ms);

  // Cute toy shovel stuck into the sand!
  const shovel = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.seesawRed);
    D.poly(gg, [[-0.36, 0.08], [0.36, 0.08], [0.28, 0.68], [-0.28, 0.68]]);
    gg.fillStyle = ink(C.woodLight);
    D.rect(gg, -0.09, 0.62, 0.18, 0.95, 0.05);
    gg.fillStyle = ink(C.slideYellow);
    D.ell(gg, 0, 1.64, 0.28, 0.2);
    gg.fillStyle = ink(C.cream, 'print');
    D.ell(gg, 0, 1.64, 0.12, 0.09);
  }, { w: 1.1, h: 2.1, name: 'pg-toy-shovel' });
  const sm = makeCard(shovel[0], { paint: shovel[1], paper, thickness: 0.05, edgeWidth: 0.04, pxPerUnit: 60, seed: seed + 5 });
  sm.position.set(0.65, 0.42, 0.15);
  sm.rotation.z = -0.22;
  g.add(sm);
  return g;
}

// ---- 6. Standing Discovery Cards (Jump Rope & Body Parts Park Signposts!) ----
export function buildParkSignCard(kind, paper, seed = 200) {
  const g = new THREE.Group();
  const cardDef = {
    jump_rope: () => P2.drawnPiece((gg, ink) => {
      // Soft cream hanging plaque with colorful jump rope
      gg.fillStyle = ink(C.cream);
      D.rect(gg, -0.68, 0.08, 1.36, 1.55, 0.22);
      gg.fillStyle = ink(C.teal, 'print');
      D.rect(gg, -0.58, 0.18, 1.16, 1.35, 0.16);
      gg.fillStyle = ink(C.cream, 'print');
      D.rect(gg, -0.5, 0.26, 1.0, 1.19, 0.12);
      gg.fillStyle = ink(C.seesawRed, 'print');
      D.ell(gg, 0, 1.08, 0.34, 0.26);
      gg.fillStyle = ink(C.cream, 'print');
      D.ell(gg, 0, 1.04, 0.21, 0.2);
      gg.fillStyle = ink(C.woodDark, 'print');
      D.rect(gg, -0.36, 0.42, 0.14, 0.56, 0.06);
      D.rect(gg, 0.22, 0.42, 0.14, 0.56, 0.06);
    }, { w: 1.7, h: 1.9, name: 'pg-jump-rope' }),
    nose: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.woodDark); D.rect(gg, -0.1, 0.08, 0.2, 0.55, 0.04);
      gg.fillStyle = ink(C.cream); D.ell(gg, 0, 1.12, 0.68, 0.66);
      gg.fillStyle = ink('#f4d6b8', 'print'); D.ell(gg, 0, 1.12, 0.52, 0.5);
      gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, -0.18, 1.24, 0.06, 0.07); D.ell(gg, 0.18, 1.24, 0.06, 0.07);
      gg.fillStyle = ink(C.coral, 'print'); D.ell(gg, 0, 1.04, 0.13, 0.11);
      gg.fillStyle = ink(C.ink, 'print'); D.rect(gg, -0.18, 0.84, 0.36, 0.06, 0.03);
    }, { w: 1.7, h: 2.0, name: 'pg-sign-nose' }),
    hands: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.woodDark); D.rect(gg, -0.1, 0.08, 0.2, 0.55, 0.04);
      gg.fillStyle = ink(C.cream); D.ell(gg, 0, 1.12, 0.68, 0.66);
      gg.fillStyle = ink('#f4d6b8', 'print');
      D.ell(gg, -0.22, 1.08, 0.22, 0.3);
      D.ell(gg, 0.22, 1.08, 0.22, 0.3);
      gg.fillStyle = ink(C.slideYellow, 'print');
      D.ell(gg, 0, 1.48, 0.09, 0.09);
      D.ell(gg, -0.28, 1.42, 0.07, 0.07);
      D.ell(gg, 0.28, 1.42, 0.07, 0.07);
    }, { w: 1.7, h: 2.0, name: 'pg-sign-hands' }),
    ears: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.woodDark); D.rect(gg, -0.1, 0.08, 0.2, 0.55, 0.04);
      gg.fillStyle = ink(C.cream); D.ell(gg, 0, 1.12, 0.68, 0.66);
      gg.fillStyle = ink('#f2bfa8', 'print');
      D.ell(gg, -0.25, 1.12, 0.18, 0.34);
      D.ell(gg, 0.25, 1.12, 0.18, 0.34);
      gg.fillStyle = ink('#df9880', 'print');
      D.ell(gg, -0.25, 1.12, 0.09, 0.2);
      D.ell(gg, 0.25, 1.12, 0.09, 0.2);
    }, { w: 1.7, h: 2.0, name: 'pg-sign-ears' }),
    feet: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.woodDark); D.rect(gg, -0.1, 0.08, 0.2, 0.55, 0.04);
      gg.fillStyle = ink(C.cream); D.ell(gg, 0, 1.12, 0.68, 0.66);
      gg.fillStyle = ink(C.shoeBlue, 'print');
      D.rect(gg, -0.44, 0.92, 0.38, 0.28, 0.11);
      D.rect(gg, 0.06, 1.0, 0.38, 0.28, 0.11);
      gg.fillStyle = ink(C.cream, 'print');
      D.rect(gg, -0.44, 0.88, 0.38, 0.08, 0.04);
      D.rect(gg, 0.06, 0.96, 0.38, 0.08, 0.04);
    }, { w: 1.7, h: 2.0, name: 'pg-sign-feet' }),
  };

  const piece = (cardDef[kind] || cardDef.jump_rope)();
  const m = makeCard(piece[0], { paint: piece[1], paper, thickness: 0.07, edgeWidth: 0.04, pxPerUnit: 64, seed });
  g.add(m);
  return g;
}

// ---- 7. Milo (Hero 3D Paper Model wearing Mustard Play Tee & Teal Shorts!) ----
export function buildMiloPlayDoll(paper) {
  const g = new THREE.Group(), body = new THREE.Group();
  g.add(body);
  const PROFILE = -Math.PI / 2;
  const T = 0.05, GAP = 0.032, SIDE = 0.012;

  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, { paint, paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 64, seed, back, folds: [], geomPts: cut });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m);
    return m;
  };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({
    x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y),
  }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const plain = (c) => (P) => {
    P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.5);
    P.felt(0.7);
    P.innerShade(P2.shade(c, -0.45), { alpha: 0.24, blurPx: 8 });
  };

  const tee = C.slideYellow, shorts = C.teal, cap = C.seesawRed, skin = '#f4d9ba', hair = '#6e4226';
  const Z = { cap: 0.16, face: 0.08, tee: 0, legs: -0.16 };

  const torso = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(shorts); D.rect(gg, -0.37, 0.04, 0.74, 0.42, 0.1);
    gg.fillStyle = ink(tee); D.rect(gg, -0.38, 0.34, 0.76, 0.9, 0.2);
    gg.fillStyle = ink(C.seesawRed, 'print'); D.rect(gg, -0.38, 0.7, 0.76, 0.16, 0.05);
    gg.fillStyle = ink(C.cream, 'print'); D.ell(gg, 0, 0.98, 0.14, 0.14);
  }, { w: 0.85, h: 1.32, name: 'milo-play-torso' });
  const tunicY = 0.78, tx = ext(torso), tunicTop = tunicY + tx.y1;
  card(torso, 401, { y: tunicY, z: Z.tee, back: plain(P2.shade(tee, -0.06)), name: 'torso' });

  const legF = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.rect(gg, -0.095, 0.22, 0.19, 0.76, 0.06);
    gg.fillStyle = ink(C.shoeBlue); D.rect(gg, -0.12, 0.04, 0.24, 0.2, 0.07);
  }, { w: 0.3, h: 1.02, name: `mp-leg-${i}` });
  const legS = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(skin, -0.06)); D.rect(gg, -0.095, 0.22, 0.19, 0.76, 0.06);
    gg.fillStyle = ink(C.shoeBlue); D.rect(gg, -0.1, 0.04, 0.3, 0.2, 0.08);
  }, { w: 0.45, h: 1.02, name: `mp-leg-side-${i}` });
  const hipX = ext(legF(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip);
    const side = legS(i);
    card(legF(i), 410 + i, { y: -0.97, parent: hip, name: `leg-${i}` });
    card(side, 420 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg-side-${i}` });
    return hip;
  });

  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.36, 0.37);
    gg.fillStyle = ink(hair, 'print'); D.rect(gg, -0.31, 0.52, 0.62, 0.14, 0.07);
    gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, -0.13, 0.38, 0.055, 0.065); D.ell(gg, 0.13, 0.38, 0.055, 0.065);
    gg.fillStyle = ink('#e38a82', 'print'); D.ell(gg, -0.22, 0.27, 0.07, 0.04); D.ell(gg, 0.22, 0.27, 0.07, 0.04);
    gg.fillStyle = ink(C.ink, 'print'); D.rect(gg, -0.09, 0.2, 0.18, 0.045, 0.02);
  }, { w: 0.84, h: 0.86, name: 'milo-play-face' });
  card(face, 430, { y: tunicTop - 0.1, z: Z.face, back: plain(hair), name: 'face' });

  const capP = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(cap); D.ell(gg, 0, 0.34, 0.42, 0.28); D.rect(gg, -0.44, 0.18, 0.88, 0.14, 0.07);
    gg.fillStyle = ink(C.slideYellow, 'print'); D.ell(gg, 0, 0.58, 0.08, 0.08);
  }, { w: 1.12, h: 0.84, name: 'milo-play-cap' });
  card(capP, 435, { y: tunicTop + 0.28, z: Z.cap, back: plain(cap), name: 'cap' });

  const armP = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(tee); D.rect(gg, -0.095, 0.16, 0.19, 0.6, 0.08);
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.12, 0.1, 0.1);
  }, { w: 0.28, h: 0.82, name: `mp-arm-${i}` });
  const arms = [-1, 1].map((s, i) => {
    const sh = new THREE.Group(); sh.position.set(s * (tx.x1 + 0.18), tunicTop - 0.16, Z.tee); body.add(sh);
    card(armP(i), 440 + i, { y: -0.7, parent: sh, name: `arm-${i}` });
    return sh;
  });

  g.userData.stride = (phase, speed) => {
    const swing = Math.sin(phase) * 0.45 * speed;
    legs[0].rotation.x = swing;
    legs[1].rotation.x = -swing;
    arms[0].rotation.x = -swing * 0.7;
    arms[1].rotation.x = swing * 0.7;
    body.position.y = Math.abs(Math.sin(phase)) * 0.09 * speed;
    body.rotation.z = Math.sin(phase) * 0.04 * speed;
  };
  return g;
}

// ---- 8. Playground NPCs ----
export function pieceCoachEce() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.cream); D.ell(gg, -0.24, 0.12, 0.18, 0.1); D.ell(gg, 0.24, 0.12, 0.18, 0.1);
    gg.fillStyle = ink(C.teal);
    D.rect(gg, -0.42, 0.18, 0.34, 0.72, 0.1); D.rect(gg, 0.08, 0.18, 0.34, 0.72, 0.1);
    D.rect(gg, -0.5, 0.82, 1.0, 0.82, 0.22);
    gg.fillStyle = ink(C.cream, 'print'); D.rect(gg, -0.07, 0.86, 0.14, 0.76, 0.05);
    gg.fillStyle = ink(C.slideYellow, 'print'); D.ell(gg, 0.12, 1.18, 0.1, 0.1);
    gg.fillStyle = ink('#f4d6b8'); D.ell(gg, -0.62, 1.24, 0.13, 0.13); D.rect(gg, -0.62, 1.04, 0.22, 0.38, 0.08);
    gg.fillStyle = ink('#513322'); D.ell(gg, 0.22, 1.98, 0.22, 0.2); D.ell(gg, 0, 1.88, 0.42, 0.38);
    gg.fillStyle = ink('#f4d6b8'); D.ell(gg, 0, 1.84, 0.34, 0.32);
    gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, -0.12, 1.88, 0.04, 0.05); D.ell(gg, 0.12, 1.88, 0.04, 0.05);
    gg.fillStyle = ink(C.seesawRed, 'print'); D.rect(gg, -0.1, 1.68, 0.2, 0.05, 0.02);
  }, { w: 1.8, h: 2.5, name: 'pg-coach-ece' });
}

export function pieceFriendZeynep() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.woodDark); D.ell(gg, -0.2, 0.12, 0.15, 0.1); D.ell(gg, 0.2, 0.12, 0.15, 0.1);
    gg.fillStyle = ink('#f4d6b8'); D.rect(gg, -0.26, 0.16, 0.18, 0.56, 0.06); D.rect(gg, 0.08, 0.16, 0.18, 0.56, 0.06);
    gg.fillStyle = ink(C.coral); D.poly(gg, [[-0.54, 0.62], [0.54, 0.62], [0.36, 1.48], [-0.36, 1.48]]);
    gg.fillStyle = ink(C.cream, 'print'); D.ell(gg, -0.12, 1.38, 0.14, 0.08); D.ell(gg, 0.12, 1.38, 0.14, 0.08);
    gg.fillStyle = ink('#f4d6b8'); D.ell(gg, 0.54, 1.32, 0.13, 0.13); D.rect(gg, 0.34, 1.12, 0.24, 0.36, 0.08);
    gg.fillStyle = ink('#683f28'); D.ell(gg, 0, 1.76, 0.44, 0.4);
    gg.fillStyle = ink('#f4d6b8'); D.ell(gg, 0, 1.72, 0.33, 0.31);
    gg.fillStyle = ink(C.seesawRed, 'print'); D.rect(gg, -0.34, 1.94, 0.68, 0.11, 0.05);
    gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, -0.11, 1.74, 0.04, 0.05); D.ell(gg, 0.11, 1.74, 0.04, 0.05);
    gg.fillStyle = ink(C.seesawRed, 'print'); D.rect(gg, -0.09, 1.56, 0.18, 0.05, 0.02);
  }, { w: 1.7, h: 2.35, name: 'pg-zeynep' });
}

export function pieceHoppityFrog() {
  return P2.drawnPiece((gg, ink) => {
    // Lily pad base
    gg.fillStyle = ink(C.leafC); D.ell(gg, 0, 0.28, 0.88, 0.24);
    gg.fillStyle = ink(C.frogGreen);
    D.ell(gg, -0.45, 0.48, 0.32, 0.24);
    D.ell(gg, 0.45, 0.48, 0.32, 0.24);
    D.ell(gg, 0, 0.84, 0.56, 0.48);
    gg.fillStyle = ink(C.frogLight, 'print'); D.ell(gg, 0, 0.7, 0.36, 0.28);
    // Big cute frog eyes on top
    gg.fillStyle = ink(C.frogGreen); D.ell(gg, -0.3, 1.28, 0.22, 0.22); D.ell(gg, 0.3, 1.28, 0.22, 0.22);
    gg.fillStyle = ink(C.cream, 'print'); D.ell(gg, -0.3, 1.28, 0.14, 0.14); D.ell(gg, 0.3, 1.28, 0.14, 0.14);
    gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, -0.29, 1.28, 0.07, 0.08); D.ell(gg, 0.29, 1.28, 0.07, 0.08);
    gg.fillStyle = ink(C.seesawRed, 'print'); D.ell(gg, -0.36, 0.98, 0.08, 0.05); D.ell(gg, 0.36, 0.98, 0.08, 0.05);
    gg.fillStyle = ink(C.ink, 'print'); D.rect(gg, -0.22, 0.92, 0.44, 0.05, 0.02);
  }, { w: 2.2, h: 1.95, name: 'pg-hoppity-frog' });
}

// ---- 9. Scenery Factories ----
export function createPlaygroundFactories(rnd) {
  return {
    blossomTree: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.woodDark); D.rect(gg, -0.26, 0.08, 0.52, 2.2, 0.12);
      gg.fillStyle = ink(C.blossomDark); D.ell(gg, 0, 2.8, 1.7, 1.4);
      gg.fillStyle = ink(C.blossomPink);
      D.ell(gg, -0.95, 2.75, 0.9, 0.85); D.ell(gg, 0.95, 2.75, 0.9, 0.85); D.ell(gg, 0, 3.35, 1.15, 0.98);
      gg.fillStyle = ink(C.blossomLight, 'print');
      for (const [fx, fy] of [[-0.8, 3.0], [-0.2, 3.6], [0.55, 3.25], [0.85, 2.55], [-0.35, 2.55], [0.15, 2.95]]) {
        D.ell(gg, fx, fy, 0.18, 0.18);
      }
    }, { w: 4.3, h: 4.7, name: `pg-blossom-${Math.floor(rnd() * 999)}` }),

    greenTree: () => P2.drawnPiece((gg, ink) => {
      const col = rnd() < 0.35 ? C.leafGold : C.leafA;
      const hi = rnd() < 0.35 ? '#d9b76c' : C.leafB;
      gg.fillStyle = ink(C.woodDark); D.rect(gg, -0.24, 0.08, 0.48, 2.0, 0.12);
      gg.fillStyle = ink(C.leafC); D.ell(gg, 0, 2.65, 1.55, 1.35);
      gg.fillStyle = ink(col); D.ell(gg, -0.7, 2.7, 0.9, 0.85); D.ell(gg, 0.7, 2.7, 0.9, 0.85); D.ell(gg, 0, 3.25, 1.0, 0.95);
      gg.fillStyle = ink(hi, 'print'); D.ell(gg, -0.3, 3.3, 0.35, 0.32); D.ell(gg, 0.4, 2.8, 0.32, 0.28);
    }, { w: 3.9, h: 4.5, name: `pg-tree-${Math.floor(rnd() * 999)}` }),

    parkBench: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.woodDark);
      D.rect(gg, -1.25, 0.08, 0.24, 1.58, 0.06); D.rect(gg, 1.01, 0.08, 0.24, 1.58, 0.06);
      gg.fillStyle = ink(C.wood);
      D.rect(gg, -1.45, 0.95, 2.9, 0.34, 0.08);
      D.rect(gg, -1.45, 1.38, 2.9, 0.3, 0.08);
      D.rect(gg, -1.5, 0.54, 3.0, 0.28, 0.08);
      gg.fillStyle = ink(C.cream, 'print');
      D.rect(gg, -1.35, 1.48, 2.7, 0.08, 0.03);
    }, { w: 3.5, h: 2.0, name: 'pg-park-bench' }),

    flowerBush: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.leafC); D.ell(gg, 0, 0.72, 1.15, 0.62);
      gg.fillStyle = ink(C.leafA); D.ell(gg, -0.5, 0.68, 0.65, 0.48); D.ell(gg, 0.5, 0.68, 0.65, 0.48);
      gg.fillStyle = ink(C.blossomLight, 'print');
      for (const [fx, fy] of [[-0.55, 0.78], [0, 0.94], [0.55, 0.74]]) D.ell(gg, fx, fy, 0.14, 0.14);
      gg.fillStyle = ink(C.slideYellow, 'print');
      for (const [fx, fy] of [[-0.55, 0.78], [0, 0.94], [0.55, 0.74]]) D.ell(gg, fx, fy, 0.06, 0.06);
    }, { w: 2.8, h: 1.7, name: `pg-bush-${Math.floor(rnd() * 999)}` }),

    tuft: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.leafB);
      D.poly(gg, [[-0.36, 0.08], [-0.46, 0.52], [-0.14, 0.22], [0, 0.66], [0.16, 0.22], [0.46, 0.52], [0.36, 0.08]]);
    }, { w: 1.2, h: 0.9, name: `pg-tuft-${Math.floor(rnd() * 999)}` }),

    hill: (tier = 0) => P2.drawnPiece((gg, ink) => {
      const col = [C.hill, P2.shade(C.hill, 0.12), C.hillLight][tier % 3];
      const hw = 5.8 - tier * 0.65, hh = 2.6 - tier * 0.35;
      const pts = [[-hw, 0.08]];
      for (let i = 0; i <= 16; i++) {
        const a = Math.PI - (i / 16) * Math.PI;
        pts.push([Math.cos(a) * hw, 0.08 + Math.sin(a) * hh]);
      }
      pts.push([hw, 0.08]);
      gg.fillStyle = ink(col); D.poly(gg, pts);
    }, { w: 13.0, h: 3.4, name: `pg-hill-${tier}` }),
  };
}

// ---- 10. Grand Finale Star Carousel Arch ----
export function pieceStarArch() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.woodDark);
    D.rect(gg, -2.5, 0.08, 0.44, 3.3, 0.1);
    D.rect(gg, 2.06, 0.08, 0.44, 3.3, 0.1);
    gg.fillStyle = ink(C.seesawRed);
    D.ell(gg, 0, 3.15, 2.72, 1.32);
    gg.fillStyle = ink(C.cream, 'print');
    D.ell(gg, 0, 2.95, 2.1, 0.95);
    gg.fillStyle = ink(C.slideYellow);
    D.ell(gg, 0, 4.3, 0.76, 0.76);
    gg.fillStyle = ink(C.cream, 'print');
    D.ell(gg, 0, 4.3, 0.36, 0.36);
    gg.fillStyle = ink(C.blossomPink, 'print');
    D.ell(gg, -1.6, 3.55, 0.25, 0.25); D.ell(gg, 1.6, 3.55, 0.25, 0.25);
  }, { w: 6.2, h: 5.5, name: 'pg-star-arch' });
}

// ---- 11. Click Ring Marker ----
export function buildClickMark() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.72, 24),
    new THREE.MeshBasicMaterial({ color: C.slideYellow, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  g.add(ring);
  g.visible = false;
  return g;
}
