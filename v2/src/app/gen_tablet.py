#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""tablet.css 생성기 — 아이패드/태블릿(min-width:768px) 전용 글씨 상향 블록을 만든다.

app.css · add.css 의 모든 `font-size: Npx` 선언을 그대로 읽어, 같은 값끼리 선택자를
묶은 뒤 한 단계(×1.1667, 15px → 17.5px) 키운 규칙을 @media (min-width:768px) 안에만 낸다.
모바일(390px) 화면은 이 블록을 아예 읽지 않으므로 1px도 달라지지 않는다.

사용: python3 v2/src/app/gen_tablet.py   (app.css·add.css 의 font-size를 고친 뒤 다시 돌린다)
결과: v2/src/app/tablet.css  — 이 파일은 손으로 고치지 말고 상단 '수동 보정' 구역만 고친다.
"""
import os
import re

BASE = os.path.dirname(os.path.abspath(__file__))
SCALE = 1.1667


def scaled(px):
    v = px * SCALE
    # 0.5px 단위로 반올림
    return round(v * 2) / 2


def parse_rules(text):
    """(at-rule prefix, selector, body) 목록. 중첩 @media/@supports 안쪽도 편다."""
    out = []
    i = 0
    n = len(text)
    while i < n:
        j = text.find('{', i)
        if j < 0:
            break
        sel = text[i:j].strip()
        depth, k = 1, j + 1
        while k < n and depth:
            if text[k] == '{':
                depth += 1
            elif text[k] == '}':
                depth -= 1
            k += 1
        body = text[j + 1:k - 1]
        if sel.startswith('@media') or sel.startswith('@supports'):
            for _a2, s, b in parse_rules(body):
                out.append((sel + '  ', s, b))
        elif sel.startswith('@'):
            pass
        else:
            out.append(('', sel, body))
        i = k
    return out


def main():
    css = ''
    for f in ('app.css', 'add.css'):
        with open(os.path.join(BASE, f), encoding='utf-8') as fh:
            css += '\n' + fh.read()
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)

    groups = {}   # size(px) -> [selector, ...]
    for _at, sel, body in parse_rules(css):
        m = re.search(r'(?:^|[;{])\s*font-size\s*:\s*([0-9.]+)px\s*(!important)?\s*[;}]', body + '}')
        if not m:
            continue
        size = float(m.group(1))
        groups.setdefault(size, [])
        if sel not in groups[size]:
            groups[size].append(sel)

    lines = []
    lines.append('/* ===== 아이패드·태블릿(min-width:768px) 전용 — 글씨·레이아웃 =====')
    lines.append('   ※ 아래 "수동 보정" 구역만 손으로 고친다. 그 아래 생성 구역은')
    lines.append('      gen_tablet.py 가 app.css·add.css 의 font-size 를 읽어 자동으로 만든다.')
    lines.append('      (모바일 390px 화면은 이 미디어쿼리를 읽지 않으므로 영향 없음) */')
    lines.append('')
    lines.append('@media (min-width:768px){')
    lines.append('  /* ---------- 수동 보정: 판 폭·여백 ---------- */')
    lines.append('  /* 480px(폰)에 묶인 본문을 태블릿에서 720px 한 단으로 — 좌우 여백 균형 */')
    lines.append('  .app{max-width:720px}')
    lines.append('  .nav{max-width:720px}')
    lines.append('  .main{padding:18px 26px 14px}')
    lines.append('  .topbar-in{height:60px;padding:0 14px}')
    lines.append('  /* 상단바·탭바 겹침 정리 — 760px 규칙의 남은 top:40px 을 되돌리고,' )
    lines.append('     탭바가 상단바 바로 아래(60+1px)에 붙어 본문을 가리지 않게 한다 */')
    lines.append('  .topbar{top:0}')
    lines.append('  .tabbar{top:61px}')
    lines.append('  .nav a{gap:2px}')
    lines.append('  .nav a .nicon{width:25px;height:25px}')
    lines.append('  .nav a .nicon svg{width:25px;height:25px}')
    lines.append('  /* 긴 글 읽기 — 줄간격 1.7 */')
    lines.append('  p.ls-p,.ls-quote p,.lec-block p,.f-sec p,.f-sec > p,.points li,.dotlist li,')
    lines.append('  .ls-ana p,.ls-note p,.memo,.matrix-one{line-height:1.7}')
    lines.append('  body{line-height:1.55}')
    lines.append('  /* 라벨 폭·도식 박스도 글씨에 맞춰 조금 넓힌다 */')
    lines.append('  .ls-tile-a{flex-basis:118px;width:118px;line-height:1.45}')
    lines.append('  .ls-fig{padding:13px 13px 11px}')
    lines.append('  .ls-map,.ls-duo,.ls-grid,.ls-cols{gap:10px}')
    lines.append('  .ls-tbl td,.ls-tbl th{padding-top:11px;padding-bottom:11px}')
    lines.append('  .sheet{max-width:720px;padding:10px 22px 26px}')
    lines.append('')
    lines.append('  /* ---------- 생성 구역: 글씨 한 단계(×1.17) ---------- */')
    for size in sorted(groups):
        new = scaled(size)
        sels = groups[size]
        if not sels:
            continue
        body = ','.join(sels)
        lines.append('  %s{font-size:%gpx}' % (body, new))
    lines.append('}')
    lines.append('')

    out = os.path.join(BASE, 'tablet.css')
    with open(out, 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(lines))
    print('written:', out, os.path.getsize(out), 'bytes')
    print('sizes:', len(groups), sorted(groups))


if __name__ == '__main__':
    main()
