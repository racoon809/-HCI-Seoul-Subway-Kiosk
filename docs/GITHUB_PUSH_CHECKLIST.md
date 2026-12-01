# GitHub Push 직전 점검표 — v4.4.7

> 2026-12-01 v4.4.7 기준 점검 결과. ✅는 이 저장소에서 실제로 확인한 것, □는 Push하는 사람이 직접 할 것이다.

## 1. 점검 결과

| 항목 | 결과 | 확인 방법 |
|---|---|---|
| 비밀 키 · 토큰 | ✅ 없음 | `git grep`으로 `sk-` · `ghp_` · `AKIA` · `password` · `secret` · `BEGIN … KEY` · `.env` 검색 — 실제 키 0건(2026-12-01 v4.4.7 재확인). 앱은 환경 변수가 필요 없음 |
| 이메일 · 전화번호 (파일 안) | ✅ 없음 | 이메일 · 휴대폰 번호 형식 검색 — 0건(커밋 trailer의 `noreply@anthropic.com`, 점검표 안의 `student@mnu.ac.kr` 설명 제외) |
| 작업 경로 노출 | ✅ 없음 | `/home/` · `/mnt/` 검색 — 이 점검표 자신 말고 0건 |
| **학번** | ✅ **제거함** | 2026-12-01 작성자 요청으로 저장소의 모든 문서 · PDF에서 학번을 지웠다(프롬프트 원문 속 파일 이름 포함). `git grep` 0건 · PDF 텍스트 0건 · 이미지 182장 OCR 0건. 옛 커밋 기록에는 남아 있으므로 **새 기록으로 올린다**(3-3) |
| **커밋 작성자 이메일** | □ **결정 필요** | 올릴 브랜치 `release-main`의 커밋 1개는 임시 이메일 `student@mnu.ac.kr`로 만들어 두었다. 3-1의 `--amend --reset-author`로 본인 이메일로 바꾼 뒤 올린다 |
| 큰 파일 | ✅ 100MB 넘는 파일 없음 | 가장 큰 파일 `SUBMISSION_REPORT.pdf` 약 9MB. `release-main`은 커밋 1개라 올라가는 양은 현재 파일만큼(약 86MB) — 첫 push에 몇 분 걸릴 수 있음 |
| 불필요한 파일 | ✅ `node_modules` · `dist` · `coverage` · 임시 프레임 · **`*.zip`**(최종본 ZIP)은 `.gitignore`로 제외, 추적 중인 ZIP · `.env` 0개 | `.gitignore` · `git check-ignore -v *.zip` · `git ls-files` |
| **자동 배포 워크플로** | □ **유지 권장** | `.github/workflows/deploy.yml`은 `main`에 Push하면 `npm run build`(테스트 포함) 결과 `dist/`를 **GitHub Pages**에 올린다. 과제 안내서 제출물 (2) "배포된 웹사이트 링크"를 채울 수 있으므로 **공개 저장소 + Settings → Pages → Source: GitHub Actions**를 권장한다. 빌드 자원 경로가 `./assets/…`라 저장소 이름이 들어간 주소에서도 열린다(로컬 `npm run build` 확인). 배포하지 않으려면 3-2로 지운다. 비공개 저장소의 Pages는 유료 요금제에서만 된다 |
| 깨진 링크 | ✅ README · 보고서 · 이력 · 평가 · 발표 · 점검표 문서의 상대 링크 133개(`docs/archive` 제외 .md 21개) 확인 — 깨진 링크 0. 링크처럼 렌더링되던 본문 괄호 2곳(`[시작하기](1회권)`, `[크게 보기](36px)`)은 띄어 써서 고침 | 링크 경로 존재 검사 |
| 미커밋 변경 | □ 아래 3-2 명령 뒤 `git status`가 비어 있어야 함 | `git status --short` |
| 실행 재현성 | ✅ 빈 폴더 `npm ci` → `npm run build:single` → 실행 파일 SHA-256 `ecfd6d94…` 동일, `layout:fit` 180/180, `device:check` 통과 (Linux · Node 22) | 클린룸 빌드 |
| 다른 운영체제 | □ Windows 또는 macOS에서 `npm ci` → `npm run dev` 한 번 | — |

## 2. 원격 저장소 만들기 (처음 한 번)

1. GitHub에서 **New repository** → 이름 예: `hci-seoul-subway-kiosk`(저장소 이름은 영문만), **Description**: `휴먼컴퓨터인터페이스 서울 지하철 키오스크` → **README · .gitignore · license 추가하지 않음**(이미 있음) → 공개/비공개 선택(학번은 이미 지웠으므로 공개도 가능).
2. 만들어진 주소를 복사한다: `https://github.com/[아이디]/[저장소].git`

## 3. Push 절차

> 옛 커밋 기록(작업 브랜치 `feat/visual-refresh` 등)에는 학번이 들어간 문서가 남아 있다. 그래서 **현재 파일만 담은 새 기록 `release-main`(커밋 1개, 학번 0건)** 을 따로 만들어 두었다. GitHub에는 이 브랜치를 `main`으로 올린다. 옛 브랜치는 이 컴퓨터에만 남고 올라가지 않는다.

### 3-1. 작성자 정보 넣고 커밋 작성자 고치기

```bash
git switch release-main
git config user.name "서승하"
git config user.email "[본인 GitHub 이메일 또는 noreply 주소]"
git commit --amend --reset-author --no-edit   # 임시 이메일(student@mnu.ac.kr) → 본인 이메일
git log --format='%an <%ae>'                  # 한 줄, 본인 이메일이면 정상
git grep -c "[본인 학번]" || echo "학번 0건"     # 본인 학번 숫자를 넣어 0건인지 확인
```

### 3-2. (선택) 자동 배포를 끄려면 — 배포한다면 건너뛰고, Push 뒤 Settings → Pages → Source를 **GitHub Actions**로

```bash
git rm .github/workflows/deploy.yml
git commit -m "chore: GitHub Pages 자동 배포 끔"
```

### 3-3. 원격 연결 · Push

```bash
git remote add origin https://github.com/[아이디]/[저장소].git
git push -u origin release-main:main          # release-main을 GitHub의 main으로
```

> ZIP(`휴먼컴퓨터인터페이스 서울 지하철 키오스크.zip`)에서 시작할 때는 `.git`이 없으므로: 압축을 푼 `휴먼컴퓨터인터페이스 서울 지하철 키오스크` 폴더에서 `git init -b main` → 3-1의 `git config` 두 줄 → `git add -A` → `git commit -m "v4.4.7 최종본"` → `git remote add origin …` → `git push -u origin main`.

### 3-4. Push 뒤 확인

- [ ] 저장소 첫 화면에 README가 보이고, 맨 위 데모 GIF(잠실 출발 · 4개 국어 × 카드 · 현금)가 움직인다
- [ ] README 04의 클립 링크 4개를 눌러 GitHub에서 영상이 재생된다
- [ ] README 03의 7계층 그림(mermaid)이 그림으로 보인다
- [ ] README 05의 가상 설문 표에 "가정치 · 실측 아님" 표시가 그대로 보인다
- [ ] README 04 · 06 · 08의 그림이 모두 보인다(04의 완료 화면 미리보기 `docs/demo/demo_preview_4lang_done.png` 포함)
- [ ] Actions 탭: Pages 배포 작업이 초록 체크인지 → Pages 주소를 열어 첫 화면이 나오는지 → README 맨 위 "웹에서 바로 실행" · 08 방법 0에 주소 기입
- [ ] **Code → Download ZIP** → 압축 풀기 → `kiosk-standalone.html` 더블클릭 → 첫 화면
- [ ] README 상단 "저장소" 칸과 08의 `git clone` 주소를 실제 URL로 바꿨다

## 4. README에서 직접 채울 곳

README 09 "직접 채울 곳" 표(13개 항목)를 본다 — 저장소 URL · 폴더 이름 · 학과 정식 명칭 · 차시별 실습 목록 · 강의의 7계층 명칭 · 관찰 결과 · 음성 청취 · 다른 브라우저/운영체제 · 발표 녹화 영상 · ZIP 제출 경로
