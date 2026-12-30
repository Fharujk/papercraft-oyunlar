// "A seamless hand-sculpted plasticine gazelle mascot with melted clay ears, snug ball-and-socket arms, expressive eyebrows and six plump balloons floating over a sunny clay meadow."
// Built on the Claymation Three.js kit (12 fps stop-motion twos, thumb dents, bead eyes, macro tilt-shift lens).

import { BalloonGame, MAX_BALLOONS } from './logic.js';

export const meta = {
  size: [1280, 720],
  fps: 12,
  seconds: 6,
  loop: false,
  light: 'morning',
  set: { backdrop: 0xb7dff0, size: 12, back: 3.8, shadowSize: 5.0 },
  lens: { focus: 0.48, band: 0.50, blur: 1.8, vignette: 0.12 },
};

const BALLOON_COLORS = [
  0xe4624c, // coral red
  0xf2c94c, // buttercup yellow
  0x5ca8e6, // sunny sky blue
  0x66b882, // meadow mint
  0xb27cc9, // lavender plum
  0xf0985c, // warm peach
];

const BALLOON_OFFSETS = [
  [-1.02, 1.32, -0.16],
  [-0.50, 1.68,  0.14],
  [ 0.10, 1.78, -0.12],
  [ 0.68, 1.64,  0.15],
  [ 1.08, 1.24, -0.14],
  [ 0.04, 1.22,  0.28],
];

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, clay, bead, eye, squash } = kit;
  const game = new BalloonGame();

  // Split-screen aware framing:
  // - Desktop left pane (~614x800, aspect ~0.77 -> tall=true): full meadow + Ceylan + all 6 balloons fill the pane!
  // - Portrait tablet/phone top pane (~768x440, aspect ~1.75 -> tall=false): wide shot keeps meadow & all 6 balloons in view!
  const fit = (a) => {
    kit.frame(camera, a, {
      target: [0.04, 2.28, 0],
      dir: [0.04, 0.14, 1],
      width: 6.1,
      height: 5.95,
      fov: 31,
      tallTarget: [0.04, 2.08, 0],
      tallDir: [0.04, 0.14, 1],
      tallWidth: 5.45,
      tallHeight: 5.45,
      tallFov: 33,
    });
  };
  fit(aspect);

  // ---- 1. Tabletop Meadow Set ----
  const HX = 2.85, HZ = 1.85, HY = 0.68, H0 = -0.32;
  const mound = op.intersect(
    sd.ellipsoid(0, H0, 0, HX, HY, HZ),
    sd.box(0, 0.48, 0, 3.8, 0.5, 2.8, 0)
  );
  const groundY = (x, z) => H0 + HY * Math.sqrt(Math.max(0, 1 - (x / HX) ** 2 - (z / HZ) ** 2));

  scene.add(piece(mound, [-3.0, -0.05, -2.0, 3.0, 0.48, 2.0], 0x89c469, {
    seed: 1, lumps: 1.1, dents: 4, detail: 30, material: { scale: 3 },
  }));
  scene.add(piece(op.skin(mound, sd.box(0, 0, 0, 3.8, 0.14, 2.8, 0), 0.035, 0.03),
    [-3.05, -0.06, -2.05, 3.05, 0.22, 2.05], 0x9c6e4c, {
      seed: 2, lumps: 0.7, dents: 0, detail: 36, floor: null,
    }));

  // Plump soft landing flower cushion directly beneath Ceylan
  const cushionGroup = new THREE.Group();
  const cushionY = groundY(0, 0.1) - 0.03;
  cushionGroup.position.set(0, cushionY, 0.1);
  scene.add(cushionGroup);

  const cushionShape = op.blend(0.08,
    sd.ellipsoid(0, 0.12, 0, 0.84, 0.19, 0.66),
    sd.torus(0, 0.16, 0, 0.56, 0.115)
  );
  cushionGroup.add(piece(cushionShape, [-0.95, -0.04, -0.78, 0.95, 0.36, 0.78], 0xf4dfba, {
    seed: 5, lumps: 0.9, dents: 2, detail: 44, floor: null,
  }));

  // Soft landing dust puffs (burst on cushion impact)
  const puffGeo = new THREE.SphereGeometry(0.11, 10, 8);
  const puffMat = clay(0xfbf5e8, { detail: 0.3, shine: 0.1 });
  const landingPuffs = Array.from({ length: 8 }, (_, k) => {
    const m = new THREE.Mesh(puffGeo, puffMat);
    m.visible = false;
    const ang = (k / 8) * Math.PI * 2 + 0.25;
    m.userData = { dx: Math.cos(ang), dz: Math.sin(ang), speed: 0.85 + (k % 3) * 0.22 };
    scene.add(m);
    return m;
  });

  // Soft background clay trees framing the meadow
  const treeTrunk = piece(sd.capsule([0, 0, 0], [0.04, 0.65, 0], 0.09, 0.06),
    [-0.14, -0.04, -0.14, 0.16, 0.74, 0.14], 0x8c5f40, { seed: 9, dents: 0, detail: 56 });
  const treeTop = piece(op.blend(0.14,
    sd.sphere(0, 0.95, 0, 0.38),
    sd.sphere(-0.24, 0.76, 0.05, 0.26),
    sd.sphere(0.24, 0.78, -0.05, 0.27)
  ), [-0.58, 0.44, -0.44, 0.58, 1.4, 0.44], 0x6ca859, { seed: 10, dents: 2, detail: 44, floor: null });

  [[-1.95, -0.68, 1.0, 0.3], [1.95, -0.62, 0.9, -0.5]].forEach(([tx, tz, sc, ry]) => {
    const g = new THREE.Group();
    g.add(treeTrunk.clone(), treeTop.clone());
    g.position.set(tx, groundY(tx, tz) - 0.05, tz);
    g.scale.setScalar(sc);
    g.rotation.y = ry;
    scene.add(g);
  });

  // Sculpted clay flowers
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
    [-1.35, 0.56], [-0.95, 0.85], [-0.78, -0.58], [0.92, 0.78], [1.35, 0.5],
    [1.62, -0.12], [-1.68, 0.04], [1.05, -0.62], [-0.52, 0.96], [0.55, 0.94],
  ].forEach(([fx, fz], i) => {
    const f = flowerKinds[i % 3].clone();
    f.position.set(fx, groundY(fx, fz) - 0.02, fz);
    f.rotation.y = i * 1.1;
    f.scale.setScalar(1.0 + (i % 3) * 0.15);
    scene.add(f);
  });

  // Drifting matte clay clouds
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
    [-1.95, 3.25, -1.25, 0.96, 0.0],
    [ 2.05, 2.95, -1.35, 0.86, 2.1],
    [-1.15, 3.92, -1.75, 0.70, 4.2],
    [ 1.35, 3.78, -1.65, 0.74, 1.1],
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

  // ---- 2. Hero: Seamless Studio-Quality Bipedal Clay Gazelle ("Ceylan") ----
  const ceylanRoot = new THREE.Group();
  scene.add(ceylanRoot);
  const ceylanBody = new THREE.Group();
  ceylanBody.rotation.y = 0.1; // warm 3/4 portrait facing viewer
  ceylanRoot.add(ceylanBody);

  const COAT   = 0xd9924c; // warm golden-caramel gazelle fur
  const CREAM  = 0xf6e7cc; // soft cream belly, muzzle & inner ears
  const HOOF   = 0x4f3422; // dark cocoa hooves, horns & brows
  const SCARF  = 0xe35f48; // cozy coral scarf
  const SHORTS = 0x4f83a8; // storybook denim-sky shorts

  // 2A. Torso + Melted Rounded Shoulder Mounds + Graceful Neck (ONE seamless plasticine sculpt!)
  const SHOULDER_X = 0.175;
  const SHOULDER_Y = 0.74;
  const torsoShape = op.blend(0.085,
    sd.ellipsoid(0, 0.57, 0, 0.255, 0.295, 0.22),
    sd.sphere(-SHOULDER_X, SHOULDER_Y, 0.01, 0.102), // melted left shoulder socket
    sd.sphere( SHOULDER_X, SHOULDER_Y, 0.01, 0.102), // melted right shoulder socket
    sd.capsule([0, 0.76, 0], [0, 1.06, 0.02], 0.125, 0.102)
  );
  ceylanBody.add(piece(torsoShape, [-0.36, 0.22, -0.3, 0.36, 1.22, 0.32], COAT, {
    seed: 60, lumps: 0.6, dents: 2, detail: 62, floor: null,
  }));

  // Cream belly & chest patch hugging the torso organically
  ceylanBody.add(piece(
    op.skin(torsoShape, sd.ellipsoid(0, 0.61, 0.19, 0.175, 0.255, 0.135), 0.02, 0.016),
    [-0.24, 0.33, 0.02, 0.24, 0.92, 0.3], CREAM, {
      seed: 61, lumps: 0.25, dents: 0, detail: 64, floor: null,
    }
  ));

  // Cozy coral clay scarf draping softly around neck & shoulders
  const scarfShape = op.blend(0.032,
    sd.torus(0, 0.865, 0.01, 0.145, 0.056),
    sd.capsule([-0.11, 0.84, 0.11], [-0.21, 0.64, 0.16], 0.044, 0.036)
  );
  ceylanBody.add(piece(scarfShape, [-0.29, 0.56, -0.2, 0.24, 0.98, 0.26], SCARF, {
    seed: 62, lumps: 0.4, dents: 1, detail: 68, floor: null,
  }));

  // Denim-sky cuffed shorts wrapping hips snugly so legs emerge with zero seam!
  const shortsShape = op.blend(0.04,
    sd.ellipsoid(0, 0.38, 0, 0.27, 0.145, 0.23),
    sd.capsule([-0.115, 0.36, 0], [-0.12, 0.22, 0], 0.112, 0.106),
    sd.capsule([ 0.115, 0.36, 0], [ 0.12, 0.22, 0], 0.112, 0.106)
  );
  ceylanBody.add(piece(shortsShape, [-0.35, 0.09, -0.3, 0.35, 0.58, 0.3], SHORTS, {
    seed: 63, lumps: 0.4, dents: 1, detail: 64, floor: null,
  }));
  // Tiny cream belt buttons on shorts for handmade mascot charm
  for (const bx of [-0.085, 0.085]) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), bead(0xf6e7cc));
    btn.position.set(bx, 0.44, 0.215);
    ceylanBody.add(btn);
  }

  // Cute fluffy cream bobtail peeking behind the shorts
  const tail = piece(sd.drop(0, 0, 0, 0.035, 0.085, 0.16), [-0.12, -0.12, -0.12, 0.12, 0.2, 0.12], CREAM, {
    seed: 64, lumps: 0.35, dents: 0, detail: 72, floor: null,
  });
  tail.position.set(0, 0.39, -0.24);
  tail.rotation.x = -0.85;
  ceylanBody.add(tail);

  // 2B. Sculpted Gazelle Head with MELTED-IN Ears & Hair Tuft (ZERO detached ears!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.07, 0.02);
  ceylanBody.add(headPivot);

  const earL = op.move(op.rotateZ(sd.ellipsoid(0, 0, 0, 0.155, 0.068, 0.044),  0.54), -0.225, 0.325, -0.025);
  const earR = op.move(op.rotateZ(sd.ellipsoid(0, 0, 0, 0.155, 0.068, 0.044), -0.54),  0.225, 0.325, -0.025);
  const earRootL = sd.capsule([-0.12, 0.26, -0.02], [-0.21, 0.315, -0.025], 0.068, 0.056);
  const earRootR = sd.capsule([ 0.12, 0.26, -0.02], [ 0.21, 0.315, -0.025], 0.068, 0.056);
  const hairTuft = op.blend(0.02,
    sd.ellipsoid(0, 0.395, 0.03, 0.06, 0.052, 0.055),
    sd.ellipsoid(0.04, 0.385, 0.04, 0.042, 0.04, 0.042)
  );

  const headShape = op.blend(0.052,
    sd.ellipsoid(0, 0.185, -0.015, 0.225, 0.215, 0.225), // soft rounded cranium
    sd.ellipsoid(-0.12, 0.125, 0.08, 0.115, 0.098, 0.11), // plush left cheek
    sd.ellipsoid( 0.12, 0.125, 0.08, 0.115, 0.098, 0.11), // plush right cheek
    sd.ellipsoid(0, 0.075, 0.18, 0.128, 0.106, 0.145),   // gentle gazelle snout
    earRootL, earL,
    earRootR, earR,
    hairTuft
  );
  headPivot.add(piece(headShape, [-0.46, -0.1, -0.32, 0.46, 0.52, 0.40], COAT, {
    seed: 65, lumps: 0.42, dents: 1, detail: 68, floor: null,
  }));

  // Cream muzzle + cream inner-ear patches pressed organically onto the single sculpted head via op.skin!
  const creamHeadMask = op.union(
    sd.ellipsoid(0, 0.055, 0.275, 0.132, 0.106, 0.132),                                     // muzzle
    op.move(op.rotateZ(sd.ellipsoid(0, 0, 0, 0.115, 0.044, 0.035),  0.54), -0.235, 0.33, 0.012), // left inner ear
    op.move(op.rotateZ(sd.ellipsoid(0, 0, 0, 0.115, 0.044, 0.035), -0.54),  0.235, 0.33, 0.012)  // right inner ear
  );
  headPivot.add(piece(
    op.skin(headShape, creamHeadMask, 0.014, 0.012),
    [-0.44, -0.08, -0.12, 0.44, 0.48, 0.40], CREAM, {
      seed: 66, lumps: 0.18, dents: 0, detail: 74, floor: null,
    }
  ));

  // Shiny cocoa bead nose + sweet clay smile
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 10), bead(0x3a2419));
  nose.scale.set(1.22, 0.84, 0.85);
  nose.position.set(0, 0.10, 0.332);
  headPivot.add(nose);

  const smile = piece(
    sd.coil([[-0.056, 0.036, 0.295], [0, 0.016, 0.314], [0.056, 0.036, 0.295]], 0.011),
    [-0.09, -0.02, 0.26, 0.09, 0.07, 0.35], HOOF, { seed: 67, lumps: 0, dents: 0, detail: 140, floor: null }
  );
  headPivot.add(smile);

  // Expressive glossy bead eyes, warm rosy cheeks & animated clay eyebrows!
  const cheekMat = clay(0xee8e7c, { detail: 0.4, shine: 0.2 });
  const cheekGeo = new THREE.SphereGeometry(0.048, 12, 8);
  cheekGeo.scale(1.18, 0.72, 0.48);

  const browMesh = piece(
    sd.coil([[-0.048, 0, 0], [0, 0.012, 0.008], [0.048, 0, 0]], 0.013),
    [-0.08, -0.04, -0.04, 0.08, 0.05, 0.05], HOOF, { seed: 68, lumps: 0, dents: 0, detail: 140, floor: null }
  );

  const brows = [-1, 1].map((s) => {
    const e = eye(0.066, { white: 0xfbf7ee, pupil: 0x1b120d, pupilSize: 0.62 });
    e.position.set(s * 0.118, 0.205, 0.172);
    e.rotation.y = s * 0.28;
    headPivot.add(e);

    const ch = new THREE.Mesh(cheekGeo, cheekMat);
    ch.position.set(s * 0.165, 0.122, 0.165);
    headPivot.add(ch);

    const bPiv = new THREE.Group();
    bPiv.position.set(s * 0.118, 0.295, 0.185);
    bPiv.rotation.y = s * 0.26;
    bPiv.add(browMesh.clone());
    headPivot.add(bPiv);
    return { piv: bPiv, side: s };
  });

  // Two graceful lyre-curved gazelle horns seated firmly into the top of the head
  for (const s of [-1, 1]) {
    const horn = piece(
      sd.coil([[0, -0.03, 0], [s * 0.038, 0.11, -0.025], [s * 0.022, 0.25, -0.07]], 0.033, 0.013),
      [-0.14, -0.08, -0.15, 0.14, 0.31, 0.06], HOOF, { seed: 69 + (s > 0 ? 1 : 0), lumps: 0.18, dents: 0, detail: 92, floor: null }
    );
    horn.position.set(s * 0.064, 0.365, -0.025);
    headPivot.add(horn);
  }

  // 2C. Two Seamless Ball-and-Socket Arms (nested inside torso shoulder mounds — ZERO gap at any angle!)
  const armShape = op.blend(0.04,
    sd.sphere(0, 0, 0, 0.086),                          // smooth shoulder ball centered ON the pivot!
    sd.capsule([0, 0, 0], [0, -0.30, 0.01], 0.068, 0.052) // tapered plump forearm
  );
  const armGeo = piece(armShape, [-0.14, -0.39, -0.14, 0.14, 0.14, 0.14], COAT, {
    seed: 72, lumps: 0.28, dents: 0, detail: 76, floor: null,
  });
  // Cute rounded clay mitten hand with tiny thumb bump!
  const handShape = op.blend(0.022,
    sd.ellipsoid(0, 0, 0, 0.056, 0.054, 0.056),
    sd.sphere(-0.045, 0.012, 0.02, 0.026)
  );
  const handGeo = piece(handShape, [-0.11, -0.1, -0.1, 0.11, 0.1, 0.1], HOOF, {
    seed: 73, lumps: 0.18, dents: 0, detail: 84, floor: null,
  });

  // Left arm (expressive waving / balancing / falling arm)
  const armL = new THREE.Group();
  armL.position.set(-SHOULDER_X, SHOULDER_Y, 0.01);
  const handL = handGeo.clone();
  handL.position.set(0, -0.33, 0.01);
  handL.scale.x = -1; // thumb facing inward!
  armL.add(armGeo.clone(), handL);
  ceylanBody.add(armL);

  // Right arm (reaches smoothly upward holding all 6 balloon strings!)
  const armR = new THREE.Group();
  armR.position.set(SHOULDER_X, SHOULDER_Y, 0.01);
  const handR = handGeo.clone();
  handR.position.set(0, -0.33, 0.01);
  armR.add(armGeo.clone(), handR);
  ceylanBody.add(armR);

  // Exact string knot anchor in Ceylan's right hand
  const knotAnchor = new THREE.Object3D();
  knotAnchor.position.set(0, -0.35, 0.02);
  armR.add(knotAnchor);
  const knotBead = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), clay(0xf2e6d0));
  knotBead.position.copy(knotAnchor.position);
  armR.add(knotBead);

  // 2D. Two Symmetrical Legs Seated Deep Inside the Shorts Cuffs (ZERO hip gap!)
  const legGeo = piece(sd.capsule([0, 0.06, 0], [0, -0.34, 0], 0.072, 0.055),
    [-0.12, -0.42, -0.12, 0.12, 0.14, 0.12], COAT, { seed: 74, lumps: 0.25, dents: 0, detail: 76, floor: null });
  const shoeGeo = piece(sd.ellipsoid(0, 0, 0.02, 0.070, 0.056, 0.098),
    [-0.12, -0.09, -0.12, 0.12, 0.09, 0.15], HOOF, { seed: 75, lumps: 0.2, dents: 0, detail: 82, floor: null });

  const makeLeg = (sx) => {
    const hip = new THREE.Group();
    hip.position.set(sx * 0.118, 0.29, 0);
    const l = legGeo.clone();
    const s = shoeGeo.clone();
    s.position.set(0, -0.36, 0.02);
    hip.add(l, s);
    ceylanBody.add(hip);
    return hip;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg( 1);

  // ---- 3. Six Plump Matte Clay Balloons + Dynamic Strings + Confetti ----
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

  const _pawW = new THREE.Vector3();
  const _knotW = new THREE.Vector3();
  const _mid = new THREE.Vector3();
  const _dir = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);
  const _quat = new THREE.Quaternion();

  // Height anchors (full vertical space visible in split-screen!)
  const restY = cushionY + 0.34;
  const maxFloatY = restY + 1.38;
  const floatHeightFor = (left) => {
    if (left <= 0) return restY;
    return restY + 0.46 + ((left - 1) / (MAX_BALLOONS - 1)) * 0.92;
  };

  let smoothY = maxFloatY;
  let fallStartY = restY + 0.46;
  let wasLost = false;
  let lastT = 0;

  const resetVisuals = () => {
    smoothY = maxFloatY;
    fallStartY = restY + 0.46;
    wasLost = false;
    cushionGroup.scale.set(1, 1, 1);
    for (const p of landingPuffs) p.visible = false;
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

      for (const c of clouds) {
        c.position.x = c.userData.x + 0.16 * Math.sin(t * 0.5 + c.userData.ph);
        c.position.y = c.userData.y + 0.04 * Math.sin(t * 0.9 + c.userData.ph);
      }

      const left = game.balloonsLeft;
      const happyAge = t - game.lastHappyAt;
      const sadAge = t - game.lastSadAt;
      const isHappy = (happyAge >= 0 && happyAge < 0.95) || game.state === 'won';
      const isSad = (sadAge >= 0 && sadAge < 0.95) && game.state !== 'lost';

      let posX = 0;
      let posY = smoothY;
      let bodyRotX = 0;
      let bodyRotZ = 0;
      let bodyRotY = 0.1 + Math.sin(t * 0.85) * 0.06;
      let sq = 1;
      let cushionSq = 1;

      if (game.state === 'lost') {
        if (!wasLost) {
          wasLost = true;
          fallStartY = smoothY;
        }
        const fallT = t - game.stateAt;
        if (fallT < 0.28) {
          posY = fallStartY + Math.sin(fallT * 28) * 0.025;
          bodyRotZ = Math.sin(fallT * 30) * 0.05;
          armR.rotation.z = 2.32;
          armL.rotation.z = -0.52;
          legL.rotation.x = 0.15;
          legR.rotation.x = -0.15;
        } else if (fallT < 0.56) {
          // Hang-time shock! Arms fly up, legs pedal frantically!
          const u = (fallT - 0.28) / 0.28;
          posY = fallStartY + Math.sin(u * Math.PI) * 0.07;
          sq = 1 + Math.sin(u * Math.PI) * 0.1;
          bodyRotZ = Math.sin(u * 20) * 0.06;
          armR.rotation.z = 2.2 + Math.sin(u * 24) * 0.25;
          armL.rotation.z = -2.2 - Math.sin(u * 24) * 0.25;
          legL.rotation.x = Math.sin(fallT * 34) * 0.52;
          legR.rotation.x = -Math.sin(fallT * 34) * 0.52;
        } else if (fallT < 1.06) {
          // Parabolic drop with vertical stretch & flailing
          const u = (fallT - 0.56) / 0.5;
          posY = fallStartY + (restY - fallStartY) * (u * u);
          sq = 1 + u * 0.16;
          bodyRotX = 0.15 * u;
          bodyRotZ = Math.sin(u * 14) * 0.13;
          armR.rotation.z = 2.45 + Math.sin(fallT * 26) * 0.24;
          armL.rotation.z = -2.45 - Math.sin(fallT * 26) * 0.24;
          legL.rotation.x = Math.sin(fallT * 36) * 0.6;
          legR.rotation.x = -Math.sin(fallT * 36) * 0.6;
        } else if (fallT < 1.54) {
          // Soft flower cushion squash + cute rebound bounce!
          const u = (fallT - 1.06) / 0.48;
          const bounce = u > 0.22 && u < 0.78 ? Math.sin(((u - 0.22) / 0.56) * Math.PI) * 0.16 : 0;
          posY = restY + bounce;
          if (u < 0.28) {
            const k = Math.sin((u / 0.28) * Math.PI);
            sq = 1 - k * 0.24;
            cushionSq = 1 - k * 0.30;
          } else if (u < 0.78) {
            sq = 1 + bounce * 0.5;
          } else {
            const k = Math.sin(((u - 0.78) / 0.22) * Math.PI);
            sq = 1 - k * 0.08;
          }
          armR.rotation.z = 0.62 - u * 0.28;
          armL.rotation.z = -0.62 + u * 0.28;
          legL.rotation.x = -0.78 * Math.min(1, u * 2.5);
          legR.rotation.x = -0.78 * Math.min(1, u * 2.5);
          bodyRotX = -0.06;
        } else {
          // Seated safely on the flower cushion
          posY = restY - 0.04;
          armR.rotation.z = 0.34 + Math.sin(t * 2) * 0.04;
          armL.rotation.z = -0.34 - Math.sin(t * 2) * 0.04;
          legL.rotation.x = -0.82;
          legR.rotation.x = -0.82;
          bodyRotX = -0.05;
        }

        const puffAge = fallT - 1.06;
        const showPuffs = puffAge >= 0 && puffAge < 0.62;
        for (const p of landingPuffs) {
          p.visible = showPuffs;
          if (showPuffs) {
            const u = puffAge / 0.62;
            const r = 0.35 + u * p.userData.speed;
            p.position.set(p.userData.dx * r, cushionY + 0.22 + Math.sin(u * Math.PI) * 0.34, 0.1 + p.userData.dz * r * 0.75);
            p.scale.setScalar(Math.max(0.01, (1 - u) * 1.15));
          }
        }
        smoothY = posY;
      } else {
        wasLost = false;
        for (const p of landingPuffs) p.visible = false;

        let targetY = floatHeightFor(left);
        if (game.state === 'won') {
          const wt = t - game.stateAt;
          targetY += 0.24 + Math.abs(Math.sin(wt * 4.8)) * 0.2;
        }
        const prevY = smoothY;
        smoothY += (targetY - smoothY) * Math.min(1, dt * 2.3);
        const glideVel = dt > 0 ? (smoothY - prevY) / dt : 0;

        const hopArc = happyAge >= 0 && happyAge < 0.45 ? Math.sin((happyAge / 0.45) * Math.PI) : 0;
        const floatBob = Math.sin(t * 2.1) * 0.055;
        posX = Math.sin(t * 1.7) * 0.05 + Math.sin(t * 4.5) * Math.min(0.08, Math.abs(glideVel) * 0.12);
        posY = smoothY + floatBob + hopArc * 0.2;
        sq = 1 + hopArc * 0.11;

        bodyRotZ = Math.sin(t * 1.55) * 0.06 + Math.sin(t * 4.5) * Math.min(0.08, Math.abs(glideVel) * 0.15);
        bodyRotY = 0.1 + (game.state === 'won' ? Math.sin(t * 4.0) * 0.2 : Math.sin(t * 0.85) * 0.06);

        // Right arm reaches gracefully upward holding the balloons
        armR.rotation.z = 2.34 + Math.sin(t * 2.1) * 0.06;
        armR.rotation.x = -0.14;

        // Left arm waves happily on hit, spreads out for balance while gliding down, relaxes otherwise
        if (isHappy) {
          armL.rotation.z = -2.18 + Math.sin(t * 13) * 0.26;
          armL.rotation.x = -0.15;
        } else if (isSad || glideVel < -0.12) {
          armL.rotation.z = -1.18 + Math.sin(t * 9) * 0.15;
          armL.rotation.x = 0.08;
        } else {
          armL.rotation.z = -0.36 + Math.sin(t * 2.0) * 0.07;
          armL.rotation.x = 0.05;
        }

        const dangle = Math.sin(t * 2.8) * 0.17;
        legL.rotation.x = 0.1 + dangle + (isHappy ? Math.sin(t * 12) * 0.2 : 0);
        legR.rotation.x = 0.1 - dangle - (isHappy ? Math.sin(t * 12) * 0.2 : 0);
      }

      ceylanRoot.position.set(posX, posY, 0.1);
      ceylanBody.rotation.set(bodyRotX, bodyRotY, bodyRotZ);
      squash(ceylanBody, sq);
      squash(cushionGroup, cushionSq);

      // Expressive head tilt & animated clay eyebrows!
      const worried = isSad || (game.state === 'lost' && t - game.stateAt > 0.25);
      headPivot.rotation.x = worried ? 0.15 : isHappy ? -0.09 + Math.sin(t * 8) * 0.07 : Math.sin(t * 1.4) * 0.035;
      headPivot.rotation.z = isHappy ? Math.sin(t * 7.5) * 0.09 : Math.sin(t * 1.1) * 0.035;
      for (const b of brows) {
        b.piv.position.y = isHappy ? 0.312 : worried ? 0.285 : 0.295;
        b.piv.rotation.z = worried ? b.side * 0.34 : isHappy ? -b.side * 0.14 : -b.side * 0.05;
      }
      tail.rotation.z = Math.sin(t * (isHappy ? 12 : 3.2)) * 0.22;

      ceylanRoot.updateMatrixWorld(true);
      knotAnchor.getWorldPosition(_pawW);
      knotBead.visible = left > 0;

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
