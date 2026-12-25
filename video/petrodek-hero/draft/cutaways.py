"""Matched tank windows. Local metres, +X into deck, +Y above upper deck."""

import sys
import numpy as np
import moderngl as gl
from PIL import Image
from route import vec, norm, smooth, view

test = len(sys.argv) == 1
W = 600 if test else 1920
ctx = gl.create_standalone_context(backend="egl")
fb = ctx.simple_framebuffer((W, W), samples=4)
out = ctx.simple_framebuffer((W, W))
# Every frame has a common 1080-square action area for both crops.
p = ctx.program(
    vertex_shader="""#version 330
uniform mat4 vp;in vec3 pos,n,c;out vec3 V,N,C;
void main(){V=pos;N=n;C=c;gl_Position=vp*vec4(pos,1);}""",
    fragment_shader="""#version 330
in vec3 V,N,C;out vec4 frag;uniform vec3 eye;uniform float level;uniform int kind;uniform int foam;
void main(){
 if(V.z>.41255 && kind!=4) discard;
 if(foam==1 && (kind==0 || kind==2) && V.y>.125 && V.y<.7 && length(vec2(14.72-V.x,V.z))>15.006)discard;
 if(kind==2 && foam==1 && V.z<-.4125)discard;
 if(kind==4 && V.z<3.40 && V.y<.92 && V.y> -1.86)discard;
 // The cut shell replaces the overview shell and its raised course seam.
 if(kind==0 && V.z>-1.0 && V.x<-.22 && abs(V.y+1.45944)<.014 && C.r<.65)discard;
 if(kind==0 && V.z>-.413 && V.x<4.5 && V.y> -1.1 && V.y<.65 && V.x>-.28)discard;
 if(kind==0 && foam==0 && V.y>.1 && V.y<.61 && length(vec2(14.72-V.x,V.z))<14.999 && length(vec2(14.72-V.x,V.z))>14.6)discard;

 if(kind==3 && (V.y>level || length(vec2(14.72-V.x,V.z))>14.9998))discard;
 vec3 b=normalize(eye-V),a=normalize(N);if(dot(a,b)<0.)a=-a;
 vec3 r=reflect(-b,a);
 vec3 sun=normalize(vec3(.46,.8,.76));
 float k=max(0.,dot(a,sun));
 float spec=pow(max(0.,dot(r,sun)),18.)+.45*pow(max(0.,1.-abs(r.y-.28)),10.);
 vec3 base=length(C)>1.37?mix(C,vec3(.6,.68,.73),.65):C;
 vec3 result=base*(vec3(.50,.57,.66)+.12*a.y+vec3(.54,.49,.42)*k)+(.06+.24*base)*spec+.08*pow(1.-max(0.,dot(a,b)),3.);
 if(V.y<level && V.x>-.281)result=mix(result,vec3(.035,.30,.38),.15);
 if(kind==3)result=mix(vec3(.022,.13,.18),vec3(.12,.39,.45),clamp((V.y+2.25)*.7,0.,1.))+vec3(.04,.13,.14)*k;
 if(kind==0 && V.z<-.42)result*=.82;
 if(kind==1 && V.z<-.4)result*=.68;
 if(kind==2 && V.y< -1.06)result+=vec3(.37,.36,.31);
 if(kind==3 && abs(V.y-level)<.003)result+=vec3(.23,.35,.33);
 if(kind==2 && V.y<0. && V.y> -1.06 && C.b>.6)result+=vec3(.09,.095,.10);
 if(kind==1 && a.z>.99)result+=vec3(.15);
 if(kind==1 && V.z<-.4)result*=.76+.24*smoothstep(0.,.16,min(abs(V.y),abs(V.y+1.04)));
 if(kind==2 && V.y>.15 && V.y<.5)result*=.83;
 if(kind==5){
   // One transparent face up to the rim liquid level and under the deck.
   if(V.x>0. && V.y> -1.04744)discard;
   float depth=level-V.y;
   float meniscus=1.-smoothstep(.001,.006,depth);
   vec3 tint=mix(vec3(.08,.56,.65),vec3(.02,.27,.38),smoothstep(0.,1.1,depth));
   frag=vec4(mix(tint,vec3(.68,.94,.95),meniscus),.26+.57*meniscus);
   return;
 }
 frag=vec4(result,1.);
}""",
)
ctx.enable(gl.DEPTH_TEST)


def read(n):
    return np.fromfile(n + ".bin", "f").reshape(-1, 3, 9)


def vao(a):
    return ctx.vertex_array(
        p, [(ctx.buffer(a.astype("f")), "3f 3f 3f", "pos", "n", "c")]
    )


def box(lo, hi, c):
    import itertools

    v = np.array(list(itertools.product(*zip(lo, hi))))
    a = v[
        [
            [0, 2, 3],
            [0, 3, 1],
            [4, 5, 7],
            [4, 7, 6],
            [0, 4, 6],
            [0, 6, 2],
            [1, 3, 7],
            [1, 7, 5],
            [0, 1, 5],
            [0, 5, 4],
            [2, 6, 7],
            [2, 7, 3],
        ]
    ]
    n = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0])
    return np.concatenate(
        [a, np.repeat(n[:, None, :], 3, axis=1), np.broadcast_to(c, a.shape)], 2
    )


def context():
    a = read("overview")
    # Use a tangential cut between radial bulkheads.
    for arr in (a[:, :, :3], a[:, :, 3:6]):
        x, y, z = arr.transpose(2, 0, 1)
        x[:], z[:] = -x * np.cos(0.31) - z * np.sin(0.31), x * np.sin(
            0.31
        ) - z * np.cos(0.31)
    a[:, :, :3] += vec(14.72, -6.05944, 0)
    x, y, z = a[:, :, :3].transpose(2, 0, 1)
    # Keep background geometry visible from the window, including adjacent compartments.
    keep = (
        (z.min(1) < 0.413)
        & (y.max(1) > -4)
        & (
            (np.ptp(a[:, :, :3], axis=1).max(1) > 0.05)
            | ((x.min(1) < 5) & (z.max(1) > -5))
        )
    )
    keep &= ~((z.min(1) > 0.413) & (x.max(1) < 2.1))
    keep &= ~(
        (z.min(1) > -0.41) & (x.max(1) < 0.43) & (y.min(1) > -1.06) & (y.max(1) < 0.72)
    )
    a = a[keep]
    return vao(a)


tank = context()
# Exposed edge of the shell, return to adjacent bulkhead and continuation plates.
metal = [0.56, 0.62, 0.66]
parts = [
    box([-0.292, -6, -0.4125], [-0.28, 7.8, 0.4125], metal),
    box([0.01, -1.04, -0.42], [5.0, 0, -0.4125], [0.33, 0.40, 0.46]),
    box([-0.278, -1.65, -0.42], [0, 0.09, -0.413], [0.18, 0.21, 0.23]),
]
parts.extend(
    [
        box([0.01, -0.008, -0.4125], [5, 0, 0.4125], metal),
        box([0.01, -1.04744, -0.4125], [5, -1.03944, 0.4125], metal),
    ]
)
edge = vao(np.concatenate(parts))
# Preserve a curved shell border around the viewing window.
border = box([-0.292, -6, 0.4125], [-0.28, 6, 1], metal)
pieces = []
for lo in np.linspace(0.4125, 4.6125, 85)[:-1]:
    b = border.copy()
    b[:, :, 2] = np.where(b[:, :, 2] > 0.5, lo + 0.05, lo)
    b[:, :, 0] += 15 - np.sqrt(225 - b[:, :, 2] ** 2) - 0.00567
    pieces.append(b)
surround = vao(np.concatenate(pieces))
bar = read("shunt")
bar[:, :, 2] += 0.31
# Seat on the underside of the 8 mm lower plate (rim bottom is 12 mm below it).
bar[:, :, 1] += -1.04744 - bar[:, :, 1].max()


def continue_deck(a):
    return a[a[:, :, 0].max(1) < 0.39]


def setup(foam):
    level = -0.75944 if foam else -0.85944
    liquid = vao(
        np.concatenate(
            [
                box([-0.28, -6, -3], [0.011, level, -0.40], [0, 0.3, 0.4]),
                box([0, -6, -12], [15, -1.04744, -0.40], [0, 0.3, 0.4]),
            ]
        )
    )
    # Front plane plus horizontal surface from the rim to the shell.
    volume = box([-0.28, -6, -0.40], [15, level, 0.4125], [0, 0.3, 0.4])
    front = vao(volume[6:8])
    surface = vao(box([-0.28, -6, -0.40], [0, level, 0.4125], [0, 0.3, 0.4])[10:12])
    if not foam:
        a = continue_deck(read("shoe"))
        # The full shell replaces the local shell patch.
        a = a[
            ~((a[:, 0, 6] < 0.51) & (a[:, 0, 6] > 0.48) & (a[:, :, 0].min(1) < -0.28))
        ]
        return level, liquid, front, surface, vao(np.concatenate([a, bar]))
    a = continue_deck(read("foam"))
    cap = (a[:, :, 2].min(1) > 1.4999) & (a[:, 0, 6] > 0.99)
    a[cap, :, 2] += 0.0001
    # Move only the three-metre extrusions to the section face.
    a[np.abs(a[:, :, 2]).max(1) > 1.49, :, 2] -= 1.0876
    a = a[(a[:, :, 1].max(1) <= 0.131401) & (a[:, :, 0].min(1) > -0.281)]
    sec = read("fullsec")
    x, y, z, nx, ny, nz = sec.transpose(2, 0, 1)[:6]
    angle = np.arctan2(z, 14.72 - x)
    x[:] = 14.72 - np.hypot(14.72 - x, z)
    z[:] = 14.71 * angle + 0.115
    nx[:], nz[:] = nx * np.cos(angle) - nz * np.sin(angle), nx * np.sin(
        angle
    ) + nz * np.cos(angle)
    y += 0.0054
    sec = sec[(z.min(1) < 0.413) & (z.max(1) > -0.413)]
    return level, liquid, front, surface, vao(np.concatenate([a, bar, sec]))


def camera(i, t):
    def move(a, b):
        return vec(*a) * (1 - t) + vec(*b) * t

    if i == 0:
        return move([-1.62, 1.26, 4.95], [0.06, -0.16, 2.03]), move(
            [0.28, -0.46, 0.35], [-0.065, -0.335, 0.28]
        )
    if i == 1:
        return move([0.06, -0.16, 2.03], [0.37, -1.39, 1.68]), move(
            [-0.065, -0.335, 0.28], [0.16, -1.23, 0.28]
        )
    # Pass inside the opening before sweeping toward the deck.
    u = smooth((t - 0.42) / 0.58)
    return vec(
        -1.38 + 1.77 * t + 0.74 * np.sin(np.pi * u), 0.84 - 0.96 * t, 4.88 - 2.23 * t
    ), move([0.22, -0.29, 0.35], [-0.04, -0.13, 0.33])


for i, length in enumerate([150, 120, 150]):
    if not test and str(i) not in sys.argv[1]:
        continue
    level, liquid, front, surface, seal = setup(i == 2)
    p["level"] = level
    p["foam"] = int(i == 2)
    count = 4 if test else length
    for j in range(count):
        eye, at = camera(i, smooth(j / (count - 1)))
        vp = np.array(
            [[1.48, 0, 0, 0], [0, 1.48, 0, 0], [0, 0, -1.004, -0.34], [0, 0, -1, 0]]
        ) @ view(eye, at)
        p["vp"].write(vp.T.astype("f").tobytes())
        p["eye"] = tuple(eye)
        fb.use()
        fb.clear(0.69, 0.78, 0.83)
        for k, o in [(4, surround), (2, seal), (1, edge), (3, liquid), (0, tank)]:
            p["kind"] = k
            o.render()
        ctx.enable(gl.BLEND)
        ctx.blend_func = gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA
        p["kind"] = 5
        surface.render()
        front.render()
        ctx.disable(gl.BLEND)
        ctx.copy_framebuffer(out, fb)
        im = Image.frombytes("RGB", (W, W), out.read()).transpose(
            Image.Transpose.FLIP_TOP_BOTTOM
        )
        im.save(
            ("samples" if test else "cuts") + f"/{i}-{j:03}.jpg",
            quality=96,
            subsampling=0,
        )
    print(i, flush=True)
