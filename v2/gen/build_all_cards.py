#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 7트랙 46스텝 카드 모드 데이터 생성기 (쇼츠형).

1강(b0-1)은 수제 21장(gen/track1_b01_cards.json)을 그대로 쓴다 — 트랙 1 경로(build_track1_cards.py).
나머지 45스텝은 이 파일이 만든다.

설계 원칙 — 1강 수제 21장에서 뽑아낸 것
  1. 한 장 = 한 생각. 훅 제목(h2) + 요약 불릿 2~3줄 + 콜아웃. 화면 한 장을 넘기지 않는다.
  2. 표·도식·묶음은 자기 카드로 분리한다. 긴 문단과 큰 표를 한 장에 겹쳐 넣지 않는다.
  3. 긴 문단은 문장 단위 불릿으로 쪼개고 핵심어를 굵게. raw <p>를 줄줄이 싣지 않는다.
  4. 제목은 섹션명 복사가 아니라 그 카드가 전하는 결론 문장 — 핵심어에 <em> 강조.
     ‘(이어서)’ 같은 기계적 제목은 쓰지 않는다.
  5. 확인 카드는 개념 확인 2지선다 · 스피드 매칭 · 핵심어 빈칸 · OX(문장 한 군데를 바꿔서).
     ‘앞 카드 표에서, 이 칸이 맞을까요?’ 같은 어색한 확인은 쓰지 않는다.
  6. 개념 1장 ↔ 확인 1장 교대(연속 개념 최대 2장). 확인문제 3문항은 원문 그대로 src='quiz'.

입력  src/data/30b_lesson_steps.js · src/app/curriculum.js · gen/track1_cards_extras.json ·
      gen/all_cards_extras.json · gen/track1_b01_cards.json(1강)
출력  src/data/30c_cards.js   const CARD_STEPS = {...}
"""
import importlib.util
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(HERE)                     # v2/
SRC  = os.path.join(BASE, 'src')
OUT  = os.path.join(SRC, 'data', '30c_cards.js')

_spec = importlib.util.spec_from_file_location('t1', os.path.join(HERE, 'build_track1_cards.py'))
t1 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(t1)

lessons = t1.lessons
CUR = t1.CUR


def _escape_literal_angles(node, key=None):
    """본문 속 꺾쇠는 제목 표기다(<미이라>·<더 바디>) — 엔티티로 바꿔 글자로 보이게.
       도식(svg) 문자열은 실제 마크업이라 건드리지 않는다."""
    if isinstance(node, dict):
        return {k: _escape_literal_angles(v, k) for k, v in node.items()}
    if isinstance(node, list):
        return [_escape_literal_angles(v, key) for v in node]
    if isinstance(node, str) and key != 'svg':
        return re.sub(r'<([^<>]*[가-힣][^<>]*)>', lambda m: '&lt;' + m.group(1) + '&gt;', node)
    return node


lessons = {k: _escape_literal_angles(v) for k, v in lessons.items()}

TRACK1 = ['b0-1', 'b0-2', 'b0-3', 'b0-4', 'b0-5', 'b0-6', 'b1', 'b2', 'b3', 'b4', 'b5']
NEW = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm8b', 'm9',
       'c0', 'c1', 'c2', 'c3', 'c4', 'c4b', 'c5', 'c6', 'c6b', 'c7', 'c8', 'c9',
       'o1', 'o2', 'o3', 'o4',
       'e1', 'e2', 'e3',
       'd1', 'd2', 'd3', 'd4', 'd5', 'd6']
ALL_STEPS = TRACK1 + NEW
assert len(ALL_STEPS) == 46, len(ALL_STEPS)

extras = json.load(open(os.path.join(HERE, 'track1_cards_extras.json'), encoding='utf-8'))
extras_new = json.load(open(os.path.join(HERE, 'all_cards_extras.json'), encoding='utf-8'))
for _k, _v in extras_new.items():
    if _k != '_note':
        extras[_k] = extras.get(_k, []) + _v


def _names(path):
    txt = open(path, encoding='utf-8').read()
    return set(re.findall(r'"name"\s*:\s*"([^"]+)"', txt))


HERBS = _names(os.path.join(SRC, 'data', '20_herbs.js'))
FORMS = _names(os.path.join(SRC, 'data', '10_formulas.js'))

STOP = set('''그래서 그러나 그리고 이것 저것 그것 우리 사람 환자 때로 하지 없는 있다 없다 같다
이런 저런 모든 어떤 다른 같은 하나 둘 셋 때문 경우 상태 의미 이야기 문제 방법 생각 공부
스텝 처방 본초 약재 증상 치료 정도 기준 내용 설명 첫째 둘째 셋째 이제 여기 저기 지금
교수님 여러분 본문 표 도식 강의 수업 시간 정도 부분 다음 먼저 나중 마지막 처음
아니라 아니다 것이다 것을 것이 위해 위한 통해 대해 따라 대개 서로 아주 조금
모두 대부분 가장 매우 정말 사실 각각 직접 함께 다시 동시 그때 이때 요즘 최근
'''.split())

MAX_CONCEPT_RUN = 2
BUDGET = 3.15          # 카드 한 장 무게 상한 — 1강 수제 카드 2.1~3.6 에 맞춤


# ── 공통 유틸 ────────────────────────────────────────────────────────────────
def strip(t):
    t = re.sub(r'<[^>]+>', ' ', str(t or ''))
    t = t.replace('&nbsp;', ' ')
    return re.sub(r'\s+', ' ', t).strip()


def sentences(text):
    out = []
    for part in re.split(r'(?<=[.!?])\s+', strip(text)):
        part = part.strip()
        if part:
            out.append(part)
    return out


def uniq(seq):
    seen = set()
    out = []
    for x in seq:
        if x and x not in seen:
            seen.add(x)
            out.append(x)
    return out


def rotate(seq, k):
    if not seq:
        return seq
    k %= len(seq)
    return seq[k:] + seq[:k]


def step_text(s):
    return ' '.join(strip(b.get('text', '')) for b in s['blocks'])


def plain(txt):
    return re.sub(r'<[^>]+>', '', str(txt or ''))


# ── 카드 무게 ────────────────────────────────────────────────────────────────
def wb(b):
    """출력 블록 무게 — ycFit 배율이 0.8 아래로 내려가지 않는 선"""
    t = b['t']
    tx = strip(b.get('text', ''))
    if t == 'bul':
        return 0.26 + sum(len(strip(x)) for x in b['items']) / 210.0
    if t == 'lead':
        return 0.30 + len(tx) / 240.0
    if t == 'note':
        return 0.46 + len(tx) / 330.0
    if t == 'quote':
        return 0.40 + len(tx) / 380.0
    if t == 'fig':
        return 2.0
    if t == 'table':
        return 0.75 + 0.20 * len(b['rows'])
    if t in ('tiles', 'duo', 'reasons'):
        return 0.55 + 0.30 * len(b['items'])
    if t == 'p':
        return 0.20 + len(tx) / 235.0
    return 0.4


def card_w(card):
    return 0.62 + sum(wb(b) for b in card.get('blocks', []))


# ── 어휘 — 빈칸·OX 보기를 만들 때 쓰는 ‘이름’ ───────────────────────────────
JUNK = set('''번째 다섯 여섯 일곱 이유 보조 종류 방향 부분 내용 설명 기준 다음 처음 마지막
사람 환자 때로 우리 저것 이것 그것 모든 어떤 같은 하나 둘 셋 넷 열 가지 편
'''.split())


def _namelike(tok):
    tok = strip(tok).strip('“”\'‘’·、,.')
    if not (2 <= len(tok) <= 14):
        return False
    if not re.search(r'[가-힣]', tok):
        return False
    if tok in STOP or tok in JUNK:
        return False
    if tok in HERBS or tok in FORMS:
        return True
    if re.search(r'(습니다|합니다|입니다|였다|된다|하는|있는|없는|되는|으로|에서|부터|까지)$', tok):
        return False
    if tok[-1] in '다요죠고면지여며게아어나든한된인는은을를이가과와도만로서습하되에의라까네군커러기':
        return False
    if any(x in tok for x in '()[]{}“”‘’"\''):
        return False
    if tok.startswith('－') or tok.startswith('+') or tok.startswith('·') or tok.endswith('·'):
        return False
    return True


def step_vocab(s):
    """빈칸·OX 보기로 쓸 ‘이름’ — 표의 첫 열·짧은 칸, 묶음의 이름, 소제목, 본초·처방명"""
    vocab = {}

    def add(tok, cls='name'):
        tok = strip(tok).strip('“”\'‘’·、,.')
        if _namelike(tok):
            vocab.setdefault(tok, cls)

    for b in s['blocks']:
        if b['t'] == 'tbl':
            for r in b['rows']:
                for ci, cell in enumerate(r):
                    if ci == 0:
                        add(cell)
            for ci in range(1, len(b['head'])):
                pairs = col_pairs(b, ci)
                if not pairs:
                    continue
                avg = sum(len(p[1]) for p in pairs) / float(len(pairs))
                if avg > 16:
                    continue
                for _, v in pairs:
                    if ' ' not in strip(v):
                        add(v)
        if b['t'] in ('tiles', 'duo', 'reasons', 'map'):
            for it in b['items']:
                for k in ('n', 'k', 'a', 'h'):
                    tok = it.get(k, '')
                    if ' ' not in strip(tok):
                        add(tok)
        if b['t'] == 'h':
            for seg in re.split(r'—|·', b['text']):
                for tok in re.split(r'\s+', seg):
                    add(re.sub(r'[(\\[{][^)\\]}]*[)\\]}]', ' ', tok))
    for line in (s.get('takeaways') or s.get('keyTakeaways') or []):
        head = line.split('—')[0]
        for tok in re.split(r'[·,、/()\[\]\s]+', head):
            tok = strip(tok).strip('“”\'‘’')
            if _namelike(tok) and len(tok) >= 2:
                vocab[tok] = 'key'
    text = step_text(s)
    for name in sorted(HERBS | FORMS):
        if name in text:
            vocab[name] = 'herb' if name in HERBS else 'form'
    for k in list(vocab):
        if k in HERBS:
            vocab[k] = 'herb'
        elif k in FORMS:
            vocab[k] = 'form'
        elif vocab[k] == 'name' and text.count(k) >= 3 and len(k) >= 2:
            vocab[k] = 'key'          # 스텝 안에서 여러 번 나오는 말 = 그 스텝의 핵심어
    return {k: v for k, v in vocab.items() if k in text}


# ── 제목(훅) 만들기 ──────────────────────────────────────────────────────────
CONNECT = ('그래서 ', '그런데 ', '그리고 ', '또 ', '즉 ', '결국 ', '예를 들어 ', '그러므로 ',
           '따라서 ', '하지만 ', '그러나 ', '이때 ', '그러면 ', '여기서 ', '이는 ', '이렇게 ',
           '실제로 ', '다만 ', '먼저 ', '그 뒤 ', '결과적으로 ', '정리하면 ')


def delead(s):
    s = strip(s)
    s = re.sub(r'^[“”"\'‘’(（]\s*', '', s)
    for c in CONNECT:
        if s.startswith(c):
            s = s[len(c):]
            break
    return s.strip()


def em_span(txt, term):
    i = txt.find(term)
    if i < 0:
        return txt
    return txt[:i] + '<em>' + term + '</em>' + txt[i + len(term):]


CLS_RANK = {'key': 0, 'form': 1, 'herb': 2, 'name': 3}


def em_best(txt, vocab, limit=26):
    """제목 속 핵심어에 <em> — 낱말 경계가 깨끗한 것만, 없으면 마지막 마디를 강조한다"""
    if '<em>' in txt:
        return txt
    cands = []
    for t in vocab:
        if len(t) < 2 or t not in txt:
            continue
        i = txt.find(t)
        a = txt[i - 1] if i > 0 else ' '
        b2 = txt[i + len(t)] if i + len(t) < len(txt) else ' '
        if re.match(r'[\uac00-\ud7a3A-Za-z0-9]', a) or re.match(r'[\uac00-\ud7a3A-Za-z0-9]', b2):
            continue
        cands.append(t)
    cands.sort(key=lambda t: (CLS_RANK.get(vocab[t], 9), -len(t)))
    for t in cands:
        if len(t) >= 3 or vocab[t] in ('key', 'form', 'herb'):
            return em_span(txt, t)
    i = txt.rfind(', ')
    if i > 6 and len(txt) - i - 2 <= limit:
        return txt[:i + 2] + '<em>' + txt[i + 2:] + '</em>'
    m = re.search(r'(아니라\s+.+)$', txt)
    if m and len(m.group(1)) <= limit:
        k = m.start(1)
        return txt[:k] + '<em>' + txt[k:] + '</em>'
    for suf in ('에서는 ', '에게는 ', '은 ', '는 ', '이 ', '가 '):
        k = txt.find(suf)
        rest = len(txt) - k - len(suf)
        if k > 0 and 8 <= rest <= limit:
            return txt[:k + len(suf)] + '<em>' + txt[k + len(suf):] + '</em>'
    return txt


def label_of(sent, vocab):
    """문장을 제목으로 쓸 수 없을 만치 길 때 — 주어구/핵심어만 떼어 라벨로"""
    s = delead(sent)
    m = re.match(r'^(.{2,24}?)(?:은|는|이|가|을|를|에서|에게|으로|로)\s', s)
    if m and len(m.group(1).strip()) >= 2:
        return em_best(m.group(1).strip(), vocab)
    cands = [t for t in vocab if t in s and len(t) >= 2]
    cands.sort(key=lambda t: (CLS_RANK.get(vocab[t], 9), -len(t)))
    if cands:
        return em_best(cands[0], vocab)
    return em_best(hook_of(s, vocab, 30), vocab)


def hook_of(sent, vocab, limit=58):
    """카드 제목 — 그 카드가 전하는 결론 문장(자르지 않는다. 길면 호출부가 라벨을 쓴다)"""
    s = delead(sent)
    s = re.sub(r'[”"\'’]+$', '', s).strip()
    return em_best(s, vocab)


def tail_hook(tail, vocab):
    """소제목의 ‘— 뒤’ 문장을 그대로 훅으로"""
    s = strip(tail)
    return em_best(s, vocab) if s else ''


# ── 본문 블록 → 카드 블록 ────────────────────────────────────────────────────
def to_block(b, drop_title=False):
    t = b['t']
    if t == 'p':
        return {'t': 'p', 'text': b['text']}
    if t == 'h':
        return {'t': 'h', 'text': b['text']}
    if t == 'q':
        by = ' · '.join([x for x in [b.get('label'), b.get('by')] if x])
        if len(by) > 90:
            by = by[:88] + '…'
        return {'t': 'quote', 'text': b['text'], 'by': by}
    if t == 'quote':
        return {'t': 'quote', 'text': b['text'], 'by': b.get('by', '')}
    if t == 'analogy':
        return {'t': 'note', 'title': '' if drop_title else '비유 · ' + b.get('title', ''),
                'text': b['text']}
    if t == 'note':
        return {'t': 'note', 'title': '' if drop_title else b.get('title', ''),
                'text': b['text'], 'kind': b.get('kind', '')}
    if t == 'svg':
        return {'t': 'fig', 'svg': b['svg'], 'title': '' if drop_title else b.get('title', ''),
                'cap': b.get('cap', '')}
    if t == 'tbl':
        return {'t': 'table', 'head': b['head'], 'w': b.get('widths') or [], 'rows': b['rows']}
    if t == 'tiles':
        return {'t': 'tiles', 'title': '' if drop_title else b.get('title', ''),
                'items': [[i['a'], i['n'], i.get('d', '')] for i in b['items']]}
    if t == 'duo':
        return {'t': 'duo', 'title': '' if drop_title else b.get('title', ''),
                'items': [[i['k'], i['h'], i.get('d', '')] for i in b['items']]}
    if t == 'reasons':
        return {'t': 'reasons', 'title': '' if drop_title else b.get('title', ''),
                'items': [[i['k'], i['h'], i.get('d', '')] for i in b['items']]}
    if t == 'map':
        items = []
        for it in b['items']:
            d = it.get('d', '')
            c = it.get('c', '')
            items.append([it['k'], it['n'], (c + ' — ' + d) if c else d])
        return {'t': 'tiles', 'title': '' if drop_title else b.get('title', ''), 'items': items}
    return {'t': 'p', 'text': b.get('text', '')}


# ── 표·묶음 다루기 ───────────────────────────────────────────────────────────
def col_pairs(b, ci):
    vals = []
    for r in b['rows']:
        v = strip(r[ci]) if ci < len(r) else ''
        if v:
            vals.append(v)
    if len(set(vals)) != len(vals):
        return None
    pairs = []
    seen_left = set()
    for r in b['rows']:
        if ci >= len(r):
            continue
        left, right = strip(r[0]), strip(r[ci])
        if not right or left in seen_left:
            continue
        seen_left.add(left)
        pairs.append((left, right))
    return pairs


def short_cols(b):
    out = []
    for ci in range(1, len(b['head'])):
        pairs = col_pairs(b, ci)
        if not pairs or len(pairs) < 3:
            continue
        out.append((ci, sum(len(p[1]) for p in pairs) / float(len(pairs)), pairs))
    return out


def tbl_cols(b):
    head = [strip(h) for h in b['head']]
    return [h for h in head if h]


def tbl_title(b, vocab):
    """표 카드 제목 — 열 이름에서 뽑는다 (‘갈래별 표지’ 처럼)"""
    head = [strip(h) for h in b['head']]
    generic = {'구분', '처방', '단계', '갈래', '종류', '항목', '시대·단위', '층위', '분류'}
    named = [(i, h) for i, h in enumerate(head) if h]
    if len(head) >= 3 and head[1] and head[2]:
        if not head[0] or head[0] in generic:
            return '<em>%s</em> ↔ %s' % (head[1], head[2])
        return em_best('%s별 %s' % (head[0], head[1]), vocab)
    if len(named) >= 2:
        return '%s별 <em>%s</em>' % (named[0][1], named[1][1])
    if named:
        return '<em>%s</em>' % named[0][1]
    return '한 표로 정리'


def tbl_foot(b):
    c = [strip(x) for x in b['head'] if strip(x)]
    return '표로 한 번에 — %s.' % ' · '.join(c[:3]) if c else ''


def split_wide_table(b):
    """열이 다섯 이상인 표는 폭을 나눠 여러 장으로 — 좁은 화면에서 다섯 열은 읽기 어렵다"""
    head = b['head']
    rows = b['rows']
    if len(head) <= 4:
        return [b]
    cols = list(range(1, len(head)))
    step = 2 if len(cols) > 3 else 3
    out = []
    for i in range(0, len(cols), step):
        pick = cols[i:i + step]
        out.append({'t': 'tbl', 'head': [head[0]] + [head[c] for c in pick],
                    'widths': [],
                    'rows': [[r[0]] + [r[c] if c < len(r) else '' for c in pick] for r in rows]})
    return out


def fig_title(b, vocab):
    ti = strip(b.get('title', ''))
    if ' — ' in ti:
        a, x = ti.split(' — ', 1)
        return '%s — <em>%s</em>' % (a, x)
    if ti:
        return em_best(ti, vocab)
    cap = sentences(b.get('cap', ''))
    return hook_of(cap[0], vocab) if cap else '그림으로 보기'


def grp_title(b, vocab):
    ti = strip(b.get('title', ''))
    if ti:
        return em_best(ti, vocab)
    pairs = t1.item_pairs(b) or []
    if pairs:
        return em_best('%s · %s' % (pairs[0][0], pairs[0][1]), vocab)
    return '묶어서 보기'


def mk_match(pairs, left_h, right_h, tag, glyph, h2, sub, hint):
    if len(pairs) < 3:
        return None
    pick = pairs[:4]
    return {'t': 'match', 'glyph': glyph, 'tag': tag, 'h2': h2, 'sub': sub,
            'pairs': pick, 'hint': hint,
            'why': '정답 — ' + ' · '.join('%s: %s' % (a, x) for a, x in pick)}


# ── 문장 하나로 만드는 확인 카드 ─────────────────────────────────────────────
def pick_distractors(term, vocab, sentence, seed):
    if term in FORMS:
        pool = [x for x in vocab if x in FORMS]
    elif term in HERBS:
        pool = [x for x in vocab if x in HERBS]
    else:
        pool = [x for x in vocab if x not in FORMS and x not in HERBS
                and abs(len(x) - len(term)) <= 4]
    pool = uniq([x for x in pool
                 if x != term and x in vocab and x not in sentence and term not in x and x not in term
                 and x not in STOP and 2 <= len(x) <= 14
                 and (' ' in x) == (' ' in term)
                 and (x in HERBS or x in FORMS or abs(len(x) - len(term)) <= 4)])
    if len(pool) < 3:
        return None
    return rotate(pool, seed)[:3]


def key_term(sent, vocab):
    """문장에서 빈칸으로 가릴 핵심어 — 본초·처방명 > 키워드 > 긴 이름, 낱말 경계가 깨끗한 것만"""
    cands = [t for t in vocab if len(t) >= 2 and t not in STOP and len(t) <= 12
             and (vocab[t] in ('key', 'form', 'herb') or len(t) >= 3)
             and free_standing(sent, t, vocab)]
    if not cands:
        return None
    cands.sort(key=lambda t: (CLS_RANK.get(vocab[t], 9), -len(t)))
    return cands[0]


def free_standing(sent, term, vocab=None):
    """문장 안에서 그 낱말이 다른 낱말의 일부가 아니고, 문장에 한 번만 나오는지"""
    if sent.count(term) != 1:
        return False
    i = sent.find(term)
    a = sent[i - 1] if i > 0 else ' '
    b = sent[i + len(term)] if i + len(term) < len(sent) else ' '
    if re.match(r'[\uac00-\ud7a3A-Za-z0-9]', a) or re.match(r'[\uac00-\ud7a3A-Za-z0-9]', b):
        return False
    if vocab:
        for other in vocab:
            if other != term and term in other and other in sent:
                return False
    return True


BLANK_T = ['빈칸 하나 — 방금 문장의 열쇠',
           '빈칸 — 카드에서 읽은 문장 그대로',
           '한 단어만 채우면 됩니다',
           '빈칸 채우기 — 어느 말이 들어갈까요?']
BLANK_S = ['카드에서 읽은 문장 그대로입니다.',
           '방금 카드의 문장 하나에서 한 단어를 가렸습니다.',
           '앞 카드의 결론 문장입니다.']
OX_T = ['이 문장, 카드에 그대로 있었을까요?',
        '맞을까요? — 방금 카드에서 나온 문장',
        '카드 문장 그대로인가요?',
        '한 군데 바뀌었을 수도 있습니다']


def blank_sent(sent, vocab, seed):
    term = key_term(sent, vocab)
    if not term:
        return None
    ds = pick_distractors(term, vocab, sent, seed)
    if not ds:
        return None
    opts = rotate([term] + ds, seed % 4)
    return {'t': 'blank', 'glyph': '?', 'tag': '확인 · 빈칸',
            'h2': BLANK_T[seed % len(BLANK_T)],
            'sub': BLANK_S[seed % len(BLANK_S)],
            'line': t1.esc(sent).replace(t1.esc(term), '<span class="blank">?</span>'),
            'opts': [t1.esc(o) for o in opts], 'ans': opts.index(term),
            'why': '정답 — %s. 본문: “%s”' % (term, sent)}


def ox_sent(sent, vocab, seed):
    """카드 문장 그대로(⭕) 또는 핵심약 이름 한 군데만 바꾼 문장(❌) — 어느 쪽인지는 말하지 않는다"""
    swap = None
    if seed % 2 == 1:
        cands = [t for t in vocab
                 if (t in HERBS or t in FORMS or (vocab[t] == 'key' and len(t) >= 3))
                 and free_standing(sent, t, vocab)]
        cands.sort(key=lambda t: (CLS_RANK.get(vocab[t], 9), -len(t)))
        for term in cands[:3]:
            ds = pick_distractors(term, vocab, sent, seed)
            if ds:
                swap = (term, ds[seed % len(ds)])
                break
    if not swap:
        return {'t': 'ox', 'glyph': '◉', 'tag': '확인 · OX',
                'h2': OX_T[seed % len(OX_T)],
                'sub': '방금 카드에서 나온 문장 — 그대로인지, 한 군데 바뀌었는지.',
                'claim': t1.esc(sent), 'ans': True,
                'why': '맞습니다 — 카드에 이 문장 그대로 있었습니다.'}
    term, other = swap
    claim = sent.replace(term, other, 1)
    return {'t': 'ox', 'glyph': '◉', 'tag': '확인 · OX',
            'h2': OX_T[seed % len(OX_T)],
            'sub': '방금 카드에서 나온 문장 — 그대로인지, 한 군데 바뀌었는지.',
            'claim': t1.esc(claim), 'ans': False,
            'why': '아닙니다 — 카드에는 ‘%s’였습니다. 본문: “%s”' % (term, sent)}


def qa2_tbl(b, seed):
    cols = [c for c in short_cols(b) if c[1] <= 30]
    if not cols:
        return None
    ci, avg, pairs = cols[seed % len(cols)]
    i = seed % len(pairs)
    left, right = pairs[i]
    others = [p[1] for j, p in enumerate(pairs) if j != i and p[1] != right]
    if not others:
        return None
    other = others[(seed * 3) % len(others)]
    opts = rotate([right, other], seed % 2)
    head = strip(b['head'][ci]) or '값'
    return {'t': 'qa', 'glyph': '表', 'tag': '확인 · 표', 'n': 2,
            'h2': '‘%s’의 ‘%s’는 <em>어느 쪽</em>일까요?' % (t1.esc(left), t1.esc(head)),
            'sub': '방금 표의 두 줄을 나란히 놓았습니다.',
            'opts': [t1.esc(o) for o in opts], 'ans': opts.index(right),
            'why': '정답 — ‘%s’의 ‘%s’은 ‘%s’입니다.' % (left, head, right)}


def qa4_tbl(b, seed):
    cols = short_cols(b)
    if not cols:
        return None
    ci, avg, pairs = max(cols, key=lambda c: c[1])
    if avg < 12:
        return None
    pairs = [p for p in pairs if len(p[0]) <= 14]
    if len(pairs) < 3:
        return None
    if len(pairs) > 4:
        pairs = rotate(pairs, seed)[:4]
    left, right = pairs[seed % len(pairs)]
    opts = rotate([p[0] for p in pairs], seed * 2 + 1)
    if len(set(opts)) != len(opts) or left not in opts:
        return None
    head0 = strip(b['head'][0]) or '것'
    return {'t': 'qa', 'glyph': '?', 'tag': '확인 · 사례', 'n': 4,
            'h2': '‘%s’ — 어느 <em>%s</em>일까요?' % (t1.esc(right), t1.esc(head0)),
            'sub': '방금 표에서 한 줄을 가져왔습니다.',
            'opts': [t1.esc(o) for o in opts], 'ans': opts.index(left),
            'why': '정답 — %s. ‘%s’ 칸이 ‘%s’인 줄입니다.' % (left, strip(b['head'][ci]), right)}


def ox_tbl(b, seed):
    cols = []
    for ci in range(1, len(b['head'])):
        h = strip(b['head'][ci]) or ('%d열' % (ci + 1))
        pairs = col_pairs(b, ci)
        if not pairs or len(pairs) < 3:
            continue
        avg = sum(len(p[1]) for p in pairs) / float(len(pairs))
        if avg > 44:
            continue
        cols.append((ci, h, pairs))
    if not cols:
        return None
    ci, h, pairs = cols[seed % len(cols)]
    i = (seed // 3) % len(pairs)
    left, right = pairs[i]
    if seed % 2 == 1:
        others = [p[1] for j, p in enumerate(pairs) if p[1] != right]
        if others:
            other = others[(seed * 5) % len(others)]
            return {'t': 'ox', 'glyph': '◉', 'tag': '확인 · OX',
                    'h2': '이 설명, 맞을까요?', 'sub': '방금 표에서 한 줄을 가져왔습니다.',
                    'claim': '‘%s’의 ‘%s’는 <b>%s</b>입니다' % (t1.esc(left), t1.esc(h), t1.esc(other)),
                    'ans': False,
                    'why': '아닙니다 — ‘%s’의 ‘%s’는 ‘%s’입니다.' % (left, h, right)}
    return {'t': 'ox', 'glyph': '◉', 'tag': '확인 · OX',
            'h2': '이 설명, 맞을까요?', 'sub': '방금 표에서 한 줄을 가져왔습니다.',
            'claim': '‘%s’의 ‘%s’는 <b>%s</b>입니다' % (t1.esc(left), t1.esc(h), t1.esc(right)),
            'ans': True,
            'why': '맞습니다 — 표에서 ‘%s’의 ‘%s’는 ‘%s’입니다.' % (left, h, right)}


def blank_cell(b, seed):
    cols = [c for c in short_cols(b) if c[1] <= 22]
    if not cols:
        return None
    ci, avg, pairs = min(cols, key=lambda c: c[1])
    pairs = [p for p in pairs if ' ' not in p[1]][:4]
    if len(pairs) < 3:
        return None
    left, right = pairs[seed % len(pairs)]
    opts = rotate([p[1] for p in pairs], seed * 3 + 1)
    head = strip(b['head'][ci]) or '값'
    return {'t': 'blank', 'glyph': '表', 'tag': '확인 · 빈칸',
            'h2': '빈칸 하나 — 표의 한 칸',
            'sub': '방금 표의 ‘%s’ 칸입니다.' % t1.esc(head),
            'line': '%s의 %s — <span class="blank">?</span>' % (t1.esc(left), t1.esc(head)),
            'opts': [t1.esc(o) for o in opts], 'ans': opts.index(right),
            'why': '정답 — %s의 %s는 ‘%s’입니다.' % (left, head, right)}


def qa2_items(b, seed):
    pairs = t1.item_pairs(b)
    if not pairs or len(pairs) < 3:
        return None
    i = seed % len(pairs)
    left, right = pairs[i]
    others = [p[1] for j, p in enumerate(pairs) if j != i and p[1] != right]
    if not others:
        return None
    other = others[(seed * 3) % len(others)]
    opts = rotate([right, other], seed % 2)
    return {'t': 'qa', 'glyph': '⇄', 'tag': '확인 · 짝', 'n': 2,
            'h2': '‘%s’ — <em>어느 쪽</em>일까요?' % t1.esc(left),
            'sub': '방금 카드의 묶음에서 두 개를 나란히 놓았습니다.',
            'opts': [t1.esc(o) for o in opts], 'ans': opts.index(right),
            'why': '정답 — %s: %s' % (left, right)}


def blank_items(b, seed):
    pairs = t1.item_pairs(b)
    if not pairs:
        return None
    if len(pairs) > 4:
        pairs = pairs[:4]
    left, right = pairs[seed % len(pairs)]
    opts = rotate([p[1] for p in pairs], seed * 3 + 1)
    if right not in opts:
        return None
    return {'t': 'blank', 'glyph': '?', 'tag': '확인 · 빈칸',
            'h2': '빈칸 하나 — 방금 묶음에서',
            'sub': '카드에서 짝지어 본 내용입니다.',
            'line': '%s — <span class="blank">?</span>' % t1.esc(left),
            'opts': [t1.esc(o) for o in opts], 'ans': opts.index(right),
            'why': '정답 — %s: %s' % (left, right)}


def match_tbl(b, seed):
    cols = [c for c in short_cols(b) if c[1] <= 46]
    if not cols:
        return None
    ci, avg, pairs = min(cols, key=lambda c: c[1])
    head0 = strip(b['head'][0]) or '구분'
    headc = strip(b['head'][ci]) or '값'
    pairs = pairs[:4]
    return mk_match(pairs, head0, headc, '확인 · 표',
                    '⇄',
                    '‘%s’ · ‘%s’ — <em>짝</em>을 맞춰 보세요' % (t1.esc(head0), t1.esc(headc)),
                    '%d쌍 — 왼쪽 하나, 오른쪽 하나.' % len(pairs),
                    '방금 표의 ‘%s’·‘%s’ 칸 그대로입니다.' % (head0, headc))


def match_grp(b, seed):
    pairs = t1.item_pairs(b)
    if not pairs or len(pairs) < 3:
        return None
    if sum(len(p[1]) for p in pairs) / float(len(pairs)) > 42:
        return None
    h2 = grp_title(b, {})
    return mk_match(pairs[:4], '왼쪽', '오른쪽', '확인 · 짝', '⇄',
                    h2 + ' — <em>짝</em>을 이어 보세요',
                    '%d쌍 — 왼쪽 하나, 오른쪽 하나.' % min(len(pairs), 4),
                    '방금 카드의 묶음 그대로입니다.')


# ── 스텝 → 섹션 나누기 ───────────────────────────────────────────────────────
def sections(s):
    out = []
    cur = {'tag': '훅 · 여는 질문', 'tail': '', 'blocks': []}
    for bi, b in enumerate(s['blocks']):
        if b['t'] in ('p', 'note', 'quote', 'analogy', 'svg', 'tbl', 'q', 'tiles', 'duo',
                      'reasons', 'map'):
            cur['blocks'].append((bi, b))
        elif b['t'] == 'h':
            if cur['blocks'] or cur['tail']:
                out.append(cur)
            tag, tail = t1.head_split(b['text'])
            cur = {'tag': tag, 'tail': tail or tag, 'blocks': []}
    if cur['blocks'] or cur['tail']:
        out.append(cur)
    return [x for x in out if x['blocks']]


def text_units(sec):
    """섹션 안에서 문단은 문장으로 쪼개고, 콜아웃·표·도식은 제자리에 둔다"""
    units = []
    pend = []
    for bi, b in sec['blocks']:
        if b['t'] == 'p':
            for sent in sentences(b['text']):
                pend.append((bi, sent))
            continue
        if pend:
            units.append(('text', pend))
            pend = []
        if b['t'] in ('note', 'analogy', 'quote', 'q'):
            units.append(('call', bi, b))
        elif b['t'] == 'svg':
            units.append(('fig', bi, b))
        elif b['t'] == 'tbl':
            units.append(('tbl', bi, b))
        elif b['t'] in ('tiles', 'duo', 'reasons', 'map'):
            units.append(('grp', bi, b))
    if pend:
        units.append(('text', pend))
    return units


def chunk_sents(sents, max_n=4, max_chars=340):
    out = []
    cur = []
    for bi, sent in sents:
        if cur and (len(cur) >= max_n or sum(len(x[1]) for x in cur) + len(sent) > max_chars):
            out.append(cur)
            cur = []
        cur.append((bi, sent))
    if cur:
        out.append(cur)
    return out


BAD_TEND = re.compile(r'(때문입니다|때문이다|것입니다|것이다|수 있습니다|줄 압니다|봅니다|보십시오|말합니다)[.!?]?$')
BAD_START = ('이 ', '그 ', '저 ', '여기 ', '이것', '그것', '저것', '그런', '이런', '저런', '그리고 ', '또 ')


def title_score(sent, vocab):
    s = delead(sent)
    if len(s) < 14:
        return -99
    sc = 0
    if BAD_TEND.search(s):
        sc -= 7
    if s.startswith(BAD_START):
        sc -= 5
    if 24 <= len(s) <= 58:
        sc += 3
    elif len(s) > 74:
        sc -= 3
    if re.search(r'(입니다|됩니다|습니다|이다|한다)[.!?]?$', s):
        sc += 2
    if '‘' in s or '“' in s:
        sc += 1
    sc += min(3, sum(1 for t in vocab if t in s and len(t) >= 3))
    return sc


def best_sentence(chunk, vocab):
    """카드 제목으로 쓸 문장 — 결론다운 문장을 고른다"""
    ranked = sorted(chunk, key=lambda it: -title_score(it[1], vocab))
    best = ranked[0]
    if title_score(best[1], vocab) < 0:
        return None
    return best


def bold_terms(sent, vocab):
    txt = sent
    cands = [t for t in vocab if t in txt and len(t) >= 3 and t not in STOP]
    cands.sort(key=lambda t: (CLS_RANK.get(vocab[t], 9), -len(t)))
    used = []
    for t in cands[:2]:
        if any(t in u or u in t for u in used):
            continue
        used.append(t)
    for t in used:
        txt = txt.replace(t, '<b>' + t + '</b>', 1)
    return txt


# ── 개념 카드 만들기 ─────────────────────────────────────────────────────────
def build_concepts(s, sid):
    s['blocks'] = s['blocks']
    vocab = step_vocab(s)
    title = re.sub(r'^Step\s*\d+\s*·\s*', '', CUR[sid]['title'])
    cards = []
    secs = sections(s)
    for si, sec in enumerate(secs):
        units = text_units(sec)
        first_in_sec = True
        for unit in units:
            if unit[0] == 'text':
                for ci, chunk in enumerate(chunk_sents(unit[1])):
                    have_tail = bool(sec['tail']) and first_in_sec
                    claim = None if have_tail else best_sentence(chunk, vocab)
                    sub = ''
                    if have_tail:
                        h2 = tail_hook(sec['tail'], vocab)
                        bullets = [(bi, bold_terms(sent, vocab)) for bi, sent in chunk]
                    elif claim and len(delead(claim[1])) <= 60:
                        h2 = hook_of(claim[1], vocab)
                        rest = [x for x in chunk if x is not claim]
                        if rest and len(rest[0][1]) <= 92:
                            sub = bold_terms(rest[0][1], vocab)
                            rest = rest[1:]
                        bullets = [(bi, bold_terms(sent, vocab)) for bi, sent in rest]
                    else:
                        # 제목으로 쓰기엔 문장이 길다 — 주어구만 라벨로 하고 문장은 불릿에 그대로 남긴다
                        h2 = label_of((claim or chunk[0])[1], vocab)
                        bullets = [(bi, bold_terms(sent, vocab)) for bi, sent in chunk]
                    blocks = []
                    if bullets:
                        blocks.append({'t': 'bul', 'items': [x[1] for x in bullets]})
                    elif chunk:
                        blocks.append({'t': 'lead', 'text': bold_terms(chunk[0][1], vocab)})
                    src = uniq([bi for bi, _ in chunk])
                    card = {'t': 'concept', 'tag': sec['tag'] if first_in_sec else sec['tag'],
                            'h2': h2, 'sub': sub, 'blocks': blocks, 'glyph': '藥',
                            '_src': src, '_sec': si}
                    cards.append(card)
                    first_in_sec = False
            elif unit[0] == 'call':
                bi, b = unit[1], unit[2]
                ti = strip(b.get('title', ''))
                use_tail = bool(first_in_sec and sec['tail'])
                block = to_block(b, drop_title=not (use_tail and ti))
                if block['t'] == 'quote':
                    q = sentences(b['text'])
                    h2 = tail_hook(sec['tail'], vocab) if use_tail \
                        else (hook_of(q[0], vocab) if q else '말 그대로')
                    sub = b.get('by') or b.get('label') or ''
                elif len(strip(b.get('text', ''))) > 130:
                    # 긴 메모는 주황 박스 한 덩어리로 두면 벽이 된다 — 제목을 훅으로, 본문은 불릿으로
                    block = {'t': 'bul', 'items': [bold_terms(x, vocab) for x in sentences(b['text'])]}
                    h2 = tail_hook(sec['tail'], vocab) if use_tail else (
                        em_best(ti, vocab) if ti else
                        (hook_of(sentences(b['text'])[0], vocab) if sentences(b['text']) else '한 가지 더'))
                    sub = ''
                else:
                    h2 = tail_hook(sec['tail'], vocab) if use_tail else (
                        em_best(ti, vocab) if ti else
                        (hook_of(sentences(b['text'])[0], vocab) if sentences(b['text']) else '한 가지 더'))
                    sub = ''
                card = {'t': 'concept', 'tag': sec['tag'], 'h2': h2, 'sub': sub,
                        'blocks': [block], 'glyph': '藥', '_src': [bi], '_sec': si}
                # 바로 앞 카드(같은 섹션·문단)에 붙일 수 있으면 붙인다 — 글이 짧은 콜아웃은 한 장에
                prev = cards[-1] if cards else None
                if (prev and prev['_sec'] == si and prev['blocks']
                        and prev['blocks'][-1]['t'] in ('bul', 'p')
                        and card_w(prev) + wb(block) <= BUDGET):
                    prev['blocks'].append(block)
                    prev['_src'].append(bi)
                else:
                    cards.append(card)
                first_in_sec = False
            elif unit[0] == 'tbl':
                bi, b = unit[1], unit[2]
                use_tail = bool(first_in_sec and sec['tail'])
                parts = split_wide_table(b)
                for pi, pb in enumerate(parts):
                    if use_tail and pi == 0:
                        h2 = tail_hook(sec['tail'], vocab)
                    else:
                        h2 = tbl_title(pb, vocab)
                    card = {'t': 'concept', 'tag': sec['tag'], 'h2': h2, 'sub': '',
                            'blocks': [to_block(pb)], 'glyph': '表', '_src': [bi], '_sec': si}
                    card['_heavy'] = 'tbl'
                    cards.append(card)
                first_in_sec = False
            elif unit[0] == 'fig':
                bi, b = unit[1], unit[2]
                use_tail = bool(first_in_sec and sec['tail'])
                h2 = tail_hook(sec['tail'], vocab) if use_tail else fig_title(b, vocab)
                card = {'t': 'concept', 'tag': sec['tag'], 'h2': h2, 'sub': '',
                        'blocks': [to_block(b, drop_title=not use_tail)], 'glyph': '圖', '_src': [bi],
                        '_sec': si}
                card['_heavy'] = 'fig'
                cards.append(card)
                first_in_sec = False
            elif unit[0] == 'grp':
                bi, b = unit[1], unit[2]
                use_tail = bool(first_in_sec and sec['tail'])
                h2 = tail_hook(sec['tail'], vocab) if use_tail else grp_title(b, vocab)
                card = {'t': 'concept', 'tag': sec['tag'], 'h2': h2, 'sub': '',
                        'blocks': [to_block(b, drop_title=not use_tail)], 'glyph': '薬', '_src': [bi],
                        '_sec': si}
                cards.append(card)
                first_in_sec = False
    # 콜아웃만 있는 카드(메모·인용)는 앞 카드에 붙일 수 있으면 붙인다 — 카드 수를 줄이고 한 흐름으로
    merged = []
    for c in cards:
        prev = merged[-1] if merged else None
        kinds = set(b['t'] for b in c['blocks'])
        lone = kinds and kinds <= set(['note', 'quote'])
        if (prev and lone and prev.get('_sec') == c.get('_sec') and prev['blocks']
                and card_w(prev) + sum(wb(b) for b in c['blocks']) <= 3.35):
            prev['blocks'] += c['blocks']
            prev['_src'] += c['_src']
            continue
        merged.append(c)
    return merged, vocab


# ── 확인 카드 후보 ───────────────────────────────────────────────────────────
def candidates_for(card, s, vocab, n):
    """카드 하나에서 만들 수 있는 확인 카드 — 카드 종류마다 다른 방식"""
    out = []
    blocks = card['blocks']
    kinds = set()
    for bi, b in [(bi, s['blocks'][bi]) for bi in card['_src']]:
        kinds.add(b['t'])
    for bi, b in [(bi, s['blocks'][bi]) for bi in card['_src']]:
        if b['t'] == 'tbl':
            for mk, seed in ((match_tbl, bi), (qa2_tbl, bi + 1), (qa4_tbl, bi + 2),
                             (ox_tbl, bi + 3), (blank_cell, bi + 4)):
                c = mk(b, seed + n)
                if c:
                    out.append(c)
        elif b['t'] in ('tiles', 'duo', 'reasons', 'map'):
            for mk, seed in ((match_grp, bi), (qa2_items, bi + 1), (blank_items, bi + 2)):
                c = mk(b, seed + n)
                if c:
                    out.append(c)
    # 문장에서 — 불릿·콜아웃·도식 설명·제목
    sents = []
    for bl in blocks:
        if bl['t'] == 'bul':
            sents += [plain(x) for x in bl['items']]
        elif bl['t'] in ('note', 'quote', 'p', 'lead'):
            sents += sentences(plain(bl.get('text', '')))
        elif bl['t'] == 'fig':
            sents += sentences(plain(bl.get('cap', '')))
    subp = plain(card.get('sub', ''))
    if subp:
        sents.insert(0, subp)
    h2p = plain(card['h2'])
    if h2p:
        sents.append(h2p)
    sents = uniq([x for x in sents if 16 <= len(x) <= 150])
    fills = []
    nblank = nox = 0
    for si, sent in enumerate(sents[:5]):
        if nblank < 2:
            c = blank_sent(sent, vocab, n + si)
            if c:
                fills.append(c)
                nblank += 1
        if nox < 2:
            c = ox_sent(sent, vocab, n + si)
            if c:
                fills.append(c)
                nox += 1
        if nblank >= 2 and nox >= 2:
            break
    out.extend(fills)
    return [c for c in out if c]


KIND_ORDER = ['match', 'qa', 'blank', 'ox']


def build_step(sid):
    s = lessons[sid]
    cur = CUR[sid]
    cards, vocab = build_concepts(s, sid)
    title = re.sub(r'^Step\s*\d+\s*·\s*', '', cur['title'])
    m = re.search(r'^Step\s*(\d+)', cur['title'])
    code = ('Step ' + m.group(1)) if m else ''

    # 1) 카드마다 확인 카드 하나 — 카드의 재료를 먼저 쓰고, 재료가 없으면 가까운 앞 카드에서 빌린다
    cands_by_card = [candidates_for(card, s, vocab, k) for k, card in enumerate(cards)]
    per_card = [None] * len(cards)
    used = {}          # (카드, 후보번호) -> True
    used_kinds = {}
    total_slots = len(cards)

    def pick_from(k, exclude=()):
        lst = [(i, c) for i, c in enumerate(cands_by_card[k])
               if (k, i) not in used and c['t'] not in exclude]
        if not lst:
            return None
        def rank(item):
            i, c = item
            t = c['t']
            n = used_kinds.get(t, 0)
            return (n / float(max(1, total_slots)) > 0.42, n, i)
        lst.sort(key=rank)
        i, c = lst[0]
        used[(k, i)] = True
        used_kinds[c['t']] = used_kinds.get(c['t'], 0) + 1
        return c

    for k in range(len(cards)):
        per_card[k] = pick_from(k)
    # 재료가 없는 카드는 가까운 앞 카드(없으면 뒤 카드)에서 하나 빌려 온다
    for k in range(len(cards)):
        if per_card[k]:
            continue
        got = None
        for src in list(range(k - 1, -1, -1)) + list(range(k + 1, len(cards))):
            c = pick_from(src, exclude=('match',))
            if c:
                got = c
                break
        per_card[k] = got

    # 2) 확인문제 3문항 + 직접 쓴 OX·빈칸 — 가장 잘 맞는 카드 뒤에
    extra_checks = []
    for qn, q in enumerate(s.get('quiz', [])):
        extra_checks.append({'t': 'qa', 'glyph': '?', 'tag': '확인 · ' + q.get('k', ''),
                             'n': 4 if len(q['opts']) >= 4 else 2, 'h2': t1.esc(q['q']),
                             'sub': '확인 문제 · 정답 +20 XP · 틀리면 해설로 마무리',
                             'opts': [t1.esc(o) for o in q['opts']], 'ans': q['ans'],
                             'why': t1.esc(q.get('explain', '')),
                             'src': 'quiz', 'q': qn,
                             '_qtext': ' '.join([q.get('k', ''), q['q'], q.get('explain', '')] + q['opts'])})
    for xn, x in enumerate(extras.get(sid, [])):
        c = dict(x)
        c.pop('_anchor', None)
        c['src'] = 'custom'
        c['_qtext'] = ' '.join(str(c.get(k2, '')) for k2 in ('tag', 'h2', 'claim', 'line', 'why'))
        c['_anchor'] = x.get('_anchor')
        extra_checks.append(c)

    card_texts = [' '.join([plain(c['h2'])] + [plain(b.get('text', '')) + ' ' +
                   ' '.join(plain(i) for i in b.get('items', [])) for b in c['blocks']]) for c in cards]

    placed = {}
    for ch in extra_checks:
        anchor = ch.get('_anchor')
        if anchor:
            hit = [k for k, ct in enumerate(card_texts) if plain(anchor) in ct]
            pos = hit[0] if hit else 0
        else:
            scored = [(t1.overlap(ch['_qtext'], ct), k) for k, ct in enumerate(card_texts)]
            scored = [x for x in scored if x[0] > 0]
            scored.sort(key=lambda x: (-x[0], x[1]))
            pos = scored[0][1] if scored else 0
        if ch['t'] == 'match':
            # 매칭은 이미 확인 카드가 있으면 뒤 카드로
            pos = min(len(cards) - 1, pos + 1) if per_card[pos] else pos
        if per_card[pos] is None and ch['t'] in ('qa', 'ox', 'blank'):
            per_card[pos] = ch
        else:
            placed.setdefault(pos, []).append(ch)

    out = []
    for k, card in enumerate(cards):
        out.append(card)
        chk = per_card[k]
        if chk:
            out.append(chk)
        for ch in placed.get(k, []):
            out.append(ch)

    # 3) 연속 개념 카드가 2장을 넘지 않게 — 확인 카드가 없는 카드에 하나 만들어 끼운다
    run = 0
    for k in range(len(out)):
        if out[k]['t'] != 'concept':
            run = 0
            continue
        run += 1
        if run > MAX_CONCEPT_RUN:
            prev = out[k]
            sents = []
            for bl in prev['blocks']:
                if bl['t'] == 'bul':
                    sents += [plain(x) for x in bl['items']]
                elif bl['t'] in ('note', 'quote'):
                    sents += sentences(plain(bl.get('text', '')))
                elif bl['t'] == 'fig':
                    sents += sentences(plain(bl.get('cap', '')))
            sents = [x for x in sents if 20 <= len(x) <= 130]
            made = None
            if sents:
                made = blank_sent(sents[0], vocab, k) or ox_sent(sents[0], vocab, k + 1)
            if made:
                out.insert(k, made)
                run = 1

    # 4) 마지막 두 장 — 정리 + 이어 볼 것
    take_ = s.get('takeaways') or s.get('keyTakeaways') or []
    vids = [l for l in (cur.get('links') or []) if 'youtu' in l['u']]
    notes = [l for l in (cur.get('links') or []) if 'youtu' not in l['u']]
    links = [[l['t'] + ((' (' + l['d'] + ')') if l.get('d') else ''), l['u']]
             for l in vids[:2] + notes[:2]]
    short = title.split('—')[0].strip()
    out.append({'t': 'final', 'tag': '마지막 장',
                'h2': '%s 정리 — <em>%s</em>' % (code or '이 스텝', short),
                'sub': '이 네 줄만 남으면 다음 스텝의 바탕이 됩니다.',
                'blocks': ([{'t': 'rows', 'title': '이 네 줄만 남으면 됩니다', 'k': '요약',
                             'items': [[str(n + 1), x] for n, x in enumerate(take_)]}]
                           if take_ else [])})
    out.append({'t': 'close', 'tag': '마무리',
                'h2': '이어 볼 것 — <em>영상과 기록</em>',
                'sub': '카드 확인 문제를 모두 맞히면 교재 화면의 학습 완료와도 이어집니다.',
                'links': links, 'app': '#/y/' + sid})

    # 5) 카드마다 발(foot) — 스텝 요약 한 줄 중 그 카드에 가장 가까운 것
    take_ = s.get('takeaways') or s.get('keyTakeaways') or []
    used = set()
    for c in out:
        if c['t'] not in ('concept', 'final'):
            continue
        if c['t'] == 'final':
            c['foot'] = '카드로 한 번, 교재로 한 번 보면 표와 도식이 함께 남습니다.'
            continue
        ctext = plain(c['h2']) + ' ' + ' '.join(plain(str(x)) for b in c['blocks']
                                                for x in (b.get('items') or [b.get('text', '')]))
        best, bi = 0, None
        for i, line in enumerate(take_):
            if i in used:
                continue
            sc = t1.overlap(line, ctext)
            if sc > best:
                best, bi = sc, i
        if bi is not None and best >= 6:
            used.add(bi)
            c['foot'] = take_[bi]
        else:
            sents = [plain(x) for b in c['blocks'] if b['t'] == 'bul' for x in b['items']]
            if sents:
                f = min(sents, key=lambda x: abs(len(x) - 34))
                if 18 <= len(f) <= 60:
                    c['foot'] = f

    for c in out:
        for k2 in ('_w', '_src', '_kind', '_order', '_qtext', '_pos', '_bi', '_cands',
                   '_weak', '_anchor', '_sec', '_heavy'):
            c.pop(k2, None)
    return out


def track1_step(sid):
    """1강(b0-1)은 수제 21장 — 수제 카드에 박아 둔 src='quiz' 순번을 그대로 쓴다"""
    cards = t1.build_step(sid)
    quiz = lessons[sid].get('quiz', [])
    by_q = {t1.esc(q['q']): qn for qn, q in enumerate(quiz)}
    by_ans = {}
    for qn, q in enumerate(quiz):
        by_ans.setdefault(t1.esc(q['opts'][q['ans']]), qn)
    taken = set()
    for c in cards:
        if c['t'] != 'qa':
            continue
        if c.get('src') == 'quiz' and c.get('q') is not None:
            taken.add(c['q'])
            continue
        qn = by_q.get(c['h2'])
        if qn is not None and qn not in taken:
            c['src'] = 'quiz'
            c['q'] = qn
            taken.add(qn)
            continue
        right = c['opts'][c['ans']] if 0 <= c['ans'] < len(c['opts']) else None
        qn = by_ans.get(right)
        if qn is not None and qn not in taken:
            c['src'] = 'quiz'
            c['q'] = qn
            taken.add(qn)
        else:
            c['src'] = 'custom'
    return cards


def main():
    data = {}
    for sid in ALL_STEPS:
        data[sid] = track1_step(sid) if sid == 'b0-1' else build_step(sid)
    js = ('/* 한약 공부방 v2 — 7트랙 46스텝 카드 모드 데이터 (자동 생성)\n'
          '   build: python3 gen/build_all_cards.py  ← src/data/30b_lesson_steps.js · src/app/curriculum.js\n'
          '          gen/track1_b01_cards.json(1강 수제 21장) · gen/track1_cards_extras.json · gen/all_cards_extras.json\n'
          '   한 장 = 한 생각. 훅 제목 + 요약 불릿 2~3줄 + 콜아웃, 표·도식은 자기 카드로 분리.\n'
          '   개념 1장 ↔ 확인 1장 교대(연속 개념 최대 2장). 확인문제 3문항은 원문 그대로 src=\'quiz\'. */\n'
          'const CARD_STEPS = ' + json.dumps(data, ensure_ascii=False, indent=0) + ';\n')
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(js)
    print('written', OUT, len(js), 'chars')
    bad = 0
    total = 0
    for sid in ALL_STEPS:
        cs = data[sid]
        total += len(cs)
        kinds = {}
        for c in cs:
            kinds[c['t']] = kinds.get(c['t'], 0) + 1
        run = mx = 0
        for c in cs:
            if c['t'] in ('concept', 'final'):
                run += 1
                mx = max(mx, run)
            else:
                run = 0
        flag = '  <<<' if mx > MAX_CONCEPT_RUN else ''
        if mx > MAX_CONCEPT_RUN:
            bad += 1
        print(' ', sid, len(cs), '장', kinds, 'maxRun', mx, flag)
    print('카드 %d장 · maxRun>%d: %d steps' % (total, MAX_CONCEPT_RUN, bad))


if __name__ == '__main__':
    main()
