// Ceyling: Sunny Schoolyard — Custom Schoolyard Storybook Papercraft Pieces
// Built exclusively on paperkit-2d and paperkit-3d (matte cardstock, cut edges, layered motifs).
// Tailored for MEB Grade 2 Units 1-3: Words · Friends · Classroom.

import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, boxFold } from 'papercraft/lib/paperkit-3d.js';

const D = P2.draw2;
const tri = (g, x1, y1, x2, y2, x3, y3) => D.poly(g, [[x1, y1], [x2, y2], [x3, y3]]);

// ---- 1. Original Sunny Schoolyard Palette (matte warm sandstone, terracotta, chalkboard green, school-bus yellow) ----
export const C = {
  // Ground & courtyard (muted & pale so standing cards pop crisply)
  ground: '#ddd8b4',
  washGrass: '#c1cca0',
  washSun: '#e6dfc0',
  courtyard: '#eadfc4',
  courtyardDark: '#d8c9a5',
  brickPath: '#e0c7aa',
  brickEdge: '#b89476',

  // Foliage (Mediterranean plane trees & sunny hedges)
  leafA: '#6b9454',
  leafB: '#82aa60',
  leafC: '#567d46',
  hedge: '#5c8a50',
  hill: '#92ab8c',
  hillLight: '#b4c6a9',

  // School architecture
  plaster: '#f3e8d0',
  plasterWarm: '#ead5a8',
  roofTile: '#c45a43',
  roofDark: '#9e4130',
  trimCream: '#f6efe0',
  doorBlue: '#3e6e94',
  windowSky: '#b6d5e0',
  windowWarm: '#f6d479',
  chalkGreen: '#3b664e',
  wood: '#a57247',
  woodDark: '#6f4729',
  stone: '#c2b69f',

  // School props & toys
  busYellow: '#e6b647',
  pencilYellow: '#ebc14b',
  bookRed: '#c54b3e',
  rulerBlue: '#4882a8',
  slideBlue: '#4e8cb5',
  flagRed: '#c24338',
  bellGold: '#d8a238',
  coral: '#d46b56',
  teal: '#2f6c69',
  ink: '#3d281a',
  cream: '#f7f0df',
};

const mound = (rnd, w, h, lobes = 7, depth = 0.16) => P2.shape.mound(rnd, { w, h, lobes, depth });

// ---- 2. Shared Layered Card Painters ----
function paintWoodPlanks(col, { planks = 4, vertical = false } = {}) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(col, 0.08), P2.shade(col, -0.14), 0.5);
    P.felt(0.75);
    P.layer((g) => {
      for (let i = 0; i < planks; i++) {
        g.fillStyle = i % 2 ? P2.shade(col, -0.07) : P2.shade(col, 0.06);
        const f0 = i / planks, f1 = (i + 1) / planks;
        if (vertical) {
          g.fillRect(box.x0 + box.w * f0 + box.w * 0.012, box.y0 - 1, box.w * (f1 - f0) - box.w * 0.024, box.h + 2);
        } else {
          g.fillRect(box.x0 - 1, box.y0 + box.h * f0 + box.h * 0.014, box.w + 2, box.h * (f1 - f0) - box.h * 0.028);
        }
      }
    }, col, { lip: 0.65, depth: 0.65 });
    P.marks('grain', { color: P2.shade(col, -0.35), alpha: 0.25, size: 0.06, angle: vertical ? Math.PI / 2 : 0 });
    P.innerShade(P2.shade(col, -0.5), { alpha: 0.28, blurPx: 8 });
  };
}

function paintRoofTiles(roofCol) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(roofCol, 0.14), P2.shade(roofCol, -0.2), 0.52);
    P.felt(0.75);
    P2.scallopTiles(P, box, { color: P2.shade(roofCol, -0.24), rows: 5 });
    P.marks('scallop', { color: P2.shade(roofCol, -0.32), alpha: 0.52, size: 0.13 });
    P.marks('scallop', { color: P2.mix(roofCol, C.cream, 0.25), alpha: 0.24, size: 0.13 });
    P.innerShade(P2.shade(roofCol, -0.55), { alpha: 0.3, blurPx: 8 });
  };
}

function paintSchoolFacade({ w, wallH }) {
  return (P) => {
    const { box } = P;
    // Warm cream plaster with subtle wainscoting base
    P.gradient(P2.shade(C.plaster, 0.06), P2.shade(C.plaster, -0.08), 0.5);
    P.felt(0.75);
    P.layer((g) => {
      g.fillStyle = C.plasterWarm;
      g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.26);
      g.fillStyle = C.roofTile;
      g.fillRect(box.x0 - 1, box.y0 + box.h * 0.25, box.w + 2, box.h * 0.045);
    }, C.plasterWarm, { lip: 0.5, depth: 0.45 });

    // Double blue school doors at center
    P.layer((g) => {
      const dw = box.w * 0.22, dh = box.h * 0.52;
      const dx = -dw / 2, dy = box.y0;
      g.fillStyle = C.trimCream;
      g.fillRect(dx - 0.14, dy, dw + 0.28, dh + 0.14);
      g.fillStyle = C.doorBlue;
      g.fillRect(dx, dy, dw / 2 - 0.04, dh);
      g.fillRect(dx + dw / 2 + 0.04, dy, dw / 2 - 0.04, dh);
      // Small arched transom light
      g.fillStyle = C.windowWarm;
      g.fillRect(dx + 0.08, dy + dh * 0.62, dw / 2 - 0.2, dh * 0.26);
      g.fillRect(dx + dw / 2 + 0.12, dy + dh * 0.62, dw / 2 - 0.2, dh * 0.26);
      // Brass handles
      g.fillStyle = C.bellGold;
      g.beginPath(); g.arc(-0.14, dy + dh * 0.42, 0.09, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(0.14, dy + dh * 0.42, 0.09, 0, Math.PI * 2); g.fill();
    }, C.doorBlue, { lip: 0.65, depth: 0.7 });

    // Two tall sunny classroom windows flanking the door (2 on each side!)
    const winXs = [-box.w * 0.36, -box.w * 0.22, box.w * 0.22, box.w * 0.36];
    P.layer((g) => {
      for (const wx of winXs) {
        const ww = box.w * 0.105, wh = box.h * 0.36;
        const wy = box.y0 + box.h * 0.36;
        g.fillStyle = C.trimCream;
        g.fillRect(wx - ww / 2 - 0.08, wy - 0.08, ww + 0.16, wh + 0.16);
        g.fillStyle = C.windowWarm;
        g.fillRect(wx - ww / 2, wy, ww, wh);
        // Window mullions
        g.fillStyle = C.trimCream;
        g.fillRect(wx - 0.03, wy, 0.06, wh);
        g.fillRect(wx - ww / 2, wy + wh * 0.48, ww, 0.06);
        // Little planter sill
        g.fillStyle = C.roofTile;
        g.fillRect(wx - ww / 2 - 0.1, wy - 0.14, ww + 0.2, 0.1);
      }
    }, C.trimCream, { lip: 0.55, depth: 0.6 });

    // Banner sign above the door: "SCHOOL"
    P.layer((g) => {
      const sw = box.w * 0.32, sh = box.h * 0.16;
      const sx = -sw / 2, sy = box.y0 + box.h * 0.72;
      g.fillStyle = C.teal;
      g.fillRect(sx, sy, sw, sh);
      g.strokeStyle = C.trimCream;
      g.lineWidth = 0.05;
      g.strokeRect(sx + 0.08, sy + 0.07, sw - 0.16, sh - 0.14);
      g.fillStyle = C.cream;
      g.font = `700 ${Math.max(12, Math.round(sh * 24))}px Georgia, serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('SCHOOL', 0, sy + sh * 0.52);
    }, C.teal, { lip: 0.5, depth: 0.5 });

    P.innerShade(P2.shade(C.plaster, -0.45), { alpha: 0.24, blurPx: 8 });
  };
}

function paintSchoolGable() {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.plaster, 0.05), P2.shade(C.plaster, -0.1), 0.5);
    P.felt(0.75);
    P.layer((g) => {
      g.fillStyle = C.plasterWarm;
      g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.22);
      // Warm round attic window
      g.fillStyle = C.trimCream;
      g.beginPath(); g.arc(0, box.y0 + box.h * 0.58, box.w * 0.14, 0, Math.PI * 2); g.fill();
      g.fillStyle = C.windowSky;
      g.beginPath(); g.arc(0, box.y0 + box.h * 0.58, box.w * 0.11, 0, Math.PI * 2); g.fill();
    }, C.plasterWarm, { lip: 0.5, depth: 0.5 });
    P.innerShade(P2.shade(C.plaster, -0.45), { alpha: 0.24, blurPx: 8 });
  };
}

// ---- 3. Main Schoolhouse Building (with Clock Turret & Welcoming Canopy) ----
export function buildSchoolhouse({ paper, print, seed = 101 }) {
  const w = 9.8, d = 4.6, wallH = 4.2, roofH = 2.6;
  const g = boxFold({
    w, d, wallH, roofH, paper, seed, print,
    paints: {
      front: paintSchoolFacade({ w, wallH }),
      gable: paintSchoolGable(),
      roof: paintRoofTiles(C.roofTile),
    },
  });

  // Cute round clock medallion rising from the center of the roof ridge!
  const turret = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.plasterWarm);
    D.rect(gg, -0.82, 0, 1.64, 1.65, 0.18);
    gg.fillStyle = ink(C.roofTile);
    tri(gg, -1.05, 1.48, 0, 2.38, 1.05, 1.48);
    gg.fillStyle = ink(C.trimCream, 'print');
    D.ell(gg, 0, 0.92, 0.5, 0.5);
    // Clock hands
    gg.fillStyle = ink(C.ink, 'print');
    D.rect(gg, -0.05, 0.88, 0.1, 0.34, 0.03);
    D.rect(gg, -0.05, 0.88, 0.28, 0.09, 0.03);
  }, { w: 2.3, h: 2.5, name: 'school-clock-turret' });

  const turretCard = makeCard(turret[0], {
    paint: turret[1], paper, thickness: 0.1, edgeWidth: 0.06, back: 'mirror', seed: seed + 17, folds: ['bottom'],
    pxPerUnit: print?.pxPerUnit ?? 48, effects: print?.effects ?? 1,
  });
  turretCard.position.set(0, -0.1, 0.2);
  g.userData.ridge.add(turretCard);

  // Striped red-and-cream canopy awning over the front door
  const awW = 2.8, awD = 1.05;
  const awningPts = [[-awW / 2, awD], [awW / 2, awD]];
  const scallops = 5;
  for (let i = scallops; i >= 0; i--) {
    const x = -awW / 2 + (awW * i) / scallops;
    awningPts.push([x, 0.14]);
    if (i > 0) awningPts.push([x - awW / (scallops * 2), 0]);
  }
  const awning = makeCard(awningPts, {
    paper, thickness: 0.06, edgeWidth: 0.05, back: 'mirror', seed: seed + 23, folds: ['top'],
    pxPerUnit: print?.pxPerUnit ?? 48, effects: print?.effects ?? 1,
    paint: (P) => {
      const { box } = P;
      P.fill(C.trimCream);
      P.felt(0.7);
      P.layer((gg) => {
        for (let i = 0; i < 5; i++) {
          if (i % 2 === 0) {
            gg.fillStyle = C.flagRed;
            gg.fillRect(box.x0 + (box.w * i) / 5, box.y0 - 0.1, box.w / 5, box.h + 0.2);
          }
        }
      }, C.flagRed, { lip: 0.55, depth: 0.65 });
    },
  });
  const frontPanel = g.children[0];
  if (frontPanel) {
    const awPivot = new THREE.Group();
    awPivot.position.set(0, wallH * 0.58, 0.1);
    awning.position.set(0, -awD, 0);
    awPivot.rotation.x = -0.95;
    awPivot.add(awning);
    frontPanel.add(awPivot);
  }
  return g;
}

// ---- 4. Yellow Paper School Bus (Multi-Card Standing Cutout!) ----
export function buildSchoolBus(paper, seed = 140) {
  const g = new THREE.Group();
  const body = P2.drawnPiece((gg, ink) => {
    // Tires connected solidly to the bus chassis
    gg.fillStyle = ink(C.ink);
    D.ell(gg, -1.7, 0.50, 0.48, 0.48);
    D.ell(gg, 1.55, 0.50, 0.48, 0.48);
    // Main yellow bus body
    gg.fillStyle = ink(C.busYellow);
    D.rect(gg, -2.6, 0.50, 5.2, 2.0, 0.34);
    // Bonnet nose at right
    D.rect(gg, 2.1, 0.50, 0.85, 1.28, 0.24);
    // Stripe along center
    gg.fillStyle = ink(C.ink, 'print');
    D.rect(gg, -2.55, 1.23, 4.9, 0.16, 0.04);
    // 4 sky-blue windows
    gg.fillStyle = ink(C.windowSky, 'print');
    for (const wx of [-2.15, -1.1, -0.05, 1.0]) {
      D.rect(gg, wx, 1.56, 0.82, 0.66, 0.12);
    }
    // Red taillight & warm headlight
    gg.fillStyle = ink(C.bookRed, 'print');
    D.ell(gg, -2.42, 0.98, 0.14, 0.14);
    gg.fillStyle = ink(C.cream, 'print');
    D.ell(gg, 2.75, 1.04, 0.16, 0.18);
    // Hubcaps
    D.ell(gg, -1.7, 0.50, 0.2, 0.2);
    D.ell(gg, 1.55, 0.50, 0.2, 0.2);
  }, { w: 7.0, h: 3.1, name: 'school-bus' });

  const mainCard = makeCard(body[0], {
    paint: body[1], paper, thickness: 0.14, edgeWidth: 0.07, back: 'mirror', seed, pxPerUnit: 52,
  });
  mainCard.position.z = 0.08;
  g.add(mainCard);

  // Second parallel card gives the paper bus chunky pop-up toy depth!
  const backCard = makeCard(body[0], {
    paint: (P) => {
      P.fill(P2.shade(C.busYellow, -0.18));
      P.felt(0.75);
      P.innerShade(P2.shade(C.busYellow, -0.5), { alpha: 0.35, blurPx: 8 });
    },
    paper, thickness: 0.12, edgeWidth: 0.06, back: 'kraft', seed: seed + 5, pxPerUnit: 36,
  });
  backCard.position.z = -0.32;
  g.add(backCard);

  return g;
}

// ---- 5. Milo (Hero 3D Paper Model wearing his Blue School Backpack!) ----
export function buildMiloSchoolDoll(paper) {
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

  const tunic = C.doorBlue, scarf = C.busYellow, cap = C.flagRed, pants = '#4b5a68', skin = '#f4d9ba', hair = '#6e4226';
  const Z = { cap: 0.16, face: 0.08, tunic: 0, legs: -0.16 };

  // Torso with yellow scarf & bright school crest
  const tunicFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(tunic); D.rect(gg, -0.38, 0, 0.76, 1.24, 0.22);
    gg.fillStyle = ink(scarf); D.rect(gg, -0.32, 1.04, 0.64, 0.22, 0.09);
    gg.fillStyle = ink(scarf, 'print'); D.rect(gg, 0.08, 0.72, 0.16, 0.36, 0.05);
    gg.fillStyle = ink(C.cream, 'print'); D.ell(gg, -0.16, 0.76, 0.11, 0.11);
    gg.fillStyle = ink(C.woodDark, 'print'); D.rect(gg, -0.38, 0.36, 0.76, 0.08);
  }, { w: 0.85, h: 1.3, name: 'milo-school-tunic' });
  const tunicY = 0.78, tx = ext(tunicFront), tunicTop = tunicY + tx.y1;
  card(tunicFront, 401, { y: tunicY, z: Z.tunic, back: plain(P2.shade(tunic, -0.06)), name: 'tunic' });

  // Blue & gold school backpack tucked cleanly behind Milo's upper back (above leg-side swing clearance!)
  const pack = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.coral); D.rect(gg, -0.34, 0, 0.68, 0.78, 0.18);
    gg.fillStyle = ink(C.busYellow, 'print'); D.rect(gg, -0.24, 0.12, 0.48, 0.3, 0.09);
    gg.fillStyle = ink(C.trimCream, 'print'); D.rect(gg, -0.14, 0.48, 0.28, 0.11, 0.05);
  }, { w: 0.78, h: 0.9, name: 'milo-backpack' });
  card(pack, 405, { y: tunicY + 0.34, z: Z.legs - 0.18, name: 'backpack' });

  // Legs
  const legF = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(pants); D.rect(gg, -0.1, 0.2, 0.2, 0.78, 0.06);
    gg.fillStyle = ink('#6b3f23'); D.rect(gg, -0.12, 0, 0.24, 0.22, 0.07);
  }, { w: 0.3, h: 1.0, name: `ms-leg-${i}` });
  const legS = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(pants, -0.08)); D.rect(gg, -0.1, 0.2, 0.2, 0.78, 0.06);
    gg.fillStyle = ink('#6b3f23'); D.rect(gg, -0.1, 0, 0.3, 0.22, 0.08);
  }, { w: 0.45, h: 1.0, name: `ms-leg-side-${i}` });
  const hipX = ext(legF(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip);
    const side = legS(i);
    card(legF(i), 410 + i, { y: -0.97, parent: hip, name: `leg-${i}` });
    card(side, 420 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg-side-${i}` });
    return hip;
  });

  // Face
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.36, 0.37);
    gg.fillStyle = ink(hair, 'print'); D.rect(gg, -0.31, 0.52, 0.62, 0.14, 0.07);
    gg.fillStyle = ink(C.ink, 'print');
    D.ell(gg, -0.13, 0.38, 0.055, 0.065);
    D.ell(gg, 0.13, 0.38, 0.055, 0.065);
    gg.fillStyle = ink('#e38a82', 'print');
    D.ell(gg, -0.22, 0.27, 0.07, 0.04);
    D.ell(gg, 0.22, 0.27, 0.07, 0.04);
    gg.fillStyle = ink(C.ink, 'print');
    D.rect(gg, -0.09, 0.2, 0.18, 0.045, 0.02);
  }, { w: 0.84, h: 0.86, name: 'milo-school-face' });
  card(face, 430, { y: tunicTop - 0.1, z: Z.face, back: plain(hair), name: 'face' });

  // Red School Cap
  const capP = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(cap);
    D.ell(gg, 0, 0.30, 0.42, 0.28);
    D.rect(gg, -0.44, 0.14, 0.88, 0.14, 0.07);
    gg.fillStyle = ink(C.busYellow, 'print');
    D.ell(gg, 0, 0.54, 0.08, 0.08);
  }, { w: 1.12, h: 0.78, name: 'milo-school-cap' });
  card(capP, 435, { y: tunicTop + 0.26, z: Z.cap, back: plain(cap), name: 'cap' });

  // Arms
  const armP = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(tunic); D.rect(gg, -0.095, 0.14, 0.19, 0.62, 0.08);
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.11, 0.1, 0.1);
  }, { w: 0.28, h: 0.82, name: `ms-arm-${i}` });
  const arms = [-1, 1].map((s, i) => {
    const sh = new THREE.Group(); sh.position.set(s * (tx.x1 + 0.18), tunicTop - 0.16, Z.tunic); body.add(sh);
    card(armP(i), 440 + i, { y: -0.7, parent: sh, name: `arm-${i}` });
    return sh;
  });

  // Natural stride hook required by harness.js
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

// ---- 6. Schoolyard NPC Characters (Single Connected Silhouettes!) ----
export function pieceTeacherAda() {
  return P2.drawnPiece((gg, ink) => {
    // Shoes & teal skirt
    gg.fillStyle = ink(C.woodDark);
    D.ell(gg, -0.26, 0.1, 0.17, 0.1);
    D.ell(gg, 0.26, 0.1, 0.17, 0.1);
    gg.fillStyle = ink(C.teal);
    D.poly(gg, [[-0.58, 0.14], [0.58, 0.14], [0.42, 1.38], [-0.42, 1.38]]);
    // Cream blouse collar & red storybook
    gg.fillStyle = ink(C.cream, 'print');
    D.poly(gg, [[-0.22, 1.38], [0.22, 1.38], [0, 1.08]]);
    gg.fillStyle = ink(C.bookRed);
    D.rect(gg, 0.34, 0.72, 0.42, 0.52, 0.06);
    gg.fillStyle = ink(C.busYellow, 'print');
    D.rect(gg, 0.4, 0.84, 0.3, 0.08, 0.03);
    // Warm waving hand
    gg.fillStyle = ink('#f4d6b8');
    D.ell(gg, -0.58, 1.08, 0.13, 0.13);
    D.rect(gg, -0.54, 0.96, 0.22, 0.36, 0.08);
    // Head + chestnut bun hair
    gg.fillStyle = ink('#6d3f24');
    D.ell(gg, 0, 2.02, 0.24, 0.22);
    D.ell(gg, 0, 1.72, 0.42, 0.38);
    gg.fillStyle = ink('#f4d6b8');
    D.ell(gg, 0, 1.66, 0.34, 0.33);
    // Friendly round glasses & smile
    gg.fillStyle = ink(C.ink, 'print');
    D.ell(gg, -0.14, 1.68, 0.09, 0.09);
    D.ell(gg, 0.14, 1.68, 0.09, 0.09);
    gg.fillStyle = ink('#f4d6b8', 'print');
    D.ell(gg, -0.14, 1.68, 0.055, 0.055);
    D.ell(gg, 0.14, 1.68, 0.055, 0.055);
    gg.fillStyle = ink(C.ink, 'print');
    D.ell(gg, -0.14, 1.68, 0.025, 0.03);
    D.ell(gg, 0.14, 1.68, 0.025, 0.03);
    gg.fillStyle = ink(C.flagRed, 'print');
    D.rect(gg, -0.1, 1.48, 0.2, 0.05, 0.02);
  }, { w: 1.8, h: 2.5, name: 'ms-ada-teacher' });
}

export function pieceFriendSam() {
  return P2.drawnPiece((gg, ink) => {
    // Sneakers & denim legs
    gg.fillStyle = ink(C.ink);
    D.ell(gg, -0.22, 0.1, 0.16, 0.1);
    D.ell(gg, 0.22, 0.1, 0.16, 0.1);
    gg.fillStyle = ink('#4e6a85');
    D.rect(gg, -0.32, 0.12, 0.24, 0.62, 0.08);
    D.rect(gg, 0.08, 0.12, 0.24, 0.62, 0.08);
    // Green & cream striped T-shirt
    gg.fillStyle = ink(C.leafA);
    D.rect(gg, -0.44, 0.66, 0.88, 0.78, 0.18);
    gg.fillStyle = ink(C.cream, 'print');
    D.rect(gg, -0.42, 0.9, 0.84, 0.13);
    D.rect(gg, -0.42, 1.16, 0.84, 0.13);
    // Waving right arm raised high!
    gg.fillStyle = ink('#f0caa4');
    D.rect(gg, 0.34, 1.18, 0.22, 0.48, 0.08);
    D.ell(gg, 0.48, 1.68, 0.13, 0.13);
    // Left arm
    D.ell(gg, -0.52, 0.86, 0.12, 0.12);
    // Curly hair + smiling face
    gg.fillStyle = ink('#4f311c');
    D.ell(gg, 0, 1.78, 0.42, 0.38);
    gg.fillStyle = ink('#f0caa4');
    D.ell(gg, 0, 1.68, 0.34, 0.32);
    gg.fillStyle = ink(C.ink, 'print');
    D.ell(gg, -0.12, 1.7, 0.045, 0.055);
    D.ell(gg, 0.12, 1.7, 0.045, 0.055);
    D.rect(gg, -0.1, 1.52, 0.2, 0.05, 0.02);
  }, { w: 1.7, h: 2.3, name: 'sam-friend' });
}

export function pieceFriendToma() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.woodDark);
    D.ell(gg, -0.22, 0.1, 0.16, 0.1);
    D.ell(gg, 0.22, 0.1, 0.16, 0.1);
    gg.fillStyle = ink(C.ink);
    D.rect(gg, -0.32, 0.12, 0.24, 0.62, 0.08);
    D.rect(gg, 0.08, 0.12, 0.24, 0.62, 0.08);
    // Coral sporty jersey
    gg.fillStyle = ink(C.coral);
    D.rect(gg, -0.44, 0.66, 0.88, 0.78, 0.18);
    gg.fillStyle = ink(C.busYellow, 'print');
    D.rect(gg, -0.16, 0.88, 0.32, 0.32, 0.06);
    // Soccer ball held beside hip
    gg.fillStyle = ink(C.cream);
    D.ell(gg, -0.52, 0.82, 0.28, 0.28);
    gg.fillStyle = ink(C.ink, 'print');
    D.ell(gg, -0.52, 0.82, 0.1, 0.1);
    // Head & sporty yellow headband
    gg.fillStyle = ink('#8d5528');
    D.ell(gg, 0, 1.78, 0.4, 0.35);
    gg.fillStyle = ink('#f4d6b8');
    D.ell(gg, 0, 1.68, 0.33, 0.32);
    gg.fillStyle = ink(C.busYellow, 'print');
    D.rect(gg, -0.34, 1.84, 0.68, 0.12, 0.05);
    gg.fillStyle = ink(C.ink, 'print');
    D.ell(gg, -0.12, 1.68, 0.045, 0.055);
    D.ell(gg, 0.12, 1.68, 0.045, 0.055);
    D.rect(gg, -0.1, 1.51, 0.2, 0.05, 0.02);
  }, { w: 1.75, h: 2.3, name: 'toma-friend' });
}

// School Bell Stand with Pipi the Clever Parrot perched solidly on top!
export function pieceSchoolBellParrot() {
  return P2.drawnPiece((gg, ink) => {
    // Sturdy base & arched wooden frame
    gg.fillStyle = ink(C.stone);
    D.rect(gg, -0.82, 0, 1.64, 0.24, 0.06);
    gg.fillStyle = ink(C.woodDark);
    D.rect(gg, -0.66, 0.18, 0.2, 1.72, 0.05);
    D.rect(gg, 0.46, 0.18, 0.2, 1.72, 0.05);
    D.rect(gg, -0.82, 1.74, 1.64, 0.26, 0.07);
    // Golden school bell hanging inside the arch
    gg.fillStyle = ink(C.bellGold);
    D.rect(gg, -0.1, 1.48, 0.2, 0.34, 0.04);
    D.poly(gg, [[-0.46, 0.88], [0.46, 0.88], [0.3, 1.5], [-0.3, 1.5]]);
    D.ell(gg, 0, 0.84, 0.14, 0.12);
    // Pipi the Clever Parrot perched solidly right on the crossbar!
    gg.fillStyle = ink(C.teal);
    D.ell(gg, 0, 2.38, 0.34, 0.42);
    gg.fillStyle = ink(C.busYellow, 'print');
    D.ell(gg, 0.12, 2.28, 0.16, 0.22);
    gg.fillStyle = ink(C.flagRed);
    D.ell(gg, -0.02, 2.8, 0.26, 0.24);
    tri(gg, -0.14, 2.98, 0.04, 3.16, 0.14, 2.96);
    gg.fillStyle = ink(C.busYellow);
    tri(gg, 0.2, 2.84, 0.48, 2.74, 0.2, 2.66);
    gg.fillStyle = ink(C.cream, 'print');
    D.ell(gg, 0.08, 2.83, 0.09, 0.09);
    gg.fillStyle = ink(C.ink, 'print');
    D.ell(gg, 0.1, 2.83, 0.04, 0.045);
  }, { w: 2.0, h: 3.3, name: 'bell-parrot-stand' });
}

// ---- 7. Collectibles on Pale Glue Tabs (Yellow Pencil, Red Book, Blue Ruler) ----
export function buildSupplyCard(kind, paper, seed) {
  const g = new THREE.Group();
  const tabPts = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    return [Math.cos(a) * 1.15, Math.sin(a) * 1.15];
  });
  const tab = makeCard(tabPts, {
    paper, thickness: 0.035, edgeWidth: 0.05, back: false, seed: seed + 1, folds: [],
    pxPerUnit: 40,
    paint: (P) => {
      P.fill('#f5ecd8');
      P.felt(0.6);
      P.draw((gg) => {
        gg.strokeStyle = P2.rgba(C.ink, 0.34);
        gg.lineWidth = 0.06;
        gg.setLineDash([0.16, 0.14]);
        gg.beginPath(); gg.arc(0, 0, 0.84, 0, Math.PI * 2); gg.stroke();
        gg.setLineDash([]);
      });
    },
  });
  tab.rotation.x = -Math.PI / 2;
  tab.position.y = 0.02;
  tab.receiveShadow = true;
  g.add(tab);

  let piece;
  if (kind === 'pencil') {
    piece = P2.drawnPiece((gg, ink) => {
      // Standing diagonal yellow pencil with eraser & sharpened tip
      gg.fillStyle = ink(C.pencilYellow);
      D.poly(gg, [[-0.45, 0.16], [0.15, 0.16], [0.35, 1.32], [-0.25, 1.32]]);
      gg.fillStyle = ink('#e48c8a');
      D.rect(gg, -0.26, 1.24, 0.62, 0.24, 0.08);
      gg.fillStyle = ink(C.stone, 'print');
      D.rect(gg, -0.26, 1.16, 0.62, 0.12);
      gg.fillStyle = ink(C.plasterWarm);
      tri(gg, -0.45, 0.18, -0.15, 0.0, 0.15, 0.18);
      gg.fillStyle = ink(C.ink, 'print');
      tri(gg, -0.26, 0.07, -0.15, 0.0, -0.04, 0.07);
    }, { w: 1.4, h: 1.7, name: 'yellow-pencil' });
  } else if (kind === 'book') {
    piece = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.bookRed);
      D.rect(gg, -0.56, 0.12, 1.12, 1.32, 0.12);
      gg.fillStyle = ink(C.cream, 'print');
      D.rect(gg, -0.34, 0.12, 0.14, 1.32);
      D.rect(gg, -0.08, 0.88, 0.5, 0.3, 0.06);
      gg.fillStyle = ink(C.busYellow, 'print');
      D.rect(gg, 0.18, 0.1, 0.14, 0.42);
    }, { w: 1.5, h: 1.65, name: 'red-book' });
  } else {
    piece = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.rulerBlue);
      D.rect(gg, -0.32, 0.08, 0.64, 1.46, 0.1);
      gg.fillStyle = ink(C.cream, 'print');
      for (let i = 0; i < 6; i++) {
        const w = i % 2 === 0 ? 0.3 : 0.18;
        D.rect(gg, -0.3, 0.24 + i * 0.21, w, 0.06);
      }
      gg.fillStyle = ink(C.busYellow, 'print');
      D.ell(gg, 0.08, 1.36, 0.09, 0.09);
    }, { w: 1.2, h: 1.7, name: 'blue-ruler' });
  }

  const cardHolder = new THREE.Group();
  const card = makeCard(piece[0], {
    paint: piece[1], paper, thickness: 0.08, edgeWidth: 0.06, back: 'mirror', seed: seed + 5, pxPerUnit: 56,
  });
  card.rotation.x = -0.22;
  cardHolder.position.set(0, 0.05, 0);
  cardHolder.add(card);
  g.add(cardHolder);
  g.userData.cardHolder = cardHolder;
  g.userData.tab = tab;
  return g;
}

// ---- 8. Schoolyard Landmarks, Classroom Props & Flora ----
export function createSchoolyardFactories(rnd) {
  const between = (a, b) => a + rnd() * (b - a);

  const paintPlaneTree = (leafCol) => (P) => {
    const { box, r } = P;
    const dark = P2.shade(leafCol, -0.26);
    const light = P2.mix(leafCol, C.cream, 0.25);
    const trunkTop = box.y0 + box.h * 0.28;
    P.gradient(P2.shade(leafCol, 0.1), dark, 0.52);
    P.felt(0.78);
    // Plane tree pale dappled trunk
    P.layer((g) => {
      g.fillStyle = '#8b7358';
      const tw = box.w * 0.2;
      g.beginPath();
      g.moveTo(-tw * 0.65, box.y0 - 0.1);
      g.lineTo(tw * 0.65, box.y0 - 0.1);
      g.lineTo(tw * 0.42, trunkTop + box.h * 0.14);
      g.lineTo(-tw * 0.42, trunkTop + box.h * 0.14);
      g.closePath();
      g.fill();
      g.fillStyle = '#cfc2a8';
      g.beginPath(); g.ellipse(-tw * 0.14, box.y0 + box.h * 0.14, tw * 0.16, box.h * 0.08, 0.2, 0, Math.PI * 2); g.fill();
    }, '#8b7358', { lip: 0.6, depth: 0.65 });
    P.layer((g) => {
      g.fillStyle = light;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + r() * 0.3;
        const rad = (0.14 + r() * 0.22) * box.w;
        const cx = Math.cos(a) * rad, cy = trunkTop + box.h * 0.36 + Math.sin(a) * box.h * 0.2;
        const lr = box.w * (0.095 + r() * 0.04);
        g.beginPath(); g.ellipse(cx, cy, lr * 1.2, lr * 0.78, a, 0, Math.PI * 2); g.fill();
      }
    }, light, { lip: 0.72, depth: 0.8 });
    P.innerShade(P2.shade(leafCol, -0.5), { alpha: 0.3, blurPx: 8 });
  };

  return {
    planeTree: () => {
      const w = between(4.2, 5.2), h = between(5.0, 6.2);
      const col = [C.leafA, C.leafB, C.leafC][Math.floor(rnd() * 3)];
      const crown = mound(rnd, w, h * 0.7, 7, 0.16).map(([x, y]) => [x, y + h * 0.3]);
      const pts = [[-w * 0.09, 0], [w * 0.09, 0], ...crown];
      return [pts, paintPlaneTree(col)];
    },

    flowerBush: () => {
      const w = between(2.2, 2.8), h = between(1.2, 1.55);
      return [mound(rnd, w, h, 6, 0.18), (P) => {
        const { box, r } = P;
        P.gradient(P2.shade(C.leafB, 0.08), P2.shade(C.hedge, -0.18), 0.5);
        P.felt(0.76);
        P.layer((g) => {
          const cols = [C.busYellow, C.coral, C.cream];
          for (let i = 0; i < 6; i++) {
            g.fillStyle = cols[i % cols.length];
            const fx = (r() - 0.5) * box.w * 0.65, fy = box.y0 + box.h * (0.28 + r() * 0.45);
            g.beginPath(); g.arc(fx, fy, box.w * 0.06, 0, Math.PI * 2); g.fill();
          }
        }, C.busYellow, { lip: 0.5, depth: 0.55 });
        P.innerShade(P2.shade(C.hedge, -0.5), { alpha: 0.28, blurPx: 7 });
      }];
    },

    tuft: () => [
      mound(rnd, between(1.3, 1.8), between(0.6, 0.9), 5, 0.22),
      (P) => {
        P.gradient(P2.shade(C.leafB, 0.08), P2.shade(C.leafA, -0.18), 0.5);
        P.felt(0.75);
        P.innerShade(P2.shade(C.leafA, -0.45), { alpha: 0.25, blurPx: 6 });
      },
    ],

    chalkboard: () => P2.drawnPiece((gg, ink) => {
      // Sturdy wooden easel legs connected to frame
      gg.fillStyle = ink(C.woodDark);
      D.rect(gg, -1.2, 0, 0.22, 1.4, 0.05);
      D.rect(gg, 0.98, 0, 0.22, 1.4, 0.05);
      // Outer wooden board frame
      gg.fillStyle = ink(C.wood);
      D.rect(gg, -1.48, 0.72, 2.96, 1.9, 0.12);
      // Chalkboard slate green inner panel
      gg.fillStyle = ink(C.chalkGreen, 'print');
      D.rect(gg, -1.32, 0.88, 2.64, 1.58, 0.08);
      // Chalk doodles: cute sun + chalk lines
      gg.fillStyle = ink(C.cream, 'print');
      D.rect(gg, -1.04, 1.94, 1.1, 0.1, 0.04);
      D.rect(gg, -1.04, 1.62, 0.82, 0.1, 0.04);
      D.rect(gg, -1.04, 1.3, 1.24, 0.1, 0.04);
      gg.fillStyle = ink(C.busYellow, 'print');
      D.ell(gg, 0.72, 1.88, 0.28, 0.28);
      // Chalk tray
      gg.fillStyle = ink(C.cream, 'print');
      D.rect(gg, -0.5, 0.82, 0.36, 0.09, 0.03);
    }, { w: 3.3, h: 2.9, name: 'chalkboard' }),

    schoolDesk: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.woodDark);
      D.rect(gg, -0.95, 0, 0.2, 1.12, 0.04);
      D.rect(gg, 0.75, 0, 0.2, 1.12, 0.04);
      gg.fillStyle = ink(C.wood);
      D.rect(gg, -1.12, 0.92, 2.24, 0.34, 0.08);
      gg.fillStyle = ink(C.cream, 'print');
      D.rect(gg, -0.45, 1.06, 0.62, 0.16, 0.03);
      // Little wooden chair bar connecting both legs into one solid silhouette
      gg.fillStyle = ink(C.doorBlue);
      D.rect(gg, -0.92, 0.42, 1.84, 0.22, 0.05);
    }, { w: 2.6, h: 1.5, name: 'school-desk' }),

    flagpole: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.stone);
      D.rect(gg, -0.58, 0, 1.16, 0.42, 0.08);
      gg.fillStyle = ink(C.trimCream);
      D.rect(gg, -0.1, 0.36, 0.2, 4.9, 0.05);
      // Golden finial ball
      gg.fillStyle = ink(C.bellGold);
      D.ell(gg, 0, 5.34, 0.2, 0.2);
      // Cheerful waving crimson school flag with golden star!
      gg.fillStyle = ink(C.flagRed);
      D.poly(gg, [[0.08, 4.96], [2.1, 4.78], [1.75, 4.35], [2.15, 3.88], [0.08, 3.84]]);
      gg.fillStyle = ink(C.cream, 'print');
      D.ell(gg, 0.92, 4.4, 0.24, 0.24);
    }, { w: 4.8, h: 5.9, name: 'flagpole' }),

    soccerGoal: () => P2.drawnPiece((gg, ink) => {
      // Posts + solid ground base connecting posts, net, and ball into one cut-out silhouette
      gg.fillStyle = ink(C.trimCream);
      D.rect(gg, -2.0, 0, 4.0, 0.2, 0.05);
      D.rect(gg, -2.0, 0, 0.24, 2.35, 0.06);
      D.rect(gg, 1.76, 0, 0.24, 2.35, 0.06);
      D.rect(gg, -2.0, 2.15, 4.0, 0.24, 0.06);
      // Light net grid lines painted on top
      gg.fillStyle = ink('#e6e2d5', 'print');
      for (let x = -1.5; x <= 1.5; x += 0.5) {
        D.rect(gg, x - 0.03, 0.08, 0.06, 2.08);
      }
      for (let y = 0.45; y <= 1.85; y += 0.45) {
        D.rect(gg, -1.78, y - 0.03, 3.56, 0.06);
      }
      // Little soccer ball resting right against the goal base
      gg.fillStyle = ink(C.cream);
      D.ell(gg, -0.8, 0.34, 0.32, 0.32);
      gg.fillStyle = ink(C.ink, 'print');
      D.ell(gg, -0.8, 0.34, 0.12, 0.12);
    }, { w: 4.4, h: 2.7, name: 'soccer-goal' }),

    slide: () => P2.drawnPiece((gg, ink) => {
      // Wooden ladder frame on left + sloped sky-blue chute on right
      gg.fillStyle = ink(C.woodDark);
      D.rect(gg, -1.45, 0, 0.2, 2.45, 0.05);
      D.rect(gg, -0.68, 0, 0.2, 2.45, 0.05);
      for (let y = 0.45; y <= 1.95; y += 0.48) {
        D.rect(gg, -1.35, y, 0.72, 0.14, 0.04);
      }
      // Safety rail top
      gg.fillStyle = ink(C.busYellow);
      D.rect(gg, -1.5, 2.24, 1.15, 0.26, 0.08);
      // Blue slide chute
      gg.fillStyle = ink(C.slideBlue);
      D.poly(gg, [[-0.58, 2.18], [-0.4, 2.4], [1.62, 0.48], [1.85, 0.14], [1.1, 0.14], [-0.58, 1.72]]);
      // Support pillar under mid-chute
      gg.fillStyle = ink(C.woodDark);
      D.rect(gg, 0.25, 0, 0.2, 1.1, 0.04);
      D.rect(gg, -1.45, 0, 3.25, 0.18, 0.04);
    }, { w: 3.8, h: 2.8, name: 'blue-slide' }),

    schoolBench: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.ink);
      D.rect(gg, -1.0, 0, 0.18, 0.96, 0.04);
      D.rect(gg, 0.82, 0, 0.18, 0.96, 0.04);
      gg.fillStyle = ink(C.wood);
      D.rect(gg, -1.16, 0.62, 2.32, 0.36, 0.08);
      gg.fillStyle = ink(C.busYellow);
      D.rect(gg, -1.12, 0.38, 2.24, 0.2, 0.06);
    }, { w: 2.6, h: 1.25, name: 'school-bench' }),

    schoolBag: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.coral);
      D.rect(gg, -0.58, 0.08, 1.16, 1.38, 0.24);
      gg.fillStyle = ink(C.woodDark);
      D.rect(gg, -0.22, 1.38, 0.44, 0.22, 0.08);
      gg.fillStyle = ink(C.busYellow, 'print');
      D.rect(gg, -0.4, 0.24, 0.8, 0.46, 0.12);
      gg.fillStyle = ink(C.cream, 'print');
      D.rect(gg, -0.22, 0.84, 0.44, 0.16, 0.06);
    }, { w: 1.5, h: 1.85, name: 'school-bag' }),

    fence: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.woodDark);
      D.rect(gg, -1.65, 0.34, 3.3, 0.14, 0.04);
      D.rect(gg, -1.65, 0.84, 3.3, 0.14, 0.04);
      gg.fillStyle = ink(C.trimCream);
      for (const x of [-1.4, -0.7, 0, 0.7, 1.4]) {
        D.rect(gg, x - 0.14, 0, 0.28, 1.18, 0.06);
      }
    }, { w: 3.6, h: 1.35, name: 'school-fence' }),

    hill: (k = 0) => {
      const w = [28, 22, 17][k], h = [8.5, 6.2, 4.4][k];
      const col = [C.hillLight, C.hill, P2.shade(C.hill, -0.14)][k];
      return [mound(rnd, w, h, 4, 0.12), (P) => {
        P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.12), 0.5);
        P.felt(0.7);
        P.innerShade(P2.shade(col, -0.4), { alpha: 0.22, blurPx: 10 });
      }];
    },
  };
}

// ---- 9. Grand Finale Paper Star Stage & Bunting Arch ----
export function pieceStarStage() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.woodDark);
    D.rect(gg, -2.4, 0, 0.28, 3.2, 0.06);
    D.rect(gg, 2.12, 0, 0.28, 3.2, 0.06);
    gg.fillStyle = ink(C.teal);
    D.rect(gg, -2.55, 2.65, 5.1, 0.78, 0.16);
    // Big Golden Paper Star badge crowning the arch!
    gg.fillStyle = ink(C.bellGold);
    D.poly(gg, [
      [0, 4.25], [0.28, 3.55], [1.02, 3.52], [0.44, 3.08],
      [0.64, 2.38], [0, 2.78], [-0.64, 2.38], [-0.44, 3.08],
      [-1.02, 3.52], [-0.28, 3.55],
    ]);
    // Pennant triangles hanging across
    const cols = [C.flagRed, C.busYellow, C.slideBlue, C.leafB, C.coral];
    cols.forEach((col, i) => {
      const x = -1.6 + i * 0.8;
      gg.fillStyle = ink(col, 'print');
      tri(gg, x - 0.34, 2.68, x + 0.34, 2.68, x, 1.98);
    });
  }, { w: 5.6, h: 4.6, name: 'star-arch' });
}

// ---- 10. Hand-Inked Ground Click Target ----
export function buildClickMark() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const g = c.getContext('2d');
  const cx = size / 2, cy = size / 2, r = size * 0.36;
  const rnd = P2.rng(42);
  g.strokeStyle = C.ink;
  g.lineCap = 'round';
  g.globalAlpha = 0.62;
  for (let i = 0; i < 9; i++) {
    const step = (Math.PI * 2) / 9;
    const a0 = i * step + (rnd() - 0.5) * 0.12;
    const span = step * (0.52 + rnd() * 0.14);
    g.lineWidth = r * 0.085 * (0.78 + rnd() * 0.42);
    g.beginPath();
    for (let s = 0; s <= 3; s++) {
      const a = a0 + (span * s) / 3;
      const rr = r * (0.96 + rnd() * 0.08);
      const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      if (s === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
  }
  const cr = r * 0.22;
  g.lineWidth = r * 0.08;
  g.beginPath();
  g.moveTo(cx - cr, cy - cr * 0.85); g.lineTo(cx + cr, cy + cr * 0.9);
  g.moveTo(cx + cr * 0.9, cy - cr); g.lineTo(cx - cr * 0.95, cy + cr);
  g.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex, transparent: true, opacity: 0, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.04;
  mesh.visible = false;
  return mesh;
}
