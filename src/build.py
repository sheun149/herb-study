import json, os, re, subprocess, sys

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(BASE)

def read(name):
    with open(os.path.join(BASE, name), encoding="utf-8") as f:
        return f.read()

head = read("head.html")
base = read("base.css")
appcss = read("app.css")

shell = """
</style>
</head>
<body>
<div class="app">
  <header class="topbar">
    <div class="topbar-inner">
      <div>
        <p class="eyebrow" id="todayLabel">30처방으로 보는 한방병리</p>
        <h1 class="app-title">한약 공부방</h1>
      </div>
      <button class="icon-btn" id="btnRecords" type="button" aria-label="내 기록과 백업">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="3" width="15" height="18" rx="3.2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4.5"/></svg>
      </button>
    </div>
  </header>
  <main class="view" id="view"></main>
  <nav class="tabbar" aria-label="주요 탭">
    <div class="tabbar-inner">
      <button class="tab is-active" type="button" data-tab="today" aria-label="오늘">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4.5V9h4.5"/><path d="M12 8v4.5l3 1.7"/></svg>
        <span>오늘</span>
      </button>
      <button class="tab" type="button" data-tab="study" aria-label="학습">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.6A2.6 2.6 0 0 1 6.6 3H20v14.4H6.6A2.6 2.6 0 0 0 4 20V5.6Z"/><path d="M20 17.4V21H6.6A2.6 2.6 0 0 1 4 18.4"/><path d="M8.2 7.4h7.6"/></svg>
        <span>학습</span>
      </button>
      <button class="tab" type="button" data-tab="form" aria-label="처방">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3.5h8M9 3.5v2.2c0 .8-2.5 1.9-2.5 4.3v8c0 1.4 1.1 2.5 2.5 2.5h6c1.4 0 2.5-1.1 2.5-2.5v-8c0-2.4-2.5-3.5-2.5-4.3V3.5"/><path d="M6.5 13.5h11"/></svg>
        <span>처방</span>
      </button>
      <button class="tab" type="button" data-tab="herb" aria-label="약징">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19c0-7 5.2-12 14-12 0 8.6-5.3 13-14 12Z"/><path d="M9.5 14.5C12 12 14 10.5 17 9.5"/></svg>
        <span>약징</span>
      </button>
      <button class="tab" type="button" data-tab="train" aria-label="훈련">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="3.1"/><path d="m17.6 6.4.9-.9"/></svg>
        <span>훈련</span>
      </button>
    </div>
  </nav>
</div>
<div class="scrim" id="scrim"></div>
<section class="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="상세 보기">
  <div class="sheet-head">
    <div class="handle"></div>
    <div class="sheet-bar">
      <button class="sheet-close" id="sheetClose" type="button" aria-label="닫기">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/></svg>
      </button>
      <div class="sheet-title" id="sheetTitle"></div>
      <button class="icon-btn" id="sheetStar" type="button" aria-label="북마크" style="display:none">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>
      </button>
    </div>
  </div>
  <div class="sheet-body" id="sheetBody"></div>
  <div class="sheet-foot" id="sheetFoot"></div>
</section>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script>
window.__errors = [];
window.addEventListener("error", function(e){ window.__errors.push(String(e.message || e.error || "error") + " @ " + (e.filename||"") + ":" + (e.lineno||"")); });
</script>
"""

parts = [head, base, appcss, shell]
for f in ["data.js", "herbs.js", "curriculum.js", "content.js", "quiz.js", "app.js"]:
    parts.append("<script>\n" + read(f) + "\n</script>\n")
parts.append("</body>\n</html>\n")

out = "".join(parts)
with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
    f.write(out)
print("index.html written:", len(out), "chars")

# quick sanity: balanced script tags, no stray template break
html = out
print("script open/close:", html.count("<script>"), html.count("</script>"))
print("style tags:", html.count("<style>"), html.count("</style>"))
