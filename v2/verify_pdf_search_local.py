#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — PDF 뷰어 · 통합 검색 · 1/2/3권 탭 · 홈 표기 검수 (2026-12-29)

로컬 HTTP 서버 + Playwright(headless Chromium)로 실제 화면을 띄워 검사하고
검수용 스크린샷 6장을 downloads/herb-study-v2-preview/ 에 저장한다.
  · 서버(Supabase)에는 아무것도 올리지 않는다 — 동기화는 직렬화/역직렬화 단위 검사만.
  · work/hanbang-book 등 PDF 제작 파일은 읽기만 한다.

실행: python3 v2/verify_pdf_search_local.py
"""
import os, sys, json, time, threading, socketserver, http.server, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/.libs:/workspace/.chromedeps/lib')
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))            # /workspace
SITE = HERE
OUT = os.path.join(ROOT, 'downloads', 'herb-study-v2-preview')
SCRATCH = os.path.join(ROOT, 'scratch', 'hs-v2-pdf')
SAMPLE = os.path.join(ROOT, 'downloads', 'herb-study-pdf-redesign-v3-serif-full', '01-serif-full-sample.pdf')
VOL2 = os.path.join(ROOT, 'work', 'hanbang-book', '20-한방병리-2권-기초한방병리.pdf')
os.makedirs(OUT, exist_ok=True)
os.makedirs(SCRATCH, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def seed_state():
    """실제 앱 localStorage 형식 그대로의 시드 — 진도·기록이 조금 있는 상태(시안과 같은 날짜)."""
    today = '2026-12-29'
    cur = {}
    for i in range(1, 12):
        sid = 'p%02d' % i
        cur[sid] = {'reads': {'book': 1, 'card': 0}, 'done': True, 'at': '2026-12-2%d' % (i % 9)}
    cur['p01']['reads'] = {'book': 2, 'card': 1}
    for i in range(1, 8):
        cur['v2a-%d' % i] = {'reads': {'book': 1, 'card': 0}, 'done': True, 'at': '2026-12-23'}
    for i in range(1, 4):
        cur['qp%02d' % i] = {'reads': {'book': 1, 'card': 0}, 'done': True, 'at': '2026-12-24'}
    for sid in ['b0-1', 'b0-2', 'b0-3', 'b1', 'm1', 'm2']:
        cur[sid] = {'reads': {'book': 0, 'card': 1}, 'done': True, 'at': '2026-12-26'}
    log = {today: [
        {'t': '09:12', 'pillar': 'yt', 'id': 'm2', 'mode': 'card', 'mins': 21, 'cards': 16, 'readNo': 1},
        {'t': '14:28', 'pillar': 'rx', 'id': 'p11', 'mode': 'book', 'mins': 24, 'pages': 12, 'readNo': 1},
    ]}
    return {'v': 1, 'memos': {}, 'bookmarks': [], 'visited': {}, 'lessons': {}, 'cur': cur, 'quiz': {}, 'cards': {},
            'review': {'b:p05': {'stage': 0, 'due': today, 'last': '2026-12-28', 'misses': 1, 'weak': True}},
            'reactions': {}, 'safety': [], 'studyDates': ['2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', today],
            'demo': False, 'daily': {today: {'yt': 'm2', 'done': {'yt': True}}}, 'mini': None, 'log': log,
            'pdf': {'v': 1, 'docs': {}, 'anno': {}, 'last': None},
            'sync': {'auto': False, 'room': '', 'verified': False, 'lastAt': None},
            'ui': {'seg': 'rx', 'mini': 'case'}}


def upload_sample(pg, slot='vol1'):
    with pg.expect_file_chooser() as fc:
        pg.click('[data-act="pvpick"][data-slot="%s"]' % slot)
    fc.value.set_files(SAMPLE)
    pg.wait_for_timeout(3600)
    pg.wait_for_selector('#pvCanvas')


def draw_annotations(pg, rich=True):
    """샘플 PDF 1쪽(보중익기탕)에 형광펜·펜·핀 메모를 실제 마우스 드래그로 그린다."""
    box = pg.eval_on_selector('#pvPageWrap', 'e=>{const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}}')
    X = lambda f: box['x'] + box['w'] * f
    Y = lambda f: box['y'] + box['h'] * f

    def drag(fx0, fy0, fx1, fy1, steps=6):
        pg.mouse.move(X(fx0), Y(fy0)); pg.mouse.down()
        pg.mouse.move(X(fx1), Y(fy1), steps=steps); pg.mouse.up(); pg.wait_for_timeout(120)

    # 형광펜 노랑(기핍 문단 첫 두 줄) · 민트(기핍·기허 정의 줄) · 코랄(졸림 = 쉬고 싶다는 표현)
    # 밑줄 위치는 샘플 PDF 1쪽 글줄 실측값(PyMuPDF 검색) 기준의 정규화 좌표
    pg.click('.pv-tool[data-tool="hl"]')
    drag(0.318, 0.154, 0.883, 0.170)
    if rich:
        drag(0.318, 0.174, 0.918, 0.190)
        pg.click('.pv-tool[data-tool="hl"] .dots i:nth-child(2)')   # 민트
        drag(0.318, 0.190, 0.678, 0.206)
        pg.click('.pv-tool[data-tool="hl"] .dots i:nth-child(3)')   # 코랄
        drag(0.318, 0.415, 0.903, 0.431)
    # 펜 — 동그라미(기핍(氣乏)) + 밑줄(기허(氣虛))
    pg.click('.pv-tool[data-tool="pen"] .dots i:nth-child(2)')      # 틸 펜
    cx, cy = 0.386, 0.197
    pg.mouse.move(X(cx - 0.066), Y(cy)); pg.mouse.down()
    for k in range(1, 17):
        import math
        a = math.pi * 2 * k / 16
        pg.mouse.move(X(cx + math.cos(a) * 0.066), Y(cy + math.sin(a) * 0.011), steps=2)
    pg.mouse.up(); pg.wait_for_timeout(120)
    drag(0.42, 0.208, 0.525, 0.207)
    # 핀 메모
    pg.click('.pv-tool[data-tool="memo"]')
    pg.mouse.click(X(0.62), Y(0.140)); pg.wait_for_timeout(300)
    pg.fill('#pvMemoText', '기핍(氣乏) = 기허(氣虛) — 같은 말로 섞어 씀.\n졸림은 에너지 부족 신호 · 치험례 ② p.22')
    pg.click('[data-act="pvpin-save"]'); pg.wait_for_timeout(300)
    pg.click('.pv-tool[data-tool="read"]')
    return box


def main():
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=SITE))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/index.html' % port
    R = {'pass': [], 'fail': [], 'notes': []}
    def ok(name, cond, extra=''):
        ex = (' — ' + str(extra)) if extra != '' else ''
        (R['pass'] if cond else R['fail']).append(name + ex)
        print(('PASS ' if cond else 'FAIL ') + name + ex)

    with sync_playwright() as p:
        br = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage'])

        # ================= A. 폰 390×844 — 홈 · 커리큘럼 탭 · 통합 검색 =================
        ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        ctx.add_init_script("try{localStorage.setItem('herb-study-v2', %s);}catch(e){}" % json.dumps(json.dumps(seed_state(), ensure_ascii=False)))
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(base, wait_until='load'); pg.wait_for_timeout(1100)

        body = pg.inner_text('body')
        ok('홈: "사진 대기" 없음', '사진 대기' not in body)
        ok('홈: 2·3권 "수록 완료" 표기', ('수록 완료' in body) and ('33단원 중 본문 33' in body) and ('30처방 중 본문 30' in body))
        ok('홈: 상단 통합 검색 버튼', pg.query_selector('.topbar [data-to="search"]') is not None)
        ok('홈: 교재 PDF 진입 카드', '교재 PDF' in body and '한약의 경험' in body)
        pg.screenshot(path=os.path.join(OUT, '01-home-entry.png'))
        # PDF 구역까지 스크롤한 보조 컷
        pg.evaluate("()=>{const h=[...document.querySelectorAll('.sect-t h2')].find(x=>x.textContent==='30처방 교재 진도'); window.scrollTo(0, h.closest('.sect-t').offsetTop - 62);}")
        pg.wait_for_timeout(300)
        pg.screenshot(path=os.path.join(OUT, '01b-home-pdf-entry.png'))
        pg.evaluate("window.scrollTo(0,0)")

        # ---- 커리큘럼 1·2·3권 탭 ----
        pg.goto(base + '#/b/cur', wait_until='load'); pg.wait_for_timeout(900)
        info = pg.evaluate("""()=>{const tb=document.querySelector('.tabbar').getBoundingClientRect(); const vb=document.querySelector('.volbar'); const vr=vb.getBoundingClientRect();
          return {tbB:Math.round(tb.bottom), vbT:Math.round(vr.top), styleTop:vb.style.top, segs:[...document.querySelectorAll('.vseg')].map(e=>e.textContent.trim()), h2:[...document.querySelectorAll('.volhead h2')].map(e=>e.textContent)};}""")
        ok('커리큘럼: 권 탭 3개', len(info['segs']) == 3, info['segs'])
        ok('커리큘럼: volbar 가 탭바 바로 밑(itTop==tbBottom)', abs(info['vbT'] - info['tbB']) <= 1, info)
        pg.screenshot(path=os.path.join(OUT, '02-curriculum-vol-tabs.png'))
        pg.evaluate("window.scrollTo(0, 900)"); pg.wait_for_timeout(300)
        info2 = pg.evaluate("()=>{const tb=document.querySelector('.tabbar').getBoundingClientRect(); const vb=document.querySelector('.volbar').getBoundingClientRect(); return {tbB:Math.round(tb.bottom), vbT:Math.round(vb.top)};}")
        ok('커리큘럼: 스크롤 후에도 겹침 없음', abs(info2['vbT'] - info2['tbB']) <= 1, info2)
        pg.evaluate("window.scrollTo(0,0)")
        pg.click('.vseg[data-vol="2"]'); pg.wait_for_timeout(450)
        h2b = pg.eval_on_selector_all('.volhead h2', 'e=>e.map(x=>x.textContent)'); first2 = pg.inner_text('.bk-rx .bk-rx-n')
        ok('커리큘럼: 2권 탭 → 2권 내용', h2b == ['2권 · 기초한방병리'] and '개념 정의' in first2, (h2b, first2))
        pg.click('.vseg[data-vol="3"]'); pg.wait_for_timeout(450)
        h2c = pg.eval_on_selector_all('.volhead h2', 'e=>e.map(x=>x.textContent)'); first3 = pg.inner_text('.bk-rx .bk-rx-n')
        ok('커리큘럼: 3권 탭 → 3권 내용', h2c == ['3권 · 처방해설'] and '보중익기탕' in first3, (h2c, first3))
        pg.click('.vseg[data-vol="1"]'); pg.wait_for_timeout(300)

        # ---- 통합 검색 ----
        pg.goto(base + '#/search', wait_until='load'); pg.wait_for_timeout(700)
        t0 = time.time()
        pg.fill('#gsq', '담음'); pg.wait_for_timeout(450)
        res = {}
        for q in ['담음', '매핵기', '반하', '천식']:
            pg.fill('#gsq', q); pg.wait_for_timeout(420)
            chips = pg.eval_on_selector_all('.gs-chip', 'e=>e.map(x=>x.textContent.trim())')
            top = pg.eval_on_selector_all('.gs-row', 'els=>els.slice(0,3).map(e=>(e.querySelector(".gs-src").textContent+" | "+e.querySelector(".gs-rt").textContent+" | "+(e.querySelector(".gs-kb")?e.querySelector(".gs-kb").textContent:"-")+" | "+e.querySelector(".gs-where").textContent))')
            res[q] = {'chips': chips, 'top': top, 'dom': pg.eval_on_selector_all('.gs-row', 'e=>e.length')}
            print('  검색', q, chips, '| top:', top[0] if top else None)
        # 담음 화면 캡처
        pg.fill('#gsq', '담음'); pg.wait_for_timeout(450)
        pg.screenshot(path=os.path.join(OUT, '03-global-search-dameum.png'))
        ok('검색: 담음 5종 결과', len(res['담음']['chips']) == 6 and res['담음']['dom'] > 5, res['담음']['chips'])
        ok('검색: 반하 최상단 = 본초 반하(제목 일치)', res['반하']['top'][0].startswith('본초 | 반하 半夏 | 제목 일치'), res['반하']['top'][0])
        ok('검색: 매핵기 결과 있음', res['매핵기']['dom'] > 0, res['매핵기']['chips'])
        # 검색어 하이라이트 확인
        mk = pg.eval_on_selector_all('.gs-sn mark', 'e=>e.length')
        ok('검색: 스니펫 하이라이트 <mark>', mk > 0, mk)
        # 칩 필터 + 점프
        pg.click('.gs-chip:has-text("처방")'); pg.wait_for_timeout(350)
        onlyF = pg.eval_on_selector_all('.gs-row .gs-src', 'e=>[...new Set(e.map(x=>x.textContent))]')
        ok('검색: 처방 칩 필터', onlyF == ['처방'], onlyF)
        pg.click('.gs-chip:has-text("전체")'); pg.wait_for_timeout(300)
        pg.click('.gs-row:has-text("이진탕")'); pg.wait_for_timeout(600)
        jump = pg.evaluate('location.hash')
        ok('검색: 결과 탭 → 해당 단원/카드로 점프', jump.startswith('#/b/') or jump.startswith('#/bc/'), jump)
        ok('폰 검색·홈: JS 에러 0', len(errs) == 0 and len(pg.evaluate('window.__errors')) == 0, (errs, pg.evaluate('window.__errors')))
        ctx.close()

        # ================= B. 아이패드 1024×768 — PDF 뷰어 업로드·필기·복원·내보내기 =================
        ctx = br.new_context(viewport={'width': 1024, 'height': 768}, device_scale_factor=2, accept_downloads=True)
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(base + '#/pdf/p01', wait_until='load'); pg.wait_for_timeout(800)
        ok('뷰어: 파일 없을 때 업로드 안내', '교재 PDF를 이 기기에 한 번만' in pg.inner_text('body'))
        upload_sample(pg, 'vol1')
        t = (pg.inner_text('#pvTitle'), pg.inner_text('#pvOrig'), pg.inner_text('#pvPdfNo'), pg.inner_text('#pvPdfTot'))
        ok('뷰어: 업로드 후 1권 01 보중익기탕 · 원서 p.17 · 1/14', t == ('1권 01 · 보중익기탕', '원서 p.17', '1', '/ 14'), t)
        idb = pg.evaluate("""()=>new Promise(res=>{const rq=indexedDB.open('herb-study-pdf-db',1); rq.onsuccess=()=>{const db=rq.result; const g=db.transaction('files','readonly').objectStore('files').get('vol1'); g.onsuccess=()=>{const x=g.result; res(x?{slot:x.slot,name:x.name,size:x.size,fp:x.fp,pages:x.pages,buf:x.buf.byteLength}:null);};};})""")
        ok('뷰어: IndexedDB에 PDF 원본 저장', bool(idb) and idb['buf'] > 4000000 and idb['pages'] == 14, idb)

        draw_annotations(pg, rich=True)
        anno = pg.evaluate("()=>{const S=JSON.parse(localStorage.getItem('herb-study-v2')); const fp=Object.keys(S.pdf.anno)[0]; const a=S.pdf.anno[fp].pages['1']; return {fp,hl:a.hl.length,pen:a.pen.length,pin:a.pin.length,text:a.pin[0].text, pensize:JSON.stringify(a.pen).length, annolen:JSON.stringify(S.pdf.anno).length};}")
        ok('뷰어: 형광펜 4·펜 2·핀 메모 1 저장', anno['hl'] == 4 and anno['pen'] == 2 and anno['pin'] == 1 and '기핍' in anno['text'], anno)
        ok('뷰어: 좌표 정규화(0~1)·용량 작음', anno['annolen'] < 20000, anno['annolen'])
        # 핀 메모 카드 열어 둔 채 아이패드 스크린샷
        pg.wait_for_timeout(1700)
        pg.click('.pv-pin'); pg.wait_for_timeout(350)
        ok('뷰어: 핀 탭 → 메모 카드', '기핍(氣乏)' in pg.inner_text('.pv-memo-pop'))
        pg.evaluate("()=>{const t=document.getElementById('toast'); if(t) t.classList.remove('on');}")
        pg.wait_for_timeout(120)
        pg.screenshot(path=os.path.join(OUT, '04-pdf-viewer-ipad.png'))

        # 새로고침 복원
        pg.reload(wait_until='load'); pg.wait_for_timeout(3200)
        restored = pg.eval_on_selector_all('#pvInk rect', 'e=>e.length'), pg.eval_on_selector_all('#pvInk polyline', 'e=>e.length'), pg.eval_on_selector_all('.pv-pin', 'e=>e.length')
        ok('뷰어: 새로고침 후 필기·메모 복원', restored == (4, 2, 1) and pg.inner_text('#pvTitle') == '1권 01 · 보중익기탕', restored)

        # 내보내기 (이 단원만)
        pg.click('.pv-tbtn.exp'); pg.wait_for_timeout(350)
        opts = pg.eval_on_selector_all('.pv-expopt', 'e=>e.map(x=>x.textContent.trim())')
        ok('뷰어: 내보내기 범위 선택지', len(opts) >= 2, opts)
        with pg.expect_download() as dl:
            pg.click('.pv-expopt[data-scope="step"]')
        d = dl.value
        exp_path = os.path.join(SCRATCH, 'exported-final.pdf')
        d.save_as(exp_path)
        pg.wait_for_timeout(400)
        le = pg.evaluate('window.__lastPdfExport ? {name:__lastPdfExport.name,pages:__lastPdfExport.pages,drawn:__lastPdfExport.drawn,bytes:__lastPdfExport.bytes} : null')
        ok('뷰어: pdf-lib 내보내기 다운로드', bool(le) and le['pages'] == 1 and le['drawn']['hl'] == 4 and le['drawn']['pen'] == 2 and le['drawn']['pin'] == 1 and os.path.getsize(exp_path) > 100000, le)

        # 동기화 페이로드 단위 검사 (서버 호출 없음)
        sync = pg.evaluate("""()=>{ const raw=JSON.stringify(exportState()); const back=normalizeState(JSON.parse(raw)); const legacy=JSON.parse(JSON.stringify(exportState())); delete legacy.pdf; const lb=normalizeState(legacy);
          return {len:raw.length, annoFp:Object.keys(back.pdf.anno).length, hl:Object.values(back.pdf.anno)[0].pages['1'].hl.length, legacyPdf:!!lb.pdf && Object.keys(lb.pdf.anno).length===0, hasBuf:raw.indexOf('ArrayBuffer')>=0 || raw.indexOf('\\"buf\\"')>=0}; }""")
        ok('동기화: exportState에 필기 JSON 포함 · 원본 PDF 바이너리는 제외', sync['len'] < 60000 and sync['annoFp'] == 1 and sync['hl'] == 4 and not sync['hasBuf'], sync)
        ok('동기화: 예전(pdf 키 없는) 상태도 normalizeState 호환', sync['legacyPdf'])

        # PDF N독 완료 연동
        pg.click('.pv-done'); pg.wait_for_timeout(500)
        rd = pg.evaluate("()=>{const S=JSON.parse(localStorage.getItem('herb-study-v2')); const d=Object.keys(S.log).map(k=>S.log[k].find(x=>x.mode==='pdf')); return {reads:S.cur['p01'].reads, entry:d.filter(Boolean)[0]};}")
        ok('뷰어: PDF 1독 완료 → S.cur.reads.pdf·S.log 기록', rd['reads']['pdf'] == 1 and rd['entry'] and rd['entry']['mode'] == 'pdf' and rd['entry']['pages'] == 1, rd)
        ok('아이패드 뷰어: JS 에러 0', len(errs) == 0 and len(pg.evaluate('window.__errors')) == 0, (errs, pg.evaluate('window.__errors')))
        pg.goto(base, wait_until='load'); pg.wait_for_timeout(900)
        pg.screenshot(path=os.path.join(OUT, '01c-home-ipad.png'))
        ctx.close()

        # ================= B2. 표준 2권 PDF 지도 (실데이터) =================
        ctx = br.new_context(viewport={'width': 1024, 'height': 768})
        pg = ctx.new_page()
        pg.goto(base + '#/pdf/v2a-1', wait_until='load'); pg.wait_for_timeout(700)
        with pg.expect_file_chooser() as fc:
            pg.click('[data-act="pvpick"][data-slot="vol2"]')
        fc.value.set_files(VOL2); pg.wait_for_timeout(3500)
        ok('표준 2권 PDF: v2a-1 → PDF 2쪽 · 원서 p.17', (pg.inner_text('#pvPdfNo'), pg.inner_text('#pvOrig')) == ('2', '원서 p.17'), (pg.inner_text('#pvPdfNo'), pg.inner_text('#pvOrig')))
        pg.click('.pv-di[data-step="v2e-1"]'); pg.wait_for_timeout(1500)
        ok('표준 2권 PDF: 목차에서 v2e-1 → PDF 21쪽 · 원서 p.50', (pg.inner_text('#pvPdfNo'), pg.inner_text('#pvOrig')) == ('21', '원서 p.50'), (pg.inner_text('#pvPdfNo'), pg.inner_text('#pvOrig')))
        ctx.close()

        # ================= C. 폰 390×844 — 뷰어 =================
        ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(base + '#/pdf/p01', wait_until='load'); pg.wait_for_timeout(700)
        upload_sample(pg, 'vol1')
        draw_annotations(pg, rich=True)
        ov = pg.evaluate("()=>[document.documentElement.scrollWidth, window.innerWidth, document.body.scrollHeight]")
        ok('폰 뷰어: 가로 넘침 없음', ov[0] <= ov[1], ov)
        tb = pg.eval_on_selector('.pv-toolbar', 'e=>[e.scrollWidth, e.clientWidth]')
        ok('폰 뷰어: 도구막대 + 완료 버튼 한 화면', tb[0] <= tb[1] + 1, tb)
        pg.evaluate("()=>{const t=document.getElementById('toast'); if(t) t.classList.remove('on');}")
        pg.wait_for_timeout(450)
        pg.screenshot(path=os.path.join(OUT, '05-pdf-viewer-phone.png'))
        pg.reload(wait_until='load'); pg.wait_for_timeout(3200)
        restored = pg.eval_on_selector_all('#pvInk rect', 'e=>e.length'), pg.eval_on_selector_all('#pvInk polyline', 'e=>e.length'), pg.eval_on_selector_all('.pv-pin', 'e=>e.length')
        ok('폰 뷰어: 새로고침 후 복원', restored == (4, 2, 1), restored)
        ok('폰 뷰어: JS 에러 0', len(errs) == 0 and len(pg.evaluate('window.__errors')) == 0, (errs, pg.evaluate('window.__errors')))
        ctx.close()
        br.close()
    srv.shutdown()

    # ================= D. 내보낸 PDF 검증 (PyMuPDF) =================
    try:
        import pymupdf
        d = pymupdf.open(exp_path)
        pg0 = d[0]
        dr = pg0.get_drawings(); imgs = pg0.get_images(full=True)
        ok('내보낸 PDF: 유효 · 1쪽 · 벡터 도형·메모 이미지 존재', d.page_count == 1 and len(dr) >= 10 and len(imgs) >= 2, {'pages': d.page_count, 'drawings': len(dr), 'images': len(imgs)})
        pix = pg0.get_pixmap(matrix=pymupdf.Matrix(1.6, 1.6))
        pix.save(os.path.join(OUT, '06-exported-pdf-page.png'))
        R['notes'].append('exported pdf: %s (%d bytes, %d drawings, %d images)' % (exp_path, os.path.getsize(exp_path), len(dr), len(imgs)))
    except Exception as e:
        ok('내보낸 PDF: PyMuPDF 검증', False, str(e))

    print('\n==== SUMMARY ====')
    print('PASS', len(R['pass']), 'FAIL', len(R['fail']))
    for f in R['fail']: print('  FAIL:', f)
    for n in R['notes']: print('  note:', n)
    print('screenshots in', OUT)
    return 0 if not R['fail'] else 1


if __name__ == '__main__':
    sys.exit(main())
