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
    ('data/50_book.js',     '교재 메타·1~3권 목차·단계 색인 (+ p01 확인문제·카드)'),
    ('data/55_v1_svg.js',  '1권 옛 확인문제·카드가 쓰는 도식 상수 14개'),
    ('data/60_v1.js',       '1권 한약의 경험 30처방 — 최종 교정본 · 치험례 · 활용사례 (그림 121장)'),
    ('data/70_v2.js',       '2권 기초한방병리 33단원 — 최종 교정본 (도판·삽화 22장)'),
    ('data/80_v3.js',       '3권 처방해설 30처방 — 최종 교정본 (처방 도표 30장)'),
    ('data/85_extra.js',    '책 앞부분·3권 도표 6~8·2권 처방색인·처방색인 (도판 3장)'),
    ('app/curriculum.js',   '7트랙 46스텝 232편'),
    ('app/pdfmap.js',        '교재 PDF 판본 지도 — 최종 출판본 4종(773·356·134·306쪽) 원서 쪽 → PDF 쪽'),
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
    ('app/search.js',  '전체 통합 검색 — 교재·카드·본초·처방·강의'),
    ('app/pdf.js',     '교재 PDF 뷰어 — IndexedDB · 형광펜·펜·핀 메모 · pdf-lib 내보내기'),
    ('app/events.js',  '이벤트'),
]

data = '\n'.join('/* ---- %s (%s) ---- */\n%s' % (f, d, safe(read(P, f))) for f, d in DATA)
js   = '\n'.join('/* ---- %s (%s) ---- */\n%s' % (f, d, safe(read(P, f))) for f, d in JS)
css  = read(P, 'app', 'app.css') + '\n' + read(P, 'app', 'add.css') + '\n' + read(P, 'app', 'cards.css') + '\n' + read(P, 'app', 'book.css') + '\n' + read(P, 'app', 'study.css') + '\n' + read(P, 'app', 'tablet.css') + '\n' + read(P, 'app', 'search.css') + '\n' + read(P, 'app', 'pdf.css')

html = read(P, 'shell.html').replace('{{CSS}}', css).replace('{{DATA}}', data).replace('{{JS}}', js)
out = os.path.join(BASE, 'index.html')
with open(out, 'w', encoding='utf-8') as f:
    f.write(html)
print('written:', out, len(html), 'chars')
print('script tags:', html.count('<script>'), html.count('</script>'))
