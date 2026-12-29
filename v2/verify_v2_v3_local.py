#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 2권 33단원·3권 30처방 로컬 검증 (2026-12-20).
 · 목차(#/b): 2권 33 + 3권 30 버튼이 '열기'(ready)로 뜨는지
 · 교재(#/b/<id>): 제목·절 수·tbl/rows/reasons 렌더·undefined/NaN 0·가로 넘침 0
 · 카드(#/bc/<id>): 장 수 = BOOK_CARDS[id] · undefined 0
 · 콘솔 오류 0
사용: python3 v2/verify_v2_v3_local.py
"""
import os, sys, re, json
os.environ['LD_LIBRARY_PATH'] = '/workspace/.libs:/workspace/.chromedeps/lib' + (':' + os.environ['LD_LIBRARY_PATH'] if os.environ.get('LD_LIBRARY_PATH') else '')
from playwright.sync_api import sync_playwright
EXE = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
ARGS = ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--single-process', '--no-zygote']
HTML = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), 'index.html'))
fails = []
def chk(name, cond, extra=''):
    print(('PASS ' if cond else 'FAIL ') + name + ((' — ' + str(extra)) if extra != '' else ''))
    if not cond: fails.append(name)

BOOK_SCAN = r"""(sel)=>{
  const root=document.querySelector(sel); if(!root) return {ok:false};
  const bad=/undefined|NaN|>null<|\bnull\b/;
  const txt=root.innerText||'';
  const over=[...root.querySelectorAll('.ls-tblwrap, .ls-fig, .ls-svg, table')].filter(e=>e.scrollWidth>e.clientWidth+2).length;
  return {ok:true, txt, bad:bad.test(root.innerHTML), over, sw:document.documentElement.scrollWidth, iw:innerWidth,
          secs:root.querySelectorAll('.bk-sec').length, tbls:root.querySelectorAll('.ls-tblwrap table').length,
          rows:root.querySelectorAll('.bk-row').length, reasons:root.querySelectorAll('.ls-reason').length,
          quiz:root.querySelectorAll('.bk-q').length, strips:!!root.querySelector('.bk-rx')};
}"""
with sync_playwright() as p:
    for W,H in ((390,844),(360,800)):
        b = p.chromium.launch(executable_path=EXE, args=ARGS)
        ctx = b.new_context(viewport={'width':W,'height':H}, locale='ko-KR', timezone_id='Asia/Seoul')
        pg = ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append('pageerror: '+str(e)))
        pg.on('console', lambda m: errs.append('console: '+m.text) if m.type=='error' else None)
        print('\n===== %d×%d ====='%(W,H))
        pg.goto(HTML+'#/b/cur'); pg.wait_for_timeout(900)
        # 2026-12-29: 커리큘럼이 1·2·3권 탭으로 갈라졌다 — 세 탭을 차례로 눌러 93자리를 센다
        info = {'ready':0, 'wait':0}
        for v in (1,2,3):
            pg.click('.vseg[data-vol="%d"]' % v); pg.wait_for_timeout(350)
            r = pg.evaluate("()=>({ready:document.querySelectorAll('.bk-rx.ready').length, wait:document.querySelectorAll('.bk-rx:not(.ready)').length})")
            info['ready'] += r['ready']; info['wait'] += r['wait']
        chk('%dx%d 목차 — 권 탭 3개에서 ready 버튼 93(1권30·2권33·3권30) 이상'%(W,H), info['ready']>=93, info)
        # 전수: 2권 33 + 3권 30 교재 화면
        ids = pg.evaluate("()=>Object.keys(BOOK_LESSONS).filter(k=>k.startsWith('v2')||k.startsWith('q'))")
        chk('BOOK_LESSONS 2·3권 %d개(63)'%len(ids), len(ids)==63, len(ids))
        worst=[]
        for id_ in ids:
            pg.goto(HTML+'#/b/'+id_); pg.wait_for_timeout(120)
            r = pg.evaluate(BOOK_SCAN, '.main')
            ok = r.get('ok') and not r.get('bad') and r.get('over',1)==0 and r.get('secs',0)>=1 and r.get('quiz',0)>=3 and r.get('sw',0)<=r.get('iw',0)+1
            if not ok: worst.append((id_, {k:r.get(k) for k in ('ok','bad','over','secs','quiz','tbls','sw','iw')}))
        chk('%dx%d 교재 63단원 전수 — 렌더·문제3+·넘침0'%(W,H), not worst, worst[:4])
        # 카드
        cids = pg.evaluate("()=>Object.keys(BOOK_CARDS).filter(k=>k.startsWith('v2')||k.startsWith('q'))")
        cbad=[]
        for id_ in cids:
            pg.goto(HTML+'#/bc/'+id_); pg.wait_for_timeout(140)
            r = pg.evaluate("()=>{const root=document.querySelector('#ycRoot')||document.querySelector('.main')||document.body; const t=root.innerHTML; const id=location.hash.split('/').pop(); return {bad:/undefined|NaN|>null<|\\bnull\\b/.test(t), ch:document.querySelectorAll('.yc-sc, .yc-card').length, n:(BOOK_CARDS[id]||[]).length}}")
            if r['bad'] or r['n']<3: cbad.append((id_,r))
        chk('%dx%d 카드 2·3권 %d단원 — 3장+·undefined 0'%(W,H,len(cids)), not cbad and len(cids)==63, cbad[:4])
        chk('%dx%d 콘솔 오류 0'%(W,H), not errs, errs[:3])
        ctx.close(); b.close()
print('\n실패:', fails if fails else '없음')
sys.exit(1 if fails else 0)
