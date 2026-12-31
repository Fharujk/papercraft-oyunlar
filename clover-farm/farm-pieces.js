// Ceyling: Clover Pet Farm — Custom Papercraft Farm Pieces
// Built exclusively on paperkit-2d and paperkit-3d (matte cardstock, cut edges, layered motifs).
// Tailored for MEB Grade 2 Units 8 & 10: Pets · Animals.

import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold } from 'papercraft/lib/paperkit-3d.js';

const D = P2.draw2;

// ---- 1. Original Clover Pet Farm Palette (matched to world-clover_farm.jpg) ----
export const C = {
  ground: '#cfd6aa',
  washGrass: '#bdca95',
  washLight: '#dce0bc',
  pasture: '#c6d19e',
  cobble: '#e4d5b6',
  cobbleEdge: '#bda27d',
  pondBlue: '#84b2ba',
  pondFoam: '#dcebe8',

  // Classic Red Barn & Wood
  barnRed: '#b54434',
  barnRedDark: '#8c2e22',
  roofBrown: '#7d573e',
  roofDark: '#593b28',
  cream: '#f6efe0',
  trim: '#efe3ca',
  wood: '#a5744a',
  woodLight: '#c4966a',
  woodDark: '#6b4528',

  // Hay, Clover & Trees
  hayGold: '#e3b549',
  hayDark: '#be8f28',
  leafA: '#6c9655',
  leafB: '#85ac63',
  leafC: '#547b43',
  hill: '#8ea885',
  hillLight: '#b3c7a7',

  // Animals & Characters
  ink: '#3d281a',
  catGinger: '#dc8842',
  dogBrown: '#9e6f48',
  rabbitGrey: '#b9a693',
  birdBlue: '#5692b8',
  turtleGreen: '#5fa085',
  duckYellow: '#ebcb56',
  roosterRed: '#c84434',
  teal: '#2a736e',
  denim: '#4b6d8c',
  apronSage: '#5f8d68',
  slideYellow: '#e8bc48',
};

// ---- 2. Folded Red Wooden Barn (Hero Landmark matching world-clover_farm.jpg!) ----
export function buildRedBarn({ paper, print, seed = 101 }) {
  const w = 7.4, d = 5.0, wallH = 3.8, roofH = 2.4;
  const paintFront = (P) => {
    P.gradient(P2.shade(C.barnRed, 0.07), C.barnRedDark, 0.5);
    P.layer((gg) => {
      gg.fillStyle = P2.shade(C.barnRedDark, -0.1);
      for (let x = 0.45; x < w; x += 0.65) D.rect(gg, x, 0, 0.07, wallH, 0.02);
      // Cream X-braced double barn doors
      gg.fillStyle = C.cream; D.rect(gg, 1.9, 0.05, 3.6, 2.45, 0.08);
      gg.fillStyle = C.barnRed; D.rect(gg, 2.1, 0.22, 1.5, 2.1, 0.04); D.rect(gg, 3.8, 0.22, 1.5, 2.1, 0.04);
      gg.fillStyle = C.cream;
      D.poly(gg, [[2.1, 0.28], [2.28, 0.22], [3.6, 2.24], [3.42, 2.32]]);
      D.poly(gg, [[3.42, 0.22], [3.6, 0.28], [2.28, 2.32], [2.1, 2.24]]);
      D.poly(gg, [[3.8, 0.28], [3.98, 0.22], [5.3, 2.24], [5.12, 2.32]]);
      D.poly(gg, [[5.12, 0.22], [5.3, 0.28], [3.98, 2.32], [3.8, 2.24]]);
      // Hayloft window
      gg.fillStyle = C.cream; D.rect(gg, 3.0, 2.75, 1.4, 0.85, 0.06);
      gg.fillStyle = C.hayGold; D.rect(gg, 3.16, 2.88, 1.08, 0.58, 0.04);
    }, { drop: 0.03, lip: true });
    P.felt(0.65);
  };
  const paintGable = (P) => {
    P.gradient(P2.shade(C.barnRed, 0.05), C.barnRedDark, 0.5);
    P.layer((gg) => {
      gg.fillStyle = P2.shade(C.barnRedDark, -0.1);
      for (let x = 0.4; x < d; x += 0.65) D.rect(gg, x, 0, 0.07, wallH + roofH, 0.02);
      gg.fillStyle = C.cream; D.rect(gg, 1.1, 1.6, 1.1, 1.0, 0.06); D.rect(gg, 2.8, 1.6, 1.1, 1.0, 0.06);
      gg.fillStyle = C.roofDark; D.rect(gg, 1.24, 1.74, 0.82, 0.72, 0.04); D.rect(gg, 2.94, 1.74, 0.82, 0.72, 0.04);
    }, { drop: 0.03, lip: true });
    P.felt(0.65);
  };
  const paintRoof = (P) => {
    P.gradient(P2.shade(C.roofBrown, 0.08), C.roofDark, 0.5);
    P.layer((gg) => {
      gg.fillStyle = P2.shade(C.roofDark, -0.1);
      for (let y = 0.25; y < 3.8; y += 0.45) D.rect(gg, 0, y, w + 0.8, 0.09, 0.02);
    }, { drop: 0.02, lip: true });
    P.felt(0.65);
  };
  const g = boxFold({
    w, d, wallH, roofH, overhang: 0.28, paper, seed, print,
    paints: { front: paintFront, gable: paintGable, roof: paintRoof },
  });
  return g;
}

// ---- 3. Wooden Box (Preposition Prop: "Where is the cat? It is ON the box!") ----
export function buildWoodenBoxWithCat(paper, seed = 130) {
  const g = new THREE.Group();
  const W = 2.0, Dp = 1.6, Hh = 1.28;
  const slatSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.woodLight); D.rect(gg, -W / 2, 0.04, W, Hh, 0.06);
    gg.fillStyle = ink(C.woodDark, 'print');
    D.rect(gg, -W / 2 + 0.1, 0.12, W - 0.2, 0.14, 0.03);
    D.rect(gg, -W / 2 + 0.1, 0.58, W - 0.2, 0.14, 0.03);
    D.rect(gg, -W / 2 + 0.1, 1.04, W - 0.2, 0.14, 0.03);
    D.rect(gg, -W / 2 + 0.1, 0.1, 0.18, Hh - 0.12, 0.03);
    D.rect(gg, W / 2 - 0.28, 0.1, 0.18, Hh - 0.12, 0.03);
  }, { w: W + 0.2, h: Hh + 0.2, name: 'cf-box-side' });
  const slatEnd = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.wood); D.rect(gg, -Dp / 2, 0.04, Dp, Hh, 0.06);
    gg.fillStyle = ink(C.woodDark, 'print');
    D.rect(gg, -Dp / 2 + 0.1, 0.12, Dp - 0.2, 0.14, 0.03);
    D.rect(gg, -Dp / 2 + 0.1, 0.58, Dp - 0.2, 0.14, 0.03);
    D.rect(gg, -Dp / 2 + 0.1, 1.04, Dp - 0.2, 0.14, 0.03);
  }, { w: Dp + 0.2, h: Hh + 0.2, name: 'cf-box-end' });
  const topCard = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.woodLight); D.rect(gg, -W / 2, 0.04, W, Dp, 0.06);
    gg.fillStyle = ink(C.wood, 'print');
    D.rect(gg, -W / 2 + 0.08, 0.44, W - 0.16, 0.08, 0.02);
    D.rect(gg, -W / 2 + 0.08, 0.96, W - 0.16, 0.08, 0.02);
  }, { w: W + 0.2, h: Dp + 0.2, name: 'cf-box-top' });

  const mf = makeCard(slatSide[0], { paint: slatSide[1], paper, thickness: 0.09, edgeWidth: 0.04, pxPerUnit: 56, seed });
  mf.position.set(0, 0, Dp / 2); g.add(mf);
  const mb = makeCard(slatSide[0], { paint: slatSide[1], paper, thickness: 0.09, edgeWidth: 0.04, pxPerUnit: 56, seed: seed + 1 });
  mb.position.set(0, 0, -Dp / 2); mb.rotation.y = Math.PI; g.add(mb);
  const ml = makeCard(slatEnd[0], { paint: slatEnd[1], paper, thickness: 0.09, edgeWidth: 0.04, pxPerUnit: 56, seed: seed + 2 });
  ml.position.set(-W / 2, 0, 0); ml.rotation.y = -Math.PI / 2; g.add(ml);
  const mr = makeCard(slatEnd[0], { paint: slatEnd[1], paper, thickness: 0.09, edgeWidth: 0.04, pxPerUnit: 56, seed: seed + 3 });
  mr.position.set(W / 2, 0, 0); mr.rotation.y = Math.PI / 2; g.add(mr);
  const mt = makeCard(topCard[0], { paint: topCard[1], paper, thickness: 0.09, edgeWidth: 0.04, pxPerUnit: 56, seed: seed + 4 });
  mt.rotation.x = -Math.PI / 2; mt.position.set(0, Hh, Dp / 2); g.add(mt);

  // Cute ginger tabby cat sitting ON TOP of the wooden box!
  const catP = piecePet('cat');
  const cm = makeCard(catP[0], { paint: catP[1], paper, thickness: 0.07, edgeWidth: 0.04, pxPerUnit: 64, seed: seed + 5 });
  cm.position.set(0, Hh + 0.02, 0.08);
  g.add(cm);
  return g;
}

// ---- 4. Farm Pets & Animals (Crisp Layered Cut-Paper Silhouettes!) ----
export function piecePet(kind) {
  const defs = {
    cat: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.catGinger);
      D.ell(gg, -0.58, 0.42, 0.22, 0.36); // tail
      D.ell(gg, 0, 0.54, 0.48, 0.46); // body
      D.ell(gg, 0, 1.18, 0.44, 0.39); // head
      D.poly(gg, [[-0.4, 1.32], [-0.28, 1.72], [-0.08, 1.48]]);
      D.poly(gg, [[0.4, 1.32], [0.28, 1.72], [0.08, 1.48]]);
      gg.fillStyle = ink(C.cream, 'print'); D.ell(gg, 0, 0.48, 0.25, 0.28);
      gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, -0.15, 1.2, 0.05, 0.06); D.ell(gg, 0.15, 1.2, 0.05, 0.06);
      gg.fillStyle = ink('#e38a82', 'print'); D.ell(gg, 0, 1.09, 0.07, 0.05);
      gg.fillStyle = ink(C.ink, 'print'); D.rect(gg, -0.1, 0.99, 0.2, 0.04, 0.02);
    }, { w: 1.75, h: 1.9, name: 'cf-cat' }),

    dog: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.dogBrown);
      D.rect(gg, -0.45, 0.06, 0.22, 0.54, 0.08); D.rect(gg, 0.22, 0.06, 0.22, 0.54, 0.08);
      D.ell(gg, 0.02, 0.62, 0.56, 0.42);
      D.ell(gg, 0.38, 1.18, 0.44, 0.4);
      gg.fillStyle = ink(C.woodDark);
      D.ell(gg, 0.02, 1.12, 0.16, 0.34); D.ell(gg, 0.72, 1.12, 0.16, 0.34);
      gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, 0.26, 1.24, 0.05, 0.06); D.ell(gg, 0.52, 1.24, 0.05, 0.06);
      D.ell(gg, 0.4, 1.1, 0.08, 0.06);
      gg.fillStyle = ink('#e38a82', 'print'); D.ell(gg, 0.4, 0.96, 0.08, 0.08);
    }, { w: 2.0, h: 1.85, name: 'cf-dog' }),

    rabbit: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.cream); D.ell(gg, -0.42, 0.34, 0.18, 0.18);
      gg.fillStyle = ink(C.rabbitGrey);
      D.ell(gg, 0, 0.52, 0.46, 0.46);
      D.ell(gg, 0.08, 1.12, 0.38, 0.34);
      D.ell(gg, -0.06, 1.66, 0.14, 0.38); D.ell(gg, 0.22, 1.66, 0.14, 0.38);
      gg.fillStyle = ink('#e8b2b4', 'print');
      D.ell(gg, -0.06, 1.66, 0.07, 0.26); D.ell(gg, 0.22, 1.66, 0.07, 0.26);
      gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, -0.02, 1.16, 0.045, 0.055); D.ell(gg, 0.2, 1.16, 0.045, 0.055);
      gg.fillStyle = ink('#e38a82', 'print'); D.ell(gg, 0.1, 1.04, 0.06, 0.045);
    }, { w: 1.5, h: 2.15, name: 'cf-rabbit' }),

    bird: () => P2.drawnPiece((gg, ink) => {
      // Singing blue bird perched on a tiny wooden post
      gg.fillStyle = ink(C.woodDark); D.rect(gg, -0.1, 0.06, 0.2, 0.72, 0.04);
      gg.fillStyle = ink(C.birdBlue);
      D.ell(gg, 0, 1.04, 0.46, 0.36);
      D.poly(gg, [[-0.68, 1.24], [-0.22, 1.12], [-0.34, 0.88]]);
      D.ell(gg, 0.34, 1.28, 0.28, 0.26);
      gg.fillStyle = ink(C.cream, 'print'); D.ell(gg, 0.06, 0.94, 0.28, 0.2);
      gg.fillStyle = ink(C.hayGold); D.poly(gg, [[0.56, 1.32], [0.82, 1.24], [0.56, 1.18]]);
      gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, 0.42, 1.32, 0.045, 0.05);
      gg.fillStyle = ink('#7db2d1', 'print'); D.ell(gg, -0.12, 1.24, 0.32, 0.16);
    }, { w: 1.85, h: 1.75, name: 'cf-bird' }),

    turtle: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.turtleGreen);
      D.ell(gg, -0.5, 0.18, 0.24, 0.14); D.ell(gg, 0.36, 0.18, 0.24, 0.14);
      D.ell(gg, 0.72, 0.44, 0.28, 0.24);
      gg.fillStyle = ink(C.leafC); D.ell(gg, -0.05, 0.48, 0.68, 0.46);
      gg.fillStyle = ink(C.turtleGreen, 'print');
      D.ell(gg, -0.25, 0.54, 0.22, 0.18); D.ell(gg, 0.16, 0.54, 0.22, 0.18); D.ell(gg, -0.05, 0.74, 0.2, 0.14);
      gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, 0.78, 0.48, 0.045, 0.05);
    }, { w: 2.15, h: 1.2, name: 'cf-turtle' }),

    cow: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.ink);
      D.rect(gg, -0.92, 0.06, 0.22, 0.68, 0.06); D.rect(gg, -0.35, 0.06, 0.22, 0.68, 0.06);
      D.rect(gg, 0.25, 0.06, 0.22, 0.68, 0.06); D.rect(gg, 0.72, 0.06, 0.22, 0.68, 0.06);
      gg.fillStyle = ink(C.cream); D.rect(gg, -1.08, 0.62, 2.05, 1.05, 0.42);
      gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, -0.45, 1.18, 0.34, 0.26); D.ell(gg, 0.25, 0.96, 0.28, 0.22);
      gg.fillStyle = ink(C.cream); D.ell(gg, 1.06, 1.38, 0.44, 0.42);
      gg.fillStyle = ink('#e8b2b4', 'print'); D.ell(gg, 1.16, 1.18, 0.32, 0.22);
      gg.fillStyle = ink(C.hayGold); D.poly(gg, [[0.84, 1.72], [0.76, 1.96], [0.96, 1.74]]); D.poly(gg, [[1.28, 1.72], [1.36, 1.96], [1.16, 1.74]]);
      gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, 0.96, 1.48, 0.05, 0.06); D.ell(gg, 1.2, 1.48, 0.05, 0.06);
    }, { w: 3.1, h: 2.25, name: 'cf-cow' }),

    sheep: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.ink);
      D.rect(gg, -0.62, 0.06, 0.18, 0.52, 0.05); D.rect(gg, -0.22, 0.06, 0.18, 0.52, 0.05);
      D.rect(gg, 0.22, 0.06, 0.18, 0.52, 0.05); D.rect(gg, 0.54, 0.06, 0.18, 0.52, 0.05);
      gg.fillStyle = ink(C.cream);
      D.ell(gg, -0.45, 0.88, 0.42, 0.38); D.ell(gg, 0, 1.02, 0.52, 0.44); D.ell(gg, 0.45, 0.88, 0.42, 0.38);
      D.ell(gg, -0.22, 0.68, 0.38, 0.3); D.ell(gg, 0.22, 0.68, 0.38, 0.3);
      gg.fillStyle = ink('#504238'); D.ell(gg, 0.86, 1.06, 0.3, 0.28);
      gg.fillStyle = ink(C.cream, 'print'); D.ell(gg, 0.96, 1.12, 0.05, 0.055);
    }, { w: 2.5, h: 1.7, name: 'cf-sheep' }),

    duck: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.catGinger); D.ell(gg, -0.18, 0.1, 0.2, 0.09); D.ell(gg, 0.18, 0.1, 0.2, 0.09);
      gg.fillStyle = ink(C.duckYellow);
      D.ell(gg, -0.06, 0.56, 0.56, 0.42);
      D.ell(gg, 0.38, 1.04, 0.34, 0.32);
      gg.fillStyle = ink(C.catGinger); D.poly(gg, [[0.64, 1.08], [0.95, 1.0], [0.64, 0.94]]);
      gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, 0.44, 1.12, 0.045, 0.055);
      gg.fillStyle = ink(C.cream, 'print'); D.ell(gg, -0.14, 0.58, 0.3, 0.18);
    }, { w: 2.0, h: 1.55, name: 'cf-duck' }),

    rooster: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.woodDark); D.rect(gg, -0.32, 0.06, 0.64, 0.36, 0.06);
      gg.fillStyle = ink(C.catGinger); D.rect(gg, -0.22, 0.32, 0.12, 0.38, 0.03); D.rect(gg, 0.1, 0.32, 0.12, 0.38, 0.03);
      gg.fillStyle = ink(C.teal); D.ell(gg, -0.54, 1.04, 0.3, 0.48);
      gg.fillStyle = ink(C.cream); D.ell(gg, 0, 0.96, 0.52, 0.46);
      gg.fillStyle = ink(C.barnRed); D.ell(gg, 0.34, 1.46, 0.29, 0.28);
      gg.fillStyle = ink(C.roosterRed);
      D.ell(gg, 0.24, 1.72, 0.12, 0.14); D.ell(gg, 0.38, 1.76, 0.12, 0.16); D.ell(gg, 0.5, 1.66, 0.1, 0.12);
      gg.fillStyle = ink(C.hayGold); D.poly(gg, [[0.56, 1.5], [0.84, 1.42], [0.56, 1.36]]);
      gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, 0.42, 1.5, 0.045, 0.05);
    }, { w: 2.1, h: 2.2, name: 'cf-rooster' }),
  };
  return (defs[kind] || defs.cat)();
}

// ---- 5. Farmer Ali & Mina (Friendly Farm NPCs!) ----
export function pieceFarmerAli() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.woodDark); D.ell(gg, -0.24, 0.12, 0.18, 0.1); D.ell(gg, 0.24, 0.12, 0.18, 0.1);
    gg.fillStyle = ink(C.denim);
    D.rect(gg, -0.4, 0.18, 0.32, 0.72, 0.09); D.rect(gg, 0.08, 0.18, 0.32, 0.72, 0.09);
    D.rect(gg, -0.44, 0.78, 0.88, 0.62, 0.16);
    gg.fillStyle = ink(C.barnRed); D.rect(gg, -0.48, 1.18, 0.96, 0.44, 0.14);
    gg.fillStyle = ink(C.denim); D.rect(gg, -0.32, 1.0, 0.14, 0.54, 0.04); D.rect(gg, 0.18, 1.0, 0.14, 0.54, 0.04);
    gg.fillStyle = ink('#f4d6b8'); D.ell(gg, 0, 1.88, 0.34, 0.34);
    gg.fillStyle = ink(C.hayGold); D.ell(gg, 0, 2.22, 0.4, 0.26); D.rect(gg, -0.62, 2.08, 1.24, 0.16, 0.08);
    gg.fillStyle = ink(C.barnRed, 'print'); D.rect(gg, -0.36, 2.2, 0.72, 0.1, 0.04);
    gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, -0.12, 1.9, 0.04, 0.05); D.ell(gg, 0.12, 1.9, 0.04, 0.05);
    gg.fillStyle = ink(C.barnRed, 'print'); D.rect(gg, -0.1, 1.72, 0.2, 0.05, 0.02);
  }, { w: 1.8, h: 2.65, name: 'cf-farmer-ali' });
}

export function pieceFriendMina() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.woodDark); D.ell(gg, -0.2, 0.12, 0.15, 0.1); D.ell(gg, 0.2, 0.12, 0.15, 0.1);
    gg.fillStyle = ink('#f4d6b8'); D.rect(gg, -0.26, 0.16, 0.18, 0.56, 0.06); D.rect(gg, 0.08, 0.16, 0.18, 0.56, 0.06);
    gg.fillStyle = ink(C.cream); D.poly(gg, [[-0.56, 0.62], [0.56, 0.62], [0.36, 1.48], [-0.36, 1.48]]);
    gg.fillStyle = ink(C.apronSage); D.rect(gg, -0.3, 0.64, 0.6, 0.78, 0.1);
    gg.fillStyle = ink(C.hayGold, 'print'); D.ell(gg, 0.44, 0.96, 0.26, 0.22); // clover basket
    gg.fillStyle = ink(C.leafA, 'print'); D.ell(gg, 0.44, 1.12, 0.18, 0.12);
    gg.fillStyle = ink('#683f28'); D.ell(gg, 0, 1.78, 0.44, 0.4);
    gg.fillStyle = ink('#f4d6b8'); D.ell(gg, 0, 1.74, 0.33, 0.31);
    gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, -0.11, 1.76, 0.04, 0.05); D.ell(gg, 0.11, 1.76, 0.04, 0.05);
    gg.fillStyle = ink(C.barnRed, 'print'); D.rect(gg, -0.09, 1.58, 0.18, 0.05, 0.02);
  }, { w: 1.75, h: 2.38, name: 'cf-mina' });
}

// ---- 6. Milo Farm Hero (Denim Overalls & Cream Tee!) ----
export function buildMiloFarmDoll(paper) {
  const g = new THREE.Group(), body = new THREE.Group();
  g.add(body);
  const PROFILE = -Math.PI / 2;
  const T = 0.05, GAP = 0.032, SIDE = 0.012;
  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '' } = {}) => {
    const m = makeCard(pts, { paint, paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 64, seed, back, folds: [] });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m);
    return m;
  };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const plain = (c) => (P) => { P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.5); P.felt(0.7); P.innerShade(P2.shade(c, -0.45), { alpha: 0.24, blurPx: 8 }); };

  const skin = '#f4d9ba', hair = '#6e4226';
  const Z = { cap: 0.16, face: 0.08, tee: 0, legs: -0.16 };

  const torso = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.denim); D.rect(gg, -0.37, 0.04, 0.74, 0.78, 0.16);
    gg.fillStyle = ink(C.cream); D.rect(gg, -0.38, 0.74, 0.76, 0.5, 0.16);
    gg.fillStyle = ink(C.denim); D.rect(gg, -0.28, 0.7, 0.14, 0.48, 0.04); D.rect(gg, 0.14, 0.7, 0.14, 0.48, 0.04);
    gg.fillStyle = ink(C.barnRed, 'print'); D.rect(gg, -0.3, 1.0, 0.6, 0.16, 0.06);
  }, { w: 0.85, h: 1.32, name: 'milo-farm-torso' });
  const tunicY = 0.78, tx = ext(torso), tunicTop = tunicY + tx.y1;
  card(torso, 401, { y: tunicY, z: Z.tee, back: plain(C.denim), name: 'torso' });

  const legF = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.denim); D.rect(gg, -0.095, 0.22, 0.19, 0.76, 0.06);
    gg.fillStyle = ink(C.woodDark); D.rect(gg, -0.12, 0.04, 0.24, 0.2, 0.07);
  }, { w: 0.3, h: 1.02, name: `mf-leg-${i}` });
  const legS = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(C.denim, -0.06)); D.rect(gg, -0.095, 0.22, 0.19, 0.76, 0.06);
    gg.fillStyle = ink(C.woodDark); D.rect(gg, -0.1, 0.04, 0.3, 0.2, 0.08);
  }, { w: 0.45, h: 1.02, name: `mf-leg-side-${i}` });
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
  }, { w: 0.84, h: 0.86, name: 'milo-farm-face' });
  card(face, 430, { y: tunicTop - 0.1, z: Z.face, back: plain(hair), name: 'face' });

  const hatP = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.hayGold); D.ell(gg, 0, 0.38, 0.4, 0.28); D.rect(gg, -0.58, 0.2, 1.16, 0.16, 0.08);
    gg.fillStyle = ink(C.barnRed, 'print'); D.rect(gg, -0.36, 0.32, 0.72, 0.1, 0.04);
  }, { w: 1.32, h: 0.84, name: 'milo-farm-hat' });
  card(hatP, 435, { y: tunicTop + 0.28, z: Z.cap, back: plain(C.hayGold), name: 'hat' });

  const armP = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.cream); D.rect(gg, -0.095, 0.16, 0.19, 0.6, 0.08);
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.12, 0.1, 0.1);
  }, { w: 0.28, h: 0.82, name: `mf-arm-${i}` });
  const arms = [-1, 1].map((s, i) => {
    const sh = new THREE.Group(); sh.position.set(s * (tx.x1 + 0.18), tunicTop - 0.16, Z.tee); body.add(sh);
    card(armP(i), 440 + i, { y: -0.7, parent: sh, name: `arm-${i}` });
    return sh;
  });

  g.userData.stride = (phase, speed) => {
    const swing = Math.sin(phase) * 0.45 * speed;
    legs[0].rotation.x = swing; legs[1].rotation.x = -swing;
    arms[0].rotation.x = -swing * 0.7; arms[1].rotation.x = swing * 0.7;
    body.position.y = Math.abs(Math.sin(phase)) * 0.09 * speed;
    body.rotation.z = Math.sin(phase) * 0.04 * speed;
  };
  return g;
}

// ---- 7. Scenery Factories & Finale Clover Pavilion ----
export function createFarmFactories(rnd) {
  return {
    haystack: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.hayDark); D.poly(gg, [[-1.18, 0.08], [1.18, 0.08], [0.68, 1.38], [0, 1.88], [-0.68, 1.38]]);
      gg.fillStyle = ink(C.hayGold); D.poly(gg, [[-1.08, 0.12], [1.08, 0.12], [0.6, 1.32], [0, 1.78], [-0.6, 1.32]]);
      gg.fillStyle = ink(C.hayDark, 'print');
      for (const [hx, hy] of [[-0.5, 0.6], [0.4, 0.72], [0, 1.1], [-0.25, 0.35], [0.35, 0.32]]) {
        D.rect(gg, hx, hy, 0.24, 0.07, 0.03);
      }
    }, { w: 2.6, h: 2.15, name: 'cf-haystack' }),

    fence: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.trim);
      D.rect(gg, -2.15, 0.32, 4.3, 0.18, 0.04);
      D.rect(gg, -2.15, 0.92, 4.3, 0.18, 0.04);
      gg.fillStyle = ink(C.cream);
      for (let x = -1.9; x <= 1.9; x += 0.63) {
        D.poly(gg, [[x - 0.16, 0.08], [x + 0.16, 0.08], [x + 0.16, 1.18], [x, 1.38], [x - 0.16, 1.18]]);
      }
    }, { w: 4.55, h: 1.55, name: 'cf-fence' }),

    farmTree: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.woodDark); D.rect(gg, -0.24, 0.08, 0.48, 2.0, 0.12);
      gg.fillStyle = ink(C.leafC); D.ell(gg, 0, 2.65, 1.58, 1.35);
      gg.fillStyle = ink(C.leafA); D.ell(gg, -0.72, 2.68, 0.92, 0.85); D.ell(gg, 0.72, 2.68, 0.92, 0.85); D.ell(gg, 0, 3.25, 1.0, 0.95);
      gg.fillStyle = ink(C.leafB, 'print'); D.ell(gg, -0.35, 3.3, 0.35, 0.32);
      gg.fillStyle = ink(C.barnRed, 'print');
      for (const [ax, ay] of [[-0.55, 2.6], [0.45, 2.95], [0, 2.4]]) D.ell(gg, ax, ay, 0.13, 0.13);
    }, { w: 3.8, h: 4.5, name: `cf-tree-${Math.floor(rnd() * 999)}` }),

    cloverBush: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.leafC); D.ell(gg, 0, 0.72, 1.12, 0.62);
      gg.fillStyle = ink(C.leafA); D.ell(gg, -0.48, 0.68, 0.62, 0.48); D.ell(gg, 0.48, 0.68, 0.62, 0.48);
      gg.fillStyle = ink('#e89992', 'print');
      for (const [fx, fy] of [[-0.45, 0.8], [0.1, 0.94], [0.55, 0.74]]) D.ell(gg, fx, fy, 0.13, 0.13);
    }, { w: 2.8, h: 1.7, name: `cf-bush-${Math.floor(rnd() * 999)}` }),

    tuft: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.leafB);
      D.poly(gg, [[-0.36, 0.08], [-0.46, 0.52], [-0.14, 0.22], [0, 0.66], [0.16, 0.22], [0.46, 0.52], [0.36, 0.08]]);
    }, { w: 1.2, h: 0.9, name: `cf-tuft-${Math.floor(rnd() * 999)}` }),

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
    }, { w: 13.0, h: 3.4, name: `cf-hill-${tier}` }),
  };
}

export function pieceCloverArch() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.cream);
    D.rect(gg, -2.5, 0.08, 0.44, 3.3, 0.1);
    D.rect(gg, 2.06, 0.08, 0.44, 3.3, 0.1);
    gg.fillStyle = ink(C.barnRed); D.ell(gg, 0, 3.15, 2.72, 1.32);
    gg.fillStyle = ink(C.cream, 'print'); D.ell(gg, 0, 2.95, 2.1, 0.95);
    gg.fillStyle = ink(C.leafA);
    D.ell(gg, -0.3, 4.35, 0.35, 0.35); D.ell(gg, 0.3, 4.35, 0.35, 0.35); D.ell(gg, 0, 4.65, 0.35, 0.35);
    gg.fillStyle = ink(C.hayGold, 'print'); D.ell(gg, 0, 4.38, 0.22, 0.22);
  }, { w: 6.2, h: 5.6, name: 'cf-clover-arch' });
}

export function buildClickMark() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.72, 24),
    new THREE.MeshBasicMaterial({ color: C.hayGold, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05;
  g.add(ring); g.visible = false;
  return g;
}
