#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 동기화 — 최종 완성 그림 전체를 웹용 WebP로 압축해 img/ 에 둔다.

원본(읽기 전용): /workspace/work/hanbang-final/build/media/  (PDF 최종본이 쓴 그림 그대로)
  · media/bojung/*        → img/v1/01-p1..p4.webp · img/v1/01-diagram.webp  (1권 01 보중익기탕)
  · media/v1/NN-pK.png    → img/v1/NN-pK.webp                               (1권 02~30 4컷)
  · media/v2/*            → img/v2/<name>.webp                              (2권 삽화·도판 13)
  · media/plates/*        → img/plates/<name>.webp                          (2·3권 핵심 도판 12)
  · media/rx/rx-NN.png    → img/rx/rx-NN.webp                               (3권 처방 도표 30)
"""
import os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
MEDIA = '/workspace/work/hanbang-final/build/media'
IMG = os.path.join(APP, 'img')


def save_webp(src, dst, maxw=None, q=80):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im = Image.open(src)
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
    else:
        im = im.convert('RGB')
    if maxw and im.width > maxw:
        nh = round(im.height * maxw / im.width)
        im = im.resize((maxw, nh), Image.LANCZOS)
    im.save(dst, 'WEBP', quality=q, method=6)
    return os.path.getsize(dst)


def main():
    total = 0
    n = 0
    # 1권 01 — 보중익기탕 분할 4컷 + 기전 도표
    for k in range(1, 5):
        total += save_webp(os.path.join(MEDIA, 'bojung', 'comic-p%d.png' % k),
                           os.path.join(IMG, 'v1', '01-p%d.webp' % k), None, 82); n += 1
    total += save_webp(os.path.join(MEDIA, 'bojung', 'bojung-diagram.png'),
                       os.path.join(IMG, 'v1', '01-diagram.webp'), 1000, 82); n += 1
    # 1권 02~30 — 처방마다 4컷
    for f in sorted(os.listdir(os.path.join(MEDIA, 'v1'))):
        if not f.endswith('.png'):
            continue
        total += save_webp(os.path.join(MEDIA, 'v1', f),
                           os.path.join(IMG, 'v1', f[:-4] + '.webp'), None, 82); n += 1
    # 2권 삽화 13
    for f in sorted(os.listdir(os.path.join(MEDIA, 'v2'))):
        if not f.endswith('.png'):
            continue
        total += save_webp(os.path.join(MEDIA, 'v2', f),
                           os.path.join(IMG, 'v2', f[:-4] + '.webp'), 900, 80); n += 1
    # 2·3권 핵심 도판 12
    for f in sorted(os.listdir(os.path.join(MEDIA, 'plates'))):
        if not f.endswith('.png'):
            continue
        total += save_webp(os.path.join(MEDIA, 'plates', f),
                           os.path.join(IMG, 'plates', f[:-4] + '.webp'), 1100, 78); n += 1
    # 3권 처방 도표 30
    for f in sorted(os.listdir(os.path.join(MEDIA, 'rx'))):
        if not f.endswith('.png'):
            continue
        total += save_webp(os.path.join(MEDIA, 'rx', f),
                           os.path.join(IMG, 'rx', f[:-4] + '.webp'), 1100, 78); n += 1
    print('images', n, 'total %.2f MB' % (total / 1e6))


if __name__ == '__main__':
    main()
