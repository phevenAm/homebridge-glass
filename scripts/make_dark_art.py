"""Original abstract artwork for the theme's dark mode.

Dark navy base with soft flowing ribbons (pink, magenta, violet, cyan). Fixed seed, so it can be rebuilt exactly.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

W, H = 2560, 1600
out = sys.argv[1]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
u, v = xx / W, yy / H

def rgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], np.float32) / 255

def mix(a, b, t):
    return a * (1 - t) + b * t

def add(img, mask, color):
    return img + mask[..., None] * color

def blur(img, r):
    im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))
    return np.asarray(im).astype(np.float32) / 255

# base: deep navy, slightly lighter top-left
img = mix(rgb('#0a0e1f'), rgb('#05060f'), np.clip((u * 0.6 + v * 0.8), 0, 1)[..., None])

# ribbon 1: big S-curve, cyan -> violet -> magenta (left/centre)
c1 = 0.55 + 0.22 * np.sin(u * 5.2 + 0.6) + 0.10 * np.sin(u * 11 + 2.0)
w1 = 0.07 + 0.05 * np.sin(u * 3 + 1)
m1 = np.exp(-((v - c1) / w1) ** 2) * np.clip(1.25 - u * 0.4, 0, 1)
col1 = mix(rgb('#1fb6e8'), rgb('#7a2ff2'), np.clip(u * 1.6, 0, 1)[..., None])
col1 = mix(col1, rgb('#e2238c'), np.clip((u - 0.55) * 2.2, 0, 1)[..., None])
img = img + m1[..., None] * col1 * 0.95

# ribbon 2: wide magenta/pink wave on the right
c2 = 0.30 + 0.30 * np.sin(v * 4.0 + 0.8) * 0.5 + 0.18 * np.sin(v * 7 + 3)
d2 = (u - (0.72 + 0.12 * np.sin(v * 3.4 + 0.3)))
m2 = np.exp(-(d2 / (0.13 + 0.04 * np.sin(v * 5))) ** 2)
col2 = mix(rgb('#ff3d7f'), rgb('#b0179a'), np.clip(v * 1.3, 0, 1)[..., None])
img = img + m2[..., None] * col2 * 0.85

# ribbon 3: thin warm accent, orange-pink, top right
c3 = 0.18 + 0.08 * np.sin(u * 6 + 4)
m3 = np.exp(-((v - c3) / 0.035) ** 2) * np.clip((u - 0.45) * 2.5, 0, 1)
img = img + m3[..., None] * rgb('#ff8a4c') * 0.55

# soft glows to fill out the shapes
for cx, cy, r, color, s in [(0.83, 0.30, 0.20, '#d8207f', 0.55), (0.22, 0.62, 0.18, '#2a8de0', 0.45),
                             (0.50, 0.55, 0.22, '#5a24c9', 0.40), (0.95, 0.85, 0.18, '#c2186f', 0.45)]:
    g = np.exp(-(((u - cx) * W / H) ** 2 + (v - cy) ** 2) / r ** 2)
    img = img + g[..., None] * rgb(color) * s

img = blur(np.clip(img, 0, 1), 40)

rng = np.random.default_rng(5)

# gentle vignette and grain
d = np.sqrt((u - 0.5) ** 2 + (v - 0.5) ** 2)
img = img * (1 - 0.35 * np.clip((d - 0.35) / 0.4, 0, 1))[..., None]
arr = np.clip(img, 0, 1) * 255 + rng.normal(0, 2.0, img.shape)
im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
im.save(f"{out}/dark-art.webp", "WEBP", quality=84, method=6)
print("ok")
