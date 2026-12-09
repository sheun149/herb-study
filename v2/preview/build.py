#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 홈 개편 시안 빌드 — src/ 데이터와 preview 소스를 한 파일로 묶는다.

사용: python3 v2/preview/build.py
결과: v2/preview/index.html  (GitHub Pages: /herb-study/v2/preview/)
데이터의 단일 출처는 ../src/*.js 이고, 이 빌드는 읽기만 한다.
"""
import os, sys

BASE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(os.path.dirname(BASE), '..', 'src')
P = os.path.join(BASE, 'src')

def read(*parts):
    with open(os.path.join(*parts), encoding='utf-8') as f:
        return f.read()

def safe(text):
    # 인라인 스크립트 안에서 </script> 로 조기 종료되지 않게
    return text.replace('</script', '<\\/script')

data_files = ['data.js', 'herbs.js', 'quiz.js', 'content.js', 'curriculum.js']
js_files = ['core.js', 'rx.js', 'train.js', 'yt.js', 'home.js', 'probe.js', 'events.js']
extra = ['lectures.js', 'lesson-m3.js']

data = '\n'.join('/* ---- %s ---- */\n%s' % (f, safe(read(SRC, f))) for f in data_files)
js = '\n'.join('/* ---- %s ---- */\n%s' % (f, safe(read(P, f))) for f in extra + js_files)

html = read(P, 'shell.html').replace('{{CSS}}', read(P, 'preview.css')).replace('{{DATA}}', data).replace('{{JS}}', js)
out = os.path.join(BASE, 'index.html')
with open(out, 'w', encoding='utf-8') as f:
    f.write(html)

print('written:', out, len(html), 'chars')
print('script tags:', html.count('<script>'), html.count('</script>'))
