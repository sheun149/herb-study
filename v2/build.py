#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 본편 빌드 — src/data·src/app 소스를 v2/index.html 한 파일로 묶는다.

두 공부방 공존판(2026-12-17):
  ① 30처방으로 보는 한방병리 — 교재판(50_book.js·book.js·book.css, 52d5b6b)
  ② 한의학 강의 — 유튜브 232편·7트랙(30b_lesson_steps·30c_cards·40_drchoi·curriculum.js·yt.js, 718c981 그대로)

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
    ('data/50_book.js',     '《30처방으로 보는 한방병리》 1~3권 목차·보중익기탕 본문·카드·확인 문제'),
    ('data/52_book_p02.js', '1권 2강 대화중음 — 본문·치험례·활용사례·카드'),
    ('data/53_book_p03.js', '1권 3강 평위산 — 본문·치험례·활용사례·카드'),
    ('data/54_book_p04.js', '1권 4강 소승기탕 — 본문·치험례·활용사례·카드'),
    ('data/55_book_p05.js', '1권 5강 계지탕 — 본문·치험례·활용사례·카드'),
    ('data/56_book_p06.js', '1권 6강 부자이중탕 — 본문·치험례·활용사례·카드'),
    ('data/57_book_p07.js', '1권 7강 백호탕 — 본문·치험례·활용사례·카드'),
    ('data/58_book_p08.js', '1권 8강 황련해독탕 — 본문·치험례·활용사례·카드'),
    ('data/59_book_p09.js', '1권 9강 소시호탕 — 본문·치험례·활용사례·카드'),
    ('data/60_book_p10.js', '1권 10강 사물탕 — 본문·치험례·활용사례·카드'),
    ('data/61_book_p11.js', '1권 11강 오령산'),
    ('data/62_book_p12.js', '1권 12강 이진탕'),
    ('data/63_book_p13.js', '1권 13강 청아환'),
    ('data/64_book_p14.js', '1권 14강 귀비탕'),
    ('data/65_book_p15.js', '1권 15강 귀기탕'),
    ('data/66_book_p16.js', '1권 16강 서각지황탕'),
    ('data/67_book_p17.js', '1권 17강 용석산'),
    ('data/68_book_p18.js', '1권 18강 사위탕'),
    ('data/69_book_p19.js', '1권 19강 소풍탕'),
    ('data/70_book_p20.js', '1권 20강 소건중탕'),
    ('data/71_book_p21.js', '1권 21강 향소산'),
    ('data/72_book_p22.js', '1권 22강 승마갈근탕'),
    ('data/73_book_p23.js', '1권 23강 인삼패독산'),
    ('data/74_book_p24.js', '1권 24강 마황탕'),
    ('data/75_book_p25.js', '1권 25강 사군자탕'),
    ('data/76_book_p26.js', '1권 26강 육미지황원'),
    ('data/77_book_p27.js', '1권 27강 육화탕'),
    ('data/78_book_p28.js', '1권 28강 태음조위탕'),
    ('data/79_book_p29.js', '1권 29강 탁리소독음'),
    ('data/80_book_p30.js', '1권 30강 당귀수산'),
    ('data/81_book_v2.js',  '2권 기초한방병리 33단원 — 본문·확인 문제·카드'),
    ('data/90_book_v3.js',  '3권 처방해설 30처방 — 본문·확인 문제·카드'),
    ('app/curriculum.js',   '7트랙 46스텝 232편'),
]
JS = [
    ('app/core.js',    '상태·라우터'),
    ('app/study.js',   '회독 · 공부 기록 — S.log · 기록 탭 · 오늘 요약 띠'),
    ('app/book.js',    '교재 화면 — 30처방으로 보는 한방병리'),
    ('app/fml.js',     '처방 218·본초 191'),
    ('app/ui.js',      '시트·북마크'),
    ('app/yt.js',      '한의학강의 기둥'),
    ('app/yt-train.js','한의학강의 실전훈련·약징 퀴즈·교수님 퀴즈'),
    ('app/probe.js',   '확인 문제 통과제·카운터·레고·한 줄 설명'),
    ('app/cards.js',   '카드 모드 — 교재 카드 + 유튜브 46스텝 카드'),
    ('app/home.js',    '홈 — 두 공부방'),
    ('app/sync.js',    '기록 동기화·JSON'),
    ('app/events.js',  '이벤트'),
]

data = '\n'.join('/* ---- %s (%s) ---- */\n%s' % (f, d, safe(read(P, f))) for f, d in DATA)
js   = '\n'.join('/* ---- %s (%s) ---- */\n%s' % (f, d, safe(read(P, f))) for f, d in JS)
css  = read(P, 'app', 'app.css') + '\n' + read(P, 'app', 'add.css') + '\n' + read(P, 'app', 'cards.css') + '\n' + read(P, 'app', 'book.css') + '\n' + read(P, 'app', 'study.css') + '\n' + read(P, 'app', 'tablet.css')

html = read(P, 'shell.html').replace('{{CSS}}', css).replace('{{DATA}}', data).replace('{{JS}}', js)
out = os.path.join(BASE, 'index.html')
with open(out, 'w', encoding='utf-8') as f:
    f.write(html)
print('written:', out, len(html), 'chars')
print('script tags:', html.count('<script>'), html.count('</script>'))
