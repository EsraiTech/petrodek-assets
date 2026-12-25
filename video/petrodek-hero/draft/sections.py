from pathlib import Path
import bpy, numpy as np

assets = Path(__file__).resolve().parents[3] / "assets"

for label, pat in [
    ("shoe", "*/*Primary*.glb"),
    ("foam", "*/rim-fit/*.glb"),
]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import struct, json

    raw = next(assets.glob(pat)).read_bytes()
    size = struct.unpack_from("<I", raw, 12)[0]
    data = json.loads(raw[20 : 20 + size])
    for acc in data["accessors"]:
        for k in ["min", "max"]:
            if None in acc.get(k, []):
                del acc[k]
    blob = json.dumps(data).encode()
    blob += b" " * (-len(blob) % 4)
    rest = raw[20 + size :]
    open("/tmp/fix.glb", "wb").write(
        raw[:8]
        + struct.pack("<II", 20 + len(blob) + len(rest), len(blob))
        + b"JSON"
        + blob
        + rest
    )
    bpy.ops.import_scene.gltf(filepath="/tmp/fix.glb")
    with open(label + ".bin", "wb") as f:
        for o in bpy.context.scene.objects:
            if o.type != "MESH":
                continue
            g = o.data
            g.calc_loop_triangles()
            mat = o.active_material
            c = (
                list(
                    mat.node_tree.nodes.get("Principled BSDF")
                    .inputs["Base Color"]
                    .default_value
                )[:3]
                if mat and mat.use_nodes
                else [0.4] * 3
            )
            if "foam" in o.name.lower() or "sponge" in o.name.lower():
                print(o.name, c)
                c = [1, 0.24, 0.015]
            if "casing" in o.name.lower():
                c = [0.012] * 3
            if "barrier" in o.name.lower():
                c = [0.11, 0.034, 0.01] if label == "foam" else [0.01] * 3
            a = np.empty((len(g.vertices), 3), "f")
            g.vertices.foreach_get("co", a.ravel())
            n = np.empty_like(a)
            g.vertices.foreach_get("normal", n.ravel())
            m = np.array(o.matrix_world)
            p = a @ m[:3, :3].T + m[:3, 3]
            n = n @ np.linalg.inv(m[:3, :3])
            if any(x in o.name for x in ["Shell", "Shoe Plate", "Foam", "Scissor"]):
                print(o.name, p.min(0), p.max(0))
            idx = np.empty((len(g.loop_triangles), 3), "i")
            g.loop_triangles.foreach_get("vertices", idx.ravel())

            def xyz(v):
                return v[:, [0, 2, 1]] * [1, 1, -1]

            np.column_stack(
                (xyz(p), xyz(n), np.tile(np.power(c, 1 / 2.2), (len(p), 1)))
            ).astype("f")[idx].tofile(f)
