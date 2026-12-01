# 스크린샷 안내 (v4.4.7)

> **원칙** — `docs/*.png`는 **화면 ID** 이름이다. 이름 앞의 `v41-`·`v42-`·`v43-`는 그 화면이 처음 생긴 버전일 뿐이며, `npx vite-node scripts/screenshots.ts`가 언제나 **현재 빌드**로 다시 찍는다. 버전 당시 모습은 `docs/archive/v4.1/`·`docs/archive/v4.2/`의 원본(그 버전 ZIP의 `docs/`에서 그대로 꺼낸 파일)을 쓴다.

> **v4.4** — 충전 화면이 바뀌어(현금만 안내 삭제) 화면 ID `v42-charge-cash-only`를 `v44-charge-amount`로 바꿨다. v4.2 당시 원본은 `archive/v4.2/v42-charge-cash-only.png`. 다른 파일은 이름 그대로 v4.4 빌드로 다시 찍었다(초록 불빛).

> **v4.3.1에서 정리한 것** — v4.3 ZIP에서 `step1-home.png`·`v41-w2-destination.png`·`v42-w2-from-to.png` 세 장이 바이트까지 같았다(모두 v4.3 STEP 1). 같은 화면을 가리키던 두 ID(`v41-w2-destination`·`v42-w2-from-to`)는 `docs/`와 촬영 목록에서 빼고, 당시 원본을 `docs/archive/`에 넣었다. 버전을 밝힌 문서 그림(README v4.1·v4.2 절, 보고서 §9-2, `V4_1_DESIGN_NOTES.md`)은 아카이브 원본을 가리키게 바꿨다.

## 현재 빌드 (`docs/`)

| 파일 | 화면 | 바이트 |
|---|---|---|
| `dark-mode.png` | STEP 2 결제 수단 · 다크 테마 | 213,907 |
| `high-contrast.png` | STEP 2 결제 수단 · 고대비 테마 | 201,218 |
| `idle-timeout.png` | 무조작 경고(60초) | 246,850 |
| `multilingual-ja.png` | STEP 1 · 일본어 | 257,136 |
| `payment-declined.png` | 결제 거절 후 다시 고르기(W3) | 228,363 |
| `service-menu.png` | STEP 0 · 언어를 고른 뒤 [시작하기] (안 C) | 191,940 |
| `step1-home.png` | STEP 1 · 도착역 하나만 | 280,785 |
| `step2-split-view.png` | STEP 2 · 어떻게 내시겠어요? (W3) | 216,567 |
| `step3-done.png` | STEP 3 완료·수령 | 322,310 |
| `summary-step1-after-v2.6.png` | v2.6 기록용(촬영 목록 밖, 고정) | 92,584 |
| `summary-step1-before-v2.5.png` | v2.5 기록용(촬영 목록 밖, 고정) | 98,954 |
| `trip-builder.png` | [경로·운임 자세히] 대화상자 | 236,309 |
| `v41-w15-en.png` | 안 B W1.5 · 영어 (`?flow=B`) | 207,180 |
| `v41-w15-task.png` | 안 B W1.5 무엇을 할까요? (`?flow=B`) | 189,322 |
| `v41-w1a-toggle.png` | 안 A W1 토글 + 언어 (`?flow=A`) | 197,718 |
| `v41-w1b-language.png` | 안 B W1-B 언어 = 시작 (`?flow=B`) | 188,025 |
| `v41-w3-pay.png` | W3 어떻게 내시겠어요? | 216,567 |
| `v41-w4a-card.png` | W4-A 카드·휴대폰 | 247,388 |
| `v41-w4a-foreign-fail.png` | W4-A 해외 카드 안 됨 (`?foreign=fail`) | 252,786 |
| `v41-w4b-cash.png` | W4-B 현금 ₩1,000 넣은 뒤 | 267,000 |
| `v41-w4b-nocoin-right.png` | W4-B 동전 칸 없음 · 칸 순서 · 오른쪽 (`?coin=0&order=…&band=right`) | 243,254 |
| `v42-w1c-pick.png` | STEP 0 · 언어 고르기 전 (안 C) | 186,050 |
| `v42-w1c-start-en.png` | STEP 0 · 영어 [Start] | 208,903 |
| `v42-w1c-start.png` | STEP 0 · 언어를 고른 뒤 [시작하기] | 191,940 |
| `v43-origin-change.png` | STEP 1 · [다른 역에서 출발]을 누른 뒤 | 262,640 |
| `v43-w2-dest-only.png` | STEP 1 · 도착역 하나만 | 280,785 |
| `v43-w4b-cash-order.png` | W4-B 칸 순서 바꿈 (`?order=out,coin,bill,card,reader`) | 269,715 |
| `v44-charge-amount.png` | 충전 금액 고르기 (v4.4: "현금만" 안내 없음) | 238,558 |

**같은 화면의 두 이름(의도한 별칭)** — 옛 문서(README 표 · 보고서 §1-6)가 쓰는 이름과 화면 ID가 같은 화면을 찍어 바이트가 같다: `service-menu.png` = `v42-w1c-start.png` · `step1-home.png` = `v43-w2-dest-only.png` · `step2-split-view.png` = `v41-w3-pay.png`. 모두 현재 빌드이므로 혼동은 없고, 지우면 옛 문서 링크가 깨져 남겨 두었다.

## 버전 당시 원본 (`docs/archive/`)

| 폴더 | 파일 | 출처 |
|---|---|---|
| `archive/v4.1/` | 10장: `v41-w15-en.png` · `v41-w15-task.png` · `v41-w1a-toggle.png` · `v41-w1b-language.png` · `v41-w2-destination.png` · `v41-w3-pay.png` · `v41-w4a-card.png` · `v41-w4a-foreign-fail.png` · `v41-w4b-cash.png` · `v41-w4b-nocoin-right.png` | v4.1 ZIP(`…_v4.1_신형키오스크개편.zip`)의 `docs/`에서 그대로 |
| `archive/v4.2/` | 5장: `v42-charge-cash-only.png` · `v42-w1c-pick.png` · `v42-w1c-start-en.png` · `v42-w1c-start.png` · `v42-w2-from-to.png` | v4.2 ZIP(`…_v4.2_과제제출본.zip`)의 `docs/`에서 그대로 |
| `archive/` | `SUBMISSION_REPORT_v2.6.pdf` | v2.6 제출 보고서 |

## 순수 실행 화면 (v4.4.7 — 47장)

`docs/screens_pure/` — 설명 글씨 · 카드 틀 · 위쪽 제어 바 없이 키오스크만. `npm run screens:pure`로 다시 찍는다(이전 버전 5장은 `docs/mentor/v4.4.5/src`에서 복사). `00_한눈에_*.png` 3장은 같은 그림을 이어 붙인 것.

## 데모 영상 (v4.4.7)

`docs/demo/` — 잠실 출발 · 4개 국어 × 카드 · 현금(통합본 167.4초). `npm run demo:video`로 다시 만든다. 안내: [`docs/demo/DEMO_GUIDE.md`](demo/DEMO_GUIDE.md)
