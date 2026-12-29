#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 전면 동기화 — 최종 교정본 corrected-md(1~3권 + 앞부분·처방색인)를
앱 데이터(src/data/*.js)로 변환한다.

  입력(읽기 전용)
    · /workspace/work/hanbang-final/corrected-md/hanbang-vol{1,2,3}-corrected.md
    · /workspace/work/hanbang-final/corrected-md/00-앞부분-목차.md, 31-처방색인.md
    · /workspace/work/hanbang-final/assets/v2/src/data/  (옛 퀴즈·카드·목차 메타만 가져옴)
    · /workspace/work/hanbang-final/pdf-out/page-map.json (pdfmap.js 용)

  출력
    · src/data/50_book.js   책 메타·목차·단계 색인 + p01 확인문제/카드(기존 그대로)
    · src/data/60_v1.js     1권 30처방 — 본문·치험례·활용사례 (최종 교정본)
    · src/data/70_v2.js     2권 33단원 (최종 교정본)
    · src/data/80_v3.js     3권 30처방 (최종 교정본)
    · src/data/85_extra.js  책 앞부분·3권 도표 6~8·2권 처방색인·처방색인(부록)
    · src/app/pdfmap.js     최종 출판본 PDF 4종 지도 (page-map.json)

그림 경로는 img/... (build_img.py 가 만든 WebP).
"""
import os, re, json, html, glob

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
ROOT = '/workspace/work/hanbang-final'
MD = os.path.join(ROOT, 'corrected-md')
OLD = os.path.join(ROOT, 'assets', 'v2', 'src', 'data')
PDFOUT = os.path.join(ROOT, 'pdf-out')
OUT = os.path.join(APP, 'src', 'data')
APPJ = os.path.join(APP, 'src', 'app')

V3_08B_USED = [False]
RX_SEQ = [0]


# ------------------------------------------------------------------ util
def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def esc(s):
    return html.escape(s, quote=False)


def inline(s):
    """앱의 'p'·'h'·'bul' 블록은 HTML 그대로 넣는다 — 이스케이프 후 **굵게**만 변환."""
    s = esc(s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    return s.replace('`', '')


def plain(s):
    return re.sub(r'\*\*', '', s).replace('`', '')


def _hangul(c):
    return '\uac00' <= c <= '\ud7a3' or '\u3131' <= c <= '\u318e' or c.isdigit() or ('a' <= c.lower() <= 'z')


def join_ko(parts):
    s = ''
    for p in parts:
        p = p.strip()
        if not p:
            continue
        if not s:
            s = p
        elif s[-1] in '.?!。' or s[-1] in '”」』)' or s.endswith('**'):
            s += ' ' + p
        elif s[-1] in ',':
            s += ' ' + p
        elif _hangul(s[-1]) and _hangul(p[0]):
            s += p
        else:
            s += ' ' + p
    return s


# ------------------------------------------------------------------ fig images
def fig_img(vol, rest):
    t = rest.strip()
    if vol == 2:
        m = re.match(r'^(도표 \d+) ·', t)
        if m:
            n = int(m.group(1).split()[1])
            if 1 <= n <= 7:
                return 'img/plates/v2-fig%02d.webp' % n
        if t.startswith('한방병리와 30처방'):
            return 'img/plates/v2-fig08.webp'
        if t.startswith('30처방의 증·상·신·병'):
            return 'img/plates/v2-fig09.webp'
        if t.startswith('에너지 —'):
            return 'img/v2/v2-p22-energy.webp'
        if t.startswith('체열 —'):
            return 'img/v2/v2-p25-heat.webp'
        if t.startswith('체액 —'):
            return 'img/v2/v2-p27-fluid.webp'
        if t.startswith('순환 —'):
            return 'img/v2/v2-p29-circ.webp'
        if t.startswith('형체 —'):
            return 'img/v2/v2-p31-form.webp'
        if t.startswith('p.33 생리'):
            return 'img/v2/v2-p33-physiology.webp'
        if t.startswith('상호관계 만화'):
            return 'img/v2/v2-p34-interaction.webp'
        if t.startswith('에너지와 상호관계'):
            return 'img/v2/v2-illus-02-rel-energy.webp'
        if t.startswith('체열과 상호관계'):
            return 'img/v2/v2-illus-03-rel-heat.webp'
        if t.startswith('체액과 상호관계'):
            return 'img/v2/v2-illus-04-rel-fluid.webp'
        if t.startswith('순환과 상호관계'):
            return 'img/v2/v2-illus-05-rel-circ.webp'
        if t.startswith('형체와 상호관계'):
            return 'img/v2/v2-illus-06-rel-form.webp'
        return None
    if vol == 3:
        if t.startswith('도표 6 ·'):
            return 'img/plates/v3-fig06.webp'
        if t.startswith('도표 8 ·'):
            return 'img/plates/v3-fig08.webp'
        if t.startswith('30처방의 단방·복방·계통방 —') and not V3_08B_USED[0]:
            V3_08B_USED[0] = True
            return 'img/plates/v3-fig08b.webp'
        if re.search(r' — 단방·복방·계통방 도표', t):
            RX_SEQ[0] += 1
            return 'img/rx/rx-%02d.webp' % RX_SEQ[0]
        return None
    return None


# ------------------------------------------------------------------ md -> blocks
def make_tbl(rows, cols=None, align=None):
    data = []
    for r in rows:
        cells = [c.strip() for c in r.strip().strip('|').split('|')]
        if all(re.fullmatch(r':?-+:?', c) or c == '' for c in cells) and ('---' in r):
            continue
        data.append(cells)
    if not data:
        return None
    ncol = max(len(r) for r in data)
    data = [r + [''] * (ncol - len(r)) for r in data]
    widths = []
    if cols:
        try:
            nums = [float(x) for x in cols.replace(',', ' ').split()]
            if len(nums) == ncol and sum(nums) > 0:
                widths = ['%.1f%%' % (100.0 * x / sum(nums)) for x in nums]
        except ValueError:
            widths = []
    if not widths:
        import math
        lens = []
        for c in range(ncol):
            vals = [len(r[c]) for r in data[1:] if c < len(r)]
            hdr = len(data[0][c]) if c < len(data[0]) else 0
            avg = (sum(vals) / len(vals)) if vals else 0
            lens.append(max(2.0, math.sqrt(max(avg, hdr) + 1.0)))
        tot = sum(lens)
        widths = ['%.1f%%' % (100.0 * x / tot) for x in lens]
    b = {'t': 'tbl',
         'head': [plain(c) for c in data[0]],
         'rows': [[plain(c) for c in r] for r in data[1:]],
         'widths': widths}
    if ncol >= 5:
        b['wide'] = 1
    return b


def code_to_blocks(code):
    txt = [x.strip() for x in code if x.strip()]
    if not txt:
        return []
    items = []
    if len(txt) == 1:
        items.append({'k': '처방', 'v': plain(txt[0])})
    else:
        items.append({'k': '처방', 'v': plain(txt[0])})
        items.append({'k': '약재', 'v': plain(' '.join(txt[1:]))})
    return [{'t': 'rows', 'title': '', 'k': '', 'items': items}]


def convert_fig(line, body, vol):
    rest = line[4:].strip()
    if ' — ' in rest:
        ttl, sub = rest.split(' — ', 1)
    else:
        ttl, sub = rest, ''
    ttl, sub = ttl.strip(), sub.strip()
    img = fig_img(vol, rest)
    out = []
    if img:
        out.append({'t': 'fig', 'title': plain(ttl),
                    'svg': '<img class="ls-img" loading="lazy" src="%s" alt="%s">' % (img, esc(plain(ttl))),
                    'cap': plain(sub)})
    else:
        out.append({'t': 'h', 'text': inline(ttl + (' — ' + sub if sub else ''))})
    # @p NN 줄은 페이지 표시라 뺀다
    inner = [l for l in body if not re.match(r'^\s*@p\b', l)]
    ib = parse_blocks(inner, vol)
    if img:
        # 그림이 이미 그 대사를 담고 있으므로 '!' 대사 블록(q)은 겹친다 — 뺀다
        ib = [b for b in ib if b.get('t') != 'q']
    out.extend(ib)
    return out


NUM_RE = re.compile(r'^\d+\.\s')
SPECIAL_PREFIX = ('### ', '## ', '# ', '>', '! ', '|', '- ', '**【', '```', '@', '---', '>>')


def is_special(s):
    if s.startswith(SPECIAL_PREFIX):
        return True
    if s.startswith('**') and '【' in s:
        return True
    if NUM_RE.match(s):
        return True
    if s.startswith('*') and not s.startswith('**') and len(s) > 2 and s.endswith('*'):
        return True
    return False


def parse_blocks(lines, vol, depth=0):
    out = []
    n = len(lines)
    i = 0
    pending_cols = None
    while i < n:
        s = lines[i].strip()
        if not s:
            i += 1
            continue
        if s == '---':
            i += 1
            continue
        if s == '@p' or s.startswith('@p '):
            i += 1
            continue
        if s.startswith('@fig'):
            j = i + 1
            body = []
            while j < n and lines[j].strip() != '@endfig':
                body.append(lines[j])
                j += 1
            out.extend(convert_fig(s, body, vol))
            i = j + 1
            continue
        if s.startswith('```'):
            j = i + 1
            code = []
            while j < n and not lines[j].strip().startswith('```'):
                code.append(lines[j])
                j += 1
            out.extend(code_to_blocks(code))
            i = j + 1
            continue
        if s.startswith('#### ') or s.startswith('### ') or s.startswith('## ') or s.startswith('# '):
            txt = re.sub(r'^#+\s*', '', s).strip()
            if txt.startswith('감초 한마디'):
                txt = '감초 한마디'
            out.append({'t': 'h', 'text': inline(txt)})
            i += 1
            continue
        if s.startswith('>>'):
            j = i
            items = []
            while j < n and lines[j].strip().startswith('>>'):
                items.append(lines[j].strip()[2:].strip())
                j += 1
            out.append({'t': 'note', 'kind': '', 'title': '각주', 'text': ' '.join(plain(x) for x in items)})
            i = j
            continue
        if s.startswith('>'):
            j = i
            q = []
            while j < n and lines[j].strip().startswith('>'):
                q.append(lines[j].strip()[1:].strip())
                j += 1
            rest = []
            for x in q:
                if x.startswith('cols:'):
                    pending_cols = x[5:].strip()
                elif x.startswith('align:'):
                    pass
                elif re.match(r'^p\.\d', x):
                    pass
                elif x.strip():
                    rest.append(x)
            if rest:
                if rest[0].startswith('|'):
                    cells = [c.strip() for c in rest[0].strip('|').split('|')]
                    for k, x in enumerate(rest):
                        cells = [c.strip() for c in x.strip('|').split('|')]
                        if len(cells) >= 2 and cells[0] == '사례':
                            rest[k] = '사례 · ' + cells[1]
                        else:
                            rest[k] = ' '.join(c for c in cells if c)
                txt = ' '.join(plain(x) for x in rest).strip()
                if txt:
                    out.append({'t': 'quote', 'text': txt})
            i = j
            continue
        if s.startswith('! '):
            if s.startswith('! (그림)') and '다섯 바가지' in s:
                out.append({'t': 'fig', 'title': '사람 얼굴이 담긴 다섯 바가지',
                            'svg': '<img class="ls-img" loading="lazy" src="img/v2/v2-illus-01-five-gourds.webp" alt="사람 얼굴이 담긴 다섯 바가지 — 에너지 · 형체 · 체열 · 순환 · 체액">',
                            'cap': plain(s[2:].strip())})
                i += 1
                continue
            j = i
            qs = []
            while j < n and lines[j].strip().startswith('! '):
                qs.append(lines[j].strip()[2:].strip())
                j += 1
            out.append({'t': 'q', 'label': '만화', 'text': plain(' / '.join(qs))})
            i = j
            continue
        if s.startswith('**【') and '】**' in s:
            label = re.sub(r'\s+', ' ', s.strip('*').strip('【】')).strip()
            out.append({'t': 'h', 'text': inline(label)})
            i += 1
            continue
        if s.startswith('- '):
            j = i
            items = []
            while j < n and lines[j].strip().startswith('- '):
                items.append(lines[j].strip()[2:].strip())
                j += 1
            out.append({'t': 'bul', 'items': [inline(x) for x in items]})
            i = j
            continue
        if NUM_RE.match(s):
            j = i
            items = []
            while j < n and NUM_RE.match(lines[j].strip()):
                items.append(lines[j].strip())
                j += 1
            out.append({'t': 'bul', 'items': [inline(x) for x in items]})
            i = j
            continue
        if s.startswith('*') and not s.startswith('**') and s.endswith('*') and len(s) > 2:
            out.append({'t': 'quote', 'text': plain(s.strip('*').strip())})
            i += 1
            continue
        if s.startswith('|'):
            j = i
            rows = []
            while j < n and lines[j].strip().startswith('|'):
                rows.append(lines[j].strip())
                j += 1
            cols = pending_cols
            pending_cols = None
            while j < n and (lines[j].strip().startswith('> cols:') or lines[j].strip().startswith('> align:')):
                t2 = lines[j].strip()
                if t2.startswith('> cols:'):
                    cols = t2[7:].strip()
                j += 1
            tb = make_tbl(rows, cols)
            if tb:
                out.append(tb)
            i = j
            continue
        # paragraph
        j = i
        buf = []
        while j < n and lines[j].strip() and not is_special(lines[j].strip()):
            buf.append(lines[j].strip())
            j += 1
        if not buf:
            buf = [s]
            j = i + 1
        txt = join_ko(buf)
        out.append({'t': 'p', 'text': inline(txt)})
        i = j
    return out


# ------------------------------------------------------------------ frontmatter
def split_frontmatter(txt):
    """---\nkey: val\n---  → (meta, rest)"""
    if txt.lstrip('\n').startswith('---'):
        t2 = txt.lstrip('\n')
        e = t2.find('\n---', 3)
        if e > 0:
            meta = {}
            for ln in t2[4:e].split('\n'):
                if ': ' in ln:
                    k, v = ln.split(': ', 1)
                    meta[k.strip()] = v.strip()
            return meta, t2[e + 4:].lstrip('\n')
    return {}, txt


# ------------------------------------------------------------------ vol 1
def parse_v1():
    txt = read(os.path.join(MD, 'hanbang-vol1-corrected.md'))
    parts = re.split(r'<!-- FILE: ([^\n]+?) -->', txt)
    chapters = []
    for k in range(1, len(parts), 2):
        fn = parts[k].strip()
        chapters.append((fn[:2], fn, parts[k + 1]))
    assert len(chapters) == 30, len(chapters)

    lessons = {}
    cases = []           # BK_CASES
    use_by_id = {}       # BOOK_USE
    old_use = load_old_use()

    for no, fn, content in chapters:
        meta, body = split_frontmatter(content)
        lines = body.split('\n')
        if no == '01':
            name, hanja, pages = '보중익기탕', '補中益氣湯', '17~29'
            section = '에너지_에너지부족(氣虛)'
            leads = ['기운이 없고, 쉬 피로하고, 몸이 늘어질 때, 목소리가 작거나, 위하수 또는 항문이 빠질 때']
        else:
            name = meta.get('name', '')
            hanja = meta.get('hanja', '')
            pages = meta.get('pages', '')
            section = meta.get('section', '')
            leads = [x.strip() for x in meta.get('leads', '').split('|') if x.strip()]
        section_disp = section.replace('_', ' · ')

        h2idx = [i for i, l in enumerate(lines) if l.startswith('## ')]
        if no == '01':
            # 01은 '## p.17 — 보중익기탕' 제목과 '## 치험례' 사이가 본문 4갈래 구역이다
            p_i = next(i for i, l in enumerate(lines) if l.startswith('## p.'))
            c_i = next(i for i, l in enumerate(lines) if l.startswith('## 치험례'))
            zone = lines[p_i + 1:c_i]
            rest = lines[c_i:]
        else:
            zone = lines[:h2idx[0]] if h2idx else lines
            rest = lines[h2idx[0]:] if h2idx else []

        # zone: '# p.NN ...' / deck / '### ①..' groups
        zlines = [l for l in zone if not (l.startswith('# ') or l.startswith('## '))]
        groups = []
        cur = {'t': '', 'lines': []}
        for l in zlines:
            if l.startswith('### '):
                if cur['t'] or any(x.strip() for x in cur['lines']):
                    groups.append(cur)
                cur = {'t': l[4:].strip(), 'lines': []}
            else:
                cur['lines'].append(l)
        if cur['t'] or any(x.strip() for x in cur['lines']):
            groups.append(cur)

        sections = []
        gi = 0
        for g in groups:
            bl = []
            if not g['t'] and no == '01':
                # 01 구역 맨 앞의 한 줄 소개(lead와 같은 문장)는 hero가 이미 보여 준다
                continue
            if re.match(r'^[①②③④]', g['t']):
                gi += 1
                if no == '01':
                    img = 'img/v1/01-p%d.webp' % gi
                else:
                    img = 'img/v1/%s-p%d.webp' % (no, gi)
                bl.append({'t': 'fig', 'title': '', 'svg': '<img class="ls-img" loading="lazy" src="%s" alt="%s %s 만화">' % (img, esc(name), esc(g['t'])), 'cap': ''})
            gb = parse_blocks(g['lines'], 1)
            # 그림(만화)이 그 대사를 담고 있으므로 '! 대사'·'> 만화:' 블록은 겹친다 — 뺀다
            gb = [b for b in gb if not (b.get('t') == 'q') and not (b.get('t') == 'quote' and str(b.get('text', '')).startswith('만화'))]
            bl.extend(gb)
            if g['t'].startswith('정리'):
                if no == '01':
                    bl.append({'t': 'fig', 'title': '보중익기탕 기전 도표',
                               'svg': '<img class="ls-img" loading="lazy" src="img/v1/01-diagram.webp" alt="보중익기탕 기전 도표">',
                               'cap': '중기하함(中氣下陷) → 승양익기(升陽益氣)'})
            sections.append({'t': g['t'] or (name + ' 본문'), 'sub': '', 'blocks': bl})

        # ## chunks
        idx = [i for i, l in enumerate(rest) if l.startswith('## ')]
        case_i = 0
        for k, ix in enumerate(idx):
            end = idx[k + 1] if k + 1 < len(idx) else len(rest)
            chunk = rest[ix:end]
            head = chunk[0].strip()
            if head.startswith('## 옮겨 적기 메모'):
                break
            if head.startswith('## 치험례'):
                case_i += 1
                c, sec = parse_case(chunk, no, case_i)
                c['id'] = '%s-%d' % (no, case_i)
                cases.append(c)
                sections.append(sec)
            elif head.startswith('## 활용사례'):
                groups_use, sec_t = parse_use(chunk, no, old_use.get(no, {}))
                use_by_id['p' + no] = groups_use
                sections.append({'t': '활용사례', 'sub': sec_t, 'useList': True})
            else:
                sections.append({'t': head[3:].strip()[:60], 'sub': '', 'blocks': parse_blocks(chunk[1:], 1)})

        lessons['p' + no] = {
            'id': 'p' + no, 'title': name, 'hanja': hanja,
            'lead': ' · '.join(leads),
            'eyebrow': '1권 %s · p.%s' % (section_disp, pages),
            'meta': [['교재', '1권 한약의 경험'], ['단원', section_disp], ['분량', 'p.' + pages],
                     ['정리', '최종 교정본 그대로']],
            'sections': sections,
        }
    return lessons, cases, use_by_id


def load_old_use():
    """옛 BOOK_USE에서 묶음 제목(ttl)만 가져온다."""
    out = {}
    files = ['50_book.js'] + sorted(glob.glob(os.path.join(OLD, '5?_book_p*.js'))) + sorted(glob.glob(os.path.join(OLD, '6?_book_p*.js'))) + sorted(glob.glob(os.path.join(OLD, '7?_book_p*.js'))) + [os.path.join(OLD, '80_book_p30.js')]
    for fp in files:
        if not os.path.exists(fp):
            continue
        src = read(fp)
        for m in re.finditer(r"\{\s*g:'([^']*)',\s*ttl:'([^']*)'", src):
            # 어느 처방인지: 가장 가까운 앞의 BOOK_USE.<id> 또는 BK_USE(50_book → p01)
            pre = src[:m.start()]
            mm = list(re.finditer(r'BOOK_USE\.(p\d\d)\s*=', pre))
            if mm:
                pid = mm[-1].group(1)
            elif 'const BK_USE = [' in pre and 'BOOK_USE.' not in pre:
                pid = 'p01'
            else:
                continue
            out.setdefault(pid, {})[m.group(1)] = m.group(2)
    return out


def parse_case(chunk, no, seq):
    head = chunk[0].strip()[3:].strip()        # '치험례 ①-1 — ... (p.18~19)'
    rest = head
    if rest.startswith('치험례'):
        rest = rest[len('치험례'):].strip()
    m = re.match(r'^(\S+)\s*(.*)$', rest)
    cno = m.group(1)
    rem = m.group(2).strip()
    pg = ''
    mp = re.search(r'\(p\.([^)]+)\)\s*$', rem)
    if mp:
        pg = mp.group(1).strip()
        rem = rem[:mp.start()].strip()
    ttl = rem.lstrip('—–- ').strip()

    body = chunk[1:]
    sub = ''
    who = ''
    blocks = []
    i = 0
    n = len(body)
    person_re = re.compile(r'(OO|\d+\s*세|\d+\s*cm|\d+\s*kg|(?:남|여)\s?\d)')

    def addr_like(t):
        return bool(re.search(r'(시|도|군|읍|면|동|로|길|구)\s', t) or '/' in t)

    # 머리 부분(부제·누가)
    while i < n:
        s = body[i].strip()
        if not s:
            i += 1
            continue
        if s == '---':
            break
        if s.startswith('> –') or s.startswith('> -') or s.startswith('– ') or s.startswith('- '):
            sub = s.lstrip('>').strip().lstrip('–-').strip()
            i += 1
            continue
        if s.startswith('> p.') or (s.startswith('p.') and re.match(r'^>? ?p\.\d', s)):
            i += 1
            continue
        if s.startswith('>'):
            j = i
            while j < n and body[j].strip().startswith('>'):
                j += 1
            blocks.extend(parse_blocks(body[i:j], 1))
            i = j
            continue
        if s.startswith('**【'):
            break
        if s.startswith('```') or s.startswith('### '):
            break
        if s.startswith('**') and s.endswith('**'):
            who = plain(s.strip('*').strip())
            i += 1
            while i < n and not body[i].strip():
                i += 1
            if i < n:
                t2 = body[i].strip()
                if t2 and not t2.startswith(('**', '>', '-', '```', '#')) and not NUM_RE.match(t2) and not t2.startswith('**【'):
                    who = who + ' / ' + plain(t2)
                    i += 1
            break
        if not who and person_re.search(s):
            who = plain(s)
            i += 1
            while i < n and not body[i].strip():
                i += 1
            if i < n:
                t2 = body[i].strip()
                if t2 and not t2.startswith(('**', '>', '-', '```', '#')) and addr_like(t2) and not t2.startswith('**【'):
                    who = who + ' / ' + plain(t2)
                    i += 1
            break
        # 그 밖의 평문(예: '다음은 양요위선생의 경험이다.')은 들어가기 글로
        j = i
        buf = []
        while j < n:
            t = body[j].strip()
            if not t or t.startswith(('**【', '**', '>', '-', '```', '### ')):
                break
            if j > i and person_re.search(t):
                break
            buf.append(t)
            j += 1
        if not buf:
            buf = [s]
            j = i + 1
        blocks.append({'t': 'p', 'text': inline(join_ko(buf))})
        i = j

    # 나머지 필드 본문
    rest_lines = body[i:]
    j = 0
    while j < len(rest_lines):
        s = rest_lines[j].strip()
        if not s:
            j += 1
            continue
        if s == '---':
            break
        if s.startswith('**【') and '】**' in s:
            label = re.sub(r'\s+', ' ', s.strip('*').strip('【】')).strip()
            k = j + 1
            content = []
            while k < len(rest_lines):
                t = rest_lines[k].strip()
                if t.startswith('**【') or t.startswith('### ') or t.startswith('## ') or t.startswith('```') or t == '---':
                    break
                content.append(rest_lines[k])
                k += 1
            blocks.append({'t': 'h', 'text': inline(label)})
            blocks.extend(parse_blocks(content, 1))
            j = k
            continue
        # 필드 라벨이 아닌 덩어리(감초 한마디·부록 등)
        k = j
        while k < len(rest_lines):
            t = rest_lines[k].strip()
            if t == '---' or (t.startswith('**【') and '】**' in t):
                break
            k += 1
        blocks.extend(parse_blocks(rest_lines[j:k], 1))
        j = k

    c = {'id': '%s-%d' % (no, seq), 'no': cno, 'ttl': plain(ttl), 'sub': plain(sub), 'who': who,
         'page': ('p.' + pg) if pg else '', 'blocks': blocks}
    sec = {'t': '치험례 ' + cno, 'sub': (plain(ttl) + (' · p.' + pg if pg else ''))[:60], 'caseId': c['id']}
    return c, sec


def parse_use(chunk, no, old_ttl):
    """## 활용사례 ... → [{g,ttl,items:[[no,sym,sex]]}]"""
    head = chunk[0].strip()[3:].strip()
    groups = []
    cur = {'title': head, 'rows': []}
    for l in chunk[1:]:
        s = l.strip()
        if s.startswith('### '):
            if cur['rows']:
                groups.append(cur)
            cur = {'title': s[4:].strip(), 'rows': []}
            continue
        if s.startswith('|'):
            cur['rows'].append(s)
    if cur['rows']:
        groups.append(cur)

    out = []
    for gi, g in enumerate(groups):
        data = []
        for r in g['rows']:
            cells = [c.strip() for c in r.strip().strip('|').split('|')]
            if all(re.fullmatch(r':?-+:?', c) or c == '' for c in cells) and '---' in r:
                continue
            data.append(cells)
        if not data:
            continue
        head_cells = data[0]
        rows = data[1:]
        # sub-table(대승기탕 등)
        gid = None
        if gi > 0:
            if '대승기탕' in g['title']:
                gid = '대'
            elif '이중탕' in g['title']:
                gid = '이'
            else:
                gid = g['title'].split()[0]
        buckets = {}
        order = []
        for r in rows:
            r = r + [''] * (4 - len(r))
            no_ = r[0].strip()
            sym = plain(r[1].strip())
            sex = plain((r[2].strip() + (' ' + r[3].strip() if r[3].strip() else '')).strip())
            key = no_.split('-')[0] if '-' in no_ else no_
            if gid:
                key = gid
            if key not in buckets:
                buckets[key] = []
                order.append(key)
            buckets[key].append([no_, sym, sex])
        for key in order:
            ttl = old_ttl.get(key, '')
            if not ttl:
                if gid == '대':
                    ttl = '대승기탕 — 복만 · 변비'
                elif gid == '이':
                    ttl = '이중탕 — 허약 · 한열'
                else:
                    ttl = (buckets[key][0][1].split(',')[0] or ('묶음 ' + key))[:24]
            out.append({'g': key, 'ttl': ttl, 'items': buckets[key]})
    cnt = sum(len(x['items']) for x in out)
    sec_t = '%d건 · %d묶음' % (cnt, len(out))
    return out, sec_t


# ------------------------------------------------------------------ vol 2 / vol 3 helpers
def _head_indices(lines, prefix):
    """'@fig … @endfig' 안쪽의 줄은 머리글로 보지 않는다."""
    out = []
    in_fig = False
    for i, l in enumerate(lines):
        st = l.strip()
        if st.startswith('@fig'):
            in_fig = True
            continue
        if st == '@endfig':
            in_fig = False
            continue
        if not in_fig and l.startswith(prefix):
            out.append(i)
    return out


def split_h2_chunks(lines):
    """lines 를 '## ' 경계로 나눈다 → [(heading_line or None, [lines])]"""
    idx = _head_indices(lines, '## ')
    out = []
    if not idx:
        return [(None, lines)]
    if idx[0] > 0:
        out.append((None, lines[:idx[0]]))
    for k, ix in enumerate(idx):
        end = idx[k + 1] if k + 1 < len(idx) else len(lines)
        out.append((lines[ix], lines[ix + 1:end]))
    return out


def split_h3(lines):
    """'### ' 경계 → [(heading_text, [lines])] — @fig 안쪽 '### ' 는 자르지 않는다"""
    idx = _head_indices(lines, '### ')
    out = []
    if not idx:
        return []
    if idx[0] > 0:
        out.append((None, lines[:idx[0]]))
    for k, ix in enumerate(idx):
        end = idx[k + 1] if k + 1 < len(idx) else len(lines)
        out.append((lines[ix][4:].strip(), lines[ix + 1:end]))
    return out


def split_title_sub(h):
    if ' — ' in h:
        a, b = h.split(' — ', 1)
        return plain(a).strip(), plain(b).strip()
    return plain(h).strip(), ''


def is_chrome_line(l):
    """섹션 도입의 페이지 표시 등 — 블록으로 만들면 빈 것만 남는 줄"""
    s = l.strip()
    if not s:
        return True
    if s.startswith('@p') and (s == '@p' or s.startswith('@p ')):
        return True
    return False


def content_blocks(lines, vol):
    """'### ' 조각 안의 내용 → blocks. 앞쪽 페이지 표시(@p)는 뺀다."""
    ls = [l for l in lines if not is_chrome_line(l)]
    if not any(l.strip() for l in ls):
        return []
    return parse_blocks(ls, vol)


V2_PAGE_UNIT = {}
V2_UNIT_ORDER = []
V2_CHAPTER = {}


def load_v2_meta():
    """옛 50_book.js의 BOOK_V2_CH(33단원 이름·쪽)·BOOK_V3(30처방 쪽)를 읽는다."""
    src = read(os.path.join(OLD, '50_book.js'))
    v2 = []
    for m in re.finditer(r"\{ id:'(v2[a-z]-\d)', name:'([^']+)', page:(\d+) \}", src):
        v2.append((m.group(1), m.group(2), int(m.group(3))))
    chs = []
    for m in re.finditer(r"\{ id:'(v2[a-z])', title:'([^']+)', desc:'[^']*', units:\[(.*?)\]\s*\}", src, re.S):
        units = re.findall(r"id:'(v2[a-z]-\d)'", m.group(3))
        chs.append((m.group(1), m.group(2), units))
    v3 = []
    for m in re.finditer(r"\['(p\d\d)','([^']+)',\[([0-9, ]+)\]\]", src):
        v3.append((m.group(1), m.group(2), [int(x) for x in m.group(3).split(',')]))
    return v2, chs, v3


def parse_v2(v2_units, v2_chs):
    txt = read(os.path.join(MD, 'hanbang-vol2-corrected.md'))
    _, body = split_frontmatter(txt)
    lines = body.split('\n')

    page_unit = {}
    unit_name = {}
    unit_page = {}
    for uid, name, pg in v2_units:
        page_unit[pg] = uid
        unit_name[uid] = name
        unit_page[uid] = pg
    page_unit[24] = 'v2b-1'    # [참고] 기(氣)와 관련된 용어
    page_unit[68] = 'v2f-1'    # 대표처방 · 치료기준

    ch_title_by_unit = {}
    for cid, ctitle, units in v2_chs:
        for u in units:
            ch_title_by_unit[u] = ctitle

    units = {uid: [] for uid, _, _ in v2_units}   # uid → [ {t, sub, page, lines} ]
    appendix = []

    # '# ' 장으로 나누기
    idxs = [i for i, l in enumerate(lines) if l.startswith('# ')]
    idxs.append(len(lines))
    for k in range(len(idxs) - 1):
        a, b = idxs[k], idxs[k + 1]
        ctitle = lines[a][2:].strip()
        seg = lines[a + 1:b]
        chunks = split_h2_chunks(seg)

        # 장 첫머리(preamble) → 장의 첫 단원에 '들어가기'
        if chunks and chunks[0][0] is None:
            pre_lines = chunks[0][1]
            pre_blocks = content_blocks(pre_lines, 2)
            if pre_blocks:
                # 장의 첫 단원 찾기
                first_unit = None
                for h, _ in chunks[1:]:
                    mpage = parse_h2_page(h)
                    if mpage in page_unit:
                        first_unit = page_unit[mpage]
                        break
                if first_unit:
                    units[first_unit].append({'t': ctitle, 'sub': 'p.33' if '상호' in ctitle else '', 'blocks': pre_blocks})

        for h, seg_lines in chunks[1:]:
            hp = parse_h2_page(h)
            htitle = re.sub(r'^p\.\d+(?:~\d+)?\s*', '', h[3:].strip()).strip()
            if ctitle == '처방색인' or hp not in page_unit:
                # 부록(처방색인·약력)
                appendix.append((htitle, seg_lines))
                continue
            uid = page_unit[hp]
            t0, s0 = split_title_sub(htitle)
            # '### ' 로 나누기
            parts = split_h3(seg_lines)
            if not parts:
                blocks = content_blocks(seg_lines, 2)
                units[uid].append({'t': t0, 'sub': '', 'page': ('p.%d' % hp), 'blocks': blocks})
                continue
            pre_blocks = []
            if parts[0][0] is None:
                pre_blocks = content_blocks(parts[0][1], 2)
            if pre_blocks:
                units[uid].append({'t': t0, 'sub': s0, 'page': ('p.%d' % hp), 'blocks': pre_blocks})
            for h3, ls in parts:
                if h3 is None:
                    continue
                t3, s3 = split_title_sub(h3)
                blocks = content_blocks(ls, 2)
                units[uid].append({'t': t3, 'sub': s3, 'page': ('p.%d' % hp), 'blocks': blocks})

    lessons = {}
    for uid, name, pg in v2_units:
        secs = units[uid]
        lead = ''
        for s in secs:
            for bl in s.get('blocks', []):
                if bl.get('t') == 'p' and bl.get('text'):
                    lead = re.sub(r'<[^>]+>', '', bl['text']).strip()
                    break
            if lead:
                break
        lead = (lead[:118] + ('…' if len(lead) > 118 else '')) if lead else ''
        out_secs = []
        for s in secs:
            out_secs.append({'t': s['t'] or name, 'sub': s.get('sub', ''), 'blocks': s.get('blocks', [])})
        chapters = ch_title_by_unit.get(uid, '')
        lessons[uid] = {
            'id': uid, 'title': name, 'hanja': '',
            'lead': lead,
            'eyebrow': '2권 기초한방병리 · %s · p.%d' % (name, pg),
            'meta': [['교재', '2권 기초한방병리'], ['장', chapters], ['단원', name], ['분량', 'p.%d~' % pg],
                     ['정리', '최종 교정본 그대로']],
            'sections': out_secs,
        }
    return lessons, appendix


def parse_h2_page(h):
    m = re.match(r'^##\s+p\.(\d+)', h)
    return int(m.group(1)) if m else None


def parse_v3(v3_list):
    txt = read(os.path.join(MD, 'hanbang-vol3-corrected.md'))
    _, body = split_frontmatter(txt)
    lines = body.split('\n')
    names = [n for _, n, _ in v3_list]

    h2 = [(i, l) for i, l in enumerate(lines) if l.startswith('## ')]
    starts = []
    cur = -1
    for i, l in h2:
        t2 = re.sub(r'^p\.\d+(?:~\d+)?\s*', '', l[3:].strip()).strip()
        nxt = names[cur + 1] if cur + 1 < len(names) else None
        if nxt and t2.startswith(nxt):
            cur += 1
            starts.append((cur, i))
    assert len(starts) == 30, len(starts)

    intro_lines = lines[:starts[0][1]]
    lessons = {}
    for k, (ri, si) in enumerate(starts):
        end = starts[k + 1][1] if k + 1 < len(starts) else len(lines)
        chunk = lines[si:end]
        pid = 'p%02d' % (ri + 1)
        qid = 'qp%02d' % (ri + 1)
        name = names[ri]
        # 이름·한자: 첫 ## 제목 'p.26 보중익기탕 補中益氣湯'
        first = re.sub(r'^##\s+p\.\d+(?:~\d+)?\s*', '', chunk[0].strip()).strip()
        rest = first[len(name):].strip()
        hanja = rest.split()[0] if rest else ''
        hp = parse_h2_page(chunk[0]) or 0

        # '## ' 별로 나누고 각각 '### ' 로
        h2chunks = split_h2_chunks(chunk)
        secs = []
        for h, seg in h2chunks:
            ht = re.sub(r'^p\.\d+(?:~\d+)?\s*', '', h[3:].strip()).strip()
            t0, s0 = split_title_sub(ht)
            parts = split_h3(seg)
            if not parts:
                secs.append({'t': t0, 'sub': s0, 'page': ('p.%d' % parse_h2_page(h)), 'blocks': content_blocks(seg, 3)})
                continue
            pre = []
            if parts[0][0] is None:
                pre = content_blocks(parts[0][1], 3)
            if pre:
                secs.append({'t': t0, 'sub': s0, 'blocks': pre})
            for h3, ls in parts:
                if h3 is None:
                    continue
                t3, s3 = split_title_sub(h3)
                blocks = content_blocks(ls, 3)
                secs.append({'t': t3, 'sub': s3, 'blocks': blocks})

        # lead — 첫 @fig '처방 구성' 의 첫 줄
        lead = ''
        for s in secs:
            for bl in s['blocks']:
                if bl.get('t') == 'p':
                    tx = re.sub(r'<[^>]+>', '', bl['text'])
                    if tx and ('돈' in tx or '냥' in tx or 'g' in tx):
                        lead = tx.strip()[:110]
                        break
            if lead:
                break
        parts_page = v3_list[ri][2]
        lessons[qid] = {
            'id': qid, 'title': name, 'hanja': hanja,
            'lead': lead,
            'eyebrow': '3권 처방해설 · %s · p.%d~' % (name, hp),
            'meta': [['교재', '3권 처방해설'], ['단원', '3권 ' + name],
                     ['분량', '처방설명 p.%d · 단방·복방 p.%d · 병·신·상·증 p.%d · 계통처방 p.%d · 도표 p.%d' % tuple(parts_page)],
                     ['정리', '최종 교정본 그대로']],
            'sections': [{'t': s['t'], 'sub': s.get('sub', ''), 'blocks': s.get('blocks', [])} for s in secs],
        }
    return lessons, intro_lines


def make_extra_lessons(v3_intro_lines, v2_appendix):
    """책 앞부분(00)·3권 도표 6~8·2권 처방색인·처방색인(31)을 읽을 수 있게 단원으로 묶는다."""
    out = []   # (lesson, meta dict)

    # --- x-front : 00-앞부분-목차.md
    txt = read(os.path.join(MD, '00-앞부분-목차.md'))
    lines = txt.split('\n')
    h1 = [l for l in lines if l.startswith('# ')]
    idxs = [i for i, l in enumerate(lines) if l.startswith('## ')]
    secs = []
    pre = lines[:idxs[0]] if idxs else lines
    pb = parse_blocks([l for l in pre if not l.startswith('# ')], 1)
    if pb:
        secs.append({'t': '머리말', 'sub': '', 'blocks': pb})
    for k, ix in enumerate(idxs):
        end = idxs[k + 1] if k + 1 < len(idxs) else len(lines)
        head = lines[ix][3:].strip()
        if head.startswith('옮겨 적기 메모'):
            break
        t, s = split_title_sub(head)
        secs.append({'t': t, 'sub': '', 'blocks': parse_blocks(lines[ix + 1:end], 1)})
    out.append(({
        'id': 'x-front', 'title': '책 앞부분 · 목차', 'hanja': '',
        'lead': '서지 정보 · 편찬위원 · 서문 · 일러두기 · 1~3권 목차 · 참고문헌 · 부록 30처방 한눈에 보기',
        'eyebrow': '1권 한약의 경험 · 책 앞부분',
        'meta': [['교재', '1권 한약의 경험'], ['단원', '책 앞부분 — 서지 · 서문 · 목차'], ['분량', '책 앞부분'],
                 ['정리', '최종 교정본 그대로']],
        'sections': secs,
    }, {'id': 'x-front', 'vol': 1, 'title': '책 앞부분 · 목차', 'sub': '서지·서문·1~3권 목차·부록', 'pspan': '책 앞부분'}))

    # --- x-v3intro : 3권 도표 6~8 (p.17~25)
    seg = [l for l in v3_intro_lines if not l.startswith('# ')]
    secs = []
    for h, ls in split_h2_chunks(seg):
        if h is None:
            b = parse_blocks(ls, 3)
            if b:
                secs.append({'t': '도표 6~8', 'sub': '', 'blocks': b})
            continue
        ht = re.sub(r'^p\.\d+(?:~\d+)?\s*', '', h[3:].strip()).strip()
        t0, s0 = split_title_sub(ht)
        secs.append({'t': t0, 'sub': s0, 'blocks': parse_blocks(ls, 3)})
    out.append(({
        'id': 'x-v3intro', 'title': '3권 도표 6~8', 'hanja': '',
        'lead': 'p.17 도표 6 · p.18 한방병리와 30처방 · p.19 30처방의 증·상·신·병 · p.20~23 단방·복방·계통방 · p.24 도표 8',
        'eyebrow': '3권 처방해설 · 도표 6~8 · p.17~25',
        'meta': [['교재', '3권 처방해설'], ['단원', '도표 6~8'], ['분량', 'p.17~25'], ['정리', '최종 교정본 그대로']],
        'sections': secs,
    }, {'id': 'x-v3intro', 'vol': 3, 'title': '3권 도표 6~8', 'sub': 'p.17~25 · 한방병리와 30처방 표', 'pspan': 'p.17~25'}))

    # --- x-v2idx : 2권 처방색인 + 약력 (p.143~147)
    secs = []
    for ht, ls in v2_appendix:
        t0, s0 = split_title_sub(ht)
        secs.append({'t': t0, 'sub': s0, 'blocks': parse_blocks(ls, 2)})
    out.append(({
        'id': 'x-v2idx', 'title': '2권 처방색인 · 약력', 'hanja': '',
        'lead': '2권 p.143~147 — 처방색인(ㄱ~ㅎ)과 약력',
        'eyebrow': '2권 기초한방병리 · 처방색인 · p.143~147',
        'meta': [['교재', '2권 기초한방병리'], ['단원', '처방색인 · 약력'], ['분량', 'p.143~147'],
                 ['정리', '최종 교정본 그대로']],
        'sections': secs,
    }, {'id': 'x-v2idx', 'vol': 2, 'title': '2권 처방색인 · 약력', 'sub': 'p.143~147', 'pspan': 'p.143~147'}))

    # --- x-index : 31-처방색인.md
    txt = read(os.path.join(MD, '31-처방색인.md'))
    _, body = split_frontmatter(txt)
    lines = body.split('\n')
    idxs = [i for i, l in enumerate(lines) if l.startswith('### ')]
    h2i = [i for i, l in enumerate(lines) if l.startswith('## ')]
    secs = []
    pre = lines[:idxs[0]] if idxs else lines
    pb = parse_blocks([l for l in pre if not l.startswith('## ')], 3)
    if pb:
        secs.append({'t': '처방색인', 'sub': '', 'blocks': pb})
    for k, ix in enumerate(idxs):
        end = idxs[k + 1] if k + 1 < len(idxs) else len(lines)
        head = lines[ix][4:].strip()
        if head.startswith('옮겨 적기 메모'):
            break
        secs.append({'t': head, 'sub': '', 'blocks': parse_blocks(lines[ix + 1:end], 3)})
    out.append(({
        'id': 'x-index', 'title': '처방색인', 'hanja': '處方索引', 'lead': '1~3권에 나오는 처방 이름과 쪽수 (원서 처방색인 · p.360~363)',
        'eyebrow': '처방색인 · p.360~363',
        'meta': [['교재', '처방색인'], ['단원', '1~3권 처방색인'], ['분량', '원서 p.360~363'], ['정리', '최종 교정본 그대로']],
        'sections': secs,
    }, {'id': 'x-index', 'vol': 3, 'title': '처방색인', 'sub': 'p.360~363 · ㄱ~ㅎ', 'pspan': 'p.360~363'}))

    return out



def build_v1_svg():
    """옛 1권 확인문제·카드(그대로 유지)가 참조하는 도식 상수 BK_SVG_* 를 옛 파일에서 옮겨 온다."""
    import glob as _g
    files = sorted(_g.glob(os.path.join(OLD, '5?_book_p*.js'))) + sorted(_g.glob(os.path.join(OLD, '6?_book_p*.js'))) + sorted(_g.glob(os.path.join(OLD, '7?_book_p*.js'))) + [os.path.join(OLD, '80_book_p30.js')]
    got = {}
    for fp in files:
        if not os.path.exists(fp):
            continue
        s = read(fp)
        for m in re.finditer(r'^const (BK_SVG_[A-Za-z0-9_]+)\s*=\s*(.*?);\s*$', s, re.M | re.S):
            got[m.group(1)] = m.group(0).strip()
    with open(os.path.join(OUT, '55_v1_svg.js'), 'w', encoding='utf-8') as f:
        f.write('/* 1권 확인문제·카드(옛 그대로)가 쓰는 도식 상수 — 옛 52~59 데이터 파일에서 그대로 옮김 (2026-12-30) */\n')
        for k in sorted(got):
            f.write(got[k] + '\n')
    return len(got)


# ------------------------------------------------------------------ 50_book.js 재구성
def build_50_book():
    src = read(os.path.join(OLD, '50_book.js'))
    cut = src.find('/* ---------- 치험례 4건 ---------- */')
    assert cut > 0
    head = src[:cut].rstrip() + '\n'

    mq = re.search(r'const BOOK_QUIZ = \{\n  p01: (\[.*?\n  \])\n\};', src, re.S)
    mc = re.search(r'const BOOK_CARDS = \{\n  p01: (\[.*?\n  \])\n\};', src, re.S)
    assert mq and mc
    out = []
    out.append(head)
    out.append('''
/* ---------- 2026-12-30 전면 동기화: 내용 자료는 60_v1·70_v2·80_v3·85_extra 가 채운다 ---------- */
const BK_CASES = [];
const BOOK_USE = {};
const BOOK_LESSONS = {};
const BOOK_QUIZ = {};
const BOOK_CARDS = {};
const BK_C = (h2,sub,blocks,foot)=>({ t:'concept', h2:h2, sub:sub, blocks:blocks||[], foot:foot||'' });
const BOOK_EXTRA = [];

/* 1강 보중익기탕 — 확인 문제·카드(옛 그대로) */
BOOK_QUIZ.p01 = %s;
BOOK_CARDS.p01 = %s;
''' % (mq.group(1), mc.group(1)))
    with open(os.path.join(OUT, '50_book.js'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(out))
    return mq.group(1), mc.group(1)


def old_v1_quiz_cards():
    """p02~p30 옛 확인문제·카드(JS 문자열 그대로) 추출"""
    out = {}
    for no in range(2, 31):
        fn = '%d_book_p%02d.js' % (50 + no - 1, no) if no <= 10 else '%d_book_p%02d.js' % (50 + no - 1, no)
        # 52..60 → p02..p10 ; 61..80 → p11..p30
        if no <= 10:
            fn = '%d_book_p%02d.js' % (50 + no, no)
        else:
            fn = '%d_book_p%02d.js' % (50 + no, no)
        p = os.path.join(OLD, fn)
        if not os.path.exists(p):
            raise SystemExit('missing old file ' + fn)
        src = read(p)
        q = re.search(r'^BOOK_QUIZ\.p%02d\s*=\s*(\[.*?\n\]);' % no, src, re.S | re.M)
        c = re.search(r'^BOOK_CARDS\.p%02d\s*=\s*(\[.*?\n\]);' % no, src, re.S | re.M)
        if not q:
            q = re.search(r'^BOOK_QUIZ\.p%02d\s*=\s*(\[.*\]);\s*$' % no, src, re.M)
        if not c:
            c = re.search(r'^BOOK_CARDS\.p%02d\s*=\s*(\[.*\]);\s*$' % no, src, re.M)
        assert q and c, (no, fn, bool(q), bool(c))
        out[no] = (q.group(1), c.group(1))
    return out


def old_v2v3_quiz_cards():
    """v2·v3 옛 확인문제·카드 — 파일 안에서 한 줄씩 'BOOK_QUIZ["id"] = ...' 그대로 복사"""
    q, c = [], []
    for fn in ('81_book_v2.js', '90_book_v3.js'):
        for line in read(os.path.join(OLD, fn)).split('\n'):
            if line.startswith('BOOK_QUIZ[') or line.startswith('BOOK_CARDS['):
                if line.rstrip().endswith(';'):
                    (q if line.startswith('BOOK_QUIZ[') else c).append(line.rstrip())
    return q, c


def jdump(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':'))


# ------------------------------------------------------------------ pdfmap.js
def build_pdfmap(v2_units):
    import hashlib
    import pymupdf
    pm = json.loads(read(os.path.join(PDFOUT, 'page-map.json')))
    books = pm['books']

    def fp(path):
        h = hashlib.sha256()
        with open(path, 'rb') as f:
            for chunk in iter(lambda: f.read(1 << 20), b''):
                h.update(chunk)
        return h.hexdigest()[:16]

    files = {k: os.path.join(PDFOUT, books[k]['file']) for k in ('all', 'v1', 'v2', 'v3')}
    fps = {k: fp(files[k]) for k in files}
    sizes = {k: os.path.getsize(files[k]) for k in files}
    for k in files:
        if books[k]['fp'] != fps[k]:
            print('WARN fp mismatch', k, books[k]['fp'], fps[k])

    map1 = {'p' + rx['no']: [rx['page'], rx['end']] for rx in pm['vol1']['prescriptions']}
    mapf1 = {'p' + rx['no']: [rx['all_page'], rx['all_end']] for rx in pm['vol1']['prescriptions']}
    map3 = {'qp' + rx['no']: [rx['page'], rx['end']] for rx in pm['vol3']['prescriptions']}
    mapf3 = {'qp' + rx['no']: [rx['all_page'], rx['all_end']] for rx in pm['vol3']['prescriptions']}

    # 2권 — PDF 북마크(lvl3 'p.NN ...')로 33단원 쪽 범위 계산
    page_unit = {}
    order = []
    for uid, name, pg in v2_units:
        page_unit[pg] = uid
        order.append(uid)
    page_unit[24] = 'v2b-1'
    page_unit[68] = 'v2f-1'

    def vol2_map(pdf_path, offset=0):
        d = pymupdf.open(pdf_path)
        toc = d.get_toc()
        starts = {}
        idx_page = None
        for lvl, t, pg in toc:
            if lvl == 2 and t.strip() == '처방색인':
                idx_page = pg + offset
            if lvl != 3:
                continue
            m = re.match(r'^p\.(\d+)', t.strip())
            if not m:
                continue
            pnum = int(m.group(1))
            uid = page_unit.get(pnum)
            if uid and uid not in starts:
                starts[uid] = pg + offset
        assert len(starts) == 33, (len(starts), sorted(starts))
        out = {}
        st = sorted(starts.items(), key=lambda x: x[1])
        for i, (uid, a) in enumerate(st):
            b = (st[i + 1][1] - 1) if i + 1 < len(st) else (idx_page - 1 if idx_page else d.page_count + offset)
            out[uid] = [a, max(a, b)]
        # 순서를 33단원 순서대로 정렬
        out = {uid: out[uid] for uid in order}
        return out

    map2 = vol2_map(files['v2'], 0)
    # 합본 offset: 합본의 'p.17 개념정의' 페이지 − 2권 단독의 같은 페이지
    d2 = pymupdf.open(files['v2'])
    dfa = pymupdf.open(files['all'])
    p_standalone = map2['v2a-1'][0]
    p_full = None
    for lvl, t, pg in dfa.get_toc():
        if lvl == 3 and t.strip().startswith('p.17'):
            p_full = pg
            break
    assert p_full
    off2 = p_full - p_standalone
    mapf2 = {uid: [a + off2, b + off2] for uid, (a, b) in map2.items()}

    ar = pm['all_vol_ranges']
    slots = {
        'full': {'label': '전권', 'name': '전권 · 1~3권', 'pages': books['all']['pages'], 'fp': fps['all'],
                 'size': sizes['all'], 'map': {**mapf1, **mapf2, **mapf3},
                 'vols': {'1': ar['vol1'], '2': ar['vol2'], '3': ar['vol3']}},
        'vol1': {'label': '1권', 'name': '1권 · 한약의 경험', 'pages': books['v1']['pages'], 'fp': fps['v1'],
                 'size': sizes['v1'], 'map': map1, 'vols': {'1': [1, books['v1']['pages']]}},
        'vol2': {'label': '2권', 'name': '2권 · 기초한방병리', 'pages': books['v2']['pages'], 'fp': fps['v2'],
                 'size': sizes['v2'], 'map': map2, 'vols': {'2': [1, books['v2']['pages']]}},
        'vol3': {'label': '3권', 'name': '3권 · 처방해설', 'pages': books['v3']['pages'], 'fp': fps['v3'],
                 'size': sizes['v3'], 'map': map3, 'vols': {'3': [1, books['v3']['pages']]}},
    }
    out = os.path.join(APPJ, 'pdfmap.js')
    with open(out, 'w', encoding='utf-8') as f:
        f.write('/* 자동 생성 — gen/sync_from_corrected_md.py (2026-12-30)\n')
        f.write('   최종 출판본 PDF 4종의 판본 지문(fp)과 원서 쪽 → PDF 쪽 지도.\n')
        f.write('   · 합본_30처방으로-보는-한방병리(1-3권).pdf (773쪽) · 1권_…(356쪽) · 2권_…(134쪽) · 3권_…(306쪽)\n')
        f.write('   · 지문이 다른 PDF(옛 전사본 등)를 올리면 앱이 판본 주의 배너를 띄우고 쪽 찾기를 따로 시도한다. */\n')
        f.write('const PDF_SLOT_META = ' + json.dumps(slots, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('pdfmap slots:', {k: (v['pages'], v['fp']) for k, v in slots.items()})
    return slots


# ------------------------------------------------------------------ main
def main():
    os.makedirs(OUT, exist_ok=True)
    v2_units, v2_chs, v3_list = load_v2_meta()
    assert len(v2_units) == 33 and len(v3_list) == 30, (len(v2_units), len(v3_list))

    print('· 50_book.js')
    build_50_book()
    print('   v1 svg consts', build_v1_svg())

    print('· 1권 파싱')
    v1_lessons, cases, use_by_id = parse_v1()
    q1 = old_v1_quiz_cards()
    print('   v1 lessons', len(v1_lessons), 'cases', len(cases), 'use', {k: sum(len(g['items']) for g in v) for k, v in use_by_id.items()} if False else 'ok')

    with open(os.path.join(OUT, '60_v1.js'), 'w', encoding='utf-8') as f:
        f.write('/* =====================================================================\n')
        f.write('   1권 한약의 경험 30처방 — 최종 교정본(corrected-md/hanbang-vol1-corrected.md) 동기화 (2026-12-30)\n')
        f.write('   본문 4갈래(만화 4컷 + 기전 도표) · 치험례 · 활용사례 · 확인 문제·카드(옛 것 유지)\n')
        f.write('   ===================================================================== */\n\n')
        for no in range(1, 31):
            pid = 'p%02d' % no
            f.write('BOOK_LESSONS.%s = %s;\n\n' % (pid, jdump(v1_lessons[pid])))
        f.write('\n/* ---------- 치험례 (본문 그대로) ---------- */\n')
        for c in cases:
            f.write('BK_CASES.push(%s);\n' % jdump(c))
        f.write('\n/* ---------- 활용사례 (표 그대로) ---------- */\n')
        for no in range(1, 31):
            pid = 'p%02d' % no
            f.write('BOOK_USE.%s = %s;\n' % (pid, jdump(use_by_id.get(pid, []))))
        f.write('\n/* ---------- 확인 문제 · 카드 (2026-12-19~20 판 그대로) ---------- */\n')
        for no in range(2, 31):
            f.write('BOOK_QUIZ.p%02d = %s;\n' % (no, q1[no][0]))
            f.write('BOOK_CARDS.p%02d = %s;\n' % (no, q1[no][1]))

    print('· 2권 파싱')
    v2_lessons, v2_appendix = parse_v2(v2_units, v2_chs)
    q23, c23 = old_v2v3_quiz_cards()
    with open(os.path.join(OUT, '70_v2.js'), 'w', encoding='utf-8') as f:
        f.write('/* =====================================================================\n')
        f.write('   2권 기초한방병리 33단원 — 최종 교정본(corrected-md/hanbang-vol2-corrected.md) 동기화 (2026-12-30)\n')
        f.write('   ===================================================================== */\n\n')
        for uid, name, pg in v2_units:
            f.write('BOOK_LESSONS["%s"] = %s;\n\n' % (uid, jdump(v2_lessons[uid])))
        f.write('\n/* ---------- 확인 문제 · 카드 (2026-12-20 판 그대로) ---------- */\n')
        for line in q23:
            if '"v2' in line: f.write(line + '\n')
        for line in c23:
            if '"v2' in line: f.write(line + '\n')

    print('· 3권 파싱')
    v3_lessons, v3_intro = parse_v3(v3_list)
    with open(os.path.join(OUT, '80_v3.js'), 'w', encoding='utf-8') as f:
        f.write('/* =====================================================================\n')
        f.write('   3권 처방해설 30처방 — 최종 교정본(corrected-md/hanbang-vol3-corrected.md) 동기화 (2026-12-30)\n')
        f.write('   처방 도표 30개(img/rx/rx-NN.webp) 포함\n')
        f.write('   ===================================================================== */\n\n')
        for ri in range(1, 31):
            qid = 'qp%02d' % ri
            f.write('BOOK_LESSONS["%s"] = %s;\n\n' % (qid, jdump(v3_lessons[qid])))
        f.write('\n/* ---------- 확인 문제 · 카드 (2026-12-20 판 그대로) ---------- */\n')
        for line in q23:
            if '"q' in line: f.write(line + '\n')
        for line in c23:
            if '"q' in line: f.write(line + '\n')

    print('· 부록(앞부분·도표 6~8·2권 색인·처방색인)')
    extras = make_extra_lessons(v3_intro, v2_appendix)
    with open(os.path.join(OUT, '85_extra.js'), 'w', encoding='utf-8') as f:
        f.write('/* =====================================================================\n')
        f.write('   책 앞부분(00-앞부분-목차.md) · 3권 도표 6~8(p.17~25) · 2권 처방색인·약력(p.143~147)\n')
        f.write('   · 처방색인(31-처방색인.md, 원서 p.360~363) — 2026-12-30 동기화\n')
        f.write('   ===================================================================== */\n\n')
        meta = []
        for lesson, m in extras:
            f.write('BOOK_LESSONS["%s"] = %s;\n\n' % (lesson['id'], jdump(lesson)))
            st = {'id': m['id'], 'vol': m['vol'], 'volName': {1: '1권 한약의 경험', 2: '2권 기초한방병리', 3: '3권 처방해설'}[m['vol']],
                  'chapNo': '', 'chap': m['title'], 'sec': '', 'title': m['title'], 'hanja': lesson.get('hanja', ''),
                  'memo': '', 'p': {'body': 1}, 'pspan': m['pspan'], 'ready': True, 'kind': 'extra', 'extra': True,
                  'sub': m['sub']}
            meta.append(st)
        f.write('BOOK_EXTRA.push(...%s);\n' % jdump(meta))
        f.write('BOOK_EXTRA.forEach(st=>{ BOOK_STEP_BY_ID[st.id] = st; });\n')

    print('· pdfmap.js')
    build_pdfmap(v2_units)
    print('done')


if __name__ == '__main__':
    main()
