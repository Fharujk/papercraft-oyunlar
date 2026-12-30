// "A hand-sculpted plasticine gazelle floating over a sunny clay meadow, holding six plump matte clay balloons that swell and pop into confetti on wrong letter guesses."
// Built on the Claymation Three.js kit (12 fps stop-motion twos, thumb dents, bead eyes, macro tilt-shift lens).

import { BalloonGame, MAX_BALLOONS } from './logic.js';

export const meta = {
  size: [1280, 720],
  fps: 12,
  seconds: 6,
  loop: false,
  light: 'morning',
  set: { backdrop: 0xb7dff0, size: 12, back: 3.8, shadowSize: 4.8 },
  lens: { focus: 0.46, band: 0.46, blur: 2.0, vignette: 0.14 },
};

const BALLOON_COLORS = [
  0xe4624c, // coral red
  0xf2c94c, // buttercup yellow
  0x5ca8e6, // sunny sky blue
  0x66b882, // meadow mint
  0xb27cc9, // lavender plum
  0xf0985c, // warm peach
];

// Compact, crisp fan-out above Ceylan's raised paw so all 6 balloons read cleanly inside every viewport
const BALLOON_OFFSETS = [
  [-1.08, 1.34, -0.16],
  [-0.56, 1.72,  0.14],
  [ 0.06, 1.82, -0.12],
  [ 0.68, 1.68,  0.15],
  [ 1.12, 1.28, -0.14],
  [ 0.02, 1.26,  0.28],
];

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, clay, bead, eye, squash } = kit;
  const game = new BalloonGame();

  // Frame so all 6 balloons clear the top HUD and Ceylan + meadow clear the bottom keyboard on desktop & tablet
  const fit = (a) => {
    const isTall = a < 0.85;
    kit.frame(camera, a, {
      target: [0.05, isTall ? 1.52 : 1.48, 0],
      dir: [0.05, 0.15, 1],
      tallDir: [0.04, 0.14, 1],
      width: isTall ? 5.6 : 9.4,
      height: isTall ? 6.8 : 5.7,
      fov: isTall ? 36 : 31,
      tallFov: 38,
    });
  };
  fit(aspect);

  // ---- 1. Tabletop Meadow Set ----
  const HX = 3.2, HZ = 2.0, HY = 0.72, H0 = -0.34;
  const mound = op.intersect(
    sd.ellipsoid(0, H0, 0, HX, HY, HZ),
    sd.box(0, 0.5, 0, 4.2, 0.52, 3.0, 0)
  );
  const groundY = (x, z) => H0 + HY * Math.sqrt(Math.max(0, 1 - (x / HX) ** 2 - (z / HZ) ** 2));

  scene.add(piece(mound, [-3.35, -0.05, -2.15, 3.35, 0.5, 2.15], 0x89c469, {
    seed: 1, lumps: 1.1, dents: 4, detail: 28, material: { scale: 3 },
  }));
  scene.add(piece(op.skin(mound, sd.box(0, 0, 0, 4.0, 0.14, 3.0, 0), 0.035, 0.03),
    [-3.4, -0.06, -2.2, 3.4, 0.22, 2.2], 0x9c6e4c, {
      seed: 2, lumps: 0.7, dents: 0, detail: 34, floor: null,
    }));

  // Plump soft landing flower cushion right beneath Ceylan (safe & gentle when landing!)
  const cushionShape = op.blend(0.08,
    sd.ellipsoid(0, 0.1, 0, 0.78, 0.18, 0.62),
    sd.torus(0, 0.14, 0, 0.54, 0.11)
  );
  const cushion = piece(cushionShape, [-0.9, -0.04, -0.75, 0.9, 0.34, 0.75], 0xf4dfba, {
    seed: 5, lumps: 0.9, dents: 2, detail: 42, floor: null,
  });
  cushion.position.set(0, groundY(0, 0.1) - 0.04, 0.1);
  scene.add(cushion);

  // Soft background clay hills/trees (paler greens for miniature depth)
  const treeTrunk = piece(sd.capsule([0, 0, 0], [0.04, 0.65, 0], 0.09, 0.06),
    [-0.14, -0.04, -0.14, 0.16, 0.74, 0.14], 0x8c5f40, { seed: 9, dents: 0, detail: 56 });
  const treeTop = piece(op.blend(0.14,
    sd.sphere(0, 0.95, 0, 0.38),
    sd.sphere(-0.24, 0.76, 0.05, 0.26),
    sd.sphere(0.24, 0.78, -0.05, 0.27)
  ), [-0.58, 0.44, -0.44, 0.58, 1.4, 0.44], 0x6ca859, { seed: 10, dents: 2, detail: 42, floor: null });

  [[-2.25, -0.75, 1.05, 0.3], [2.25, -0.65, 0.92, -0.5]].forEach(([tx, tz, sc, ry]) => {
    const g = new THREE.Group();
    g.add(treeTrunk.clone(), treeTop.clone());
    g.position.set(tx, groundY(tx, tz) - 0.05, tz);
    g.scale.setScalar(sc);
    g.rotation.y = ry;
    scene.add(g);
  });

  // Sculpted clay flowers cloned around the meadow
  const makeFlower = (col, seed) => {
    const g = new THREE.Group();
    g.add(piece(sd.capsule([0, 0, 0], [0.01, 0.14, 0], 0.016, 0.012),
      [-0.04, -0.02, -0.04, 0.05, 0.18, 0.05], 0x528f42, { seed, lumps: 0, dents: 0, detail: 120, floor: null }));
    let petals = sd.sphere(0, 0.16, 0, 0.03);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      petals = op.blend(0.016, petals, sd.ellipsoid(Math.cos(a) * 0.045, 0.16, Math.sin(a) * 0.045, 0.034, 0.015, 0.034));
    }
    g.add(piece(petals, [-0.1, 0.12, -0.1, 0.1, 0.21, 0.1], col, { seed: seed + 1, lumps: 0, dents: 0, detail: 150, floor: null }));
    return g;
  };
  const flowerKinds = [makeFlower(0xf5a2bd, 20), makeFlower(0xffe06b, 22), makeFlower(0xfcf6ea, 24)];
  [
    [-1.45, 0.62], [-1.05, 0.92], [-0.82, -0.62], [0.95, 0.85], [1.45, 0.55],
    [1.75, -0.15], [-1.85, 0.05], [1.15, -0.68], [-0.55, 1.05], [0.58, 1.02],
  ].forEach(([fx, fz], i) => {
    const f = flowerKinds[i % 3].clone();
    f.position.set(fx, groundY(fx, fz) - 0.02, fz);
    f.rotation.y = i * 1.1;
    f.scale.setScalar(1.0 + (i % 3) * 0.16);
    scene.add(f);
  });

  // Drifting matte clay clouds at different depths
  const cloudGeo = piece(op.intersect(
    op.blend(0.14,
      sd.sphere(0, 0, 0, 0.34),
      sd.sphere(-0.34, -0.06, 0.02, 0.24),
      sd.sphere(0.36, -0.05, -0.02, 0.26),
      sd.sphere(0.1, 0.12, 0.04, 0.24)
    ),
    sd.box(0, 0.24, 0, 1.4, 0.44, 1.0, 0)
  ), [-0.72, -0.24, -0.4, 0.72, 0.48, 0.4], 0xfbf7ef, {
    seed: 40, lumps: 0.55, dents: 1, detail: 34, floor: null, material: { shine: 0.15 },
  });
  const clouds = [
    [-2.55, 3.05, -1.25, 1.12, 0.0],
    [ 2.65, 2.75, -1.35, 0.96, 2.1],
    [-1.45, 3.55, -1.75, 0.78, 4.2],
    [ 1.65, 3.45, -1.65, 0.82, 1.1],
  ].map(([x, y, z, sc, ph]) => {
    const c = cloudGeo.clone();
    c.castShadow = false;
    c.receiveShadow = false;
    c.position.set(x, y, z);
    c.scale.setScalar(sc);
    c.userData = { x, y, ph };
    scene.add(c);
    return c;
  });

  // ---- 2. Hero: Hand-Sculpted Plasticine Gazelle ("Ceylan") ----
  const ceylanRoot = new THREE.Group();
  scene.add(ceylanRoot);
  const ceylanBody = new THREE.Group();
  ceylanBody.rotation.y = 0.22; // 3/4 view toward camera so eyes & muzzle shine!
  ceylanRoot.add(ceylanBody);

  const COAT = 0xd9924c;
  const CREAM = 0xf5e5c8;
  const HOOF = 0x523624;
  const SCARF = 0xe35f48;

  // Torso + graceful arched neck melted together as one smooth plasticine sculpt
  const torsoShape = op.blend(0.11,
    sd.ellipsoid(0, 0.52, 0, 0.29, 0.27, 0.38),
    sd.capsule([0, 0.64, 0.18], [0, 1.06, 0.25], 0.145, 0.115)
  );
  ceylanBody.add(piece(torsoShape, [-0.38, 0.2, -0.45, 0.38, 1.24, 0.48], COAT, {
    seed: 60, lumps: 0.75, dents: 2, detail: 56, floor: null,
  }));
  // Cream belly & chest patch pressed gently onto the torso
  ceylanBody.add(piece(
    op.skin(torsoShape, sd.ellipsoid(0, 0.55, 0.28, 0.22, 0.38, 0.24), 0.024, 0.02),
    [-0.3, 0.2, -0.05, 0.3, 1.08, 0.48], CREAM, {
      seed: 61, lumps: 0.35, dents: 0, detail: 58, floor: null,
    }
  ));

  // Cozy coral clay scarf around her neck + cute trailing tail
  const scarfShape = op.blend(0.03,
    sd.torus(0, 0.85, 0.22, 0.135, 0.052),
    sd.capsule([0.09, 0.83, 0.28], [0.19, 0.64, 0.34], 0.044, 0.036)
  );
  ceylanBody.add(piece(scarfShape, [-0.24, 0.56, 0.02, 0.28, 0.96, 0.44], SCARF, {
    seed: 62, lumps: 0.45, dents: 1, detail: 68, floor: null,
  }));

  // Cute fluffy cream bobtail at back
  const tail = piece(sd.drop(0, 0, 0, 0.04, 0.095, 0.18), [-0.14, -0.14, -0.14, 0.14, 0.24, 0.14], CREAM, {
    seed: 63, lumps: 0.4, dents: 0, detail: 72, floor: null,
  });
  tail.position.set(0, 0.62, -0.36);
  tail.rotation.x = -0.75;
  ceylanBody.add(tail);

  // Articulated Head Group (so Ceylan can tilt curiously, nod happily, or droop softly!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.12, 0.25);
  ceylanBody.add(headPivot);

  const headShape = op.blend(0.08,
    sd.ellipsoid(0, 0.12, 0, 0.23, 0.21, 0.24),
    sd.ellipsoid(0, 0.04, 0.19, 0.135, 0.115, 0.14)
  );
  headPivot.add(piece(headShape, [-0.3, -0.14, -0.3, 0.3, 0.4, 0.4], COAT, {
    seed: 64, lumps: 0.55, dents: 1, detail: 66, floor: null,
  }));
  // Cream muzzle patch
  headPivot.add(piece(
    op.skin(headShape, sd.ellipsoid(0, 0.02, 0.28, 0.14, 0.11, 0.12), 0.018, 0.015),
    [-0.2, -0.12, 0.1, 0.2, 0.18, 0.4], CREAM, {
      seed: 65, lumps: 0.25, dents: 0, detail: 72, floor: null,
    }
  ));
  // Shiny cocoa bead nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 10), bead(0x3a2419));
  nose.scale.set(1.2, 0.85, 0.9);
  nose.position.set(0, 0.06, 0.335);
  headPivot.add(nose);

  // Expressive glossy bead eyes (kit.eye!) + warm rosy cheeks
  const cheekMat = clay(0xee8f7e, { detail: 0.5, shine: 0.2 });
  const cheekGeo = new THREE.SphereGeometry(0.044, 12, 8);
  cheekGeo.scale(1.15, 0.72, 0.55);
  for (const s of [-1, 1]) {
    const e = eye(0.062, { white: 0xfaf6ec, pupil: 0x1b120d, pupilSize: 0.62 });
    e.position.set(s * 0.125, 0.14, 0.185);
    e.rotation.y = s * 0.32;
    headPivot.add(e);

    const ch = new THREE.Mesh(cheekGeo, cheekMat);
    ch.position.set(s * 0.165, 0.065, 0.175);
    headPivot.add(ch);
  }

  // Two cute gently curved cocoa clay horns
  for (const s of [-1, 1]) {
    const horn = piece(
      sd.coil([[0, 0, 0], [s * 0.04, 0.13, -0.02], [s * 0.065, 0.25, -0.07]], 0.036, 0.016),
      [-0.14, -0.04, -0.14, 0.14, 0.32, 0.06], HOOF, { seed: 66 + (s > 0 ? 1 : 0), lumps: 0.2, dents: 0, detail: 90, floor: null }
    );
    horn.position.set(s * 0.07, 0.27, -0.02);
    headPivot.add(horn);
  }

  // Separate articulated Left & Right Gazelle Ears (wiggle on hit, droop on miss!)
  const earShape = op.scale(sd.drop(0, 0, 0, 0.045, 0.11, 0.24), 1.0, 1.0, 0.45);
  const earGeo = piece(earShape, [-0.15, -0.12, -0.1, 0.15, 0.3, 0.1], COAT, {
    seed: 68, lumps: 0.35, dents: 0, detail: 76, floor: null,
  });
  const ears = [-1, 1].map((s) => {
    const piv = new THREE.Group();
    piv.position.set(s * 0.17, 0.24, -0.03);
    const m = earGeo.clone();
    m.position.set(s * 0.05, 0.05, 0);
    m.rotation.z = -s * 0.52;
    piv.add(m);
    headPivot.add(piv);
    return { piv, side: s };
  });

  // 4 Articulated Legs (chunky tan legs + cocoa hooves)
  const legMesh = piece(sd.capsule([0, 0, 0], [0, -0.4, 0], 0.068, 0.05),
    [-0.12, -0.48, -0.12, 0.12, 0.1, 0.12], COAT, { seed: 70, lumps: 0.3, dents: 0, detail: 74, floor: null });
  const hoofMesh = piece(sd.ellipsoid(0, 0, 0, 0.06, 0.052, 0.065),
    [-0.1, -0.09, -0.1, 0.1, 0.09, 0.1], HOOF, { seed: 71, lumps: 0.2, dents: 0, detail: 80, floor: null });

  const makeLeg = (x, y, z) => {
    const piv = new THREE.Group();
    piv.position.set(x, y, z);
    const l = legMesh.clone();
    const h = hoofMesh.clone();
    h.position.set(0, -0.42, 0.01);
    piv.add(l, h);
    ceylanBody.add(piv);
    return piv;
  };
  const backL = makeLeg(-0.15, 0.42, -0.22);
  const backR = makeLeg( 0.15, 0.42, -0.22);
  const frontL = makeLeg(-0.15, 0.45, 0.18);

  // Raised Right Front Paw holding the balloon string knot!
  const pawPivot = new THREE.Group();
  pawPivot.position.set(0.22, 0.58, 0.18);
  ceylanBody.add(pawPivot);
  const arm = piece(sd.capsule([0, 0, 0], [0.22, 0.18, 0.06], 0.062, 0.048),
    [-0.08, -0.08, -0.08, 0.32, 0.28, 0.16], COAT, { seed: 72, lumps: 0.3, dents: 0, detail: 76, floor: null });
  const pawHoof = hoofMesh.clone();
  pawHoof.position.set(0.24, 0.2, 0.06);
  pawPivot.add(arm, pawHoof);

  // Knot point in pawPivot local coords where all 6 balloon strings tie together!
  const knotAnchor = new THREE.Object3D();
  knotAnchor.position.set(0.26, 0.24, 0.06);
  pawPivot.add(knotAnchor);
  const knotBead = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), clay(0xf2e6d0));
  knotBead.position.copy(knotAnchor.position);
  pawPivot.add(knotBead);

  // ---- 3. Six Plump Matte Clay Balloons + Dynamic Strings + Confetti Bursts ----
  const balloonShape = op.blend(0.14,
    sd.sphere(0, 0.06, 0, 0.31),
    sd.drop(0, -0.34, 0, 0.06, 0.17, 0.34)
  );
  const masterBalloon = piece(balloonShape, [-0.38, -0.44, -0.38, 0.38, 0.44, 0.38], 0xffffff, {
    seed: 80, lumps: 0.65, dents: 2, detail: 46, floor: null,
  });
  const stringMat = clay(0xf2eadc, { detail: 0.2, shine: 0.1 });
  const stringGeo = new THREE.CylinderGeometry(0.011, 0.011, 1, 6);
  const knotTipGeo = new THREE.SphereGeometry(0.038, 10, 8);

  const balloons = BALLOON_COLORS.map((col, i) => {
    const grp = new THREE.Group();
    const mat = clay(col, { detail: 0.9, shine: 0.28 });
    const body = new THREE.Mesh(masterBalloon.geometry, mat);
    body.castShadow = true;
    body.receiveShadow = true;
    const tip = new THREE.Mesh(knotTipGeo, mat);
    tip.position.set(0, -0.38, 0);
    grp.add(body, tip);
    scene.add(grp);

    const str = new THREE.Mesh(stringGeo, stringMat);
    str.castShadow = false;
    scene.add(str);

    // 8 clay confetti pieces per balloon (hidden until POP!)
    const confGeo = new THREE.SphereGeometry(0.055, 8, 6);
    const confetti = Array.from({ length: 8 }, (_, k) => {
      const m = new THREE.Mesh(confGeo, k % 2 === 0 ? mat : clay(0xfbf5e6, { shine: 0.2 }));
      m.scale.set(1.2, 0.65, 1.0);
      m.visible = false;
      const ang = (k / 8) * Math.PI * 2 + i * 0.4;
      m.userData = {
        vx: Math.cos(ang) * (1.2 + (k % 3) * 0.4),
        vy: 1.0 + (k % 2) * 0.85,
        vz: Math.sin(ang) * 0.85,
      };
      scene.add(m);
      return m;
    });

    return {
      idx: i, grp, str, confetti,
      offset: BALLOON_OFFSETS[i],
      phase: i * 1.15,
      popOrigin: new THREE.Vector3(),
      popStarted: false,
    };
  });

  // Reusable vectors for zero-allocation update()
  const _pawW = new THREE.Vector3();
  const _knotW = new THREE.Vector3();
  const _mid = new THREE.Vector3();
  const _dir = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);
  const _quat = new THREE.Quaternion();

  // Visual state tracking
  let smoothY = 1.08;
  let lastT = 0;

  const restY = groundY(0, 0.1) + 0.26; // soft landing right on the flower cushion

  const resetVisuals = () => {
    smoothY = restY + 0.82;
    for (const b of balloons) {
      b.popStarted = false;
      b.grp.visible = true;
      b.str.visible = true;
      for (const c of b.confetti) c.visible = false;
    }
  };

  return {
    game,
    resize: fit,
    resetVisuals,
    update(t) {
      const dt = Math.min(0.15, Math.max(0, t - lastT));
      lastT = t;
      game.step(t);

      // Clouds drift gently in the sky
      for (const c of clouds) {
        c.position.x = c.userData.x + 0.18 * Math.sin(t * 0.5 + c.userData.ph);
        c.position.y = c.userData.y + 0.04 * Math.sin(t * 0.9 + c.userData.ph);
      }

      // Compute Ceylan's buoyant height from balloonsLeft (6 -> high float, 0 -> soft cushion landing!)
      const left = game.balloonsLeft;
      let targetY = restY + (left / MAX_BALLOONS) * 0.88;
      if (game.state === 'won') {
        const wt = t - game.stateAt;
        targetY += 0.28 + Math.abs(Math.sin(wt * 5.2)) * 0.24;
      }
      smoothY += (targetY - smoothY) * Math.min(1, dt * 6.5);

      // Joyful hop on right guess, gentle bob while floating
      const happyAge = t - game.lastHappyAt;
      const sadAge = t - game.lastSadAt;
      const hopArc = happyAge >= 0 && happyAge < 0.45 ? Math.sin((happyAge / 0.45) * Math.PI) : 0;
      const floatBob = left > 0 ? Math.sin(t * 2.2) * 0.055 : 0;

      ceylanRoot.position.set(0, smoothY + floatBob + hopArc * 0.24, 0.1);

      // Squash & stretch on hop or landing
      let sq = 1;
      if (hopArc > 0) sq = 1 + hopArc * 0.12;
      else if (game.state === 'lost' && t - game.stateAt > 0.35 && t - game.stateAt < 0.85) {
        const u = (t - game.stateAt - 0.35) / 0.5;
        sq = 1 - Math.sin(u * Math.PI) * 0.16;
      }
      squash(ceylanBody, sq);

      // Gentle sway in air; steady when seated on cushion
      ceylanBody.rotation.z = left > 0 ? Math.sin(t * 1.6) * 0.055 : 0;
      ceylanBody.rotation.y = 0.22 + (game.state === 'won' ? Math.sin(t * 4.2) * 0.22 : Math.sin(t * 0.9) * 0.06);

      // Expressive head & ears!
      const isSad = (sadAge >= 0 && sadAge < 0.95) || game.state === 'lost';
      const isHappy = (happyAge >= 0 && happyAge < 0.9) || game.state === 'won';
      headPivot.rotation.x = isSad ? 0.18 : isHappy ? -0.1 + Math.sin(t * 8) * 0.08 : Math.sin(t * 1.5) * 0.04;
      headPivot.rotation.z = isHappy ? Math.sin(t * 7.5) * 0.1 : Math.sin(t * 1.1) * 0.04;
      for (const e of ears) {
        const wiggle = isHappy ? Math.sin(t * 14 + e.side) * 0.22 : Math.sin(t * 2.4 + e.side) * 0.04;
        const droop = isSad ? -0.45 : 0;
        e.piv.rotation.z = e.side * (droop + wiggle);
      }

      // Legs dangle playfully in the air, settle neatly on the cushion at 0 balloons
      const dangle = left > 0 ? Math.sin(t * 3.1) * 0.18 : 0;
      frontL.rotation.x = left > 0 ? 0.18 + dangle : 0;
      backL.rotation.x = left > 0 ? 0.12 - dangle : 0;
      backR.rotation.x = left > 0 ? 0.12 + dangle * 0.85 : 0;
      pawPivot.rotation.z = left > 0 ? 0.08 + Math.sin(t * 2.2) * 0.06 : -0.45;
      tail.rotation.z = Math.sin(t * (isHappy ? 12 : 3.2)) * 0.22;

      // Update world matrix so we get exact paw knot position for balloon strings!
      ceylanRoot.updateMatrixWorld(true);
      knotAnchor.getWorldPosition(_pawW);

      // Update each of the 6 balloons, their strings, and clay pop confetti!
      for (const b of balloons) {
        const st = game.balloonStates[b.idx];
        const popEv = game.popEvents.find((e) => e.idx === b.idx);
        const bx = _pawW.x + b.offset[0] * 0.72 + Math.sin(t * 1.9 + b.phase) * 0.07;
        const by = _pawW.y + b.offset[1] * 0.78 + Math.sin(t * 2.3 + b.phase) * 0.06;
        const bz = _pawW.z + b.offset[2] * 0.72 + Math.cos(t * 1.5 + b.phase) * 0.05;

        if (st === 'intact') {
          b.grp.visible = true;
          b.str.visible = true;
          b.grp.position.set(bx, by, bz);
          b.grp.scale.setScalar(1);
          b.grp.rotation.set(Math.sin(t * 1.5 + b.phase) * 0.08, 0, Math.cos(t * 1.7 + b.phase) * 0.1);
        } else if (st === 'popping' && popEv) {
          const u = Math.min(1, (t - popEv.at) / 0.28);
          const jitter = Math.sin(u * 42) * 0.055;
          b.grp.visible = true;
          b.str.visible = true;
          b.grp.position.set(bx + jitter, by + u * 0.08, bz);
          b.grp.scale.set(1 + u * 0.34, 1 + u * 0.28, 1 + u * 0.34);
          b.popOrigin.copy(b.grp.position);
          b.popStarted = true;
        } else if (st === 'popped') {
          b.grp.visible = false;
          b.str.visible = false;
          if (popEv) {
            if (!b.popStarted) { b.popOrigin.set(bx, by, bz); b.popStarted = true; }
            const age = t - (popEv.at + 0.28);
            const show = age >= 0 && age < 0.72;
            for (const c of b.confetti) {
              c.visible = show;
              if (show) {
                const { vx, vy, vz } = c.userData;
                c.position.set(
                  b.popOrigin.x + vx * age,
                  b.popOrigin.y + vy * age - 2.6 * age * age,
                  b.popOrigin.z + vz * age
                );
                c.rotation.set(age * 9, age * 7, age * 5);
                c.scale.setScalar(Math.max(0.01, (1 - age / 0.72) * 1.15));
              }
            }
          }
        }

        // Dynamic clay string connecting paw knot to balloon tip
        if (b.str.visible) {
          _knotW.set(b.grp.position.x, b.grp.position.y - 0.36 * b.grp.scale.y, b.grp.position.z);
          _dir.subVectors(_knotW, _pawW);
          const len = _dir.length();
          _mid.addVectors(_pawW, _knotW).multiplyScalar(0.5);
          b.str.position.copy(_mid);
          b.str.scale.set(1, Math.max(0.05, len), 1);
          _quat.setFromUnitVectors(_up, _dir.normalize());
          b.str.quaternion.copy(_quat);
        }
      }
    },
  };
}
