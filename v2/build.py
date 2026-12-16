#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 본편 빌드 — src/data·src/app 소스를 v2/index.html 한 파일로 묶는다.

사용: python3 v2/build.py
결과: v2/index.html  (GitHub Pages: /herb-study/v2/)
데이터는 v2/gen/build_data.py 가 만든 src/data/*.js 와 src/app/*.js 를 읽기만 한다.
"""
import os

BASE = os.path.dirname(os.path.abspath(__file__))
P    = os.path.join(BASE, 'src')

def read(*parts):
    with open(os.path.join(*parts), encoding='utf-8') as f:
        return f.read()

def safe(text):
    return text.replace('</script', '<\\/script')

DATA = [
    ('data/10_formulas.js', '처방 사전 218방'),
    ('data/20_herbs.js',    '본초 사전 191종'),
    ('data/50_book.js',     '《30처방으로 보는 한방병리》 1~3권 목차·보중익기탕 본문·카드·확인 문제'),
]
JS = [
    ('app/core.js',    '상태·라우터'),
    ('app/book.js',    '교재 화면 — 홈·커리큘럼·본문·확인 문제·복습'),
    ('app/cards.js',   '카드(쇼츠) 모드'),
    ('app/fml.js',     '처방 218·본초 191'),
    ('app/ui.js',      '시트·북마크'),
    ('app/sync.js',    '기록 동기화·JSON'),
    ('app/events.js',  '이벤트'),
]

data = '\n'.join('/* ---- %s (%s) ---- */\n%s' % (f, d, safe(read(P, f))) for f, d in DATA)
js   = '\n'.join('/* ---- %s (%s) ---- */\n%s' % (f, d, safe(read(P, f))) for f, d in JS)
css  = read(P, 'app', 'app.css') + '\n' + read(P, 'app', 'add.css') + '\n' + read(P, 'app', 'cards.css') + '\n' + read(P, 'app', 'book.css') + '\n' + read(P, 'app', 'tablet.css')

html = read(P, 'shell.html').replace('{{CSS}}', css).replace('{{DATA}}', data).replace('{{JS}}', js)
out = os.path.join(BASE, 'index.html')
with open(out, 'w', encoding='utf-8') as f:
    f.write(html)
print('written:', out, len(html), 'chars')
print('script tags:', html.count('<script>'), html.count('</script>'))
