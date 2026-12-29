# 한약 공부방 v2 — 《30처방으로 보는 한방병리》 최종 교정본 전면 동기화 (2026-12-30)

`assets/v2/` 원본은 그대로 두고, 이 폴더(`herb-study-v2-synced/`)에서 작업한 뒤 `assets/v2/`와 같은 모양으로 재빌드했습니다.
GitHub Pages(`/herb-study/v2/`)에 이 폴더를 그대로 덮어써 배포하면 됩니다.

## 들어 있는 것

| 경로 | 내용 |
| --- | --- |
| `index.html` | 재빌드한 단일 파일 앱 (CSS·데이터·JS 전부 인라인, 약 8.2MB) |
| `img/` | 최종 완성 그림 176장 — 웹용 WebP (약 6.0MB) |
| ├ `img/v1/` | 1권 만화 121장 — 01 보중익기탕 분할 4컷 + 기전 도표, 02~30 처방마다 4컷 (`NN-p1..p4.webp`, `01-diagram.webp`) |
| ├ `img/v2/` | 2권 삽화·도판 13장 (p.22·25·27·29·31·33·34 + 상호관계 5컷 + 다섯 바가지) |
| ├ `img/plates/` | 2·3권 핵심 도판 12장 (`v2-fig01~09`, `v3-fig06`, `v3-fig08`, `v3-fig08b`) |
| └ `img/rx/` | 3권 처방 도표 30개 (`rx-01` 보중익기탕 … `rx-30` 당귀수산) |
| `src/data/50_book.js` | 책 메타·1~3권 목차·단계 색인 + 1강 확인문제·카드(옛 그대로) |
| `src/data/55_v1_svg.js` | 1권 옛 확인문제·카드가 참조하는 도식 상수 14개 |
| `src/data/60_v1.js` | 1권 30처방 — 본문 4갈래(만화 포함)·치험례 132건(`BK_CASES`)·활용사례(`BOOK_USE`)·옛 확인문제·카드 |
| `src/data/70_v2.js` | 2권 33단원 — 최종 교정본 본문·표·도판·삽화·옛 확인문제·카드 |
| `src/data/80_v3.js` | 3권 30처방 — 최종 교정본 본문·표·처방 도표·옛 확인문제·카드 |
| `src/data/85_extra.js` | 부록 4단원: 책 앞부분(`x-front`) · 3권 도표 6~8(`x-v3intro`) · 2권 처방색인·약력(`x-v2idx`) · 처방색인(`x-index`) |
| `src/app/pdfmap.js` | 최종 출판본 PDF 4종 지도 — 773·356·134·306쪽, 지문(fp) 4종, 원서 쪽 → PDF 쪽 |
| `src/app/book.js` | 수정: 치험례 일반 블록 렌더(`c.blocks`), 넓은 표(`wide`), 부록 목차 버튼, `bkPages` 부록 처리 |
| `src/app/app.css` | 추가: `.ls-img`(도판·만화), `.ls-tblwrap.wide`(5열 이상 표 가로 스크롤), `.ls-tblhint` |
| `src/app/{home,pdf}.js` | 새 쪽수 반영: 773 / 356 / 134 / 306쪽, '최종 출판본' 표기 |
| `src/app/search.js` | 통합 검색에 부록 4단원 포함 |
| `gen/sync_from_corrected_md.py` | 교정본 md → 데이터 변환 스크립트 (재현용) |
| `gen/build_img.py` | 그림 → 웹용 WebP 압축 스크립트 |
| `gen/verify_sync_local.py` | Playwright 390×844 로컬 검증 스크립트 (PASS 38/38) |
| `build.py` | `src/` → `index.html` 빌드 (DATA 목록을 새 파일 구성으로 변경) |

## 빌드 · 검증

```bash
python3 build.py                    # src/ → index.html
python3 gen/verify_sync_local.py    # 390×844 Playwright 로컬 검증
```

- 검증 원본: `/workspace/work/hanbang-final/corrected-md/` (1~3권 + 00-앞부분-목차 + 31-처방색인)
- PDF 쪽 지도: `/workspace/work/hanbang-final/pdf-out/page-map.json` + 출판본 PDF 4종 북마크
- 스크린샷: `/workspace/work/hanbang-final/v2-sync-shots/`
- 내보내기 메모 상자(PDF 내보내기 시트)는 손대지 않았습니다.
