#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 데이터 블록 ↔ 렌더러 전수 점검.

v2/index.html 을 file:// 로 열어 실제 렌더 함수(ycBlockHTML·bkBlocks·lsBlocks)로
모든 블록을 그려 보고 화면에 undefined / NaN / null 이 찍히는 블록을 찾는다.
카드(BOOK_CARDS·CARD_STEPS)와 본문(BOOK_LESSONS·LESSON_STEPS)을 모두 본다.
사용: python3 v2/audit_blocks.py
"""
import json, os, sys
os.environ['LD_LIBRARY_PATH'] = '/workspace/.libs:/workspace/.chromedeps/lib' + (':' + os.environ['LD_LIBRARY_PATH'] if os.environ.get('LD_LIBRARY_PATH') else '')
from playwright.sync_api import sync_playwright

EXE = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
ARGS = ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--single-process', '--no-zygote']
HTML = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), 'index.html'))

JS = r"""() => {
  const bad = /(undefined|NaN|>null<|\bnull\b)/;
  const report = { types: {}, bad: [], counts: {} };
  function scan(where, id, idx, html, src) {
    if (bad.test(html)) report.bad.push({where, id, idx, src: src.slice(0, 220), hit: html.slice(0, 400)});
  }
  function blocksIn(where, id, blocks, render) {
    (blocks || []).forEach((b, i) => {
      if (!b) { report.bad.push({where, id, idx: i, src: 'null block', hit: ''}); return; }
      report.types[where + ':' + b.t] = (report.types[where + ':' + b.t] || 0) + 1;
      let html = '';
      try { html = render(b); } catch (e) { report.bad.push({where, id, idx: i, src: 'THROW ' + b.t, hit: String(e)}); return; }
      scan(where, id, i, html, JSON.stringify(b));
    });
  }
  // ① 교재 카드 (cards.js · ycBlockHTML)
  Object.keys(BOOK_CARDS || {}).forEach(id => {
    report.counts['BOOK_CARDS:' + id] = (BOOK_CARDS[id] || []).length;
    (BOOK_CARDS[id] || []).forEach((c, ci) => {
      report.types['card:' + c.t] = (report.types['card:' + c.t] || 0) + 1;
      blocksIn('bookcard', id + '#' + (ci + 1) + ' ' + (c.h2 || ''), c.blocks, ycBlockHTML);
      // 카드 자체 렌더 (문제·빈칸·매칭 포함)
      try {
        const h = ycCardHTML(c, ci, (BOOK_CARDS[id] || []).length);
        scan('bookcard-full', id + '#' + (ci + 1) + ' ' + (c.h2 || ''), ci, h, JSON.stringify(c).slice(0, 220));
      } catch (e) { report.bad.push({where: 'bookcard-full', id: id + '#' + (ci + 1), idx: ci, src: 'THROW', hit: String(e)}); }
    });
  });
  // ② 교재 본문 (book.js · bkBlocks)
  Object.keys(BOOK_LESSONS || {}).forEach(id => {
    (BOOK_LESSONS[id].sections || []).forEach((s, si) => {
      blocksIn('booklesson', id + ' §' + (si + 1) + ' ' + s.t, s.blocks, b => bkBlocks([b]));
    });
  });
  // ③ 유튜브 카드 (cards.js)
  Object.keys(CARD_STEPS || {}).forEach(id => {
    report.counts['CARD_STEPS:' + id] = CARD_STEPS[id].length;
    (CARD_STEPS[id] || []).forEach((c, ci) => {
      report.types['ytcard:' + c.t] = (report.types['ytcard:' + c.t] || 0) + 1;
      blocksIn('ytcard', id + '#' + (ci + 1), c.blocks, ycBlockHTML);
      try {
        const h = ycCardHTML(c, ci, CARD_STEPS[id].length);
        scan('ytcard-full', id + '#' + (ci + 1) + ' ' + (c.h2 || ''), ci, h, JSON.stringify(c).slice(0, 220));
      } catch (e) { report.bad.push({where: 'ytcard-full', id: id + '#' + (ci + 1), idx: ci, src: 'THROW', hit: String(e)}); }
    });
  });
  // ④ 유튜브 본문 (yt.js · lsBlocks)
  Object.keys(LESSON_STEPS || {}).forEach(id => {
    blocksIn('ytlesson', id, (LESSON_STEPS[id].blocks || []), b => lsBlocks([b]));
  });
  return report;
}"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE, args=ARGS)
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR')
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    pg.goto(HTML, wait_until='load'); pg.wait_for_timeout(1200)
    rep = pg.evaluate(JS)
    b.close()

print('page/console errors:', len(errs))
for e in errs[:10]:
    print('  ', e)
print()
print('── 데이터 개수 ──')
for k, v in sorted(rep['counts'].items()):
    if k.startswith('BOOK_CARDS') or k in ('CARD_STEPS:b0-1',):
        print('  ', k, v)
print('  CARD_STEPS steps:', len([k for k in rep['counts'] if k.startswith('CARD_STEPS')]))
print('  BOOK_LESSONS lessons:', len([k for k in rep['types'] if k.startswith('booklesson')]) and 'see below')
print()
print('── 블록 타입별 개수 ──')
for k, v in sorted(rep['types'].items()):
    print('  %-28s %d' % (k, v))
print()
print('── undefined/NaN/null 발견: %d 건 ──' % len(rep['bad']))
for x in rep['bad'][:40]:
    print('  [%s] %s · block%s' % (x['where'], x['id'], x['idx']))
    print('      src:', x['src'][:160].replace('\n', ' '))
    print('      hit:', x['hit'][:220].replace('\n', ' '))
sys.exit(1 if (rep['bad'] or errs) else 0)
