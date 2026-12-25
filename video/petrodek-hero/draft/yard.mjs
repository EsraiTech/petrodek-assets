// Illustrative ground arrangement, in metres, on TankLab's Y-up axes.
export function makeYard(T) {
  const yard = new T.Group(),
    V = (...a) => new T.Vector3(...a);
  const zinc = 0x9eacb0,
    blue = 0x275569,
    dark = 0x344653,
    red = 0xc83e27,
    yellow = 0xe9aa31,
    concrete = 0xa9a79f,
    pipe = 0xc3c9c8;
  let parent = yard;
  function part(name, g, c, x, y, z) {
    const o = new T.Mesh(g, new T.MeshBasicMaterial({ color: c }));
    o.name = name;
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  const box = (name, c, x, y, z, w, h, d) =>
    part(name, new T.BoxGeometry(w, h, d), c, x, y, z);
  function rod(name, c, r, a, b, n = 12) {
    const v = V(...b).sub(V(...a)),
      mid = V(...a).addScaledVector(v, 0.5);
    const o = part(
      name,
      new T.CylinderGeometry(r, r, v.length(), n),
      c,
      ...mid.toArray(),
    );
    o.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize());
    return o;
  }
  function flange(x, y, r) {
    for (const k of [-1, 1])
      rod(
        "Companion flange",
        zinc,
        1.55 * r,
        [x + 0.006 * k, y, 0],
        [x + 0.073 * k, y, 0],
        32,
      );
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        Y = y + r * 1.32 * Math.cos(a),
        z = r * 1.32 * Math.sin(a);
      rod("Flange stud", dark, 0.026, [x - 0.1, Y, z], [x + 0.1, Y, z], 6);
    }
  }
  function gate(x, y, r) {
    const color = blue;
    for (const s of [-1, 1]) flange(x + s * 0.5, y, r);
    rod(
      "Valve casting",
      color,
      r * 1.28,
      [x - 0.42, y, 0],
      [x + 0.42, y, 0],
      24,
    );
    rod("Bonnet", color, r * 1.22, [x, y, 0], [x, y + 0.56, 0], 24);
    rod("Bonnet joint", dark, 1.5 * r, [x, y + 0.42, 0], [x, y + 0.5, 0], 24);
    rod("Rising spindle", zinc, 0.042, [x, y + 0.56, 0], [x, y + 1.32, 0]);
    for (const s of [-1, 1])
      rod(
        "Valve yoke",
        color,
        0.045,
        [x + s * 0.19, y + 0.54, 0],
        [x + s * 0.06, y + 1.12, 0],
      );
    rod("Gear housing", color, 0.14, [x, y + 1.04, 0], [x, y + 1.23, 0]);
    const wheel = part(
      "Gate valve handwheel",
      new T.TorusGeometry(0.31, 0.025, 8, 32),
      red,
      x,
      y + 1.27,
      0,
    );
    wheel.rotation.x = Math.PI / 2;
    for (let i = 0; i < 4; i++)
      rod(
        "Handwheel spoke",
        red,
        0.019,
        [x, y + 1.27, 0],
        [
          x + 0.31 * Math.cos((i * Math.PI) / 2),
          y + 1.27,
          0.31 * Math.sin((i * Math.PI) / 2),
        ],
      );
  }
  function platform(x, s) {
    const z = s * 1.03;
    box("Access platform frame", dark, x, 0.91, z, 2.85, 0.16, 1.12);
    for (let i = 0; i < 34; i++)
      box(
        "Galvanized tread",
        zinc,
        x - 1.36 + i * 0.082,
        1.004,
        z,
        0.074,
        0.03,
        1.12,
      );
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const X = x + i * 1.28,
          Z = z + 0.45 * j;
        box("Column foot", concrete, X, 0.095, Z, 0.31, 0.23, 0.31);
        box("Steel column", dark, X, 0.54, Z, 0.105, 0.85, 0.105);
      }
    const edge = z + s * 0.54;
    for (const X of [x - 1.4, x, x + 1.4])
      rod("Safety post", yellow, 0.03, [X, 1, edge], [X, 2.1, edge]);
    for (const h of [1.55, 2.1]) {
      rod("Handrail", yellow, 0.029, [x - 1.4, h, edge], [x + 1.4, h, edge]);
      rod(
        "End return",
        yellow,
        0.029,
        [x - 1.4, h, edge],
        [x - 1.4, h, z - s * 0.53],
      );
    }
    rod(
      "End post",
      yellow,
      0.03,
      [x - 1.4, 1, z - s * 0.53],
      [x - 1.4, 2.1, z - s * 0.53],
    );
    for (let k = 0; k < 5; k++)
      box(
        "Stair tread",
        zinc,
        x + 1.56 + 0.255 * k,
        0.82 - 0.17 * k,
        z,
        0.26,
        0.057,
        1.04,
      );
    for (const j of [-1, 1]) {
      const Z = z + 0.52 * j;
      rod("Stringer", dark, 0.065, [x + 1.4, 0.88, Z], [x + 2.73, 0.035, Z]);
      rod("Stair rail", yellow, 0.028, [x + 1.4, 2.1, Z], [x + 2.73, 1.18, Z]);
      for (const [X, h] of [
        [x + 1.4, 1],
        [x + 2.73, 0.08],
      ])
        rod("Stair post", yellow, 0.028, [X, h, Z], [X, h + 1.1, Z]);
    }
  }
  // Radial runs start on the outside face of each existing nozzle flange.
  for (const [angle, r, y, s] of [
    [0.6, 0.22, 1.2, -1],
    [1.25, 0.26, 1.15, 1],
    [5.4, 0.1, 0.88, -1],
    [5.85, 0.12, 1, 1],
  ]) {
    parent = new T.Group();
    parent.rotation.y = -angle;
    yard.add(parent);
    const X = 20.7,
      bend = 1.05;
    rod("Product line", pipe, r, [16.25, y, 0], [X - bend, y, 0], 32);
    flange(16.33, y, r);
    gate(17.85, y, r);
    if (r > 0.2) platform(17.85, -s);
    const arc = Array.from({ length: 19 }, (_, k) => {
      const a = (Math.PI * k) / 36;
      return V(X - bend + bend * Math.sin(a), y, s * bend * (1 - Math.cos(a)));
    });
    part(
      "Long radius elbow",
      new T.TubeGeometry(new T.CatmullRomCurve3(arc), 24, r, 24, false),
      pipe,
      0,
      0,
      0,
    );
    const offset = r > 0.2 ? 6.5 : 3.6;
    rod(
      "Offset run",
      pipe,
      r,
      [X, y, s * bend],
      [X, y, s * (offset - bend)],
      24,
    );
    const exit = Array.from({ length: 19 }, (_, k) => {
      const a = (Math.PI * k) / 36;
      return V(
        X + bend * (1 - Math.cos(a)),
        y,
        s * (offset - bend + bend * Math.sin(a)),
      );
    });
    part(
      "Return elbow",
      new T.TubeGeometry(new T.CatmullRomCurve3(exit), 24, r, 24, false),
      pipe,
      0,
      0,
      0,
    );
    rod(
      "Outgoing run",
      pipe,
      r,
      [X + bend, y, s * offset],
      [100, y, s * offset],
      24,
    );
    for (const [x, z] of [
      [16.9, 0],
      [19.2, 0],
      [X, s * 2],
      ...Array.from({ length: 19 }, (_, k) => [22.6 + k * 4, s * offset]),
    ]) {
      box(
        "Pipe sleeper",
        concrete,
        x,
        (y - r - 0.07) / 2,
        z,
        0.68,
        y - r - 0.03,
        0.62,
      );
      box("Saddle", dark, x, y - r - 0.025, z, 0.65, 0.06, 0.6);
    }
  }
  parent = yard;
  for (const j of [-1, 1])
    for (const swap of [false, true]) {
      const panel = (label, c, u, v, h, width, depth, height) =>
        box(
          label,
          c,
          swap ? u : v,
          h,
          swap ? v : u,
          swap ? width : depth,
          height,
          swap ? depth : width,
        );
      panel("Concrete dyke wall", concrete, 0, j * 26, 0.72, 52, 0.34, 1.48);
      panel("Coping", 0xc9c6be, 0, j * 26, 1.5, 52.45, 0.46, 0.1);
      for (let k = -26; k <= 26; k += 4)
        panel("Dyke buttress", concrete, k, j * 26, 0.68, 0.32, 0.78, 1.4);
    }
  return yard;
}
