"""Check the sampled optical centres against the exported tank triangle surfaces."""

import numpy as np
from scipy.spatial import cKDTree
from trimesh.triangles import closest_point
from route import path, seconds

eyes = np.vstack(
    [[path(i, t)[0] for t in np.linspace(0, 1, n * 30)] for i, n in enumerate(seconds)]
)
tree = cKDTree(eyes)
distances = eyes[:, 1] + 0.02
for name in ["overview", "gauge", "seal-detail", "yard"]:
    mesh = np.memmap(name + ".bin", dtype="f", mode="r").reshape(-1, 3, 9)
    for j in range(0, len(mesh), 50000):
        tris = mesh[j : j + 50000, :, :3].astype(float)
        centre = tris.mean(1)
        r = np.linalg.norm(tris - centre[:, None, :], axis=2).max(1)
        selected = tree.query(centre)[0] < r + 0.6
        hits = tree.query_ball_point(centre[selected], r[selected] + 0.6)
        if len(hits):
            ids = np.concatenate(hits).astype(int)
            candidates = np.repeat(tris[selected], list(map(len, hits)), axis=0)
            points = eyes[ids]
            near = closest_point(candidates, points)
            np.minimum.at(distances, ids, np.linalg.norm(near - points, axis=1))
print("Samples below 500 mm", np.flatnonzero(distances < 0.5), flush=True)
assert distances.min() >= 0.5
