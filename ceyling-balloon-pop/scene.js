// "A charming upright stop-motion plasticine gazelle with two arms and two legs floating over a sunny clay meadow, holding six plump matte clay balloons that pop one by one until a comical soft cushion landing."
// Built on the Claymation Three.js kit (12 fps stop-motion twos, thumb dents, bead eyes, macro tilt-shift lens).

import { BalloonGame, MAX_BALLOONS } from './logic.js';

export const meta = {
  size: [1280, 720],
  fps: 12,
  seconds: 6,
  loop: false,
  light: 'morning',
  set: { backdrop: 0xb7dff0, size: 12, back: 3.8, shadowSize: 5.0 },
  lens: { focus: 0.46, band: 0.48, blur: 1.9, vignette: 0.13 },
};

const BALLOON_COLORS = [
  0xe4624c, // coral red
  0xf2c94c, // buttercup yellow
  0x5ca8e6, // sunny sky blue
  0x66b882, // meadow mint
  0xb27cc9, // lavender plum
  0xf0985c, // warm peach
];

// Compact, crisp fan-out above Ceylan's raised right hand so all 6 balloons read cleanly inside every viewport
const BALLOON_OFFSETS = [
  [-1.08, 1.32, -0.16],
  [-0.56, 1.68,  0.14],
  [ 0.06, 1.78, -0.12],
  [ 0.68, 1.64,  0.15],
  [ 1.12, 1.26, -0.14],
  [ 0.02, 1.24,  0.28],
];

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, clay, bead, eye, squash } = kit;
  const game = new BalloonGame();

  // Frame so all 6 balloons, Ceylan, and the flower cushion sit cleanly above the bottom dock on desktop & tablet
  const fit = (a) => {
    const isTall = a < 0.85;
    kit.frame(camera, a, {
      target: [0.05, isTall ? 1.56 : 1.72, 0],
      dir: [0.04, 0.14, 1],
      tallDir: [0.03, 0.13, 1],
      width: isTall ? 5.6 : 10.2,
      height: isTall ? 6.9 : 6.45,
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

  // Plump soft landing flower cushion right beneath Ceylan (squashes on landing!)
  const cushionGroup = new THREE.Group();
  const cushionY = groundY(0, 0.1) - 0.03;
  cushionGroup.position.set(0, cushionY, 0.1);
  scene.add(cushionGroup);

  const cushionShape = op.blend(0.08,
    sd.ellipsoid(0, 0.12, 0, 0.84, 0.19, 0.66),
    sd.torus(0, 0.16, 0, 0.56, 0.115)
  );
  const cushionMesh = piece(cushionShape, [-0.95, -0.04, -0.78, 0.95, 0.36, 0.78], 0xf4dfba, {
    seed: 5, lumps: 0.9, dents: 2, detail: 42, floor: null,
  });
  cushionGroup.add(cushionMesh);

  // Soft landing dust puffs (hidden until the final fall impact!)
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

  // Soft background clay trees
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
    [-2.6, 3.05, -1.25, 1.12, 0.0],
    [ 2.7, 2.75, -1.35, 0.96, 2.1],
    [-1.5, 3.55, -1.75, 0.78, 4.2],
    [ 1.7, 3.45, -1.65, 0.82, 1.1],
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

  // ---- 2. Hero: Upright Bipedal Clay Gazelle ("Ceylan" — 2 Arms, 2 Legs, Expressive Mascot!) ----
  const ceylanRoot = new THREE.Group();
  scene.add(ceylanRoot);
  const ceylanBody = new THREE.Group();
  ceylanBody.rotation.y = 0.12; // friendly 3/4 front view
  ceylanRoot.add(ceylanBody);

  const COAT = 0xd9924c;     // warm golden-caramel gazelle fur
  const CREAM = 0xf6e7cc;    // soft cream belly, muzzle & inner ears
  const HOOF = 0x4f3422;     // dark cocoa hooves & horns
  const SCARF = 0xe35f48;    // coral scarf
  const SHORTS = 0x4f83a8;   // friendly storybook denim-sky shorts

  // Upright cute pear-shaped torso + graceful gazelle neck
  const torsoShape = op.blend(0.09,
    sd.ellipsoid(0, 0.56, 0, 0.25, 0.29, 0.21),
    sd.capsule([0, 0.76, 0], [0, 1.04, 0.02], 0.125, 0.105)
  );
  ceylanBody.add(piece(torsoShape, [-0.34, 0.22, -0.3, 0.34, 1.2, 0.32], COAT, {
    seed: 60, lumps: 0.65, dents: 2, detail: 58, floor: null,
  }));
  // Cream belly & chest patch
  ceylanBody.add(piece(
    op.skin(torsoShape, sd.ellipsoid(0, 0.62, 0.18, 0.18, 0.26, 0.14), 0.022, 0.018),
    [-0.24, 0.34, 0.02, 0.24, 0.94, 0.3], CREAM, {
      seed: 61, lumps: 0.3, dents: 0, detail: 62, floor: null,
    }
  ));

  // Cute denim-sky shorts wrapping lower hips so the bipedal character reads unmistakably!
  const shortsShape = op.blend(0.04,
    sd.ellipsoid(0, 0.37, 0, 0.265, 0.14, 0.225),
    sd.capsule([-0.11, 0.35, 0], [-0.12, 0.24, 0], 0.11, 0.105),
    sd.capsule([ 0.11, 0.35, 0], [ 0.12, 0.24, 0], 0.11, 0.105)
  );
  ceylanBody.add(piece(shortsShape, [-0.34, 0.12, -0.3, 0.34, 0.56, 0.3], SHORTS, {
    seed: 62, lumps: 0.45, dents: 1, detail: 62, floor: null,
  }));

  // Cozy coral clay scarf around her neck + fluttering scarf tail
  const scarfShape = op.blend(0.03,
    sd.torus(0, 0.85, 0.01, 0.135, 0.054),
    sd.capsule([-0.1, 0.83, 0.1], [-0.21, 0.64, 0.16], 0.044, 0.036)
  );
  ceylanBody.add(piece(scarfShape, [-0.28, 0.56, -0.2, 0.24, 0.96, 0.26], SCARF, {
    seed: 63, lumps: 0.45, dents: 1, detail: 68, floor: null,
  }));

  // Cute cream bobtail peeking out behind the shorts
  const tail = piece(sd.drop(0, 0, 0, 0.035, 0.085, 0.16), [-0.12, -0.12, -0.12, 0.12, 0.2, 0.12], CREAM, {
    seed: 64, lumps: 0.35, dents: 0, detail: 72, floor: null,
  });
  tail.position.set(0, 0.39, -0.23);
  tail.rotation.x = -0.85;
  ceylanBody.add(tail);

  // ---- Articulated Gazelle Head ----
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.07, 0.02);
  ceylanBody.add(headPivot);

  // Refined gazelle head: gentle rounded cranium + slender soft snout
  const headShape = op.blend(0.07,
    sd.ellipsoid(0, 0.17, -0.02, 0.22, 0.21, 0.22),
    sd.ellipsoid(0, 0.07, 0.18, 0.125, 0.105, 0.145)
  );
  headPivot.add(piece(headShape, [-0.28, -0.1, -0.3, 0.28, 0.44, 0.38], COAT, {
    seed: 65, lumps: 0.5, dents: 1, detail: 68, floor: null,
  }));
  // Cream muzzle & forehead blaze
  headPivot.add(piece(
    op.skin(headShape, sd.ellipsoid(0, 0.05, 0.27, 0.13, 0.105, 0.13), 0.016, 0.014),
    [-0.18, -0.08, 0.1, 0.18, 0.2, 0.38], CREAM, {
      seed: 66, lumps: 0.2, dents: 0, detail: 74, floor: null,
    }
  ));
  // Cute shiny cocoa bead nose + gentle smile curve
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 10), bead(0x3a2419));
  nose.scale.set(1.22, 0.84, 0.85);
  nose.position.set(0, 0.095, 0.33);
  headPivot.add(nose);

  const smile = piece(
    sd.coil([[-0.055, 0.032, 0.295], [0, 0.014, 0.312], [0.055, 0.032, 0.295]], 0.011),
    [-0.09, -0.02, 0.26, 0.09, 0.07, 0.35], HOOF, { seed: 67, lumps: 0, dents: 0, detail: 140, floor: null }
  );
  headPivot.add(smile);

  // Expressive glossy bead eyes (kit.eye) + warm rosy cheeks
  const cheekMat = clay(0xee8e7c, { detail: 0.4, shine: 0.2 });
  const cheekGeo = new THREE.SphereGeometry(0.045, 12, 8);
  cheekGeo.scale(1.18, 0.72, 0.52);
  for (const s of [-1, 1]) {
    const e = eye(0.064, { white: 0xfbf7ee, pupil: 0x1b120d, pupilSize: 0.62 });
    e.position.set(s * 0.122, 0.195, 0.165);
    e.rotation.y = s * 0.3;
    headPivot.add(e);

    const ch = new THREE.Mesh(cheekGeo, cheekMat);
    ch.position.set(s * 0.162, 0.115, 0.155);
    headPivot.add(ch);
  }

  // Graceful lyre-curved gazelle horns
  for (const s of [-1, 1]) {
    const horn = piece(
      sd.coil([[0, 0, 0], [s * 0.045, 0.13, -0.03], [s * 0.03, 0.27, -0.08]], 0.032, 0.013),
      [-0.14, -0.04, -0.15, 0.14, 0.33, 0.06], HOOF, { seed: 68 + (s > 0 ? 1 : 0), lumps: 0.18, dents: 0, detail: 92, floor: null }
    );
    horn.position.set(s * 0.062, 0.33, -0.03);
    headPivot.add(horn);
  }

  // Elegant slender gazelle leaf-ears with cream inner-ear layer
  const earOuter = piece(op.scale(sd.drop(0, 0, 0, 0.038, 0.095, 0.27), 1.0, 1.0, 0.38),
    [-0.13, -0.11, -0.09, 0.13, 0.32, 0.09], COAT, { seed: 70, lumps: 0.3, dents: 0, detail: 78, floor: null });
  const earInner = piece(op.scale(sd.drop(0, 0.01, 0.024, 0.024, 0.058, 0.18), 1.0, 1.0, 0.35),
    [-0.09, -0.08, -0.06, 0.09, 0.24, 0.08], CREAM, { seed: 71, lumps: 0.15, dents: 0, detail: 84, floor: null });

  const ears = [-1, 1].map((s) => {
    const piv = new THREE.Group();
    piv.position.set(s * 0.165, 0.285, -0.03);
    const holder = new THREE.Group();
    holder.position.set(s * 0.055, 0.04, 0);
    holder.rotation.z = -s * 0.62;
    holder.add(earOuter.clone(), earInner.clone());
    piv.add(holder);
    headPivot.add(piv);
    return { piv, side: s };
  });

  // ---- 2 Symmetrical Legs (standing / dangling / pedaling!) ----
  const legGeo = piece(sd.capsule([0, 0, 0], [0, -0.34, 0], 0.068, 0.052),
    [-0.11, -0.42, -0.11, 0.11, 0.1, 0.11], COAT, { seed: 72, lumps: 0.28, dents: 0, detail: 76, floor: null });
  const shoeGeo = piece(sd.ellipsoid(0, 0, 0.02, 0.068, 0.056, 0.095),
    [-0.11, -0.09, -0.11, 0.11, 0.09, 0.15], HOOF, { seed: 73, lumps: 0.2, dents: 0, detail: 82, floor: null });

  const makeLeg = (sx) => {
    const hip = new THREE.Group();
    hip.position.set(sx * 0.125, 0.25, 0);
    const l = legGeo.clone();
    const s = shoeGeo.clone();
    s.position.set(0, -0.36, 0.02);
    hip.add(l, s);
    ceylanBody.add(hip);
    return hip;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg( 1);

  // ---- 2 Expressive Arms (Left expressive arm + Right balloon-holding arm!) ----
  const armGeo = piece(sd.capsule([0, 0, 0], [0, -0.32, 0], 0.058, 0.046),
    [-0.1, -0.39, -0.1, 0.1, 0.09, 0.1], COAT, { seed: 74, lumps: 0.28, dents: 0, detail: 78, floor: null });
  const handGeo = piece(sd.ellipsoid(0, 0, 0, 0.054, 0.05, 0.054),
    [-0.09, -0.09, -0.09, 0.09, 0.09, 0.09], HOOF, { seed: 75, lumps: 0.2, dents: 0, detail: 84, floor: null });

  // Left arm (waves on hit, flails on fall, balances while floating!)
  const armL = new THREE.Group();
  armL.position.set(-0.24, 0.76, 0.02);
  const handL = handGeo.clone();
  handL.position.set(0, -0.34, 0.01);
  armL.add(armGeo.clone(), handL);
  ceylanBody.add(armL);

  // Right arm (reaches up to hold the balloon string knot!)
  const armR = new THREE.Group();
  armR.position.set(0.24, 0.76, 0.02);
  const handR = handGeo.clone();
  handR.position.set(0, -0.34, 0.01);
  armR.add(armGeo.clone(), handR);
  ceylanBody.add(armR);

  // Knot anchor right in Ceylan's right hand!
  const knotAnchor = new THREE.Object3D();
  knotAnchor.position.set(0, -0.36, 0.02);
  armR.add(knotAnchor);
  const knotBead = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), clay(0xf2e6d0));
  knotBead.position.copy(knotAnchor.position);
  armR.add(knotBead);

  // ---- 3. Six Plump Matte Clay Balloons + Dynamic Strings + Pop Confetti ----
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

  // Reusable math objects
  const _pawW = new THREE.Vector3();
  const _knotW = new THREE.Vector3();
  const _mid = new THREE.Vector3();
  const _dir = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);
  const _quat = new THREE.Quaternion();

  // Height anchors:
  // restY = Ceylan's feet resting snugly on top of the flower cushion
  const restY = cushionY + 0.36;
  const maxFloatY = restY + 1.24; // high float with 6 balloons
  // Step-by-step gentle glide heights for 6, 5, 4, 3, 2, 1 balloons (clear visible drop on each miss!)
  const floatHeightFor = (left) => {
    if (left <= 0) return restY;
    // 1 balloon still hovers clearly above the cushion so the final fall has real drop distance!
    return restY + 0.42 + ((left - 1) / (MAX_BALLOONS - 1)) * 0.82;
  };

  let smoothY = maxFloatY;
  let fallStartY = restY + 0.42;
  let wasLost = false;
  let lastT = 0;

  const resetVisuals = () => {
    smoothY = maxFloatY;
    fallStartY = restY + 0.42;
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

      // Clouds drift gently in the sky
      for (const c of clouds) {
        c.position.x = c.userData.x + 0.18 * Math.sin(t * 0.5 + c.userData.ph);
        c.position.y = c.userData.y + 0.04 * Math.sin(t * 0.9 + c.userData.ph);
      }

      const left = game.balloonsLeft;
      const happyAge = t - game.lastHappyAt;
      const sadAge = t - game.lastSadAt;
      const isHappy = (happyAge >= 0 && happyAge < 0.95) || game.state === 'won';
      const isSad = (sadAge >= 0 && sadAge < 0.95) && game.state !== 'lost';

      // Default neutral poses
      let posX = 0;
      let posY = smoothY;
      let bodyRotX = 0;
      let bodyRotZ = 0;
      let bodyRotY = 0.12 + Math.sin(t * 0.85) * 0.06;
      let sq = 1;
      let cushionSq = 1;

      if (game.state === 'lost') {
        // ---- Multi-beat Professional Stop-Motion Fall Animation! ----
        if (!wasLost) {
          wasLost = true;
          fallStartY = smoothY;
        }
        const fallT = t - game.stateAt;
        // Phase 0 (0.00 -> 0.28s): Final balloon swells before pop
        // Phase 1 (0.28 -> 0.56s): Wile-E hang-time surprise! Legs pedal, arms fly out!
        // Phase 2 (0.56 -> 1.06s): Accelerating gravity fall with stretch & flailing!
        // Phase 3 (1.06 -> 1.48s): Cushioned landing squash + small rebound bounce + clay dust puffs!
        // Phase 4 (1.48s+): Seated safely on cushion, catching breath
        if (fallT < 0.28) {
          posY = fallStartY + Math.sin(fallT * 28) * 0.025;
          bodyRotZ = Math.sin(fallT * 30) * 0.05;
          armR.rotation.z = 2.35;
          armL.rotation.z = -0.55;
          legL.rotation.x = 0.15;
          legR.rotation.x = -0.15;
        } else if (fallT < 0.56) {
          // Hang-time shock!
          const u = (fallT - 0.28) / 0.28;
          posY = fallStartY + Math.sin(u * Math.PI) * 0.07;
          sq = 1 + Math.sin(u * Math.PI) * 0.1;
          bodyRotZ = Math.sin(u * 20) * 0.06;
          armR.rotation.z = 2.25 + Math.sin(u * 24) * 0.25;
          armL.rotation.z = -2.25 - Math.sin(u * 24) * 0.25;
          legL.rotation.x = Math.sin(fallT * 34) * 0.55;
          legR.rotation.x = -Math.sin(fallT * 34) * 0.55;
        } else if (fallT < 1.06) {
          // Accelerating parabolic drop!
          const u = (fallT - 0.56) / 0.5;
          const easeDrop = u * u;
          posY = fallStartY + (restY - fallStartY) * easeDrop;
          sq = 1 + u * 0.16; // vertical stretch while falling
          bodyRotX = 0.16 * u;
          bodyRotZ = Math.sin(u * 14) * 0.14;
          armR.rotation.z = 2.55 + Math.sin(fallT * 26) * 0.25;
          armL.rotation.z = -2.55 - Math.sin(fallT * 26) * 0.25;
          legL.rotation.x = Math.sin(fallT * 36) * 0.65;
          legR.rotation.x = -Math.sin(fallT * 36) * 0.65;
        } else if (fallT < 1.54) {
          // Soft cushion impact squash + cute little rebound bounce!
          const u = (fallT - 1.06) / 0.48;
          const bounce = u > 0.22 && u < 0.78 ? Math.sin(((u - 0.22) / 0.56) * Math.PI) * 0.16 : 0;
          posY = restY + bounce;
          if (u < 0.28) {
            const k = Math.sin((u / 0.28) * Math.PI);
            sq = 1 - k * 0.24;          // squash on impact!
            cushionSq = 1 - k * 0.3;    // flower cushion squishes underneath!
          } else if (u < 0.78) {
            sq = 1 + bounce * 0.5;
          } else {
            const k = Math.sin(((u - 0.78) / 0.22) * Math.PI);
            sq = 1 - k * 0.08;
          }
          armR.rotation.z = 0.65 - u * 0.3;
          armL.rotation.z = -0.65 + u * 0.3;
          legL.rotation.x = -0.75 * Math.min(1, u * 2.5); // cute sitting pose on cushion!
          legR.rotation.x = -0.75 * Math.min(1, u * 2.5);
          bodyRotX = -0.06;
        } else {
          // Safely seated on the flower cushion
          posY = restY - 0.04;
          armR.rotation.z = 0.35 + Math.sin(t * 2) * 0.04;
          armL.rotation.z = -0.35 - Math.sin(t * 2) * 0.04;
          legL.rotation.x = -0.82;
          legR.rotation.x = -0.82;
          bodyRotX = -0.05;
        }

        // Landing clay dust puffs burst right at impact (fallT >= 1.06s)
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
        // ---- Gentle Step-by-Step Gliding Descent (6 -> 5 -> 4 -> 3 -> 2 -> 1 balloons) ----
        wasLost = false;
        for (const p of landingPuffs) p.visible = false;

        let targetY = floatHeightFor(left);
        if (game.state === 'won') {
          const wt = t - game.stateAt;
          targetY += 0.26 + Math.abs(Math.sin(wt * 4.8)) * 0.2;
        }
        // Slow, smooth gliding speed (dt * 2.4) so each popped balloon visibly lowers Ceylan gently!
        const prevY = smoothY;
        smoothY += (targetY - smoothY) * Math.min(1, dt * 2.4);
        const glideVel = dt > 0 ? (smoothY - prevY) / dt : 0;

        const hopArc = happyAge >= 0 && happyAge < 0.45 ? Math.sin((happyAge / 0.45) * Math.PI) : 0;
        const floatBob = Math.sin(t * 2.1) * 0.055;
        // Parachute-like gentle sideways drift while gliding down!
        posX = Math.sin(t * 1.7) * 0.05 + Math.sin(t * 4.5) * Math.min(0.08, Math.abs(glideVel) * 0.12);
        posY = smoothY + floatBob + hopArc * 0.2;
        sq = 1 + hopArc * 0.12;

        bodyRotZ = Math.sin(t * 1.55) * 0.065 + Math.sin(t * 4.5) * Math.min(0.08, Math.abs(glideVel) * 0.15);
        bodyRotY = 0.12 + (game.state === 'won' ? Math.sin(t * 4.0) * 0.22 : Math.sin(t * 0.85) * 0.06);

        // Right arm reaches up smoothly to hold the balloon string knot!
        armR.rotation.z = 2.38 + Math.sin(t * 2.1) * 0.06;
        armR.rotation.x = -0.14;

        // Left arm: waves joyfully on hit/win, spreads out to balance while gliding down, rests playfully otherwise!
        if (isHappy) {
          armL.rotation.z = -2.25 + Math.sin(t * 13) * 0.28;
          armL.rotation.x = -0.15;
        } else if (isSad || glideVel < -0.12) {
          armL.rotation.z = -1.25 + Math.sin(t * 9) * 0.16;
          armL.rotation.x = 0.08;
        } else {
          armL.rotation.z = -0.42 + Math.sin(t * 2.0) * 0.08;
          armL.rotation.x = 0.05;
        }

        // Two symmetrical legs dangling cutely in the air!
        const dangle = Math.sin(t * 2.8) * 0.18;
        legL.rotation.x = 0.12 + dangle + (isHappy ? Math.sin(t * 12) * 0.22 : 0);
        legR.rotation.x = 0.12 - dangle - (isHappy ? Math.sin(t * 12) * 0.22 : 0);
      }

      ceylanRoot.position.set(posX, posY, 0.1);
      ceylanBody.rotation.set(bodyRotX, bodyRotY, bodyRotZ);
      squash(ceylanBody, sq);
      squash(cushionGroup, cushionSq);

      // Expressive head & ears!
      const earsDroop = isSad || (game.state === 'lost' && t - game.stateAt > 0.35);
      headPivot.rotation.x = earsDroop ? 0.16 : isHappy ? -0.09 + Math.sin(t * 8) * 0.07 : Math.sin(t * 1.4) * 0.035;
      headPivot.rotation.z = isHappy ? Math.sin(t * 7.5) * 0.09 : Math.sin(t * 1.1) * 0.035;
      for (const e of ears) {
        const wiggle = isHappy ? Math.sin(t * 14 + e.side) * 0.22 : Math.sin(t * 2.4 + e.side) * 0.04;
        const droop = earsDroop ? -0.42 : 0;
        e.piv.rotation.z = e.side * (droop + wiggle);
      }
      tail.rotation.z = Math.sin(t * (isHappy ? 12 : 3.2)) * 0.22;

      // Update world matrix for exact right-hand knot anchor
      ceylanRoot.updateMatrixWorld(true);
      knotAnchor.getWorldPosition(_pawW);
      knotBead.visible = left > 0;

      // Update 6 balloons, dynamic clay strings, and pop confetti bursts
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
