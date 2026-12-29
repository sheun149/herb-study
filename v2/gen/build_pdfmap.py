#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""교재 PDF 판본 지도(pdfmap.js) 생성 — 원서 쪽 → PDF 쪽 매핑 + 판본 지문(fingerprint).

읽기 전용으로 기존 전사본 PDF 4종을 스캔한다(수정하지 않음):
  · work/hanbang-book/01-30-한방병리-1권-전체.pdf   (341쪽)
  · work/hanbang-book/20-한방병리-2권-기초한방병리.pdf (92쪽)
  · work/hanbang-book/30-한방병리-3권-처방해설.pdf   (239쪽)
  · work/hanbang-book/30처방으로-보는-한방병리-전권(1-3권).pdf (684쪽)
결과: v2/src/app/pdfmap.js
"""
import os, re, json, hashlib, sys
import pymupdf

HERE = os.path.dirname(os.path.abspath(__file__))
V2 = os.path.dirname(HERE)
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(V2)))   # /workspace
BOOK = os.path.join(ROOT, 'work', 'hanbang-book')

STEPS_JSON = os.path.join(ROOT, 'scratch', 'hs-v2-pdf', 'steps.json')
F1 = os.path.join(BOOK, '01-30-한방병리-1권-전체.pdf')
F2 = os.path.join(BOOK, '20-한방병리-2권-기초한방병리.pdf')
F3 = os.path.join(BOOK, '30-한방병리-3권-처방해설.pdf')
FF = os.path.join(BOOK, '30처방으로-보는-한방병리-전권(1-3권).pdf')


def fp(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()[:16]


def interp(anchors, x):
    """anchors: sorted [(src, pdf)] — monotonic piecewise linear."""
    if x <= anchors[0][0]: return anchors[0][1]
    if x >= anchors[-1][0]: return anchors[-1][1]
    for (x0, y0), (x1, y1) in zip(anchors, anchors[1:]):
        if x0 <= x <= x1:
            if x1 == x0: return y0
            return int(round(y0 + (y1 - y0) * (x - x0) / (x1 - x0)))
    return anchors[-1][1]


def main():
    steps = json.loads(open(STEPS_JSON, encoding='utf-8').read())
    d1, d2, d3, df = [pymupdf.open(p) for p in (F1, F2, F3, FF)]
    n1, n2, n3, nf = d1.page_count, d2.page_count, d3.page_count, df.page_count
    assert (n1, n2, n3, nf) == (341, 92, 239, 684), (n1, n2, n3, nf)

    # ---------- 1권: PDF 북마크 목차가 정확 ----------
    v1 = {}
    for lvl, title, page in d1.get_toc():
        m = re.match(r'^(\d+)\s+(.+)$', title.strip())
        if m: v1[int(m.group(1))] = page
    s1 = [s for s in steps if s['vol'] == 1]
    map1 = {}
    for i, s in enumerate(s1):
        no = int(s['id'][1:])
        st = v1[no]
        en = (v1[no + 1] - 1) if no < 30 else (v1[31] - 1)   # 31 처방색인 시작 전
        map1[s['id']] = [st, en]

    # ---------- 2권: 원서 쪽 ↔ PDF 쪽 고정 앵커(머리글에서 확인) + 보간 ----------
    a2 = [(17, 2), (19, 3), (22, 5), (33, 11), (39, 13), (43, 15), (45, 16), (49, 19), (50, 21),
          (63, 30), (71, 36), (78, 41), (84, 46), (93, 52), (98, 56), (109, 64), (120, 71),
          (127, 76), (136, 82), (140, 85), (147, 86)]
    s2 = [s for s in steps if s['vol'] == 2]
    starts2 = [interp(a2, s['p']['body']) for s in s2]
    map2 = {}
    for i, s in enumerate(s2):
        st = starts2[i]
        en = (starts2[i + 1] - 1) if i + 1 < len(s2) else 86
        if en < st: en = st
        map2[s['id']] = [st, en]

    # ---------- 3권: 제목 줄로 찾은 앵커 + 보간 ----------
    s3 = [s for s in steps if s['vol'] == 3]
    anchors3 = []
    for s in s3:
        t, h = s['title'], s['hanja']
        nth = re.sub(r'\s+', '', t + h)
        for pg in range(1, n3 + 1):
            lines = [x.strip() for x in d3[pg - 1].get_text().split('\n') if x.strip()]
            ok = False
            for ln in lines[2:8]:
                # 머리 줄(예: '보중익기탕 補中益氣湯')만 앵커로 삼는다 — '— 도표' 같은 이어지는 장 제목 제외
                if len(ln) <= 22 and re.sub(r'\s+', '', ln) == nth and '—' not in ln and '-' not in ln:
                    ok = True; break
            if ok:
                anchors3.append((s['p']['body'], pg)); break
    # 단조 보장
    a3 = []
    for src, pg in anchors3:
        if not a3 or pg > a3[-1][1]: a3.append((src, pg))
    starts3 = [interp(a3, s['p']['body']) for s in s3]
    map3 = {}
    for i, s in enumerate(s3):
        st = starts3[i]
        en = (starts3[i + 1] - 1) if i + 1 < len(s3) else n3
        if en < st: en = st
        map3[s['id']] = [st, en]

    # ---------- 전권: 앞부분 12쪽 + 1권 + 2권 + 3권 합본 ----------
    off = {1: 12, 2: 12 + n1, 3: 12 + n1 + n2}
    mapf = {}
    for k, v in map1.items(): mapf[k] = [v[0] + off[1], v[1] + off[1]]
    for k, v in map2.items(): mapf[k] = [v[0] + off[2], v[1] + off[2]]
    for k, v in map3.items(): mapf[k] = [v[0] + off[3], v[1] + off[3]]

    slots = {
        'full': {'label': '전권', 'name': '전권 · 1~3권', 'pages': nf, 'fp': fp(FF),
                 'size': os.path.getsize(FF), 'map': mapf, 'vols': {1: [1 + off[1], n1 + off[1]], 2: [1 + off[2], n2 + off[2]], 3: [1 + off[3], n3 + off[3]]}},
        'vol1': {'label': '1권', 'name': '1권 · 한약의 경험', 'pages': n1, 'fp': fp(F1),
                 'size': os.path.getsize(F1), 'map': map1, 'vols': {1: [1, n1]}},
        'vol2': {'label': '2권', 'name': '2권 · 기초한방병리', 'pages': n2, 'fp': fp(F2),
                 'size': os.path.getsize(F2), 'map': map2, 'vols': {2: [1, n2]}},
        'vol3': {'label': '3권', 'name': '3권 · 처방해설', 'pages': n3, 'fp': fp(F3),
                 'size': os.path.getsize(F3), 'map': map3, 'vols': {3: [1, n3]}},
    }

    out = os.path.join(V2, 'src', 'app', 'pdfmap.js')
    with open(out, 'w', encoding='utf-8') as f:
        f.write('/* 자동 생성 — v2/gen/build_pdfmap.py (2026-12-29)\n')
        f.write('   전사본 PDF 4종의 판본 지문(fp)과 원서 쪽 → PDF 쪽 지도. 이 지도는 표준 전사본 판본 전용이며,\n')
        f.write('   지문이 다른 PDF(출판본 등)를 올리면 앱이 판본 주의 배너를 띄우고 쪽 찾기를 따로 시도한다. */\n')
        f.write('const PDF_SLOT_META = ' + json.dumps(slots, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('written', out, 'bytes', os.path.getsize(out))
    print('vol1 p01..p03', [map1['p01'], map1['p02'], map1['p03']], 'p30', map1['p30'])
    print('vol2 first/last', map2['v2a-1'], map2['v2i-4'])
    print('vol3 missing-interp', {k: map3[k] for k in ['qp04', 'qp12', 'qp17', 'qp18', 'qp21', 'qp22', 'qp23']})
    print('fps', {k: slots[k]['fp'] for k in slots})


if __name__ == '__main__':
    main()
