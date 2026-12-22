"""Conform eight image sequences to the 40 second silent hero edit."""

import subprocess
import sys
from PIL import Image

counts = (90, 75, 60, 75, 45, 45, 105, 105)
output = sys.argv[1] if len(sys.argv) > 1 else "Petrodek-Hero-Draft-01.mp4"
cmd = [
    "ffmpeg",
    "-loglevel",
    "error",
    "-y",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgb24",
    "-s",
    "1280x720",
    "-r",
    "30",
    "-i",
    "-",
    "-an",
    "-c:v",
    "libx264",
    "-threads",
    "2",
    "-preset",
    "veryfast",
    "-crf",
    "17",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    output,
]


def read(i, j):
    with Image.open(f"frames/{i}-{j:03d}.jpg") as im:
        return im.convert("RGB")


with subprocess.Popen(cmd, stdin=subprocess.PIPE) as ff:
    first = read(0, 0)
    for i, n in enumerate(counts):
        last = read(i, n - 1)
        following = first if i == 7 else read(i + 1, 0)
        duration = [4, 4, 0, 5, 3, 5, 5, 10][i]

        def sample(j):
            im = read(i, min(j, n - 1))
            if duration and j >= n - duration:
                t = (j - n + duration) / duration
                return Image.blend(im, following, t * t * (3 - 2 * t))
            return im

        a = sample(0)
        for j in range(n):
            b = sample(j + 1)
            ff.stdin.write(a.tobytes())
            ff.stdin.write(Image.blend(a, b, 0.5).tobytes())
            a = b
    ff.stdin.close()
    if ff.wait():
        raise SystemExit("Encoding failed")
