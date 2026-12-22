// Ceyling: Milo's Paper Village — Custom Spring Storybook Papercraft Pieces
// All pieces are authored fresh for a sunny spring English-learning village (ages 7-10).
// Built exclusively on paperkit-2d and paperkit-3d (layered paper collages, matte cardstock, cut edges).

import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, boxFold } from 'papercraft/lib/paperkit-3d.js';

const D = P2.draw2;

// ---- 1. Original Spring Storybook Village Palette (derived for sunny morning meadow) ----
export const C = {
  // Ground & water (authored pale & muted so standing cards carry the colour)
  ground: '#d5d9b6',
  washSage: '#b9c79b',
  washClover: '#dfe2c2',
  clearing: '#e2e0be',
  path: '#f0e4cc',
  pathEdge: '#a2ae7c',
  brook: '#6ab2b8',
  brookDeep: '#488d96',
  foam: '#f4ecda',

  // Foliage family (muted spring paper greens + blossom accents)
  leafA: '#6c9c56',
  leafB: '#7fa95e',
  leafC: '#588249',
  pine: '#466c4f',
  bushA: '#5f8f54',
  bushB: '#89a55d',
  hill: '#8aa488',
  hillLight: '#adc0a1',

  // Storybook village accents (warm & joyful, matte paper values)
  plaster: '#efe4ce',
  yellowWall: '#e7c66b',
  gardenWall: '#e4dec9',
  roofRed: '#c85a47',
  roofTerracotta: '#c7754c',
  roofSage: '#5f8463',
  awningRed: '#c94d42',
  awningCream: '#f4ead4',
  wood: '#a26e45',
  woodDark: '#754b2c',
  stone: '#beb29c',
  window: '#ffd470',
  doorBlue: '#4e7fa6',
  doorRed: '#ba4e43',
  doorWood: '#8e5e3a',

  // Props & characters
  appleRed: '#cc4438',
  ballBlue: '#447ea8',
  buttercup: '#e5b84b',
  berryPink: '#d4747a',
  basket: '#c49354',
  bread: '#d49a52',
  catCoat: '#d98c46',
  ink: '#3d281a',
  cream: '#f6eedc',
};

// ---- Helpers ----
const mound = (rnd, w, h, lobes = 7, depth = 0.16) => P2.shape.mound(rnd, { w, h, lobes, depth });
const peak = (w, h, lean = 0.14) => {
  const p = [[w / 2, 0]];
  for (let i = 1; i < 26; i++) {
    const t = i / 26;
    const x = w / 2 - t * w;
    const k = Math.min(1, Math.abs(x / (w / 2) - lean));
    p.push([x, h * (1 - Math.pow(k, 1.7)) * (0.96 + 0.04 * Math.sin(t * 10))]);
  }
  p.push([-w / 2, 0]);
  return p;
};
const smooth01 = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ---- 2. Layered Paper Painters (every surface: 3+ values, cut-paper lip + shadow, bold motifs) ----

function paintWoodPlanks(woodCol, { planks = 4, vertical = false } = {}) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(woodCol, 0.1), P2.shade(woodCol, -0.14), 0.5);
    P.felt(0.75);
    P.layer((g) => {
      for (let i = 0; i < planks; i++) {
        g.fillStyle = i % 2 ? P2.shade(woodCol, -0.08) : P2.shade(woodCol, 0.06);
        const f0 = i / planks, f1 = (i + 1) / planks;
        if (vertical) {
          g.fillRect(box.x0 + box.w * f0 + box.w * 0.012, box.y0 - 1, box.w * (f1 - f0) - box.w * 0.024, box.h + 2);
        } else {
          g.fillRect(box.x0 - 1, box.y0 + box.h * f0 + box.h * 0.014, box.w + 2, box.h * (f1 - f0) - box.h * 0.028);
        }
      }
    }, woodCol, { lip: 0.7, depth: 0.7 });
    P.marks('grain', { color: P2.shade(woodCol, -0.35), alpha: 0.28, size: 0.06, angle: vertical ? Math.PI / 2 : 0 });
    P.innerShade(P2.shade(woodCol, -0.55), { alpha: 0.3, blurPx: 8 });
  };
}

function paintStoneCourses(stoneCol) {
  return (P) => {
    P.gradient(P2.shade(stoneCol, 0.1), P2.shade(stoneCol, -0.15), 0.45);
    P.felt(0.7);
    P.marks('brick', { color: P2.shade(stoneCol, -0.38), alpha: 0.48, size: 0.09 });
    P.marks('dot', { color: P2.shade(stoneCol, 0.35), alpha: 0.35, size: 0.03, density: 0.4 });
    P.innerShade(P2.shade(stoneCol, -0.55), { alpha: 0.35, blurPx: 8 });
  };
}

function paintSpringCanopy(leafCol, { fruit = false, blossoms = true } = {}) {
  return (P) => {
    const { box, r: rnd } = P;
    const dark = P2.shade(leafCol, -0.26);
    const mid = leafCol;
    const light = P2.mix(leafCol, C.cream, 0.24);
    const trunkTop = box.y0 + box.h * 0.25;

    // Base crown & outer dark band
    P.gradient(P2.shade(mid, 0.12), dark, 0.55);
    P.felt(0.8);

    // Trunk & sturdy forked limbs
    P.layer((g) => {
      g.fillStyle = C.woodDark;
      const tw = box.w * 0.22;
      g.beginPath();
      g.moveTo(-tw * 0.65, box.y0 - 0.1);
      g.lineTo(tw * 0.65, box.y0 - 0.1);
      g.lineTo(tw * 0.42, trunkTop + box.h * 0.16);
      g.lineTo(-tw * 0.42, trunkTop + box.h * 0.16);
      g.closePath();
      g.fill();
      // Left and right limbs reaching up into crown
      g.lineCap = 'round';
      g.strokeStyle = C.woodDark;
      g.lineWidth = tw * 0.42;
      g.beginPath();
      g.moveTo(0, trunkTop + box.h * 0.05);
      g.lineTo(-box.w * 0.18, trunkTop + box.h * 0.28);
      g.moveTo(0, trunkTop + box.h * 0.08);
      g.lineTo(box.w * 0.18, trunkTop + box.h * 0.3);
      g.stroke();
    }, C.woodDark, { lip: 0.65, depth: 0.7 });

    // Layered inner leaf clusters (big countable motifs)
    P.layer((g) => {
      g.fillStyle = light;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + rnd() * 0.3;
        const rad = (0.14 + rnd() * 0.22) * box.w;
        const cx = Math.cos(a) * rad;
        const cy = trunkTop + box.h * 0.38 + Math.sin(a) * box.h * 0.22;
        const lr = box.w * (0.095 + rnd() * 0.035);
        g.save();
        g.translate(cx, cy);
        g.rotate(a + 0.5);
        g.beginPath();
        g.ellipse(0, 0, lr * 1.25, lr * 0.72, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }, light, { lip: 0.75, depth: 0.85, rim: 0.6 });

    // Darker accent leaves for depth
    P.layer((g) => {
      g.fillStyle = dark;
      for (let i = 0; i < 9; i++) {
        const cx = (rnd() - 0.5) * box.w * 0.58;
        const cy = trunkTop + box.h * (0.14 + rnd() * 0.48);
        const lr = box.w * (0.08 + rnd() * 0.03);
        g.save();
        g.translate(cx, cy);
        g.rotate(rnd() * Math.PI);
        g.beginPath();
        g.ellipse(0, 0, lr * 1.15, lr * 0.65, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }, dark, { lip: 0.5, depth: 0.7 });

    // Contrasting blossoms or red apples!
    if (fruit) {
      P.layer((g) => {
        for (let i = 0; i < 7; i++) {
          const cx = (rnd() - 0.5) * box.w * 0.54;
          const cy = trunkTop + box.h * (0.18 + rnd() * 0.42);
          const r = box.w * 0.068;
          g.fillStyle = C.appleRed;
          g.beginPath();
          g.arc(cx, cy, r, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = C.cream;
          g.beginPath();
          g.arc(cx - r * 0.3, cy + r * 0.25, r * 0.25, 0, Math.PI * 2);
          g.fill();
        }
      }, C.appleRed, { lip: 0.85, depth: 0.8 });
    } else if (blossoms) {
      P.layer((g) => {
        for (let i = 0; i < 8; i++) {
          const cx = (rnd() - 0.5) * box.w * 0.54;
          const cy = trunkTop + box.h * (0.18 + rnd() * 0.45);
          const r = box.w * 0.042;
          g.fillStyle = i % 3 === 0 ? C.buttercup : C.cream;
          for (let q = 0; q < 5; q++) {
            const ang = (q / 5) * Math.PI * 2;
            g.beginPath();
            g.arc(cx + Math.cos(ang) * r * 0.8, cy + Math.sin(ang) * r * 0.8, r * 0.62, 0, Math.PI * 2);
            g.fill();
          }
          g.fillStyle = C.buttercup;
          g.beginPath();
          g.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
          g.fill();
        }
      }, C.cream, { lip: 0.6, depth: 0.65 });
    }

    P.innerShade(P2.shade(dark, -0.4), { alpha: 0.32, blurPx: 8 });
  };
}

function paintSpringPine(col) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.2), 0.55);
    P.felt(0.75);
    // Trunk stub
    P.draw((g) => {
      g.fillStyle = C.woodDark;
      g.fillRect(-box.w * 0.12, box.y0 - 0.05, box.w * 0.24, box.h * 0.16);
    });
    // 4 stepped scalloped foliage tiers
    for (let i = 0; i < 4; i++) {
      const y0 = box.y0 + box.h * (0.14 + i * 0.19);
      const y1 = y0 + box.h * 0.26;
      const hw = box.w * (0.5 - i * 0.09);
      const tierCol = P2.shade(col, -0.1 + i * 0.09);
      P.layer((g) => {
        g.fillStyle = tierCol;
        g.beginPath();
        g.moveTo(0, y1);
        g.lineTo(hw, y0);
        for (let s = 4; s >= 0; s--) {
          const sx = -hw + (2 * hw * s) / 4;
          g.quadraticCurveTo(sx + hw * 0.25, y0 - box.h * 0.035, sx, y0);
        }
        g.closePath();
        g.fill();
      }, tierCol, { lip: 0.75, depth: 0.85, rim: 0.7 });
    }
    P.innerShade(P2.shade(col, -0.5), { alpha: 0.3, blurPx: 8 });
  };
}

function paintSpringBush(col, { flowers = true, flowerCols = [C.cream, C.buttercup, C.berryPink] } = {}) {
  return (P) => {
    const { box, r: rnd } = P;
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.2), 0.5);
    P.felt(0.75);
    // Big layered sprig leaves
    P.layer((g) => {
      g.fillStyle = P2.mix(col, C.cream, 0.22);
      for (let i = 0; i < 10; i++) {
        const cx = (rnd() - 0.5) * box.w * 0.72;
        const cy = box.y0 + box.h * (0.18 + rnd() * 0.62);
        const r = box.w * 0.085;
        g.save();
        g.translate(cx, cy);
        g.rotate((rnd() - 0.5) * 1.4);
        g.beginPath();
        g.ellipse(0, 0, r * 1.2, r * 0.62, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }, P2.mix(col, C.cream, 0.22), { lip: 0.65, depth: 0.75 });

    if (flowers) {
      P.layer((g) => {
        for (let i = 0; i < 7; i++) {
          const cx = (rnd() - 0.5) * box.w * 0.68;
          const cy = box.y0 + box.h * (0.24 + rnd() * 0.55);
          const r = box.w * 0.048;
          g.fillStyle = flowerCols[i % flowerCols.length];
          for (let q = 0; q < 5; q++) {
            const a = (q / 5) * Math.PI * 2;
            g.beginPath();
            g.arc(cx + Math.cos(a) * r * 0.75, cy + Math.sin(a) * r * 0.75, r * 0.58, 0, Math.PI * 2);
            g.fill();
          }
          g.fillStyle = C.buttercup;
          g.beginPath();
          g.arc(cx, cy, r * 0.4, 0, Math.PI * 2);
          g.fill();
        }
      }, C.cream, { lip: 0.65, depth: 0.7 });
    }
    P.innerShade(P2.shade(col, -0.5), { alpha: 0.28, blurPx: 7 });
  };
}

function paintHill(col) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.18), 0.55);
    P.felt(0.75);
    // Pale crest ribbon along the sunlit slope
    P.layer((g) => {
      g.fillStyle = P2.mix(col, C.cream, 0.34);
      g.beginPath();
      g.ellipse(-box.w * 0.1, box.y0 + box.h * 0.72, box.w * 0.26, box.h * 0.18, -0.15, 0, Math.PI * 2);
      g.fill();
    }, P2.mix(col, C.cream, 0.34), { lip: 0.5, depth: 0.5 });
    P.marks('tick', { color: P2.shade(col, -0.3), alpha: 0.25, size: 0.05 });
    P.innerShade(P2.shade(col, -0.45), { alpha: 0.25, blurPx: 8 });
  };
}

// ---- 3. Village Architecture (boxFold cottages + custom Bakery with striped awning) ----

function paintRoofShingles(roofCol) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(roofCol, 0.12), P2.shade(roofCol, -0.18), 0.5);
    P.felt(0.75);
    P2.scallopTiles(P, box, { color: P2.shade(roofCol, -0.24), rows: 5 });
    P.marks('scallop', { color: P2.shade(roofCol, -0.32), alpha: 0.55, size: 0.13 });
    P.marks('scallop', { color: P2.mix(roofCol, C.cream, 0.25), alpha: 0.25, size: 0.13 });
    P.innerShade(P2.shade(roofCol, -0.55), { alpha: 0.32, blurPx: 8 });
  };
}

function paintFacade({ wall, door, trim = C.woodDark, windows = 2, wallH = 3.2, bakery = false }) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(wall, 0.08), P2.shade(wall, -0.14), 0.5);
    P.felt(0.75);
    // Timber base plinth & horizontal beam
    P.layer((g) => {
      g.fillStyle = P2.shade(C.stone, -0.05);
      g.fillRect(box.x0 - 0.1, box.y0 - 0.05, box.w + 0.2, wallH * 0.14);
      g.fillStyle = trim;
      g.fillRect(box.x0 - 0.1, box.y0 + wallH * 0.88, box.w + 0.2, wallH * 0.08);
    }, C.stone, { lip: 0.65, depth: 0.7 });

    // Arched storybook door
    const dw = box.w * (bakery ? 0.24 : 0.22);
    const dh = wallH * 0.54;
    const dx = bakery ? -box.w * 0.22 : 0;
    P.layer((g) => {
      g.fillStyle = trim;
      g.beginPath();
      g.roundRect(dx - dw * 0.58, box.y0, dw * 1.16, dh * 1.04, [dw * 0.55, dw * 0.55, 0, 0]);
      g.fill();
      g.fillStyle = door;
      g.beginPath();
      g.roundRect(dx - dw * 0.48, box.y0, dw * 0.96, dh * 0.95, [dw * 0.48, dw * 0.48, 0, 0]);
      g.fill();
      // Door handle
      g.fillStyle = C.buttercup;
      g.beginPath();
      g.arc(dx + dw * 0.24, box.y0 + dh * 0.45, dw * 0.09, 0, Math.PI * 2);
      g.fill();
    }, door, { lip: 0.7, depth: 0.8 });

    // Glowing windows with shutters & flower boxes
    const winPositions = bakery ? [box.w * 0.19] : (windows === 1 ? [box.w * 0.26] : [-box.w * 0.28, box.w * 0.28]);
    const ww = bakery ? box.w * 0.34 : box.w * 0.18;
    const wh = bakery ? wallH * 0.36 : wallH * 0.28;
    const wy = box.y0 + wallH * (bakery ? 0.26 : 0.42);

    for (const wx of winPositions) {
      P.layer((g) => {
        // Shutters
        g.fillStyle = bakery ? C.awningRed : C.roofSage;
        g.fillRect(wx - ww * 0.74, wy - wh * 0.04, ww * 0.24, wh * 1.08);
        g.fillRect(wx + ww * 0.5, wy - wh * 0.04, ww * 0.24, wh * 1.08);
        // Frame
        g.fillStyle = C.cream;
        g.fillRect(wx - ww * 0.54, wy - wh * 0.06, ww * 1.08, wh * 1.12);
        // Warm glass pane
        g.fillStyle = C.window;
        g.fillRect(wx - ww * 0.44, wy + wh * 0.02, ww * 0.88, wh * 0.94);
        // Mullions
        g.fillStyle = C.cream;
        g.fillRect(wx - ww * 0.04, wy, ww * 0.08, wh);
        g.fillRect(wx - ww * 0.46, wy + wh * 0.46, ww * 0.92, wh * 0.08);
        // Bakery display loaves inside window!
        if (bakery) {
          g.fillStyle = C.bread;
          g.beginPath();
          g.ellipse(wx - ww * 0.18, wy + wh * 0.16, ww * 0.18, wh * 0.14, 0, 0, Math.PI * 2);
          g.ellipse(wx + ww * 0.18, wy + wh * 0.16, ww * 0.16, wh * 0.13, 0, 0, Math.PI * 2);
          g.fill();
        }
        // Flower box under window
        g.fillStyle = C.wood;
        g.fillRect(wx - ww * 0.52, wy - wh * 0.22, ww * 1.04, wh * 0.18);
        g.fillStyle = C.appleRed;
        for (const fx of [-0.28, 0, 0.28]) {
          g.beginPath();
          g.arc(wx + fx * ww, wy - wh * 0.03, ww * 0.09, 0, Math.PI * 2);
          g.fill();
        }
      }, C.cream, { lip: 0.65, depth: 0.75 });
      P.glow((g) => g.fillRect(wx - ww * 0.44, wy + wh * 0.02, ww * 0.88, wh * 0.94));
    }

    // Bakery sign board above door/window
    if (bakery) {
      P.layer((g) => {
        g.fillStyle = C.cream;
        g.fillRect(-box.w * 0.34, box.y0 + wallH * 0.68, box.w * 0.68, wallH * 0.18);
        g.strokeStyle = C.awningRed;
        g.lineWidth = 0.04;
        g.strokeRect(-box.w * 0.31, box.y0 + wallH * 0.70, box.w * 0.62, wallH * 0.14);
        // Little pretzel/loaf icon in the center of sign
        g.fillStyle = C.bread;
        g.beginPath();
        g.ellipse(0, box.y0 + wallH * 0.77, box.w * 0.12, wallH * 0.045, 0, 0, Math.PI * 2);
        g.fill();
      }, C.cream, { lip: 0.7, depth: 0.7 });
    }

    P.innerShade(P2.shade(wall, -0.45), { alpha: 0.28, blurPx: 8 });
  };
}

function paintGable({ wall, wallH = 3.2 }) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(wall, 0.06), P2.shade(wall, -0.15), 0.5);
    P.felt(0.75);
    // Small round attic window + timber plinth
    P.layer((g) => {
      g.fillStyle = P2.shade(C.stone, -0.05);
      g.fillRect(box.x0 - 0.1, box.y0 - 0.05, box.w + 0.2, wallH * 0.14);
      const r = Math.min(box.w, wallH) * 0.16;
      const cy = box.y0 + wallH * 0.55;
      g.fillStyle = C.cream;
      g.beginPath(); g.arc(0, cy, r * 1.18, 0, Math.PI * 2); g.fill();
      g.fillStyle = C.window;
      g.beginPath(); g.arc(0, cy, r * 0.9, 0, Math.PI * 2); g.fill();
      g.fillStyle = C.cream;
      g.fillRect(-r * 0.1, cy - r, r * 0.2, r * 2);
      g.fillRect(-r, cy - r * 0.1, r * 2, r * 0.2);
    }, C.cream, { lip: 0.6, depth: 0.7 });
    P.glow((g) => {
      const r = Math.min(box.w, wallH) * 0.14;
      g.beginPath(); g.arc(0, box.y0 + wallH * 0.55, r, 0, Math.PI * 2); g.fill();
    });
    P.innerShade(P2.shade(wall, -0.45), { alpha: 0.28, blurPx: 8 });
  };
}

export function buildVillageHouse({ w = 5.0, d = 3.8, wallH = 3.4, roofH = 2.4, wall = C.plaster, roof = C.roofTerracotta, door = C.doorBlue, windows = 2, bakery = false, paper, print, seed = 71 }) {
  const g = boxFold({
    w, d, wallH, roofH, paper, seed, print,
    paints: {
      front: paintFacade({ wall, door, windows, wallH, bakery }),
      gable: paintGable({ wall, wallH }),
      roof: paintRoofShingles(roof),
    },
  });

  // Brick chimney riding the roof ridge
  const cw = w * 0.14, chH = roofH * 0.65;
  const ch = makeCard(P2.shape.rect(cw, chH), {
    paper, thickness: 0.08, edgeWidth: 0.06, back: 'kraft', seed: seed + 13, folds: ['bottom'],
    pxPerUnit: print?.pxPerUnit ?? 48, effects: print?.effects ?? 1,
    paint: (P) => {
      P.gradient(C.roofTerracotta, P2.shade(C.roofTerracotta, -0.22), 0.5);
      P.marks('brick', { color: C.ink, alpha: 0.45, size: 0.12 });
      P.draw((gg) => {
        gg.fillStyle = C.woodDark;
        gg.fillRect(P.box.x0 - 1, P.box.y1 - P.box.h * 0.14, P.box.w + 2, P.box.h * 0.15 + 1);
      });
    },
  });
  ch.position.set(-w * 0.24, -roofH * 0.15, 0);
  g.userData.ridge.add(ch);
  g.userData.chimneyTop = { object: ch, offset: [0, chH * 1.02, 0] };

  // Striped red-and-cream cut-paper awning for the Bakery!
  if (bakery) {
    const awW = w * 0.86, awD = 1.15;
    const awningPts = [];
    awningPts.push([-awW / 2, awD], [awW / 2, awD]);
    const scallops = 7;
    for (let i = scallops; i >= 0; i--) {
      const x = -awW / 2 + (awW * i) / scallops;
      awningPts.push([x, 0.14]);
      if (i > 0) awningPts.push([x - awW / (scallops * 2), 0]);
    }
    const awning = makeCard(awningPts, {
      paper, thickness: 0.06, edgeWidth: 0.05, back: 'mirror', seed: seed + 29, folds: ['top'],
      pxPerUnit: print?.pxPerUnit ?? 48, effects: print?.effects ?? 1,
      paint: (P) => {
        const { box } = P;
        P.fill(C.awningCream);
        P.felt(0.7);
        const stripes = 7;
        P.layer((gg) => {
          for (let i = 0; i < stripes; i++) {
            if (i % 2 === 0) {
              gg.fillStyle = C.awningRed;
              gg.fillRect(box.x0 + (box.w * i) / stripes, box.y0 - 0.1, box.w / stripes, box.h + 0.2);
            }
          }
        }, C.awningRed, { lip: 0.55, depth: 0.65 });
      },
    });
    // Hang awning on the front facade, tilting outward
    const frontPanel = g.children[0];
    if (frontPanel) {
      const awPivot = new THREE.Group();
      awPivot.position.set(0, wallH * 0.66, 0.08);
      awning.position.set(0, -awD, 0);
      awPivot.rotation.x = -0.95; // tilted out like a real shop canopy
      awPivot.add(awning);
      frontPanel.add(awPivot);
    }
  }
  return g;
}

// ---- 4. Walkable Spring Village Bridge (open built construction wired to WalkField) ----
export function buildVillageBridge({ span = 10.5, width = 3.2, paper, seed = 91, print = {} }) {
  const g = new THREE.Group();
  const hs = span / 2, hw = width / 2, D2R = Math.PI / 180;
  const A1 = 24 * D2R, A2 = 7 * D2R, rampShare = 0.55, railH = 1.05, lean = 18, arch = 0.62;
  const thickness = 0.08, edgeWidth = 0.06, EDGE = 0.14;
  const L1 = (rampShare * hs) / Math.cos(A1);
  const z1 = hs - L1 * Math.cos(A1);
  const h1 = L1 * Math.sin(A1);
  const L2 = z1 / Math.cos(A2) + thickness;
  const deckH = (u) => {
    u = Math.abs(u);
    return u >= hs ? 0 : u >= z1 ? (hs - u) * Math.tan(A1) : h1 + (z1 - u) * Math.tan(A2);
  };
  const base = { paper, thickness, edgeWidth, pxPerUnit: print.pxPerUnit ?? 48, effects: print.effects ?? 1 };

  // Plank ramps & crown
  const ramps = [];
  for (const s of [1, -1]) {
    const F = new THREE.Group();
    F.position.set(0, 0.012, s * hs);
    F.rotation.y = s > 0 ? 0 : Math.PI;
    const rp = new THREE.Group();
    F.add(rp);
    rp.add(makeCard(P2.shape.rect(width, L1), {
      ...base, seed: seed + (s > 0 ? 1 : 2),
      paint: paintWoodPlanks(C.wood, { planks: Math.max(4, Math.round(L1 / 0.55)) }),
      folds: ['bottom', 'top'], back: 'kraft',
    }));
    const cp = new THREE.Group();
    cp.position.set(0, L1, thickness * 0.6);
    rp.add(cp);
    cp.add(makeCard(P2.shape.rect(width, L2), {
      ...base, seed: seed + (s > 0 ? 3 : 4),
      paint: paintWoodPlanks(C.wood, { planks: Math.max(3, Math.round(L2 / 0.55)) }),
      folds: ['bottom'], back: 'kraft',
    }));
    g.add(F);
    ramps.push({ rp, cp });
  }

  // Arched limestone + wood handrail sides leaning gently outward
  const sideOutline = (top) => {
    const ext = hs * 1.06;
    const aw = hs * arch, ah = Math.max(0.15, deckH(0) * 0.72);
    const pts = [[-ext, 0], [-aw, 0]];
    for (let i = 1; i < 16; i++) {
      const a = Math.PI - (Math.PI * i) / 16;
      pts.push([Math.cos(a) * aw, Math.sin(a) * ah]);
    }
    pts.push([aw, 0], [ext, 0]);
    for (let i = 0; i <= 24; i++) {
      const x = ext - (2 * ext * i) / 24;
      pts.push([x, deckH(x) + top * (Math.abs(x) > hs ? 0.85 : 1)]);
    }
    return pts;
  };

  const paintSide = (P) => {
    const { box } = P;
    paintStoneCourses(C.stone)(P);
    // Warm honey-wood cap rail along top
    P.layer((gg) => {
      gg.fillStyle = C.wood;
      gg.beginPath();
      for (let i = 0; i <= 32; i++) {
        const x = box.x0 + (box.w * i) / 32;
        (i ? gg.lineTo : gg.moveTo).call(gg, x, deckH(x) + railH * 0.62);
      }
      gg.lineTo(box.x1 + 1, box.y1 + 1);
      gg.lineTo(box.x0 - 1, box.y1 + 1);
      gg.closePath();
      gg.fill();
    }, C.wood, { lip: 0.75, depth: 0.8 });
  };

  const sideCards = [];
  for (const sg of [1, -1]) {
    const F = new THREE.Group();
    F.position.set(sg * (hw + 0.1), 0, 0);
    F.rotation.y = sg > 0 ? -Math.PI / 2 : Math.PI / 2;
    const pv = new THREE.Group();
    F.add(pv);
    const card = makeCard(sideOutline(railH), {
      ...base, seed: seed + (sg > 0 ? 10 : 15), paint: paintSide, back: 'mirror', folds: ['bottom'],
    });
    pv.add(card);
    // Newel posts at ends
    for (const ex of [-hs * 1.06, hs * 1.06]) {
      const post = makeCard(P2.shape.rect(0.48, railH * 1.25), {
        ...base, seed: seed + 30, paint: paintWoodPlanks(C.woodDark, { planks: 2, vertical: true }), folds: ['bottom'],
      });
      const pg = new THREE.Group();
      pg.position.set(ex, 0, -0.22);
      pg.rotation.y = ex > 0 ? Math.PI / 2 : -Math.PI / 2;
      pg.add(post);
      pv.add(pg);
    }
    g.add(F);
    sideCards.push(pv);
  }

  g.userData.follow = (p) => {
    const kr = smooth01(0, 0.6, p), ks = smooth01(0.35, 1, p);
    for (const { rp, cp } of ramps) {
      rp.rotation.x = -Math.PI / 2 + A1 * kr;
      cp.rotation.x = -(A1 - A2) * kr;
    }
    for (const pv of sideCards) {
      pv.rotation.x = -Math.PI / 2 + 0.01 + (Math.PI / 2 - 0.01 - lean * D2R) * ks;
    }
  };
  g.userData.follow(1);
  g.userData.walk = {
    heightAt: (x, z) => (Math.abs(x) <= hw - 0.12 && Math.abs(z) <= hs + EDGE ? deckH(z) + thickness : null),
    halfSpan: hs, halfWidth: hw, deckH,
  };
  return g;
}

// ---- 5. Milo (Hero 3D Paper Model — zero card clipping guaranteed) ----
export function buildMiloDoll(paper) {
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
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => {
    const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length];
      if (ok(a)) out.push(a);
      if (ok(a) !== ok(b)) {
        const t = (v - a[k]) / (b[k] - a[k]);
        out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]);
      }
    });
    return out;
  }, pts);
  const plain = (c) => (P) => {
    P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.5);
    P.felt(0.7);
    P.innerShade(P2.shade(c, -0.45), { alpha: 0.24, blurPx: 8 });
  };

  // Milo's bright storybook spring palette: cornflower tunic, buttercup scarf, berry cap
  const tunic = C.doorBlue, tunicSide = P2.shade(C.doorBlue, -0.1);
  const scarf = C.buttercup, cap = C.appleRed, pants = '#4b6647', skin = '#f4d9ba', hair = '#6e4226';
  const Z = { cap: 0.16, face: 0.08, tunic: 0, legs: -0.16 };

  // Torso
  const tunicFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(tunic); D.rect(gg, -0.38, 0, 0.76, 1.24, 0.22);
    // Cheerful yellow scarf collar
    gg.fillStyle = ink(scarf); D.rect(gg, -0.32, 1.04, 0.64, 0.22, 0.09);
    gg.fillStyle = ink(scarf, 'print'); D.rect(gg, 0.08, 0.72, 0.16, 0.36, 0.05);
    // Belt & buttons
    gg.fillStyle = ink(C.woodDark, 'print'); D.rect(gg, -0.38, 0.36, 0.76, 0.08);
    gg.fillStyle = ink(C.cream, 'print'); D.ell(gg, -0.06, 0.85, 0.04, 0.04); D.ell(gg, -0.06, 0.62, 0.04, 0.04);
  }, { w: 0.85, h: 1.3, name: 'milo-tunic' });
  const tunicY = 0.78, tx = ext(tunicFront), tunicTop = tunicY + tx.y1;
  card(tunicFront, 401, { y: tunicY, z: Z.tunic, back: plain(P2.shade(tunic, -0.06)), name: 'tunic' });

  const tunicSideP = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(tunicSide); D.rect(gg, -0.22, 0, 0.44, 1.2, 0.16);
    gg.fillStyle = ink(scarf, 'print'); D.rect(gg, -0.2, 1.02, 0.4, 0.18, 0.06);
  }, { w: 0.52, h: 1.25, name: 'milo-tunic-side' });
  const TORSO = 0.3;
  const tunicSideZ = behind(tunicSideP, Z.tunic), tunicBack = Z.tunic - T / 2 - GAP - TORSO;
  card(tunicSideP, 402, {
    y: 0.8, z: tunicSideZ, ry: PROFILE, name: 'tunic-side',
    cut: band(tunicSideP[0], tunicBack - tunicSideZ, 9, 0),
  });

  // Legs
  const legF = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(pants); D.rect(gg, -0.1, 0.2, 0.2, 0.78, 0.06);
    gg.fillStyle = ink('#6b3f23'); D.rect(gg, -0.12, 0, 0.24, 0.22, 0.07);
  }, { w: 0.3, h: 1.0, name: `milo-leg-${i}` });
  const legS = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(pants, -0.08)); D.rect(gg, -0.1, 0.2, 0.2, 0.78, 0.06);
    gg.fillStyle = ink('#6b3f23'); D.rect(gg, -0.1, 0, 0.3, 0.22, 0.08);
  }, { w: 0.45, h: 1.0, name: `milo-leg-side-${i}` });
  const hipX = ext(legF(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip);
    const side = legS(i);
    card(legF(i), 410 + i, { y: -0.97, parent: hip, name: `leg-${i}` });
    card(side, 420 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg-side-${i}` });
    return hip;
  });

  // Face & head profile
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.36, 0.37);
    gg.fillStyle = ink(hair, 'print'); D.rect(gg, -0.31, 0.52, 0.62, 0.14, 0.07);
    gg.fillStyle = ink('#2a180c', 'print'); D.ell(gg, -0.13, 0.36, 0.045, 0.055); D.ell(gg, 0.13, 0.36, 0.045, 0.055);
    gg.fillStyle = ink('#dc8f78', 'print'); D.ell(gg, -0.22, 0.26, 0.055, 0.035); D.ell(gg, 0.22, 0.26, 0.055, 0.035);
    // Cheerful smile
    gg.fillStyle = ink('#9e402c', 'print'); D.rect(gg, -0.08, 0.16, 0.16, 0.045, 0.02);
  }, { w: 0.8, h: 0.8, name: 'milo-face' });
  card(face, 404, { y: 1.88, z: Z.face, back: plain(hair), name: 'face' });

  const hatY = 2.42, headY = 1.86;
  const headSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(skin, -0.04)); D.ell(gg, 0, 0.38, 0.34, 0.37);
    gg.fillStyle = ink(hair); D.ell(gg, -0.13, 0.44, 0.24, 0.32);
    gg.fillStyle = ink('#2a180c', 'print'); D.ell(gg, 0.22, 0.36, 0.035, 0.045);
  }, { w: 0.75, h: 0.8, name: 'milo-head-side' });
  const headSideZ = behind(headSide, Z.face), headBack = headSideZ + ext(headSide).x0;
  card(headSide, 405, {
    y: headY, z: headSideZ, ry: PROFILE, name: 'head-side',
    cut: band(headSide[0], tunicTop + GAP - headY, hatY - GAP - headY),
  });

  // Berry-red explorer cap with cream pom
  const capPiece = (c) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(c); D.rect(gg, -0.35, 0, 0.7, 0.36, 0.16);
    gg.fillStyle = ink(C.buttercup, 'print'); D.rect(gg, -0.35, 0.06, 0.7, 0.08, 0.03);
    gg.fillStyle = ink(C.cream); D.ell(gg, 0, 0.42, 0.12, 0.11);
  }, { w: 0.78, h: 0.58, name: 'milo-cap' });
  card(capPiece(cap), 406, { y: hatY, z: Z.cap, name: 'cap' });
  const capSide = capPiece(P2.shade(cap, -0.07));
  card(capSide, 407, { y: hatY, z: behind(capSide, Z.face), ry: PROFILE, name: 'cap-side' });

  // Arms
  const armArt = (c, name) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(c); D.rect(gg, -0.1, 0.14, 0.2, 0.66, 0.09);
    gg.fillStyle = ink(C.cream); D.rect(gg, -0.1, 0.12, 0.2, 0.08, 0.04);
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.07, 0.09, 0.08);
  }, { w: 0.3, h: 0.85, name });
  const shoulderX = tx.x1 + ext(armArt(tunic, 'arm')).x1 + SIDE;
  const arms = [-shoulderX, shoulderX].map((x, i) => {
    const sh = new THREE.Group(); sh.position.set(x, 1.96, Z.tunic); body.add(sh);
    const side = armArt(tunicSide, `arm-side-${i}`);
    card(armArt(tunic, `arm-${i}`), 430 + i, { y: -0.8, parent: sh, name: `arm-${i}` });
    card(side, 440 + i, { y: -0.8, z: behind(side, 0), ry: PROFILE, parent: sh, name: `arm-side-${i}` });
    return sh;
  });

  // Explorer backpack on back
  const pack = (side) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(side ? P2.shade(C.basket, -0.08) : C.basket);
    D.rect(gg, side ? -0.2 : -0.3, 0, side ? 0.4 : 0.6, 0.86, 0.12);
    gg.fillStyle = ink(C.woodDark, 'print');
    D.rect(gg, side ? -0.2 : -0.3, 0.55, side ? 0.4 : 0.6, 0.08);
    gg.fillStyle = ink(C.buttercup, 'print');
    D.ell(gg, 0, 0.58, 0.06, 0.06);
  }, { w: 0.7, h: 0.95, name: 'milo-pack' });
  const packSide = pack(true), ps = ext(packSide), packY = 0.96, DEPTH = 0.24;
  const packSideZ = tunicBack - GAP - ps.x1, packZ = packSideZ + ps.x1 - DEPTH - GAP - T / 2;
  card(packSide, 461, {
    x: T + SIDE, y: packY, z: packSideZ, ry: PROFILE, name: 'pack-side',
    cut: band(packSide[0], ps.x1 - DEPTH, 9, 0),
  });
  card(pack(false), 460, { y: packY, z: Math.min(packZ, headBack - T / 2 - GAP), name: 'pack' });

  // Natural striding gait (pure rotation, zero scaling)
  const legLen = 0.97 * 1.25, stepLen = 1.2, R = stepLen / (2 * legLen);
  const legAng = (ph, gait) => {
    const u = (ph / Math.PI) % 2, A = gait * R;
    if (u >= 1) return A * (3 - 2 * u);
    const e = u * u * (3 - 2 * u);
    return A * (2 * e - 1);
  };
  g.userData.stride = (walked, gait) => {
    const ph = (walked / stepLen) * Math.PI;
    const l0 = legAng(ph, gait), l1 = legAng(ph + Math.PI, gait);
    legs[0].rotation.x = -l0; legs[1].rotation.x = -l1;
    arms[0].rotation.x = l0 * 0.72; arms[1].rotation.x = l1 * 0.72;
    body.position.y = Math.abs(Math.sin(ph)) * 0.05 * gait;
  };
  return g;
}

// ---- 6. Storybook NPCs (chunky layered cut-paper figures) ----

export function piecePipCat() {
  return P2.drawnPiece((gg, ink) => {
    // Sitting ginger-tabby cat with curled tail & berry ribbon
    gg.fillStyle = ink(P2.shade(C.catCoat, -0.12));
    D.ell(gg, 0.56, 0.34, 0.34, 0.16); // curled tail
    gg.fillStyle = ink(C.catCoat);
    D.ell(gg, 0, 0.58, 0.5, 0.56); // plump body
    D.ell(gg, -0.04, 1.26, 0.42, 0.38); // round head
    // Pointed rounded cat ears
    D.poly(gg, [[-0.4, 1.46], [-0.28, 1.82], [-0.08, 1.56]]);
    D.poly(gg, [[0.32, 1.46], [0.22, 1.82], [0.02, 1.56]]);
    // Cream tummy & paws
    gg.fillStyle = ink(C.cream, 'print');
    D.ell(gg, -0.02, 0.44, 0.26, 0.34);
    D.ell(gg, -0.22, 0.12, 0.14, 0.1);
    D.ell(gg, 0.18, 0.12, 0.14, 0.1);
    // Red ribbon bow at neck
    gg.fillStyle = ink(C.appleRed, 'print');
    D.rect(gg, -0.28, 0.84, 0.52, 0.12, 0.05);
    // Tabby stripes & sleepy happy eyes
    gg.fillStyle = ink(C.woodDark, 'print');
    D.rect(gg, -0.14, 1.5, 0.22, 0.06, 0.03);
    D.ell(gg, -0.18, 1.28, 0.055, 0.06);
    D.ell(gg, 0.1, 1.28, 0.055, 0.06);
    gg.fillStyle = ink(C.berryPink, 'print');
    D.ell(gg, -0.04, 1.18, 0.05, 0.035);
  }, { w: 1.9, h: 2.0, name: 'pip-cat' });
}

export function pieceBellaBaker() {
  return P2.drawnPiece((gg, ink) => {
    // Friendly baker with tall chef hat, berry apron & warm smile
    gg.fillStyle = ink(C.woodDark);
    D.rect(gg, -0.28, 0, 0.22, 0.42, 0.06);
    D.rect(gg, 0.06, 0, 0.22, 0.42, 0.06);
    gg.fillStyle = ink(C.awningRed);
    D.poly(gg, [[-0.64, 0.34], [0.64, 0.34], [0.46, 1.72], [-0.46, 1.72]]);
    // Cream apron front
    gg.fillStyle = ink(C.cream, 'print');
    D.rect(gg, -0.34, 0.42, 0.68, 1.16, 0.12);
    gg.fillStyle = ink(C.buttercup, 'print');
    D.rect(gg, -0.2, 0.65, 0.4, 0.26, 0.06); // apron pocket
    // Arms holding a wooden tray with bread
    gg.fillStyle = ink('#f4d9ba');
    D.ell(gg, -0.58, 1.25, 0.16, 0.14);
    D.ell(gg, 0.58, 1.25, 0.16, 0.14);
    gg.fillStyle = ink(C.bread);
    D.ell(gg, 0.66, 1.44, 0.24, 0.16);
    // Head
    gg.fillStyle = ink('#f4d9ba');
    D.ell(gg, 0, 2.05, 0.42, 0.42);
    gg.fillStyle = ink(C.woodDark, 'print');
    D.ell(gg, -0.34, 2.08, 0.14, 0.22);
    D.ell(gg, 0.34, 2.08, 0.14, 0.22);
    D.ell(gg, -0.14, 2.06, 0.048, 0.055);
    D.ell(gg, 0.14, 2.06, 0.048, 0.055);
    gg.fillStyle = ink(C.berryPink, 'print');
    D.ell(gg, -0.24, 1.94, 0.06, 0.04);
    D.ell(gg, 0.24, 1.94, 0.06, 0.04);
    gg.fillStyle = ink(C.awningRed, 'print');
    D.rect(gg, -0.09, 1.84, 0.18, 0.045, 0.02);
    // Tall puffy chef toque hat!
    gg.fillStyle = ink(C.cream);
    D.rect(gg, -0.36, 2.38, 0.72, 0.28, 0.06);
    D.ell(gg, -0.22, 2.74, 0.26, 0.24);
    D.ell(gg, 0.22, 2.74, 0.26, 0.24);
    D.ell(gg, 0, 2.84, 0.28, 0.26);
  }, { w: 1.9, h: 3.3, name: 'bella-baker' });
}

export function pieceOttoGardener() {
  return P2.drawnPiece((gg, ink) => {
    // Cheerful gardener with straw hat & sage overalls
    gg.fillStyle = ink('#6b4226');
    D.rect(gg, -0.32, 0, 0.25, 0.42, 0.07);
    D.rect(gg, 0.07, 0, 0.25, 0.42, 0.07);
    // Buttercup shirt + sage overalls
    gg.fillStyle = ink(C.buttercup);
    D.rect(gg, -0.54, 1.0, 1.08, 0.74, 0.18);
    gg.fillStyle = ink(C.roofSage);
    D.rect(gg, -0.44, 0.36, 0.88, 1.18, 0.12);
    gg.fillStyle = ink(C.buttercup, 'print');
    D.ell(gg, -0.22, 1.4, 0.06, 0.06);
    D.ell(gg, 0.22, 1.4, 0.06, 0.06);
    // Head & friendly rosy cheeks
    gg.fillStyle = ink('#f0cfab');
    D.ell(gg, 0, 2.02, 0.42, 0.42);
    gg.fillStyle = ink('#8d5b32', 'print');
    D.ell(gg, 0, 1.78, 0.28, 0.12); // mustache/beard accent
    gg.fillStyle = ink('#2a180c', 'print');
    D.ell(gg, -0.14, 2.05, 0.048, 0.055);
    D.ell(gg, 0.14, 2.05, 0.048, 0.055);
    // Wide woven straw sun hat with red ribbon
    gg.fillStyle = ink(C.buttercup);
    D.ell(gg, 0, 2.42, 0.72, 0.16);
    D.rect(gg, -0.38, 2.42, 0.76, 0.38, 0.14);
    gg.fillStyle = ink(C.appleRed, 'print');
    D.rect(gg, -0.38, 2.44, 0.76, 0.1, 0.03);
  }, { w: 1.8, h: 3.1, name: 'otto-gardener' });
}

// ---- 7. Collectibles on Pale Glue Tabs (paper-ui.md Section 2) ----
export function buildCollectibleCard(kind, paper, seed) {
  const g = new THREE.Group();
  // Round pale 8-gon glue tab lying flat on the ground so item reads crisply
  const tabPts = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    return [Math.cos(a) * 1.15, Math.sin(a) * 1.15];
  });
  const tab = makeCard(tabPts, {
    paper, thickness: 0.035, edgeWidth: 0.05, back: false, seed: seed + 1, folds: [],
    pxPerUnit: 40,
    paint: (P) => {
      P.fill('#f4ebd6');
      P.felt(0.6);
      P.draw((gg) => {
        gg.strokeStyle = P2.rgba(C.ink, 0.32);
        gg.lineWidth = 0.06;
        gg.setLineDash([0.16, 0.14]);
        gg.beginPath();
        gg.arc(0, 0, 0.84, 0, Math.PI * 2);
        gg.stroke();
        gg.setLineDash([]);
      });
    },
  });
  tab.rotation.x = -Math.PI / 2;
  tab.position.y = 0.02;
  tab.receiveShadow = true;
  g.add(tab);

  let piece;
  if (kind === 'apple') {
    piece = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.appleRed);
      D.ell(gg, -0.18, 0.56, 0.44, 0.48);
      D.ell(gg, 0.18, 0.56, 0.44, 0.48);
      gg.fillStyle = ink(C.cream, 'print');
      D.ell(gg, -0.24, 0.74, 0.12, 0.18);
      gg.fillStyle = ink(C.woodDark);
      D.rect(gg, -0.05, 0.98, 0.1, 0.28, 0.04);
      gg.fillStyle = ink(C.leafB);
      D.ell(gg, 0.24, 1.12, 0.24, 0.12);
    }, { w: 1.5, h: 1.5, name: 'red-apple' });
  } else {
    // Blue ball with cream & buttercup stripes
    piece = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.ballBlue);
      D.ell(gg, 0, 0.68, 0.62, 0.62);
      gg.fillStyle = ink(C.cream, 'print');
      D.rect(gg, -0.58, 0.58, 1.16, 0.2, 0.06);
      gg.fillStyle = ink(C.buttercup, 'print');
      D.ell(gg, 0, 0.68, 0.18, 0.18);
      gg.fillStyle = ink(P2.mix(C.ballBlue, C.cream, 0.45), 'print');
      D.ell(gg, -0.22, 0.96, 0.14, 0.1);
    }, { w: 1.5, h: 1.5, name: 'blue-ball' });
  }

  const cardHolder = new THREE.Group();
  const card = makeCard(piece[0], {
    paint: piece[1], paper, thickness: 0.08, edgeWidth: 0.06, back: 'mirror', seed: seed + 5, pxPerUnit: 56,
  });
  card.rotation.x = -0.25; // leaning slightly back on its tab
  cardHolder.position.set(0, 0.04, 0);
  cardHolder.add(card);
  g.add(cardHolder);
  g.userData.cardHolder = cardHolder;
  g.userData.tab = tab;
  return g;
}

// ---- 8. Village Props, Fauna & Flora Factories ----
export function createPieceFactories(rnd) {
  const between = (a, b) => a + rnd() * (b - a);

  const treeOutline = (w, h, lobes = 7) => {
    const pts = [];
    const tw = w * 0.22, ty = h * 0.26;
    pts.push([-tw / 2, 0], [tw / 2, 0], [tw * 0.44, ty]);
    const cy = ty + (h - ty) * 0.52, rx = w * 0.5, ry = (h - ty) * 0.52;
    const n = 36;
    for (let i = 0; i <= n; i++) {
      const a = -0.35 + (i / n) * (Math.PI + 0.7);
      const bump = 1 + 0.13 * Math.sin(a * lobes);
      pts.push([Math.cos(a) * rx * bump, cy + Math.sin(a) * ry * bump]);
    }
    pts.push([-tw * 0.44, ty]);
    return P2.roughen(pts, rnd).map(([x, y]) => [x, y < 0.04 ? 0 : y]);
  };

  const pineOutline = (w, h) => {
    const pts = [[-w * 0.12, 0], [w * 0.12, 0], [w * 0.12, h * 0.16]];
    for (let t = 0; t < 4; t++) {
      const y0 = h * (0.16 + t * 0.2);
      const hw = w * (0.52 - t * 0.1);
      pts.push([hw, y0], [hw * 0.58, y0 + h * 0.16]);
    }
    pts.push([0, h]);
    for (let t = 3; t >= 0; t--) {
      const y0 = h * (0.16 + t * 0.2);
      const hw = w * (0.52 - t * 0.1);
      pts.push([-hw * 0.58, y0 + h * 0.16], [-hw, y0]);
    }
    pts.push([-w * 0.12, h * 0.16]);
    return P2.roughen(pts, rnd).map(([x, y]) => [x, y < 0.04 ? 0 : y]);
  };

  return {
    springTree: () => {
      const h = between(6.8, 8.8), w = h * between(0.76, 0.86);
      const col = [C.leafA, C.leafB, C.leafC][Math.floor(rnd() * 3)];
      return [treeOutline(w, h, 7 + Math.floor(rnd() * 2)), paintSpringCanopy(col, { blossoms: rnd() < 0.7 })];
    },
    appleTree: () => {
      const h = between(7.0, 8.4), w = h * 0.84;
      return [treeOutline(w, h, 8), paintSpringCanopy(C.leafA, { fruit: true, blossoms: false })];
    },
    pine: () => {
      const h = between(7.2, 9.4);
      return [pineOutline(h * 0.58, h), paintSpringPine(C.pine)];
    },
    flowerPatch: () => [
      P2.roughen(mound(rnd, between(4.2, 5.4), 1.85, 9, 0.24), rnd),
      paintSpringBush(C.bushB, { flowers: true, flowerCols: [C.buttercup, C.cream, C.berryPink] }),
    ],
    tuft: () => [
      mound(rnd, between(2.8, 3.6), 2.0, 7, 0.36),
      paintSpringBush(C.bushA, { flowers: false }),
    ],
    reeds: () => [
      mound(rnd, 2.8, 3.2, 9, 0.4),
      paintSpringBush(C.pine, { flowers: false }),
    ],
    rock: () => [
      P2.roughen(mound(rnd, between(3.2, 4.4), 2.1, 4, 0.1), rnd),
      paintStoneCourses(C.stone),
    ],
    hill: (k) => [
      P2.roughen(peak(10.5 - k * 1.5, 7.6 - k * 1.6), rnd),
      paintHill(P2.shade(C.hill, -0.15 + k * 0.12)),
    ],
    bench: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.woodDark);
      D.rect(gg, -0.82, 0, 0.18, 0.96, 0.04);
      D.rect(gg, 0.64, 0, 0.18, 0.96, 0.04);
      gg.fillStyle = ink(C.wood);
      D.rect(gg, -0.96, 0.44, 1.92, 0.22, 0.05);
      D.rect(gg, -0.9, 0.76, 1.8, 0.26, 0.06);
      gg.fillStyle = ink(C.woodDark, 'print');
      D.rect(gg, -0.88, 0.86, 1.76, 0.05);
    }, { w: 2.2, h: 1.2, name: 'bench' }),
    well: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.stone);
      D.rect(gg, -0.74, 0, 1.48, 0.76, 0.08);
      gg.fillStyle = ink(P2.shade(C.stone, -0.25), 'print');
      D.rect(gg, -0.7, 0.24, 1.4, 0.07);
      D.rect(gg, -0.7, 0.5, 1.4, 0.07);
      gg.fillStyle = ink(C.woodDark);
      D.rect(gg, -0.62, 0.72, 0.14, 0.92);
      D.rect(gg, 0.48, 0.72, 0.14, 0.92);
      D.rect(gg, -0.6, 1.15, 1.2, 0.1);
      gg.fillStyle = ink(C.roofRed);
      D.poly(gg, [[-0.92, 1.54], [0, 2.08], [0.92, 1.54]]);
      gg.fillStyle = ink(C.cream, 'print');
      D.rect(gg, -0.5, 1.66, 1.0, 0.07);
    }, { w: 2.2, h: 2.3, name: 'well' }),
    boat: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.doorBlue);
      D.poly(gg, [[-1.02, 0.42], [1.02, 0.42], [0.68, 0], [-0.68, 0]]);
      gg.fillStyle = ink(C.cream, 'print');
      D.rect(gg, -0.82, 0.22, 1.64, 0.08);
      gg.fillStyle = ink(C.woodDark);
      D.rect(gg, -0.06, 0.4, 0.12, 1.35);
      gg.fillStyle = ink(C.cream);
      D.poly(gg, [[0.02, 0.52], [0.02, 1.68], [0.85, 0.6]]);
      gg.fillStyle = ink(C.buttercup, 'print');
      D.rect(gg, 0.04, 0.85, 0.52, 0.12);
    }, { w: 2.3, h: 1.9, name: 'blue-boat' }),
    duck: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.cream);
      D.ell(gg, -0.08, 0.34, 0.56, 0.32);
      D.ell(gg, 0.34, 0.72, 0.26, 0.24);
      D.poly(gg, [[-0.56, 0.36], [-0.78, 0.58], [-0.32, 0.52]]);
      gg.fillStyle = ink(P2.shade(C.cream, -0.14), 'print');
      D.ell(gg, -0.1, 0.36, 0.34, 0.16);
      gg.fillStyle = ink(C.buttercup);
      D.poly(gg, [[0.56, 0.74], [0.82, 0.68], [0.56, 0.6]]);
      gg.fillStyle = ink(C.ink, 'print');
      D.ell(gg, 0.42, 0.76, 0.045, 0.045);
    }, { w: 1.8, h: 1.15, name: 'white-duck' }),
    hen: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.cream);
      D.ell(gg, 0, 0.44, 0.44, 0.34);
      D.ell(gg, 0.32, 0.78, 0.22, 0.22);
      gg.fillStyle = ink(C.appleRed);
      D.ell(gg, 0.3, 1.0, 0.12, 0.08);
      gg.fillStyle = ink(C.buttercup);
      D.poly(gg, [[0.5, 0.8], [0.68, 0.74], [0.5, 0.68]]);
      D.rect(gg, -0.12, 0, 0.08, 0.22);
      D.rect(gg, 0.08, 0, 0.08, 0.22);
      gg.fillStyle = ink(C.ink, 'print');
      D.ell(gg, 0.38, 0.82, 0.04, 0.04);
    }, { w: 1.5, h: 1.2, name: 'village-hen' }),
    fence: () => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.wood);
      D.rect(gg, -2.3, 0.35, 4.6, 0.2, 0.04);
      D.rect(gg, -2.3, 1.05, 4.6, 0.2, 0.04);
      for (let i = 0; i < 6; i++) {
        const px = -2.0 + i * 0.8;
        D.rect(gg, px - 0.16, 0, 0.32, 1.55, 0.07);
      }
    }, { w: 5.0, h: 1.75, name: 'fence' }),
    signpost: () => P2.drawnPiece((gg, ink) => {
      // Sturdy wooden signpost
      gg.fillStyle = ink(C.woodDark);
      D.rect(gg, -0.14, 0, 0.28, 2.25, 0.05);
      gg.fillStyle = ink(C.wood);
      D.poly(gg, [[-0.86, 1.48], [0.64, 1.48], [0.94, 1.74], [0.64, 2.0], [-0.86, 2.0]]);
      gg.fillStyle = ink(C.cream, 'print');
      D.rect(gg, -0.66, 1.67, 1.12, 0.14, 0.04);
      // Lulu the Listening Owl perched right on top of the wooden sign!
      gg.fillStyle = ink('#8d5f3c');
      D.ell(gg, -0.02, 2.48, 0.44, 0.52); // round owl body overlapping top of sign
      D.poly(gg, [[-0.36, 2.86], [-0.24, 3.16], [-0.08, 2.94]]); // left ear tuft
      D.poly(gg, [[0.32, 2.86], [0.20, 3.16], [0.04, 2.94]]);   // right ear tuft
      gg.fillStyle = ink(C.cream, 'print');
      D.ell(gg, -0.02, 2.34, 0.25, 0.28); // cream tummy
      D.ell(gg, -0.16, 2.70, 0.14, 0.14); // big left eye disc
      D.ell(gg, 0.12, 2.70, 0.14, 0.14);  // big right eye disc
      gg.fillStyle = ink(C.ink, 'print');
      D.ell(gg, -0.15, 2.70, 0.06, 0.06);
      D.ell(gg, 0.11, 2.70, 0.06, 0.06);
      gg.fillStyle = ink(C.buttercup, 'print');
      D.poly(gg, [[-0.08, 2.60], [0.04, 2.60], [-0.02, 2.48]]); // beak
      gg.fillStyle = ink(C.doorBlue, 'print');
      D.rect(gg, -0.22, 2.06, 0.40, 0.10, 0.04); // little blue scarf/bowtie
    }, { w: 2.1, h: 3.3, name: 'lulu-owl-signpost' }),
  };
}

export function buildBushStack(x, z, rnd, H, { yaw = 0, scale = 1, sway = 0.6 } = {}) {
  const w = 4.6 + rnd() * 1.8;
  const col = rnd() < 0.55 ? C.bushA : C.bushB;
  const inner = P2.mix(col, C.cream, 0.26);
  const node = layeredCard([
    { pts: P2.roughen(mound(rnd, w, w * 0.42, 6, 0.18), rnd), paint: paintSpringBush(P2.shade(col, -0.1), { flowers: false }) },
    { pts: P2.roughen(mound(rnd, w * 0.74, w * 0.31, 5, 0.14), rnd), paint: paintSpringBush(inner, { flowers: true }), z: 0.38 },
  ], H.cardOpts(x, z, scale));
  return H.popup(null, null, { node, height: w * 0.42, x, z, yaw, scale, sway });
}

// ---- 9. Finale Pop-Up Picnic Pieces (stay folded flat until all 3 quests finish!) ----

export function piecePicnicTable() {
  return P2.drawnPiece((gg, ink) => {
    // Wooden legs + cheerful red-and-cream checkered tablecloth + picnic feast!
    gg.fillStyle = ink(C.woodDark);
    D.rect(gg, -1.7, 0, 0.28, 1.15, 0.05);
    D.rect(gg, 1.42, 0, 0.28, 1.15, 0.05);
    // Benches on both sides
    gg.fillStyle = ink(C.wood);
    D.rect(gg, -2.3, 0.45, 0.7, 0.18, 0.04);
    D.rect(gg, 1.6, 0.45, 0.7, 0.18, 0.04);
    // Tablecloth top & hanging drape
    gg.fillStyle = ink(C.cream);
    D.rect(gg, -1.95, 0.84, 3.9, 0.74, 0.1);
    // Red gingham squares
    gg.fillStyle = ink(C.awningRed, 'print');
    for (let i = 0; i < 6; i++) {
      D.rect(gg, -1.8 + i * 0.62, 0.9, 0.3, 0.62, 0.03);
    }
    // Bread, basket, red apples & blue cups sitting right on top!
    gg.fillStyle = ink(C.basket);
    D.rect(gg, -1.45, 1.54, 0.85, 0.62, 0.1);
    gg.fillStyle = ink(C.bread);
    D.ell(gg, 0.0, 1.72, 0.48, 0.26);
    gg.fillStyle = ink(C.appleRed);
    D.ell(gg, 0.92, 1.7, 0.22, 0.22);
    D.ell(gg, 1.24, 1.7, 0.22, 0.22);
    D.ell(gg, 1.08, 1.98, 0.21, 0.21);
    gg.fillStyle = ink(C.doorBlue);
    D.rect(gg, -0.45, 1.56, 0.22, 0.34, 0.05);
  }, { w: 4.8, h: 2.5, name: 'picnic-table' });
}

export function piecePicnicBunting() {
  return P2.drawnPiece((gg, ink) => {
    // Festive wooden arch poles + colourful paper pennant flags
    gg.fillStyle = ink(C.woodDark);
    D.rect(gg, -2.5, 0, 0.22, 3.4, 0.05);
    D.rect(gg, 2.28, 0, 0.22, 3.4, 0.05);
    gg.fillStyle = ink(C.ink);
    D.rect(gg, -2.4, 3.05, 4.8, 0.12, 0.04);
    const cols = [C.appleRed, C.buttercup, C.doorBlue, C.appleRed, C.buttercup, C.doorBlue];
    for (let i = 0; i < 6; i++) {
      const fx = -2.0 + i * 0.8;
      gg.fillStyle = ink(cols[i]);
      D.poly(gg, [[fx - 0.32, 3.1], [fx + 0.32, 3.1], [fx, 2.28]]);
    }
  }, { w: 5.4, h: 3.6, name: 'picnic-bunting' });
}

export function piecePicnicBasket() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.woodDark);
    D.rect(gg, -0.52, 0.72, 0.14, 0.56, 0.05);
    D.rect(gg, 0.38, 0.72, 0.14, 0.56, 0.05);
    D.rect(gg, -0.52, 1.18, 1.04, 0.16, 0.06);
    gg.fillStyle = ink(C.basket);
    D.rect(gg, -0.78, 0, 1.56, 0.86, 0.12);
    gg.fillStyle = ink(C.awningRed, 'print');
    D.rect(gg, -0.74, 0.68, 1.48, 0.16, 0.04);
    gg.fillStyle = ink(C.woodDark, 'print');
    D.rect(gg, -0.72, 0.22, 1.44, 0.07);
    D.rect(gg, -0.72, 0.44, 1.44, 0.07);
  }, { w: 1.9, h: 1.5, name: 'picnic-basket' });
}

// ---- 10. Hand-Inked Ground Click Target (paper-ui.md Section 2) ----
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

  // 9 hand-inked dashes with slight wobble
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

  // Small uneven center cross
  const cr = r * 0.22;
  g.lineWidth = r * 0.08;
  g.beginPath();
  g.moveTo(cx - cr, cy - cr * 0.85); g.lineTo(cx + cr, cy + cr * 0.9);
  g.stroke();
  g.lineWidth = r * 0.065;
  g.beginPath();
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
