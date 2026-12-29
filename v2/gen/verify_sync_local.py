#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 전면 동기화 — Playwright 390×844 모바일 로컬 검증 (2026-12-30)

확인 항목
  ① 콘솔 오류 0 · 페이지 오류 0
  ② 세로 화면(390×844)에서 문서 가로 넘침 0px — 홈·목차 3탭·대표 단원 전수
  ③ 1·2·3권 목차 탭 열기 — 1권 30 · 2권 33 · 3권 30 모두 '열기' 상태
  ④ 1권 01 보중익기탕 — 만화 4컷 + 기전 도표, 치험례 5건, 활용사례 93건
  ⑤ 2권 p.33 3원 모식도(v2c-1) 이미지 실제 로드 · p.48·p.49 표(30행)
  ⑥ 3권 p.18·19 표(30행) · 3권 처방 도표(rx-01 … rx-30)
  ⑦ '항약집성방' 오타 0건 — '향약집성방'만 남았는지 데이터·화면 전수 확인
  ⑧ PDF 쪽 이동 정보 — pdfmap.js 가 최종 출판본 4종(page-map.json)과 일치,
     표준 PDF를 올린 상태에서 pvOrigLabel 표시가 맞는지
  ⑨ 97단원(1권 30 · 2권 33 · 3권 30 · 부록 4) 전수 렌더 — undefined/NaN 0, 가로 넘침 0
  ⑩ 그림 176장 전부 파일 존재·참조 일치

사용: python3 gen/verify_sync_local.py   (APP 루트가 herb-study-v2-synced)
"""
import os, sys, re, json, threading, socketserver, http.server, functools

os.environ['LD_LIBRARY_PATH'] = '/workspace/.chromelibs' + (':' + os.environ['LD_LIBRARY_PATH'] if os.environ.get('LD_LIBRARY_PATH') else '')
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
ROOT = '/workspace/work/hanbang-final'
PDFOUT = os.path.join(ROOT, 'pdf-out')
SHOTS = os.path.join(ROOT, 'v2-sync-shots')
os.makedirs(SHOTS, exist_ok=True)

fails = []


def chk(name, cond, extra=''):
    print(('PASS ' if cond else 'FAIL ') + name + ((' — ' + str(extra)) if extra != '' else ''))
    if not cond:
        fails.append(name)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=APP))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, 'http://127.0.0.1:%d/index.html' % srv.server_address[1]


OVER_SCAN = r"""() => ({
  sw: document.documentElement.scrollWidth, iw: innerWidth,
  bodySw: document.body.scrollWidth,
  badOver: [...document.querySelectorAll('body *')].filter(e=>{
    if (e.closest('.ls-tblwrap, .pv-body, .pv-pagewrap, .pv-tools, [class*=scroll], [class*=strip]')) return false;
    const r=e.getBoundingClientRect(); return r.width>0 && (r.right > innerWidth+1 || r.left < -1) && getComputedStyle(e).position!=='fixed';
  }).slice(0,5).map(e=>e.className||e.tagName)
})"""

BOOK_SCAN = r"""(id) => {
  const root = document.querySelector('.main') || document.body;
  const html = root.innerHTML || '';
  const L = BOOK_LESSONS[id] || null;
  return {
    txt: root.innerText || '',
    bad: /undefined|NaN|>null<|\bnull\b/.test(html),
    sw: document.documentElement.scrollWidth, iw: innerWidth,
    secs: root.querySelectorAll('.bk-sec').length,
    imgs: [...root.querySelectorAll('img.ls-img')].map(i=>[i.getAttribute('src'), i.naturalWidth, i.complete]),
    tbls: [...root.querySelectorAll('.ls-tblwrap table')].map(t=>({rows:t.tBodies[0]?t.tBodies[0].rows.length:0, cols:t.tHead?t.tHead.rows[0].cells.length:0})),
    quiz: root.querySelectorAll('.bk-q').length,
    cases: root.querySelectorAll('.bk-case').length,
    use: root.querySelectorAll('.bk-use').length,
    hasLesson: !!L,
    nsec: L ? L.sections.length : 0
  };
}"""


LOAD_ALL = """async () => {
  const h = document.body.scrollHeight;
  for (let y = 0; y <= h; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 24)); }
  window.scrollTo(0, 0);
  await Promise.all([...document.images].map(im => im.complete ? null : new Promise(r => { im.onload = im.onerror = r; setTimeout(r, 1500); })));
  return true;
}"""


def load_all(pg):
    try:
        pg.evaluate(LOAD_ALL)
    except Exception:
        pass
    pg.wait_for_timeout(350)


def main():
    srv, BASE = serve()
    page_map = json.loads(open(os.path.join(PDFOUT, 'page-map.json'), encoding='utf-8').read())
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', timezone_id='Asia/Seoul',
                            device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        netfail = []
        pg.on('response', lambda r: netfail.append((r.status, r.url)) if r.status >= 400 else None)
        pg.on('requestfailed', lambda r: netfail.append(('REQFAIL', r.url)))

        # ---- 0) 홈
        pg.goto(BASE + '#/home' if False else BASE)
        pg.wait_for_timeout(1200)
        r = pg.evaluate(OVER_SCAN)
        chk('홈 — 가로 넘침 0px', r['sw'] <= r['iw'], (r['sw'], r['iw'], r['badOver']))

        # ---- 1) 목차 3탭 — 단계 수
        pg.goto(BASE + '#/b/cur')
        pg.wait_for_timeout(700)
        counts = {}
        for v in (1, 2, 3):
            pg.click('.vseg[data-vol="%d"]' % v)
            pg.wait_for_timeout(300)
            rr = pg.evaluate("()=>({ready:document.querySelectorAll('.bk-rx.ready').length, wait:document.querySelectorAll('.bk-rx:not(.ready)').length, sw:document.documentElement.scrollWidth, iw:innerWidth})")
            counts[v] = rr
            chk('목차 %d권 탭 — ready %d · 가로 넘침 0' % (v, rr['ready']), rr['sw'] <= rr['iw'], rr)
        chk('목차 1권 30처방 열기', counts[1]['ready'] >= 30 and counts[1]['wait'] == 0, counts[1])
        chk('목차 2권 33단원 열기', counts[2]['ready'] >= 33 and counts[2]['wait'] == 0, counts[2])
        chk('목차 3권 30처방 열기', counts[3]['ready'] >= 30 and counts[3]['wait'] == 0, counts[3])
        pg.click('.vseg[data-vol="1"]'); pg.wait_for_timeout(300)
        pg.screenshot(path=os.path.join(SHOTS, '01-curriculum-v1.png'))

        # ---- 2) 01 보중익기탕
        pg.goto(BASE + '#/b/p01')
        pg.wait_for_timeout(900)
        r = pg.evaluate(BOOK_SCAN, 'p01')
        chk('01 보중익기탕 — 단원 열림 · 섹션 11', r['hasLesson'] and r['secs'] == 11, (r['secs'], r['nsec']))
        chk('01 — 만화 4컷 + 기전 도표(5장) 로드', len(r['imgs']) == 5 and all(w > 0 for _, w, _ in r['imgs']), r['imgs'])
        chk('01 — 치험례 5건 접힘 카드', r['cases'] == 5, r['cases'])
        chk('01 — 활용사례 묶음', r['use'] >= 14, r['use'])
        chk('01 — 가로 넘침 0', r['sw'] <= r['iw'], (r['sw'], r['iw']))
        chk('01 — undefined/NaN 0', not r['bad'], r['bad'])
        pg.screenshot(path=os.path.join(SHOTS, '02-p01-bojung-top.png'))
        pg.evaluate("()=>window.scrollTo(0, 1400)")
        pg.wait_for_timeout(250)
        pg.screenshot(path=os.path.join(SHOTS, '03-p01-bojung-comic.png'))

        # ---- 3) 2권 p.33 3원 모식도 · p.48·49 표
        pg.goto(BASE + '#/b/v2c-1')
        pg.wait_for_timeout(800)
        load_all(pg)
        r = pg.evaluate(BOOK_SCAN, 'v2c-1')
        p33 = [x for x in r['imgs'] if 'v2-p33-physiology' in (x[0] or '')]
        chk('2권 p.33 3원 모식도 — v2c-1 안에 로드됨', len(p33) == 1 and p33[0][1] > 0, p33 or r['imgs'])
        chk('2권 v2c-1 — 가로 넘침 0 · undefined 0', r['sw'] <= r['iw'] and not r['bad'], (r['sw'], r['iw'], r['bad']))
        pg.screenshot(path=os.path.join(SHOTS, '04-v2-p33-physiology.png'))

        for lid, cols in (('v2d-4', 6), ('v2d-5', 7)):
            pg.goto(BASE + '#/b/' + lid)
            pg.wait_for_timeout(700)
            r = pg.evaluate(BOOK_SCAN, lid)
            tb = r['tbls'][0] if r['tbls'] else None
            ok = bool(tb) and tb['rows'] == 30 and tb['cols'] == cols
            chk('2권 %s 표 — 30행×%d열%s' % (lid, cols, ' · 도판 로드' if lid == 'v2d-4' else ''), ok and r['sw'] <= r['iw'],
                (tb, r['sw'], r['iw'], [x[1] for x in r['imgs']]))
            if lid == 'v2d-4':
                pg.screenshot(path=os.path.join(SHOTS, '05-v2-p48-table.png'))
        # p.48 표가 wide 스크롤 컨테이너 안에 있는지
        pg.goto(BASE + '#/b/v2d-4')
        pg.wait_for_timeout(500)
        wide = pg.evaluate("()=>{const w=document.querySelector('.ls-tblwrap.wide'); if(!w) return null; return {sw:w.scrollWidth, cw:w.clientWidth, docOver:document.documentElement.scrollWidth<=innerWidth}}")
        chk('2권 p.48 넓은 표 — 내부 가로 스크롤 · 문서 넘침 0', bool(wide) and wide['docOver'], wide)

        # ---- 4) 3권 p.18·19 표 · 도표 6~8 · 처방 도표
        pg.goto(BASE + '#/b/x-v3intro')
        pg.wait_for_timeout(800)
        load_all(pg)
        r = pg.evaluate(BOOK_SCAN, 'x-v3intro')
        chk('3권 도표 6~8 — 이미지 3장 로드', len(r['imgs']) == 3 and all(w > 0 for _, w, _ in r['imgs']), r['imgs'])
        chk('3권 p.18·19 표 — 30행×6열 · 30행×7열', len(r['tbls']) >= 4 and any(t == {'rows': 30, 'cols': 6} for t in r['tbls']) and any(t == {'rows': 30, 'cols': 7} for t in r['tbls']), r['tbls'])
        chk('3권 도표 6~8 — 가로 넘침 0', r['sw'] <= r['iw'], (r['sw'], r['iw']))
        pg.screenshot(path=os.path.join(SHOTS, '06-v3-p18-p19-tables.png'))

        pg.goto(BASE + '#/b/qp01')
        pg.wait_for_timeout(900)
        load_all(pg)
        r = pg.evaluate(BOOK_SCAN, 'qp01')
        rx = [x for x in r['imgs'] if 'rx-01' in (x[0] or '')]
        chk('3권 보중익기탕 — 처방 도표 rx-01 로드', len(rx) == 1 and rx[0][1] > 0, rx or r['imgs'])
        chk('3권 qp01 — 가로 넘침 0 · undefined 0', r['sw'] <= r['iw'] and not r['bad'], (r['sw'], r['iw'], r['bad']))
        chk('3권 qp01 — 표 블록', len(r['tbls']) >= 4, len(r['tbls']))
        pg.screenshot(path=os.path.join(SHOTS, '07-v3-qp01-rx-diagram.png'))

        # ---- 5) 향약집성방 오타 0 — 데이터 문자열 전수
        pg.goto(BASE + '#/b/qp01')
        pg.wait_for_timeout(500)
        ty = pg.evaluate(r"""()=>{
          const html = document.documentElement.innerHTML;
          const cnt = s => (html.split(s).length - 1);
          const all = Object.values(BOOK_LESSONS).map(l => JSON.stringify(l)).join('\n');
          return { bad1: cnt('항약집성방'), bad2: cnt('항악집성방'), good: cnt('향약집성방'),
                   dataBad: (all.split('항약집성방').length-1)+(all.split('항악집성방').length-1),
                   dataGood: (all.split('향약집성방').length-1) };
        }""")
        chk("'항약집성방' 오타 0 · '향약집성방' 표기 정상", ty['bad1'] == 0 and ty['bad2'] == 0 and ty['dataBad'] == 0 and ty['good'] > 0, ty)

        # ---- 6) PDF 쪽 이동 정보
        pm_check = pg.evaluate(r"""()=>{
          const M = PDF_SLOT_META;
          return { pages: Object.fromEntries(Object.entries(M).map(([k,v])=>[k, v.pages])),
                   fps: Object.fromEntries(Object.entries(M).map(([k,v])=>[k, v.fp])),
                   p01: M.vol1.map.p01, p30: M.vol1.map.p30,
                   fullp01: M.full.map.p01, fullqp01: M.full.map.qp01,
                   qp01: M.vol3.map.qp01, qp30: M.vol3.map.qp30,
                   v2c1: M.vol2.map['v2c-1'], v2i4: M.vol2.map['v2i-4'],
                   fullv2a1: M.full.map['v2a-1'], fullv2i4: M.full.map['v2i-4'],
                   nKeys: {full: Object.keys(M.full.map).length, vol1: Object.keys(M.vol1.map).length, vol2: Object.keys(M.vol2.map).length, vol3: Object.keys(M.vol3.map).length} };
        }""")
        exp_pages = {k: page_map['books'][k]['pages'] for k in ('all', 'v1', 'v2', 'v3')}
        chk('PDF 지도 — 쪽수 773·356·134·306', pm_check['pages'] == {'full': exp_pages['all'], 'vol1': exp_pages['v1'], 'vol2': exp_pages['v2'], 'vol3': exp_pages['v3']}, pm_check['pages'])
        chk('PDF 지도 — 판본 지문 fp 4종 일치', pm_check['fps'] == {'full': page_map['books']['all']['fp'], 'vol1': page_map['books']['v1']['fp'], 'vol2': page_map['books']['v2']['fp'], 'vol3': page_map['books']['v3']['fp']}, pm_check['fps'])
        p1 = page_map['vol1']['prescriptions']
        p3 = page_map['vol3']['prescriptions']
        ok1 = pm_check['p01'] == [p1[0]['page'], p1[0]['end']] and pm_check['p30'] == [p1[-1]['page'], p1[-1]['end']] and pm_check['fullp01'] == [p1[0]['all_page'], p1[0]['all_end']]
        ok3 = pm_check['qp01'] == [p3[0]['page'], p3[0]['end']] and pm_check['qp30'] == [p3[-1]['page'], p3[-1]['end']] and pm_check['fullqp01'] == [p3[0]['all_page'], p3[0]['all_end']]
        chk('PDF 지도 — 1권 p01·p30 · 합본 p01 쪽 일치', ok1, (pm_check['p01'], pm_check['p30'], pm_check['fullp01']))
        chk('PDF 지도 — 3권 qp01·qp30 · 합본 qp01 쪽 일치', ok3, (pm_check['qp01'], pm_check['qp30'], pm_check['fullqp01']))
        chk('PDF 지도 — 단원 93+3키 전부(A) 30·33·30 · 합본 93)', pm_check['nKeys']['full'] == 93 and pm_check['nKeys']['vol1'] == 30 and pm_check['nKeys']['vol2'] == 33 and pm_check['nKeys']['vol3'] == 30, pm_check['nKeys'])
        # 표준 PDF 메타를 심은 상태에서 pvOrigLabel 계산
        lbl = pg.evaluate(r"""()=>{
          const S0 = S.pdf.doc || {};
          const out = {};
          try {
            S.pdf.docs = S.pdf.docs || {};
            S.pdf.docs.vol1 = { name:'1권_30처방으로-보는-한방병리.pdf', size: PDF_SLOT_META.vol1.size, fp: PDF_SLOT_META.vol1.fp, pages: PDF_SLOT_META.vol1.pages, at: new Date().toISOString() };
            out.mapVol1p01 = pvMapFor('vol1','p01');
            out.label = pvOrigLabel(bookStepById('p01'), 21, 'vol1');
            out.label30 = pvOrigLabel(bookStepById('p30'), 333, 'vol1');
            S.pdf.docs.vol3 = { name:'3권_30처방으로-보는-한방병리.pdf', size: PDF_SLOT_META.vol3.size, fp: PDF_SLOT_META.vol3.fp, pages: PDF_SLOT_META.vol3.pages, at: new Date().toISOString() };
            out.mapVol3qp01 = pvMapFor('vol3','qp01');
            out.label3 = pvOrigLabel(bookStepById('qp01'), 27, 'vol3');
            S.pdf.docs.vol2 = { name:'2권_30처방으로-보는-한방병리.pdf', size: PDF_SLOT_META.vol2.size, fp: PDF_SLOT_META.vol2.fp, pages: PDF_SLOT_META.vol2.pages, at: new Date().toISOString() };
            S.pdf.docs.full = { name:'합본_30처방으로-보는-한방병리(1-3권).pdf', size: PDF_SLOT_META.full.size, fp: PDF_SLOT_META.full.fp, pages: PDF_SLOT_META.full.pages, at: new Date().toISOString() };
            out.mapVol2v2c1 = pvMapFor('vol2','v2c-1');
            out.volRange3 = pvVolRange('full', 3);
            out.volRange1 = pvVolRange('full', 1);
          } catch(e) { out.err = String(e); }
          return out;
        }""")
        chk('PDF 쪽 이동 정보 — 표준 1·3권 PDF에서 원서 쪽/범위 표시', lbl.get('mapVol1p01') == pm_check['p01'] and lbl.get('mapVol3qp01') == pm_check['qp01'] and '원서 p.17' in (lbl.get('label') or '') and '원서 p.26' in (lbl.get('label3') or '') and lbl.get('volRange3') == page_map['all_vol_ranges']['vol3'], lbl)

        # ---- 7) 97단원 전수 렌더
        ids = pg.evaluate("()=>BOOK_STEPS.map(s=>s.id).concat(BOOK_EXTRA.map(s=>s.id))")
        chk('단원 수 93 + 부록 4 = 97', len(ids) == 97, len(ids))
        bad = []
        for sid in ids:
            pg.goto(BASE + '#/b/' + sid)
            pg.wait_for_timeout(90)
            r = pg.evaluate(BOOK_SCAN, sid)
            if (not r['hasLesson']) or r['bad'] or r['sw'] > r['iw'] + 1 or r['secs'] < 1:
                bad.append((sid, r['bad'], r['sw'], r['iw'], r['secs']))
        chk('97단원 전수 — 열림 · undefined 0 · 가로 넘침 0', not bad, bad[:6])

        # ---- 8) 카드 모드(옛 카드) — 1권·2·3권 몇 개 표본
        cb = []
        for sid in ['p01', 'p02', 'p11', 'v2a-1', 'qp01', 'qp30']:
            pg.goto(BASE + '#/bc/' + sid)
            pg.wait_for_timeout(200)
            rr = pg.evaluate("()=>({bad:/undefined|NaN|>null<|\\bnull\\b/.test((document.querySelector('#view')||document.body).innerHTML), n:(BOOK_CARDS[location.hash.split('/').pop()]||[]).length})")
            if rr['bad'] or rr['n'] < 3:
                cb.append((sid, rr))
        chk('카드 모드 표본 — undefined 0 · 3장+', not cb, cb)

        # ---- 9) 그림 176장 참조·파일 일치
        imgs = pg.evaluate(r"""()=>{
          const set = new Set();
          Object.values(BOOK_LESSONS).forEach(l => (l.sections||[]).forEach(s => (s.blocks||[]).forEach(b => {
            if (b.t === 'fig' && b.svg) { const m = /src="([^"]+)"/.exec(b.svg); if (m) set.add(m[1]); }
          })));
          return [...set].sort();
        }""")
        missing = [x for x in imgs if not os.path.exists(os.path.join(APP, x))]
        files = []
        for root, dirs, fs in os.walk(os.path.join(APP, 'img')):
            for f in fs:
                files.append(os.path.relpath(os.path.join(root, f), APP))
        chk('그림 176장 — 단원 참조 %d · 파일 %d · 빠짐 0' % (len(imgs), len(files)), len(imgs) == 176 and len(files) == 176 and not missing, (len(imgs), len(files), missing[:5]))

        # ---- 10) 콘솔·네트워크 오류
        chk('콘솔 오류 0 · 페이지 오류 0', len(errs) == 0, errs[:5])
        chk('네트워크 4xx/누락 0', len(netfail) == 0, netfail[:5])
        ctx.close(); b.close()
    srv.shutdown()
    print('\n실패:', fails if fails else '없음')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
