#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 218처방/본초/34스텝 본문/306퀴즈 데이터 생성기

입력(읽기만)
  gen/src30.json            : 30처방 노트·본초 83·퀴즈·케이스 등 (repos/herb-study/src 추출본)
  gen/hm_formulas.json      : 별표2 100처방 해설 104 (repos/herb-match/preview 추출본)
  ../../work/herb-otc/master_formulas.json : OTC 완제 200처방(구성·제품)
  ../../work/herb-curriculum-lessons.json  : 34스텝 강의 본문
  ../../work/drchoi-quizzes.json           : 교수님 사이트 306문항
  gen/hers_extra.txt, fml_1~3.txt, fml_special.txt : 직접 작성한 본초·처방 해설

출력
  ../src/data/10_formulas.js : ALLF (218) + ALLF_BY_ID + F30
  ../src/data/20_herbs.js    : HERBS_ALL + HERB_BY_NAME + ALIAS
  ../src/data/30_lessons.js  : LESSON_BODY (34)
  ../src/data/40_drchoi.js   : DRCHOI (306)
"""
import json, os, re, sys, collections

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))   # /workspace
SRC  = os.path.abspath(os.path.join(HERE, '..', 'src'))
OUT  = os.path.join(SRC, 'data')
os.makedirs(OUT, exist_ok=True)

def jload(p):
    with open(p, encoding='utf-8') as f: return json.load(f)

def rows(p):
    out = []
    with open(p, encoding='utf-8') as f:
        for ln in f:
            ln = ln.rstrip('\n')
            if not ln.strip() or ln.startswith('#'): continue
            out.append([c.strip() for c in ln.split('|')])
    return out

src30 = jload(os.path.join(HERE, 'src30.json'))
HM    = jload(os.path.join(HERE, 'hm_formulas.json'))
MAST  = jload(os.path.join(ROOT, 'work/herb-otc/master_formulas.json'))['formulas']
LESS  = jload(os.path.join(ROOT, 'work/herb-curriculum-lessons.json'))['lessons']
DR    = jload(os.path.join(ROOT, 'work/drchoi-quizzes.json'))['categories']

F30   = {f['name']: f for f in src30['FORMULAS']}
HM_BY = {f['name']: f for f in HM}
HERBS83 = src30['HERBS']

# ---------------------------------------------------------------- 본초
ALIAS = {
 '대추':'대조','백복령':'복령','지황':'생지황','건지황':'생지황','백작약':'작약',
 '당귀미':'당귀','당귀신':'당귀','계피':'육계','계심':'육계','인진호':'인진',
 '파극천':'파극','괄루인':'과루인','천화분':'괄루근','우담남성':'남성','빈랑자':'빈랑',
 '연육':'연자','절패모':'패모','황금주자':'황금','백복신':'복신','창포':'석창포',
 '작약초':'작약','산조인초':'산조인','치자초':'치자','감초초':'감초','정제부자':'부자',
 '선태':'선퇴','개자':'백개자','생강즙':'생강','마인':'마자인','백질려':'질려자',
 '소자':'자소자','인삼(去蘆)':'인삼','석고(化叚)':'석고','반하(麯)':'반하',
 '치자인':'치자','구판':'귀판','녹각교':'녹각교','백질려':'질려자',
}
def canon_herb(x):
    x = re.sub(r'\(.*?\)', '', str(x)).strip()
    return ALIAS.get(x, x)

CAT_KO = {'보기':'보기','보혈':'보혈','활혈':'활혈','이수':'이수','화담':'화담',
          '이기':'이기','청열':'청열','해표':'해표','온리':'온리','기타':'기타'}

HERB = {}
for h in HERBS83:
    if h['name'] == '백작약':      # 작약으로 통합
        continue
    HERB[h['name']] = {
        'name': h['name'], 'hanja': h['hanja'], 'nature': h['nature'], 'flavor': h['flavor'],
        'meridian': h['meridian'], 'cat': h['cat'], 'effect': h['effect'],
        'jing': h['jing'], 'dose': h.get('dose',''), 'caution': h.get('caution',''),
        'pair': '', 'alias': []
    }
HERB['작약']['hanja'] = '芍藥'

for r in rows(os.path.join(HERE, 'herbs_extra.txt')):
    if len(r) < 8: continue
    name, hanja, nature, flavor, meridian, cat, effect, jing = r[:8]
    pair = r[8] if len(r) > 8 else ''
    dose = r[9] if len(r) > 9 else ''
    caut = r[10] if len(r) > 10 else ''
    HERB[name] = {'name':name,'hanja':hanja,'nature':nature,'flavor':flavor,'meridian':meridian,
                  'cat':cat,'effect':effect,'jing':jing,'dose':dose,'caution':caut,
                  'pair':pair,'alias':[]}

for a, c in ALIAS.items():
    if c in HERB and a != c:
        HERB[c]['alias'].append(a)

# 데이터가 처방명만 적혀 있는 곳 보정 (광동금탕액(향갈탕) 허가사항 기준)
ING_FIX = {
 '향갈탕': [['작약','1.25g','땀이 지나치지 않게 거두고 긴장을 푼다'],['천궁','0.625g','머리로 올라 통증을 푼다'],
            ['감초','0.625g','중을 조화한다'],['창출','1.25g','속의 습과 더부룩함을 말린다'],['자소엽','1.25g','표의 찬 기운을 흩는다'],
            ['향부자','1.25g','기를 돌려 속을 편하게 한다'],['승마','1.25g','청양을 올려 열과 목덜미를 푼다'],['갈근','1.25g','열과 목덜미의 뻣뻣함을 푼다'],
            ['진피','1.25g','기를 돌려 체기를 푼다'],['백지','0.625g','이마·코 주위의 통증을 가라앉힌다'],['건강','0.167g','속을 따뜻하게 한다']],
}

# 처방 약재 역할 사전 — 30처방·herb-match의 역할 문장을 모아 둔다
ROLE = {}
for f in src30['FORMULAS']:
    for h in f['herbs']:
        ROLE.setdefault(canon_herb(h[0]), h[2])
for f in HM:
    for h in f['herbs']:
        ROLE.setdefault(canon_herb(h[0]), h[2])
def role_of(n):
    # 처방 고유의 역할 문장이 없을 때는 본초의 효능을 그대로 쓴다(다른 처방의 '군 —' 문장이 새지 않게)
    return HERB.get(n, {}).get('effect') or ROLE.get(n, '')

# ---------------------------------------------------------------- 안전 규칙
RISK = {
 '마황': {'htn':'금기','heart':'금기','thyroid':'금기','preg':'금기','dm':'주의'},
 '부자': {'heart':'금기','preg':'주의','htn':'주의'},
 '천오': {'heart':'금기','preg':'금기'},
 '초오': {'heart':'금기','preg':'금기'},
 '감초': {'htn':'주의','kidney':'주의'},
 '황기': {'htn':'주의','dm':'주의'},
 '대황': {'preg':'금기','ac':'주의','liver':'주의'},
 '망초': {'preg':'금기','kidney':'주의'},
 '견우자': {'preg':'금기','kidney':'주의'},
 '파두': {'preg':'금기','liver':'주의'},
 '삼릉': {'preg':'금기','ac':'주의'},
 '아출': {'preg':'금기','ac':'주의'},
 '봉출': {'preg':'금기','ac':'주의'},
 '도인': {'preg':'금기','ac':'주의'},
 '홍화': {'preg':'금기','ac':'주의'},
 '우슬': {'preg':'금기'},
 '당귀': {'ac':'주의'},
 '사향': {'preg':'금기'},
 '세네가': {'preg':'주의','liver':'주의'},
 '용담': {'liver':'주의'},
 '인삼': {'htn':'주의','dm':'주의'},
 '숙지황': {},
 '오수유': {'preg':'주의'},
 '세신': {'preg':'주의','htn':'주의'},
}
COND_KO = {'htn':'고혈압','heart':'심장·부정맥','thyroid':'갑상선 항진','dm':'당뇨','ac':'항응고제·출혈','preg':'임신·수유','liver':'간 질환','kidney':'신장 질환'}
SAFE_NOTE = {
 'htn':'황기·감초·마황·세신: 혈압 상승·부종·저칼륨 가능 — 혈압약 복용 중이면 용량과 혈압을 함께 본다.',
 'heart':'마황·부자·천오: 심계항진·부정맥 위험 — 심장약 복용 중이면 금기로 본다.',
 'preg':'마황·대황·도인·홍화·삼릉·사향 등 활혈·공하·개규 약재 — 임신 중에는 쓰지 않는다.',
 'ac':'당귀·도인·홍화·삼릉: 항응고제와 병용 시 출혈 위험.',
 'dm':'감초·황기·교이·꿀: 혈당과 전해질 확인.',
 'liver':'대황·세네가·용담: 간 질환·음주 시 주의.',
 'kidney':'감초·망초·견우자: 신장질환에서 배출이 느려진다.',
 'thyroid':'마황: 갑상선 항진에 금기.',
}

# ---------------------------------------------------------------- 저작 해설
AUTH = {}
for fn in ['fml_1.txt','fml_2.txt','fml_3.txt','fml_4.txt']:
    for r in rows(os.path.join(HERE, fn)):
        if len(r) < 9: 
            print('skip bad row', fn, r[:2]); continue
        AUTH[r[0]] = {
            'hanja': r[1], 'sub': r[2],
            'signs': [s for s in r[3].split(';') if s],
            'path': r[4], 'differ': r[5], 'caution': r[6],
            'wei': [s for s in r[7].split(',') if s],
            'xing': [s for s in r[8].split(',') if s],
            'matter': [s for s in r[9].split(',') if s] if len(r)>9 else [],
            'method': [s for s in r[10].split(',') if s] if len(r)>10 else [],
        }
SPEC = {}
for r in rows(os.path.join(HERE, 'fml_special.txt')):
    herbs = []
    for h in r[3].split(';'):
        if not h: continue
        p = h.split('~')
        herbs.append([p[0], p[1] if len(p)>1 else '', p[2] if len(p)>2 else ''])
    SPEC[r[0]] = {
        'hanja': r[1], 'sub': r[2], 'herbs': herbs,
        'signs': [s for s in r[4].split(';') if s],
        'path': r[5], 'differ': r[6], 'caution': r[7],
        'wei': [s for s in r[8].split(',') if s],
        'xing': [s for s in r[9].split(',') if s],
        'matter': [s for s in r[10].split(',') if s],
        'method': [s for s in r[11].split(',') if s],
    }

# 11 기초·핵심 (3은 30처방에 이미 있음)
SPECIALS = ['부자이중탕','대영전','우귀음','청아환','형방지황탕','독활지황탕',
            '태음조위탕','열다한소탕','혈부축어탕','감맥대조탕','좌귀음']
MISSING30 = ['백호탕','귀기탕','서각지황탕','용석산','소풍탕','향소산','육화탕']  # OTC 마스터에 없는 30처방
YUKMI_ALIAS = {'육미지황원':'육미지황환'}   # 같은 처방, 표기 차이
YUKMI_REV = {'육미지황환':'육미지황원'}    # 마스터 표기 → 30처방 노트 표기

# ---------------------------------------------------------------- 분류
M = {
 '발한': set('마황 계지 형개 방풍 강활 독활 고본 소엽 자소엽 총백 박하 국화 신이 백지 승마 갈근 생강 향유 두시 선퇴 만형자 위령선'.split()),
 '청열': set('황금 황련 황백 석고 지모 치자 연교 금은화 서각 생지황 현삼 목단피 패모 과루인 괄루근 우방자 죽엽 노근 용담 인진 결명자 청상자 감국 지골피 백렴 하고초'.split()),
 '온리': set('건강 오수유 육계 부자 천오 세신 촉초 필발 고량강 회향 육종용 녹용 파극 보골지 익지'.split()),
 '보익': set('인삼 황기 백출 산약 감초 대조 당귀 숙지황 맥문동 천문동 구기자 산수유 두충 우슬 토사자 복분자 용안육 산조인 오미자 구판 녹각교 아교 백자인 원지 복신 연자 계자황 꿀'.split()),
 '소도': set('대황 망초 견우자 감수 원화 상륙 파두 세네가 마자인 삼릉 아출 봉출 산사 신곡 맥아 내복자 나복자 빈랑'.split()),
 '거담이수': set('반하 남성 백개자 소자 자소자 전호 행인 길경 자완 패모 과루인 상백피 정력자 동과자 해분 복령 택사 저령 목통 활석 차전자 방기 의이인 적소두 대복피 진피 곽향'.split()),
}
JOK = {
 '표': set('마황 계지 형개 방풍 강활 독활 고본 소엽 자소엽 총백 박하 신이 백지 갈근 향유 두시'.split()),
 '상초': set('길경 행인 패모 과루인 맥문동 오미자 석고 황금 상백피 우황 사향 용뇌 국화 만형자 신이 천문동 자완 소자 정력자 노근 죽엽 선퇴'.split()),
 '중초': set('인삼 백출 복령 감초 진피 후박 창출 생강 건강 산사 신곡 맥아 반하 사인 곽향 백두구 지각 지실 목향'.split()),
 '하초': set('숙지황 산약 구기자 두충 우슬 파극 복분자 토사자 택사 저령 목통 활석 차전자 대황 망초 향부자 육계 부자 오수유 구판 녹각교 익지'.split()),
 '기': set('인삼 황기 백출 진피 후박 지각 지실 향부자 목향 오약 청피 소엽 자소엽 창출 곽향 사인'.split()),
 '혈': set('당귀 천궁 작약 적작약 지황 숙지황 생지황 도인 홍화 목단피 우슬 삼릉 봉출 아출 아교 애엽 측백엽 단삼 현호색 포황 소목'.split()),
 '수': set('반하 진피 복령 택사 저령 방기 의이인 차전자 목통 활석 과루인 패모 행인 소자 정력자 상백피 동과자'.split()),
}
WEI_ORDER = ['표','반표반리','리','상초','중초','하초','장부']
XING_ORDER = ['한','열','허','실','조','습']
MAT_ORDER = ['기','혈','수']
MET_ORDER = ['발한','청열','온리','보익','소도','거담이수']

WARM = set('溫 微溫 大熱 熱 凉 微寒 寒 平'.split())
def temp_of(nature):
    if not nature: return None
    if '大熱' in nature or nature=='熱': return 2
    if '溫' in nature: return 1
    if '寒' in nature: return -1
    if '凉' in nature: return -1
    return 0

def names_of(herbs):
    return [canon_herb(h[0]) for h in herbs]

def classify(f):
    ns = names_of(f['herbs'])
    cnt = collections.Counter()
    for n in ns:
        for k, s in M.items():
            if n in s: cnt[k] += 1
    # 치법
    meth = []
    if cnt['발한'] >= 3 or (cnt['발한'] >= 2 and ('감기' in f.get('sub','') or '해표' in f.get('sub',''))): meth.append('발한')
    if cnt['청열'] >= 2: meth.append('청열')
    if cnt['온리'] >= 1 and cnt['청열'] < 2: meth.append('온리')
    if cnt['보익'] >= 3 and cnt['소도'] <= 2: meth.append('보익')
    if cnt['소도'] >= 2 or any(n in ('대황','망초','파두','견우자') for n in ns): meth.append('소도')
    if cnt['거담이수'] >= 3 or any(n in ('반하','택사','방기','남성') for n in ns): meth.append('거담이수')
    if not meth: meth = ['보익']
    # 병성
    xing = []
    warm = sum(1 for n in ns if (temp_of(HERB.get(n,{}).get('nature')) or 0) > 0)
    cold = sum(1 for n in ns if (temp_of(HERB.get(n,{}).get('nature')) or 0) < 0)
    if warm > cold * 1.4 and cnt['청열'] < 2: xing.append('한')
    if cold > warm or cnt['청열'] >= 3: xing.append('열')
    if cnt['보익'] >= 3 and cnt['소도'] <= 1: xing.append('허')
    if cnt['소도'] >= 2 or cnt['청열'] >= 3 or any(n in ('대황','망초','파두','천오') for n in ns): xing.append('실')
    if cnt['거담이수'] >= 3: xing.append('습')
    if any(n in ('맥문동','천문동','석곡','현삼','아교','구판','괄루근','숙지황','생지황') for n in ns) and cnt['거담이수'] < 3:
        xing.append('조')
    # 물질
    mat = []
    if cnt['기'] >= 1 or cnt['보익'] >= 2: mat.append('기')
    if cnt['혈'] >= 1: mat.append('혈')
    if cnt['수'] >= 2 or cnt['거담이수'] >= 3: mat.append('수')
    # 병위
    wei = []
    if cnt['발한'] >= 3: wei.append('표')
    if '시호' in ns and (cnt['발한'] >= 2 or '황금' in ns): wei.append('반표반리')
    if not wei: wei.append('리')
    for k in ('상초','중초','하초'):
        c = sum(1 for n in ns if n in JOK[k])
        if c >= 2: wei.append(k)
    if len([x for x in wei if x in ('상초','중초','하초')]) >= 3: wei.append('장부')
    if any(k in f.get('sub','') for k in ('肝','心','脾','肺','腎')) and '장부' not in wei and not wei.count('표'):
        wei.append('장부')
    def order(lst, ref):
        seen=[]; 
        for x in ref:
            if x in lst and x not in seen: seen.append(x)
        return seen
    return order(meth,MET_ORDER), order(xing,XING_ORDER), order(mat,MAT_ORDER), order(wei,WEI_ORDER)

# ---------------------------------------------------------------- 레고(합방) 구조
BASES = [
 ('사군자탕', ['인삼','백출','복령','감초']),
 ('사물탕',   ['당귀','숙지황','작약','천궁']),
 ('이진탕',   ['반하','진피','복령','감초']),
 ('평위산',   ['창출','후박','진피','감초']),
 ('계지탕',   ['계지','작약','감초','생강','대조']),
 ('마황탕',   ['마황','계지','행인','감초']),
 ('소시호탕', ['시호','황금','반하','인삼','감초','생강','대조']),
 ('오령산',   ['택사','복령','백출','저령','계지']),
 ('육미지황환',['숙지황','산약','산수유','택사','복령','목단피']),
 ('팔미지황환',['숙지황','산약','산수유','택사','복령','목단피','육계','부자']),
 ('보중익기탕',['황기','인삼','백출','감초','당귀','진피','승마','시호']),
 ('황련해독탕',['황련','황금','황백','치자']),
 ('소건중탕', ['계지','작약','감초','생강','대조','교이']),
 ('사역산',   ['시호','작약','지실','감초']),
 ('향소산',   ['향부자','소엽','진피','창출']),
 ('생맥산',   ['인삼','맥문동','오미자']),
]
BEQ = {'자소엽':'소엽','소엽':'소엽','백작약':'작약'}
def lego_of(f):
    ns = set(names_of(f['herbs']))
    ns = set(BEQ.get(x, x) for x in ns)
    hits = []
    for name, req in BASES:
        have = [h for h in req if h in ns]
        if len(have) == len(req):
            hits.append({'name':name, 'herbs':req})
    if not hits and f['herbs']:
        # 기본방이 없으면 군약(첫 약재 또는 역할에 '군'이 있는 약재)만 표기
        for h in f['herbs']:
            if len(h) > 2 and '군' in str(h[2]):
                hits = [{'name':canon_herb(h[0])+' (군약)', 'herbs':[canon_herb(h[0])]}]
                break
    if len(hits) >= 2:
        hits = sorted(hits, key=lambda x:-len(x['herbs']))[:2]
    used = set()
    for h in hits: used.update(h['herbs'])
    extra = [canon_herb(x[0]) for x in f['herbs'] if canon_herb(x[0]) not in used]
    # 중복 제거(순서 유지)
    seen=set(); add=[]
    for n in extra:
        if n in seen: continue
        seen.add(n); add.append(n)
    return {'bases':hits, 'added':add}

# ---------------------------------------------------------------- 처방 조립
ALL = []
used_src = collections.Counter()

def herb_rows(raw_ingredients, rich=None):
    out = []
    rich_map = {}
    if rich:
        for h in rich:
            rich_map[canon_herb(h[0])] = h
    for ing in raw_ingredients:
        c = canon_herb(ing)
        if c in ('작약감초탕','탁리소독음','향갈탕'):
            continue
        h = rich_map.get(c)
        dose = (h[1] if h and len(h) > 1 else '')
        if isinstance(dose, (int, float)): dose = (('%g' % dose) + 'g')
        role = (h[2] if h and len(h) > 2 else role_of(c))
        out.append([c, dose, role])
    return out

def safety_of(herb_rows_):
    s = {}
    for r in herb_rows_:
        c = canon_herb(r[0])
        for k, v in RISK.get(c, {}).items():
            if v == '금기' or k not in s: s[k] = '금기' if v=='금기' or s.get(k)=='금기' else v
            else: s[k] = v
    return s

RISK_WHY = {
 'htn':'혈압 상승·부종·저칼륨 우려', 'heart':'심계항진·부정맥 우려', 'thyroid':'갑상선 항진에 부담',
 'preg':'임신 중 금기·주의', 'ac':'항응고제와 출혈 위험', 'dm':'혈당·전해질 확인',
 'liver':'간 질환·음주 시 부담', 'kidney':'신장질환에서 배출 지연',
}
def safenote_of(herb_rows_, safety):
    if not safety: return ''
    trig = collections.defaultdict(list)
    for r in herb_rows_:
        c = canon_herb(r[0])
        for k, v in RISK.get(c, {}).items():
            if k in safety and c not in trig[k]: trig[k].append(c)
    parts = []
    for k in ('heart','preg','htn','ac','liver','kidney','dm','thyroid'):
        if k in safety and trig.get(k):
            parts.append('%s(%s) — %s' % ('·'.join(trig[k][:3]), COND_KO[k], RISK_WHY[k]))
    if parts: return '구성에서 표시된 약재: ' + ' / '.join(parts[:3]) + '.'
    return ' '.join(SAFE_NOTE[k] for k in list(safety)[:2])

def axis_from(f):
    if 'axis' in f and f['axis'] in ('energy','heat','fluid','circ','form'): return f['axis']
    x, m = f.get('xing',[]), f.get('matter',[])
    if '혈' in m or any('활혈' in x0 for x0 in [f.get('sub','')]): return 'circ'
    if '열' in x or '한' in x: return 'heat'
    if '수' in m or '습' in x: return 'fluid'
    if '허' in x: return 'energy'
    return 'form'

# 1) OTC 마스터 200
for mf in MAST:
    name = mf['name']
    rich30 = F30.get(name) or F30.get(YUKMI_ALIAS.get(name,'')) or F30.get(YUKMI_REV.get(name,''))
    hm = HM_BY.get(name)
    au = AUTH.get(name)
    e = {
        'id': rich30['id'] if rich30 else mf.get('id',''),
        'name': name,
        'm100': rich30.get('m100') if rich30 else (('별표2 수재' if mf.get('baek_no') else None)),
        'baek_no': mf.get('baek_no'),
        'group': mf.get('group'),
        'otc': bool(mf.get('products')),
        'otcForms': ' · '.join(f'{k} {v}' for k,v in (mf.get('forms') or {}).items()),
        'otcProducts': [{'name':p['name'],'company':p.get('company',''),'form':p.get('form','')} for p in (mf.get('products') or [])[:3]],
        'ingredients': mf.get('ingredients') or [],
        'm30': bool(rich30),
    }
    # 본문 우선순위: 30처방 노트 > herb-match 해설 > 직접 작성
    if rich30:
        for k in ('hanja','sub','src','path','ask','period','stop','modify','differ','caution','safety','safenote','signs','axis'):
            if k in rich30: e[k] = rich30[k]
        e['herbs'] = herb_rows(mf.get('ingredients') or [h[0] for h in rich30['herbs']], rich30['herbs'])
        used_src['30'] += 1
    elif hm:
        e.update({k:hm.get(k) for k in ('hanja','sub','src','path','period','stop','modify','caution','signs')})
        e['axis'] = hm.get('axis')
        e['herbs'] = herb_rows(mf.get('ingredients') or [h[0] for h in hm['herbs']], hm['herbs'])
        e['otcEx'] = hm.get('otcEx')
        used_src['hm'] += 1
    elif au:
        e.update({k:au.get(k) for k in ('hanja','sub','path','differ','caution','signs')})
        e['herbs'] = herb_rows(mf.get('ingredients') or [])
        used_src['auth'] += 1
    else:
        e['sub'] = ''
        e['herbs'] = herb_rows(mf.get('ingredients') or [])
        used_src['none'] += 1
    if au and not rich30:
        e['hanja'] = au['hanja'] or e.get('hanja','')
        if au['sub']: e['sub'] = au['sub']
    if e['name'] in ING_FIX:
        e['herbs'] = [list(h) for h in ING_FIX[e['name']]]
        e['ingNote'] = '제품 성분표(향갈탕연조엑스) 기준. 고전 방은 총백·두시·생강을 더한다.'
    ALL.append(e)

# 2) OTC 마스터에 없는 30처방 7개
for name in MISSING30:
    f = F30[name]
    e = {
        'id': f['id'], 'name': name, 'hanja': f['hanja'], 'sub': f['sub'], 'src': f['src'],
        'm100': f.get('m100'), 'baek_no': None, 'group': 'B',
        'otc': bool(src30['OTC_EX'].get(name)), 'otcForms': '',
        'otcProducts': [{'name':x,'company':'','form':''} for x in src30['OTC_EX'].get(name, [])[:3]],
        'ingredients': [h[0] for h in f['herbs']],
        'm30': True, 'path': f['path'], 'signs': f['signs'], 'ask': f['ask'],
        'period': f['period'], 'stop': f['stop'], 'modify': f['modify'],
        'differ': f['differ'], 'caution': f['caution'], 'safety': f.get('safety',{}),
        'safenote': f.get('safenote',''), 'axis': f['axis'],
        'herbs': herb_rows([h[0] for h in f['herbs']], f['herbs']),
        'otcMod': src30['OTC_MOD'].get(name), 'otcSame': src30['OTC_SAME'].get(name),
        'otcNote': src30['OTC_NOTE'].get(name),
    }
    ALL.append(e)

# 3) 기초·핵심 11
def add_from30(name, special=False):
    f = F30[name]
    e = {
        'id': f['id'], 'name': name, 'hanja': f['hanja'], 'sub': f['sub'], 'src': f['src'],
        'm100': f.get('m100'), 'baek_no': None, 'group': None,
        'otc': bool(src30['OTC_EX'].get(name)), 'otcForms': '',
        'otcProducts': [{'name':x,'company':'','form':''} for x in src30['OTC_EX'].get(name, [])[:3]],
        'ingredients': [h[0] for h in f['herbs']],
        'm30': True, 'special': special,
        'path': f['path'], 'signs': f['signs'], 'ask': f['ask'],
        'period': f['period'], 'stop': f['stop'], 'modify': f['modify'],
        'differ': f['differ'], 'caution': f['caution'], 'safety': f.get('safety',{}),
        'safenote': f.get('safenote',''), 'axis': f['axis'],
        'herbs': herb_rows([h[0] for h in f['herbs']], f['herbs']),
        'otcMod': src30['OTC_MOD'].get(name), 'otcSame': src30['OTC_SAME'].get(name),
        'otcNote': src30['OTC_NOTE'].get(name),
    }
    ALL.append(e)

for name in SPECIALS:
    if name in F30:
        if not any(e['name'] == name for e in ALL):
            add_from30(name, True)
        for e in ALL:
            if e['name'] == name: e['special'] = True
        continue
    sp = SPEC[name]
    e = {
        'id': 'sp-'+re.sub(r'\s','',name), 'name': name, 'hanja': sp['hanja'], 'sub': sp['sub'],
        'src': '기초·핵심 처방 · 교재 보강', 'm100': None, 'baek_no': None, 'group': None,
        'otc': False, 'otcForms': '', 'otcProducts': [], 'special': True,
        'ingredients': [h[0] for h in sp['herbs']],
        'path': sp['path'], 'signs': sp['signs'], 'differ': sp['differ'], 'caution': sp['caution'],
        'herbs': [list(h) for h in sp['herbs']],
        'axis': None, 'm30': False,
    }
    ALL.append(e)

AKA = {'육미지황환':['육미지황원','육미지황탕'],'백호가인삼탕':['백호탕가인삼'],'향사평위산':['향사평위산']}
for e in ALL:
    if e['name'] in AKA: e['aka'] = AKA[e['name']]

# ---------------------------------------------------------------- 마무리 필드
def short_signs(e):
    s = e.get('signs') or []
    return s[:4]

for e in ALL:
    if not e.get('id'):
        e['id'] = 'otc-'+str(len([x for x in ALL if x.get('id','').startswith('otc-')])+1).zfill(3)
    e['signs'] = e.get('signs') or []
    e['herbs'] = e.get('herbs') or []
    e['kind'] = []
    if e.get('baek_no') or e.get('m100'): e['kind'].append('100처방')
    if e.get('otc'): e['kind'].append('OTC')
    if e.get('special') or e['name'] in SPECIALS: e['kind'].append('기초·핵심')
    if not e['kind']:
        e['kind'] = ['기초·핵심'] if e.get('m30') else ['OTC']
    # 좌표
    au = AUTH.get(e['name']) or SPEC.get(e['name'])
    if au and au.get('method'):
        e['method'], e['xing'], e['matter'], e['wei'] = au['method'], au['xing'], au['matter'], au['wei']
    else:
        meth, xing, mat, wei = classify(e)
        e.setdefault('method', meth); e.setdefault('xing', xing)
        e.setdefault('matter', mat); e.setdefault('wei', wei)
    # 한열 보정: herb-match hy
    hm = HM_BY.get(e['name'])
    if hm:
        if hm.get('hy') == '한' and '한' not in e['xing'] and '열' in e['xing']: e['xing'].remove('열'); e['xing'].insert(0,'한')
        if hm.get('hy') == '열' and '열' not in e['xing']: e['xing'].insert(0,'열')
        if hm.get('xu') == '허' and '허' not in e['xing']: e['xing'].append('허')
        if hm.get('xu') == '실' and '실' not in e['xing']: e['xing'].append('실')
    # 성질 요약
    ns = names_of(e['herbs'])
    warm = sum(1 for n in ns if (temp_of(HERB.get(n,{}).get('nature')) or 0) > 0)
    cold = sum(1 for n in ns if (temp_of(HERB.get(n,{}).get('nature')) or 0) < 0)
    temp = '溫' if warm > cold else ('寒' if cold > warm else '平')
    e['nature'] = {'temp':temp, 'warm':warm, 'cold':cold,
                   'xu':'補' if '허' in e['xing'] else ('瀉' if '실' in e['xing'] else '平')}
    # 안전
    if not e.get('safety'):
        e['safety'] = safety_of(e['herbs'])
    if not e.get('safenote'):
        e['safenote'] = safenote_of(e['herbs'], e['safety'])
    # 감별 문장이 없으면 herb-match의 범주·군약·표지로 만든다
    if not e.get('differ'):
        hmx = HM_BY.get(e['name'])
        if hmx:
            e['differ'] = '같은 «%s» 범주에서 군약은 %s. %s' % (
                hmx.get('cat',''), hmx.get('core',''), (hmx.get('signature') or '').strip())
        else:
            e['differ'] = '구성 약재와 좌표로 비교해 보세요 — 같은 치법(%s) 안에서 군약과 표지 증상이 갈림점입니다.' % ('·'.join(e.get('method') or []))
    # 레고
    e['lego'] = lego_of(e)
    # 축
    if not e.get('axis'): e['axis'] = axis_from(e)
    # 대표 제품 표기
    if e.get('otcProducts'):
        p = e['otcProducts'][0]
        e['otcRep'] = (p['name'] + (f" ({p['form']})" if p.get('form') else ''))
    else:
        e['otcRep'] = ''

# 정렬: 가나다
ALL.sort(key=lambda x: (x['name'], x['id']))

# 검증
names = [e['name'] for e in ALL]
dups = [n for n,c in collections.Counter(names).items() if c>1]
print('처방 수:', len(ALL), '중복:', dups)
print('출처:', dict(used_src))
hm_names = {f['name'] for f in HM}
bnames = [f['name'] for f in MAST if f['name'] not in hm_names]
missing_auth = [n for n in bnames if n not in AUTH and n not in F30]
print('B그룹 저작 누락:', missing_auth)
missing_spec = [n for n in SPECIALS if n not in F30 and n not in SPEC]
print('기초핵심 저작 누락:', missing_spec)
print('본초 수:', len(HERB))
noherb = [e['name'] for e in ALL if not e['herbs']]
print('약재 없는 처방:', noherb)

# ---------------------------------------------------------------- 출력
def js(v):
    return json.dumps(v, ensure_ascii=False, separators=(',',':'))

with open(os.path.join(OUT,'10_formulas.js'),'w',encoding='utf-8') as f:
    f.write('/* 한약 공부방 v2 — 처방 %d방 (OTC 마스터 200 + 기초·핵심 11 + 30처방 노트 7). gen/build_data.py 생성 */\n'%len(ALL))
    f.write('const ALLF = [\n')
    f.write(',\n'.join(js(e) for e in ALL))
    f.write('\n];\n')
    f.write('const ALLF_BY_ID = Object.fromEntries(ALLF.map(f=>[f.id,f]));\n')
    f.write('const ALLF_BY_NAME = Object.fromEntries(ALLF.map(f=>[f.name,f]));\n')
    f.write('const F30 = ALLF.filter(f=>f.m30);\n')

herb_list = sorted(HERB.values(), key=lambda h:h['name'])
with open(os.path.join(OUT,'20_herbs.js'),'w',encoding='utf-8') as f:
    f.write('/* 한약 공부방 v2 — 본초 %d종 (약징 83 + OTC·기초 처방 본초). gen/build_data.py 생성 */\n'%len(herb_list))
    f.write('const HERBS_ALL = [\n')
    f.write(',\n'.join(js(h) for h in herb_list))
    f.write('\n];\n')
    f.write('const HERB_BY_NAME = Object.fromEntries(HERBS_ALL.map(h=>[h.name,h]));\n')
    f.write('const HERB_NAME_ALIAS = %s;\n'%js(ALIAS))
    f.write('function canonHerb(n){ n=String(n||"").replace(/\\(.*?\\)/,"").trim(); return HERB_NAME_ALIAS[n]||n; }\n')

lesson_map = {l['id']: l for l in LESS}
with open(os.path.join(OUT,'30_lessons.js'),'w',encoding='utf-8') as f:
    f.write('/* 한약 공부방 v2 — 34스텝 강의 본문 (자막·교수님 노트 기반 정리). gen/build_data.py 생성 */\n')
    f.write('const LESSON_BODY = %s;\n'%js(lesson_map))

dr = {}
for c in DR:
    dr[c['category']] = {'title':c['title'], 'items':c['items']}
with open(os.path.join(OUT,'40_drchoi.js'),'w',encoding='utf-8') as f:
    f.write('/* 한약 공부방 v2 — 교수님 사이트 퀴즈 306문항 (drchoi2019.github.io/study). gen/build_data.py 생성 */\n')
    f.write('const DRCHOI = %s;\n'%js(dr))
    f.write('const DRCHOI_CATS = [\n')
    f.write(',\n'.join(js({'id':k,'title':v['title'],'n':len(v['items'])}) for k,v in dr.items()))
    f.write('\n];\n')

print('written:', OUT)
