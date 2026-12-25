from math import sin, cos, pi
import numpy as np

seconds = [9, 4, 3, 5, 3, 4]


def vec(*x):
    return np.array(x, float)


def norm(x):
    return x / np.linalg.norm(x)


def view(eye, target):
    z = norm(eye - target)
    x = norm(np.cross([0, 1, 0], z))
    m = np.eye(4)
    m[:3, :3] = [x, np.cross(z, x), z]
    m[:3, 3] = -m[:3, :3] @ eye
    return m


def radial(r, y, a):
    return vec(r * cos(a), y, r * sin(a))


def gauge(r, y, t=0):
    return vec(-0.97663 * r + 0.21491 * t, y, 0.21491 * r + 0.97663 * t)


def smooth(u):
    t = max(0, min(1, u))
    return t * t * (3 - 2 * t)


def path(i, u):
    t = smooth(u)
    if i == 0:
        a = 0.82 + 0.32 * t
        over = smooth((u - 0.5) * 2)
        return (
            radial(
                31 - 10 * t - 14 * over,
                3.8 + 16.2 * smooth((u - 0.14) / 0.86) + 15 * over,
                a,
            ),
            radial(
                14 - 12 * over,
                3.7 + 11.3 * smooth((u - 0.14) / 0.86) - 9 * over,
                a + 0.18,
            ),
            23 + 7 * smooth(u * 2) - 15 * over,
        )
    if i == 1:
        return (
            gauge(12.5 + 1.62 * t, 9.224 - 2.34 * t, -4 + 2.2 * t),
            gauge(14.85, 6.374, -2.3 + 1.3 * t),
            45,
        )
    if i == 2:
        return (
            gauge(12.84 - 0.69 * t, 7.19 + 0.28 * t, 1.8 - 0.15 * t),
            gauge(13.75, 6.56 + 0.19 * t),
            40,
        )
    if i == 3:
        return gauge(12.15, 7.47 + 8.05 * t, 1.65), gauge(13.75, 6.75 + 6.93 * t), 40
    a = 0.15 + pi / 2
    if i == 4:
        return (
            radial(9.98, 6.69 + 1.35 * t, a - 0.06),
            radial(11.6, 6.37 + 1.24 * t, a),
            42,
        )
    a += 0.72 * t
    return (
        radial(8.5, 7.31 + 0.94 * t, a - 0.32),
        radial(11.6, 6.88, a + 0.025 + 0.095 * t),
        25,
    )
