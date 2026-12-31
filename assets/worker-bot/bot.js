import * as T from "three";

// +Y is up, +Z is forward. One local unit is 0.25 m.
export function createWorker() {
  const root = new T.Group();
  root.name = "Petrodek • Workshop assistant";
  root.scale.setScalar(0.25);
  const v = (...p) => new T.Vector3(...p),
    up = v(0, 1, 0),
    pi = Math.PI;
  const mat = (name, color, metalness = 0.15, roughness = 0.32, opts = {}) =>
    new T.MeshStandardMaterial({ name, color, metalness, roughness, ...opts });
  const navy = mat("Midnight navy", 0x0b1b33),
    ink = mat("Rubber", 0x050b16, 0.1, 0.56),
    blue = mat("Cobalt edge", 0x075ae2, 0.34, 0.24),
    steel = mat("Machined steel", 0xb7c8dd, 0.79, 0.26),
    gun = mat("Gunmetal", 0x3b526e, 0.63),
    amber = mat("Safety amber", 0xe8a020, 0.22, 0.32),
    orange = mat("Reinforced edges", 0xab4c04, 0.28),
    tape = mat("Reflective webbing", 0xe4edf0, 0.38, 0.35),
    screen = mat("Face display", 0x030b1b, 0.24, 0.19),
    led = mat("Amber LED", 0x5b2500, 0, 0.5, {
      emissive: 0xff8c00,
      emissiveIntensity: 1.34,
    }),
    glass = mat("Safety glass", 0x80d7ff, 0.15, 0.1, {
      transparent: true,
      opacity: 0.065,
      depthWrite: false,
      side: T.DoubleSide,
    });
  function group(parent, name, x = 0, y = 0, z = 0) {
    const a = new T.Group();
    a.position.set(x, y, z);
    a.name = name;
    parent.add(a);
    return a;
  }
  function mesh(p, g, m, x, y, z, name) {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    o.name = name || m.name;
    p.add(o);
    return o;
  }
  const boxes = new Map();
  function box(p, m, x, y, z, w, h, d, r = 0.03, name) {
    const key = [w, h, d, r].join("/");
    if (!boxes.has(key)) {
      r = Math.min(r, w / 2 - 0.0001, h / 2 - 0.0001, d / 2 - 0.0001);
      const g = new T.BoxGeometry(w, h, d, 8, 8, 8),
        a = g.attributes.position,
        n = g.attributes.normal;
      const lim = v(w / 2 - r, h / 2 - r, d / 2 - r),
        lo = lim.clone().negate();
      for (let i = 0; i < a.count; i++) {
        const q = v().fromBufferAttribute(a, i),
          b = q.clone().clamp(lo, lim),
          dir = q.sub(b).normalize();
        b.addScaledVector(dir, r);
        a.setXYZ(i, ...b);
        n.setXYZ(i, ...dir);
      }
      boxes.set(key, g);
    }
    return mesh(p, boxes.get(key), m, x, y, z, name);
  }
  function oval(p, m, x, y, z, w, h, d) {
    const o = mesh(p, new T.SphereGeometry(1, 28, 18), m, x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  function cyl(p, m, x, y, z, r, len, axis = "y", sides = 32) {
    const o = mesh(p, new T.CylinderGeometry(r, r, len, sides), m, x, y, z);
    if (axis === "x") o.rotation.z = pi / 2;
    if (axis === "z") o.rotation.x = pi / 2;
    return o;
  }
  function rod(p, m, a, b, r) {
    const d = v(...b).sub(v(...a)),
      mid = v(...a).lerp(v(...b), 0.5);
    const o = cyl(p, m, ...mid, r, d.length());
    o.quaternion.setFromUnitVectors(up, d.normalize());
    return o;
  }
  function line(p, m, pts, r, closed = false) {
    const curve = new T.CatmullRomCurve3(
      pts.map((a) => v(...a)),
      closed,
    );
    return mesh(
      p,
      new T.TubeGeometry(curve, pts.length * 5, r, 10, closed),
      m,
      0,
      0,
      0,
    );
  }
  function plate(p, m, shape, z, d, b = 0.015) {
    return mesh(
      p,
      new T.ExtrudeGeometry(shape, {
        depth: d,
        bevelThickness: b,
        bevelSize: b,
        bevelSegments: 3,
        curveSegments: 14,
      }),
      m,
      0,
      0,
      z - d / 2,
    );
  }
  function panel(p, m, x, y, z, w, h, d, r) {
    const s = new T.Shape(),
      l = x - w / 2,
      t = y + h / 2,
      b = y - h / 2,
      k = x + w / 2;
    s.moveTo(l + r, b);
    s.lineTo(k - r, b);
    s.quadraticCurveTo(k, b, k, b + r);
    s.lineTo(k, t - r);
    s.quadraticCurveTo(k, t, k - r, t);
    s.lineTo(l + r, t);
    s.quadraticCurveTo(l, t, l, t - r);
    s.lineTo(l, b + r);
    s.quadraticCurveTo(l, b, l + r, b);
    return plate(p, m, s, z, d, 0.009);
  }
  const head = group(root, "Head", 0, 4.54, 0);
  head.scale.setScalar(1.065);
  head.rotation.z = -0.046;
  head.rotation.y = 0.075;
  cyl(root, gun, 0, 3.8, 0, 0.37, 0.46);
  cyl(root, blue, 0, 3.77, 0, 0.39, 0.048);
  box(head, navy, 0, 0, 0, 2.04, 1.52, 1.47, 0.31, "Head casing");
  panel(head, steel, 0, 0, 0.633, 1.98, 1.43, 0.235, 0.27);
  panel(head, blue, 0, 0, 0.763, 1.9, 1.355, 0.04, 0.255);
  panel(head, screen, 0, 0, 0.798, 1.86, 1.317, 0.047, 0.25);
  const eyes = [];
  for (const s of [-1, 1]) {
    const x = 0.395 * s;
    const eye = group(head, "Eye", x, 0.027, 0.842);
    eyes.push(eye);
    panel(eye, led, 0, 0, 0, 0.181, 0.36, 0.034, 0.095);
    line(
      head,
      led,
      [
        [x - 0.138, 0.427, 0.84],
        [x, 0.483, 0.84],
        [x + 0.138, 0.427, 0.84],
      ],
      0.028,
    );
    for (const q of [-1, 1])
      oval(head, led, x + q * 0.138, 0.427, 0.84, 0.028, 0.028, 0.028);
    const ear = group(head, "Hearing protector", s * 1.01, -0.055, 0);
    for (const [off, r, d, m] of [
      [0, 0.45, 0.16, steel],
      [0.08, 0.408, 0.23, ink],
      [0.175, 0.369, 0.17, blue],
      [0.208, 0.35, 0.165, navy],
      [0.266, 0.291, 0.13, amber],
      [0.33, 0.245, 0.024, amber],
    ])
      cyl(ear, m, s * off, 0, 0, r, d, "x");
    box(head, navy, s * 1.018, 0.28, 0.4, 0.075, 0.15, 0.94);
    box(head, blue, s * 1.01, 0.28, 0.81, 0.089, 0.149, 0.227);
    cyl(head, steel, s * 1.063, 0.28, 0.81, 0.04, 0.015, "x", 8);
  }
  line(
    head,
    led,
    [
      [-0.214, -0.365, 0.844],
      [-0.104, -0.438, 0.844],
      [0, -0.462, 0.844],
      [0.104, -0.438, 0.844],
      [0.214, -0.365, 0.844],
    ],
    0.035,
  );
  for (let s of [-1, 1])
    oval(head, led, s * 0.214, -0.365, 0.844, 0.035, 0.035, 0.035);
  const rim = [
    [-0.99, 0.29],
    [-0.63, 0.329],
    [0, 0.34],
    [0.63, 0.329],
    [0.99, 0.29],
    [0.96, -0.05],
    [0.85, -0.22],
    [0.56, -0.26],
    [0.24, -0.25],
    [0, -0.102],
    [-0.24, -0.25],
    [-0.56, -0.26],
    [-0.85, -0.22],
    [-0.96, -0.05],
  ];
  const outline = new T.CatmullRomCurve3(
    rim.map(([x, y]) => v(x, y, 0)),
    true,
  ).getPoints(110);
  const lens = mesh(
    head,
    new T.ShapeGeometry(
      new T.Shape(outline.map((q) => new T.Vector2(q.x, q.y))),
    ),
    glass,
    0,
    0,
    0.948,
  );
  line(
    head,
    steel,
    rim.map(([x, y]) => [x, y, 0.948]),
    0.022,
    true,
  );
  line(
    head,
    blue,
    rim.slice(0, 5).map(([x, y]) => [x, y, 0.95]),
    0.035,
  );
  for (let i = 0; i < 5; i++)
    box(head, ink, 0, 0.19 - i * 0.09, -0.736, 0.82, 0.045, 0.032, 0.012);
  const hat = group(head, "Ribbed hard hat", 0, 0.62, 0);
  oval(hat, orange, 0, 0.002, 0.11, 1.34, 0.103, 1.15);
  oval(hat, amber, 0, 0.042, 0.11, 1.365, 0.108, 1.17);
  mesh(
    hat,
    new T.SphereGeometry(1, 56, 28, 0, 2 * pi, 0, pi / 2),
    amber,
    0,
    0.07,
    0,
  ).scale.set(1.2, 0.89, 1.018);
  for (const x of [-0.71, -0.43, 0, 0.43, 0.71]) {
    const f = Math.sqrt(1 - (x / 1.2) ** 2);
    const pts = Array.from({ length: 17 }, (_, i) => [
      x,
      0.076 + 0.886 * f * Math.sin((pi * i) / 16),
      1.01 * f * Math.cos((pi * i) / 16),
    ]);
    line(hat, amber, pts, x === 0 ? 0.093 : 0.047);
  }
  box(hat, amber, 0, 0.166, 1.008, 0.31, 0.19, 0.094, 0.042);
  const body = group(root, "High visibility vest", 0, 2.94, 0);
  box(body, navy, 0, 0, 0, 1.53, 1.67, 1.04, 0.28);
  box(body, amber, 0, -0.025, 0, 1.56, 1.47, 1.085, 0.22);
  for (let side of [-1, 1]) {
    for (let s of [-1, 1]) {
      const strip = box(
        body,
        tape,
        s * 0.457,
        0.32,
        side * 0.546,
        0.15,
        0.75,
        0.026,
        0.01,
      );
      strip.rotation.z = s * 0.2;
    }
    box(body, tape, 0, -0.094, side * 0.542, 1.28, 0.139, 0.026, 0.012);
  }
  box(body, tape, 0, -0.094, 0, 1.586, 0.143, 1.1, 0.069);
  box(body, navy, 0, -0.02, 0.563, 0.052, 1.405, 0.044, 0.02);
  cyl(body, gun, 0, 0.735, 0, 0.43, 0.12);
  box(body, navy, 0, 0.595, 0.537, 0.53, 0.24, 0.092, 0.045);
  box(body, steel, 0, 0.6, 0.59, 0.17, 0.079, 0.025);
  box(body, ink, 0, -0.802, 0, 1.61, 0.26, 1.118, 0.097);
  box(body, steel, 0, -0.802, 0.58, 0.42, 0.224, 0.093, 0.035);
  box(body, gun, 0, -0.802, 0.63, 0.31, 0.143, 0.034, 0.018);
  box(root, navy, 0, 1.975, 0, 1.33, 0.5, 0.9, 0.2);
  for (const s of [-1, 1]) {
    box(body, navy, s * 0.387, -0.417, 0.555, 0.47, 0.395, 0.134, 0.055);
    box(body, gun, s * 0.387, -0.32, 0.63, 0.486, 0.159, 0.058, 0.022);
    cyl(body, steel, s * 0.387, -0.343, 0.665, 0.032, 0.018, "z");
    box(body, amber, s * 0.54, -0.8, 0.562, 0.09, 0.247, 0.06);
    const leg = group(root, "Leg", s * 0.575, 0, 0);
    leg.rotation.y = s * 0.115;
    rod(leg, gun, [-s * 0.157, 1.89, 0], [0, 1.18, 0], 0.26);
    box(leg, navy, -s * 0.09, 1.603, 0, 0.62, 0.55, 0.68, 0.11).rotation.z =
      s * 0.21;
    cyl(leg, steel, 0, 1.22, 0, 0.275, 0.64, "x");
    cyl(leg, navy, s * 0.326, 1.22, 0, 0.169, 0.05, "x");
    box(leg, navy, 0, 1.225, 0.19, 0.48, 0.42, 0.36, 0.116);
    box(leg, amber, 0, 1.232, 0.364, 0.313, 0.085, 0.04);
    cyl(leg, gun, 0, 0.899, 0, 0.24, 0.408);
    box(leg, ink, 0, 0.138, 0.098, 0.868, 0.234, 1.22, 0.094);
    for (let i = -2; i <= 2; i++)
      box(leg, ink, 0, 0.065, 0.1 + i * 0.239, 0.872, 0.119, 0.168, 0.035);
    box(leg, blue, 0, 0.24, 0.098, 0.847, 0.06, 1.194, 0.03);
    box(leg, navy, 0, 0.45, 0.072, 0.825, 0.52, 1.116, 0.171);
    box(leg, steel, 0, 0.396, 0.516, 0.787, 0.327, 0.4, 0.127);
    box(leg, navy, 0, 0.713, -0.03, 0.705, 0.42, 0.75, 0.114);
    box(leg, amber, 0, 0.865, -0.03, 0.729, 0.09, 0.762, 0.043);
    for (let j = 0; j < 4; j++) {
      const y = 0.544 + j * 0.069,
        z = 0.597 - j * 0.061;
      line(
        leg,
        amber,
        [
          [-0.206, y, z - 0.038],
          [0, y + 0.04, z],
          [0.206, y, z - 0.038],
        ],
        0.026,
      );
    }
    const arm = group(root, s < 0 ? "Spanner arm" : "Thumbs up arm");
    const a = [s * 0.88, 3.355, 0],
      e = [s * 1.392, 2.871, 0.126],
      w = [s * 1.755, 3.25, 0.478];
    rod(arm, steel, a, e, 0.16);
    rod(arm, steel, e, w, 0.16);
    oval(arm, navy, ...a, 0.32, 0.33, 0.326);
    cyl(arm, steel, a[0], a[1], 0.302, 0.174, 0.07, "z");
    cyl(arm, gun, a[0], a[1], 0.347, 0.096, 0.04, "z");
    oval(arm, ink, ...e, 0.227, 0.228, 0.226);
    cyl(arm, steel, e[0], e[1], e[2] + 0.18, 0.122, 0.063, "z");
    const along = (t) =>
      v(...e)
        .lerp(v(...w), t)
        .toArray();
    rod(arm, navy, along(0.32), along(0.99), 0.24);
    rod(arm, amber, along(0.68), along(0.84), 0.253);
    rod(arm, blue, along(0.92), along(1), 0.246);
    const hand = group(arm, "Glove", s * 1.79, 3.397, 0.58);
    box(hand, navy, 0, 0, 0, 0.628, 0.69, 0.498, 0.157);
    for (let i = 0; i < 4; i++) {
      const y = 0.268 - i * 0.168;
      box(hand, ink, s * 0.048, y, 0.21, 0.562, 0.173, 0.328, 0.079);
      box(hand, amber, s * 0.173, y, 0.316, 0.261, 0.143, 0.143, 0.066);
    }
    if (s > 0) {
      const thumb = group(hand, "Raised thumb", -0.249, 0.274, 0.097);
      thumb.rotation.z = 0.204;
      box(thumb, navy, 0, 0.132, 0, 0.274, 0.59, 0.316, 0.124);
      box(thumb, amber, -0.018, 0.214, 0.112, 0.211, 0.37, 0.131, 0.061);
    } else {
      box(
        hand,
        amber,
        0.217,
        -0.132,
        0.349,
        0.211,
        0.39,
        0.187,
        0.088,
      ).rotation.z = -0.48;
    }
  }
  const wrench = group(root, "Open ended spanner", -1.79, 3.397, 0.6);
  wrench.scale.set(1.08, 1.15, 1);
  wrench.rotation.z = 0.061;
  const sh = new T.Shape();
  sh.moveTo(-0.118, -0.69);
  sh.bezierCurveTo(-0.14, -0.9, 0.14, -0.9, 0.118, -0.69);
  sh.lineTo(0.096, 0.63);
  sh.quadraticCurveTo(0.097, 0.69, 0.218, 0.771);
  sh.bezierCurveTo(0.397, 0.9, 0.335, 1.195, 0.104, 1.268);
  sh.lineTo(0.151, 0.999);
  sh.lineTo(-0.093, 0.932);
  sh.lineTo(-0.171, 1.209);
  sh.bezierCurveTo(-0.41, 1.024, -0.306, 0.802, -0.176, 0.74);
  sh.lineTo(-0.096, 0.653);
  sh.closePath();
  const hole = new T.Path();
  hole.absarc(0, -0.692, 0.058, 0, 2 * pi);
  sh.holes.push(hole);
  plate(wrench, steel, sh, 0, 0.111, 0.018);
  for (let i = 0; i < 2; i++) {
    const x = 0.814 + i * 0.119;
    cyl(body, steel, x, -0.821, 0.292, 0.028, 0.73);
    cyl(body, amber, x, -0.526, 0.292, 0.054, 0.252);
  }
  box(body, navy, 0.867, -0.93, 0.298, 0.297, 0.48, 0.24, 0.065);
  box(body, navy, -0.823, -0.889, 0.273, 0.302, 0.391, 0.371, 0.087);
  box(body, amber, -0.823, -0.876, 0.437, 0.27, 0.331, 0.106, 0.05);
  cyl(body, gun, -0.823, -0.876, 0.495, 0.083, 0.023, "z");
  return { root, head, eyes };
}
