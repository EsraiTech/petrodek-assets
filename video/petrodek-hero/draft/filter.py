import numpy as np

t = np.memmap("tank.bin", dtype="f", mode="r").reshape(-1, 3, 9)
with open("wide.bin", "wb") as a, open("near.bin", "wb") as b:
    for i in range(0, len(t), 100000):
        m = t[i : i + 100000]
        p = m[:, :, :3]
        x, y, z = p[:, 0].T
        size = np.max(np.ptp(p, axis=1), axis=1)
        rim = (np.hypot(x, z) > 14.6) & (y > 6.0) & (y < 6.7)
        m[((size > 0.065) | rim) & (y > 0)].tofile(a)
        m[
            ((x < -9) & (z > -6) & (z < 11) & (y > 5.0) & ((size > 0.005) | rim)) | (size > 3)
        ].tofile(b)
