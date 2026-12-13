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
    ('data/10_formulas.js', '처방 218방'),
    ('data/20_herbs.js',    '본초 191종'),
    ('data/30_lessons.js',  '예전 34스텝 줄글 본문(대체 렌더)'),
    ('data/30b_lesson_steps.js', '46스텝 232편 본문 블록(표·도식)'),
    ('data/40_drchoi.js',   '교수님 퀴즈 306'),
    ('data/30c_cards.js',   '7트랙 46스텝 카드 모드'),
    ('app/data.js',         '30처방 노트·5축·퀴즈 데이터'),
    ('app/quiz.js',         '케이스·카드'),
    ('app/content.js',      '증상·감별·반응'),
    ('app/curriculum.js',   '7트랙 46스텝 232편'),
    ('app/lectures.js',     '사례 강의 11강'),
]
JS = [
    ('app/core.js',    '상태·라우터'),
    ('app/rx.js',      '30처방 기둥'),
    ('app/fml.js',     '처방 218·본초 191'),
    ('app/train.js',   '훈련·복습·교수님 퀴즈'),
    ('app/yt.js',      '한의학강의 기둥'),
    ('app/cards.js',   '카드 모드 — 7트랙 46스텝'),
    ('app/home.js',    '홈'),
    ('app/sync.js',    '기록 동기화·JSON'),
    ('app/probe.js',   '실전 훈련'),
    ('app/events.js',  '이벤트'),
]

data = '\n'.join('/* ---- %s (%s) ---- */\n%s' % (f, d, safe(read(P, f))) for f, d in DATA)
js   = '\n'.join('/* ---- %s (%s) ---- */\n%s' % (f, d, safe(read(P, f))) for f, d in JS)
css  = read(P, 'app', 'app.css') + '\n' + read(P, 'app', 'add.css') + '\n' + read(P, 'app', 'cards.css') + '\n' + read(P, 'app', 'tablet.css')

html = read(P, 'shell.html').replace('{{CSS}}', css).replace('{{DATA}}', data).replace('{{JS}}', js)
out = os.path.join(BASE, 'index.html')
with open(out, 'w', encoding='utf-8') as f:
    f.write(html)
print('written:', out, len(html), 'chars')
print('script tags:', html.count('<script>'), html.count('</script>'))
