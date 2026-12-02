# 使い方：python3 tools/cutout.py 元画像 出力.webp [person|bg]（Pillow と numpy が必要）
# 白背景を透明にして、人物を縦長に切り出す（webpで保存）
import sys
from PIL import Image, ImageFilter
import numpy as np
from collections import deque
def cut(src, dst, kind='person', th=None):
    im = Image.open(src).convert('RGB')
    if kind == 'bg':
        im.thumbnail((1600, 1600)); im.save(dst, 'WEBP', quality=82); return im.size
    a = np.asarray(im).astype(np.int16)
    h, w, _ = a.shape
    if th is None: th = 250 if src.lower().endswith('.png') else 232
    white = (a.min(axis=2) > th) & ((a.max(axis=2) - a.min(axis=2)) < 18)
    bg = np.zeros((h, w), bool); q = deque()
    for x in range(w):
        for y in (0,):
            if white[y, x] and not bg[y, x]: bg[y, x] = True; q.append((y, x))
    for y in range(int(h * 0.6)):
        for x in (0, w - 1):
            if white[y, x] and not bg[y, x]: bg[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and white[ny, nx] and not bg[ny, nx]: bg[ny, nx] = True; q.append((ny, nx))
    alpha = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    out = im.convert('RGBA'); out.putalpha(alpha)
    bbox = alpha.point(lambda v: 255 if v > 20 else 0).getbbox()
    if bbox: out = out.crop((max(0,bbox[0]-8), max(0,bbox[1]-8), min(w,bbox[2]+8), h))
    out.thumbnail((900, 1200)); out.save(dst, 'WEBP', quality=88)
    return out.size
if __name__ == '__main__':
    print(cut(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'person'))
