# 화면 낭독기 대본 (접근성 트리 기록)

> `npm run audit:a11y`가 실제 Chrome(Headless)에서 `kiosk-standalone.html`을 열어 자동으로 만든 기록이다. axe-core 4.14.0 · wcag2a · wcag2aa · wcag21a · wcag21aa · wcag22aa.
> 자동 검사는 접근성 문제의 일부만 찾는다. NVDA·VoiceOver 실사용 검사와 실사용자 테스트는 이 기록에 포함되지 않는다.

화면 낭독기가 위에서 아래로 읽어 나갈 때 만나는 역할·이름·상태를 Playwright `ariaSnapshot()`으로 기록했다.
시계 표시는 2026-11-12T01:00:00.000Z로 고정했다(실행마다 같은 결과).

### 한국어 · STEP 0 시작하기

- 문서 언어: `ko` · 포커스: (첫 화면)

```yaml
# 터치스크린
- banner:
  - text: 서울교통공사 비공식 재현 1회용 발매 · 교통카드 충전기 현재 역 잠실
  - group "Language / 언어":
    - button "한국어" [pressed]
    - button "ENGLISH"
    - button "日本語"
    - button "中文"
- paragraph: 어디로 가시나요?
- main "어디로 가시나요?":
  - heading "어디로 가시나요?" [level=1]
  - paragraph: 도착역만 고르면 됩니다
  - button "시작하기"
  - text: 다른 일
  - button "교통카드 충전"
  - button "우대권 발매"
  - button "교통카드 구매"
  - button "환불·권종변경·재사용"
  - paragraph: ↗ 언어는 오른쪽 위에서 언제든 바꿀 수 있습니다 · Language · 言語 · 语言
- contentinfo:
  - text: 화면을 터치해 주세요
  - button "보기 설정"
  - button "음성"
  - button "도움 요청"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### 한국어 · STEP 1 도착역 선택

- 문서 언어: `ko` · 포커스: main "1단계, 목적지 선택"

```yaml
# 터치스크린
- banner:
  - text: 서울교통공사 현재 역 잠실
  - list "progress":
    - listitem: 1 목적지 선택
    - listitem: 2 확인 및 결제
    - listitem: 3 완료 및 수령
  - group "Language / 언어":
    - button "한국어" [pressed]
    - button "ENGLISH"
    - button "日本語"
    - button "中文"
- paragraph: 1단계, 목적지 선택
- main "1단계, 목적지 선택":
  - heading "도착역을 고르세요" [level=2]
  - button "잠실에서 출발 다른 역에서 출발"
  - tablist "노선":
    - tab "인기 목적지" [selected]
    - tab "1호선"
    - tab "2호선"
    - tab "3호선"
    - tab "4호선"
    - tab "5호선"
    - tab "6호선"
    - tab "7호선"
    - tab "8호선"
    - tab "9호선"
  - button "132 1호선 시청 City Hall 환승 201"
  - button "211 2호선 성수 Seongsu"
  - button "219 2호선 삼성 Samseong (COEX)"
  - button "222 2호선 강남 Gangnam"
  - button "239 2호선 홍대입구 Hongik Univ."
  - button "327 3호선 경복궁 Gyeongbokgung"
  - button "328 3호선 안국 Anguk (Bukchon)"
  - button "339 3호선 고속터미널 Express Bus Terminal 환승 734 923"
  - button "424 4호선 명동 Myeong-dong"
  - button "512 5호선 김포공항 Gimpo Int'l Airport 환승 902"
  - button "526 5호선 여의도 Yeouido 환승 915"
  - button "533 5호선 광화문 Gwanghwamun"
  - button "P550 5호선 올림픽공원 Olympic Park 환승 936"
  - button "630 6호선 이태원 Itaewon"
  - region "keypad":
    - textbox "어디로 가시나요? Search destination":
      - /placeholder: 어디로 가시나요?
    - group "keypad layout":
      - button "가나다" [pressed]
      - button "ABC"
      - button "123"
    - button "ㄱ"
    - button "ㄴ"
    - button "ㄷ"
    - button "ㄹ"
    - button "ㅁ"
    - button "ㅂ"
    - button "ㅅ"
    - button "ㅇ"
    - button "ㅈ"
    - button "ㅊ"
    - button "ㅋ"
    - button "ㅌ"
    - button "ㅍ"
    - button "ㅎ"
    - button "지우기"
- contentinfo:
  - button "이전"
  - button "처음으로"
  - button "보기 설정"
  - button "음성"
  - button "도움 요청"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### 한국어 · STEP 2 결제 수단

- 문서 언어: `ko` · 포커스: main "2단계, 확인 및 결제"

```yaml
# 터치스크린
- banner:
  - text: 서울교통공사 현재 역 잠실
  - list "progress":
    - listitem: 목적지 선택
    - listitem: 2 확인 및 결제
    - listitem: 3 완료 및 수령
  - group "Language / 언어":
    - button "한국어" [pressed]
    - button "ENGLISH"
    - button "日本語"
    - button "中文"
- paragraph: 2단계, 확인 및 결제
- main "2단계, 확인 및 결제":
  - text: 도착역 강남 Gangnam 인원·권종
  - button "인원(매수) -" [disabled]: −
  - text: 어른 1장
  - button "인원(매수) +": +
  - text: 결제할 금액 2,150원
  - button "경로·운임 자세히"
  - heading "결제 방식을 선택해주세요" [level=1]
  - button "카드 · 휴대폰 신용·체크·트래블카드, 휴대폰 결제 해외 카드가 안 되면 현금으로 바꿀 수 있어요"
  - button "현금 지폐 · 동전 거스름돈은 화면 아래 배출구로 나와요"
- contentinfo:
  - button "이전"
  - button "처음으로"
  - button "보기 설정"
  - button "음성"
  - button "도움 요청"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### 한국어 · STEP 3 완료

- 문서 언어: `ko` · 포커스: main "3단계, 완료 및 수령"

```yaml
# 터치스크린
- banner:
  - text: 서울교통공사 현재 역 잠실
  - list "progress":
    - listitem: 목적지 선택
    - listitem: 확인 및 결제
    - listitem: 3 완료 및 수령
  - group "Language / 언어":
    - button "한국어" [pressed]
    - button "ENGLISH"
    - button "日本語"
    - button "中文"
- paragraph: 3단계, 완료 및 수령
- main "3단계, 완료 및 수령":
  - status:
    - heading "발권이 완료되었습니다" [level=2]
    - paragraph: 승차권 1장이 아래 배출구로 나왔습니다
    - paragraph: 💳 결제한 카드를 꼭 챙기세요
  - heading "다음으로 이렇게 이동하세요" [level=3]
  - list:
    - listitem: 1.개찰구에 승차권을 찍고 들어가세요
    - listitem: 2.2호선 내선순환 · 강남 방면 승강장
    - listitem: 3.강남에서 내리기
    - listitem: 4.내린 역의 보증금 환급기에 승차권을 넣으면 500원을 돌려받습니다
  - heading "아래 기계를 보세요" [level=2]
  - paragraph: "[승차권·거스름돈 배출구]에서 승차권을 가져가세요"
  - button "승차권을 받았어요"
  - paragraph: ⏸ 배출구에서 가져가실 때까지 이 안내는 사라지지 않습니다
- contentinfo:
  - button "처음으로"
  - button "보기 설정"
  - button "음성"
  - button "도움 요청"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet 지금 사용할 장치
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### ENGLISH · STEP 0 시작하기

- 문서 언어: `en` · 포커스: (첫 화면)

```yaml
# 터치스크린
- banner:
  - text: Seoul Metro Unofficial replica Ticket & Top-up Machine You are at Jamsil (Lotte World)
  - group "Language / 언어":
    - button "한국어"
    - button "ENGLISH" [pressed]
    - button "日本語"
    - button "中文"
- paragraph: Where are you going?
- main "Where are you going?":
  - heading "Where are you going?" [level=1]
  - paragraph: Only your destination is needed
  - button "Start"
  - text: Other
  - button "Top up a card"
  - button "Discount Ticket"
  - button "Buy Card"
  - button "Refund Change"
  - paragraph: ↗ You can change the language at the top right at any time · 언어 · 言語 · 语言
- contentinfo:
  - text: Touch the screen to start
  - button "Display"
  - button "Voice"
  - button "Call staff"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### ENGLISH · STEP 1 도착역 선택

- 문서 언어: `en` · 포커스: main "Step 1, Destination"

```yaml
# 터치스크린
- banner:
  - text: Seoul Metro You are at Jamsil (Lotte World)
  - list "progress":
    - listitem: 1 Destination
    - listitem: 2 Review & Pay
    - listitem: 3 Collect
  - group "Language / 언어":
    - button "한국어"
    - button "ENGLISH" [pressed]
    - button "日本語"
    - button "中文"
- paragraph: Step 1, Destination
- main "Step 1, Destination":
  - heading "Choose your destination" [level=2]
  - button "From Jamsil (Lotte World) Start elsewhere"
  - tablist "Lines":
    - tab "Popular" [selected]
    - tab "Line 1"
    - tab "Line 2"
    - tab "Line 3"
    - tab "Line 4"
    - tab "Line 5"
    - tab "Line 6"
    - tab "Line 7"
    - tab "Line 8"
    - tab "Line 9"
  - button "132 Line 1 City Hall 시청 Transfer 201"
  - button "211 Line 2 Seongsu 성수"
  - button "219 Line 2 Samseong (COEX) 삼성"
  - button "222 Line 2 Gangnam 강남"
  - button "239 Line 2 Hongik Univ. 홍대입구"
  - button "327 Line 3 Gyeongbokgung 경복궁"
  - button "328 Line 3 Anguk (Bukchon) 안국"
  - button "339 Line 3 Express Bus Terminal 고속터미널 Transfer 734 923"
  - button "424 Line 4 Myeong-dong 명동"
  - button "512 Line 5 Gimpo Int'l Airport 김포공항 Transfer 902"
  - button "526 Line 5 Yeouido 여의도 Transfer 915"
  - button "533 Line 5 Gwanghwamun 광화문"
  - button "P550 Line 5 Olympic Park 올림픽공원 Transfer 936"
  - button "630 Line 6 Itaewon 이태원"
  - region "keypad":
    - textbox "Search destination 어디로 가시나요?":
      - /placeholder: Search destination
    - group "keypad layout":
      - button "가나다"
      - button "ABC" [pressed]
      - button "123"
    - button "A"
    - button "B"
    - button "C"
    - button "D"
    - button "E"
    - button "F"
    - button "G"
    - button "H"
    - button "I"
    - button "J"
    - button "K"
    - button "L"
    - button "M"
    - button "N"
    - button "O"
    - button "P"
    - button "Q"
    - button "R"
    - button "S"
    - button "T"
    - button "U"
    - button "V"
    - button "W"
    - button "X"
    - button "Y"
    - button "Z"
    - button "Delete"
- contentinfo:
  - button "Back"
  - button "Start over"
  - button "Display"
  - button "Voice"
  - button "Call staff"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### ENGLISH · STEP 2 결제 수단

- 문서 언어: `en` · 포커스: main "Step 2, Review & Pay"

```yaml
# 터치스크린
- banner:
  - text: Seoul Metro You are at Jamsil (Lotte World)
  - list "progress":
    - listitem: Destination
    - listitem: 2 Review & Pay
    - listitem: 3 Collect
  - group "Language / 언어":
    - button "한국어"
    - button "ENGLISH" [pressed]
    - button "日本語"
    - button "中文"
- paragraph: Step 2, Review & Pay
- main "Step 2, Review & Pay":
  - text: To Gangnam 강남 Tickets
  - button "Tickets -" [disabled]: −
  - text: 1 adult
  - button "Tickets +": +
  - text: Total to pay ₩2,150 KRW
  - button "Route & fare details"
  - heading "Please select a payment method" [level=1]
  - button "Card · Phone Credit · Debit · Travel card · Phone Card declined? You can switch to cash"
  - button "Cash Bills · Coins Change comes out below the screen"
- contentinfo:
  - button "Back"
  - button "Start over"
  - button "Display"
  - button "Voice"
  - button "Call staff"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### ENGLISH · STEP 3 완료

- 문서 언어: `en` · 포커스: main "Step 3, Collect"

```yaml
# 터치스크린
- banner:
  - text: Seoul Metro You are at Jamsil (Lotte World)
  - list "progress":
    - listitem: Destination
    - listitem: Review & Pay
    - listitem: 3 Collect
  - group "Language / 언어":
    - button "한국어"
    - button "ENGLISH" [pressed]
    - button "日本語"
    - button "中文"
- paragraph: Step 3, Collect
- main "Step 3, Collect":
  - status:
    - heading "Your ticket is ready" [level=2]
    - paragraph: 1 ticket has come out of the outlet below
    - paragraph: 💳 Don’t forget your payment card
  - heading "Where to go next" [level=3]
  - list:
    - listitem: 1.Tap your ticket at the ticket gate
    - listitem: 2.Line 2 platform, Inner Circle · toward Gangnam
    - listitem: 3.Get off at Gangnam
    - listitem: 4.Get ₩500 back by inserting your ticket into the Deposit Refund machine at your exit station
  - heading "Look below the screen" [level=2]
  - paragraph: Take your ticket from the [Ticket & Change outlet]
  - button "I have my ticket"
  - paragraph: ⏸ This guide stays until you collect your ticket
- contentinfo:
  - button "Start over"
  - button "Display"
  - button "Voice"
  - button "Call staff"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet Use this device now
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### 日本語 · STEP 0 시작하기

- 문서 언어: `ja` · 포커스: (첫 화면)

```yaml
# 터치스크린
- banner:
  - text: ソウル交通公社 非公式の再現 1回用乗車券発売・交通カードチャージ機 現在の駅 Jamsil (Lotte World)
  - group "Language / 언어":
    - button "한국어"
    - button "ENGLISH"
    - button "日本語" [pressed]
    - button "中文"
- paragraph: どちらへ行きますか？
- main "どちらへ行きますか？":
  - heading "どちらへ行きますか？" [level=1]
  - paragraph: 行き先を選ぶだけです
  - button "スタート"
  - text: その他
  - button "交通カードのチャージ"
  - button "優待券 発売"
  - button "交通カード 購入"
  - button "払い戻し 変更"
  - paragraph: ↗ 言語は右上でいつでも変更できます · 언어 · Language · 语言
- contentinfo:
  - text: 画面にタッチしてください
  - button "表示設定"
  - button "音声"
  - button "係員呼出"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### 日本語 · STEP 1 도착역 선택

- 문서 언어: `ja` · 포커스: main "ステップ1、目的地選択"

```yaml
# 터치스크린
- banner:
  - text: ソウル交通公社 現在の駅 Jamsil (Lotte World)
  - list "progress":
    - listitem: 1 目的地選択
    - listitem: 2 確認・支払い
    - listitem: 3 完了・受取
  - group "Language / 언어":
    - button "한국어"
    - button "ENGLISH"
    - button "日本語" [pressed]
    - button "中文"
- paragraph: ステップ1、目的地選択
- main "ステップ1、目的地選択":
  - heading "行き先を選んでください" [level=2]
  - button "Jamsil (Lotte World)から出発 別の駅から"
  - tablist "路線":
    - tab "人気の行き先" [selected]
    - tab "1号線"
    - tab "2号線"
    - tab "3号線"
    - tab "4号線"
    - tab "5号線"
    - tab "6号線"
    - tab "7号線"
    - tab "8号線"
    - tab "9号線"
  - button "132 1号線 City Hall 시청 乗換 201"
  - button "211 2号線 Seongsu 성수"
  - button "219 2号線 Samseong (COEX) 삼성"
  - button "222 2号線 Gangnam 강남"
  - button "239 2号線 Hongik Univ. 홍대입구"
  - button "327 3号線 Gyeongbokgung 경복궁"
  - button "328 3号線 Anguk (Bukchon) 안국"
  - button "339 3号線 Express Bus Terminal 고속터미널 乗換 734 923"
  - button "424 4号線 Myeong-dong 명동"
  - button "512 5号線 Gimpo Int'l Airport 김포공항 乗換 902"
  - button "526 5号線 Yeouido 여의도 乗換 915"
  - button "533 5号線 Gwanghwamun 광화문"
  - button "P550 5号線 Olympic Park 올림픽공원 乗換 936"
  - button "630 6号線 Itaewon 이태원"
  - region "keypad":
    - textbox "行き先を検索 Search destination":
      - /placeholder: 行き先を検索
    - group "keypad layout":
      - button "가나다"
      - button "ABC" [pressed]
      - button "123"
    - button "A"
    - button "B"
    - button "C"
    - button "D"
    - button "E"
    - button "F"
    - button "G"
    - button "H"
    - button "I"
    - button "J"
    - button "K"
    - button "L"
    - button "M"
    - button "N"
    - button "O"
    - button "P"
    - button "Q"
    - button "R"
    - button "S"
    - button "T"
    - button "U"
    - button "V"
    - button "W"
    - button "X"
    - button "Y"
    - button "Z"
    - button "1文字消す"
- contentinfo:
  - button "戻る"
  - button "最初へ"
  - button "表示設定"
  - button "音声"
  - button "係員呼出"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### 日本語 · STEP 2 결제 수단

- 문서 언어: `ja` · 포커스: main "ステップ2、確認・支払い"

```yaml
# 터치스크린
- banner:
  - text: ソウル交通公社 現在の駅 Jamsil (Lotte World)
  - list "progress":
    - listitem: 目的地選択
    - listitem: 2 確認・支払い
    - listitem: 3 完了・受取
  - group "Language / 언어":
    - button "한국어"
    - button "ENGLISH"
    - button "日本語" [pressed]
    - button "中文"
- paragraph: ステップ2、確認・支払い
- main "ステップ2、確認・支払い":
  - text: 到着駅 Gangnam 강남 人数・券種
  - button "枚数 -" [disabled]: −
  - text: 大人 1枚
  - button "枚数 +": +
  - text: お支払い金額 ₩2,150 KRW
  - button "経路・運賃の詳細"
  - heading "お支払い方法を選択してください" [level=1]
  - button "カード・スマホ クレジット・デビット・トラベルカード・スマホ 海外カードが使えないときは現金に切り替えできます"
  - button "現金 紙幣・硬貨 おつりは画面の下の取出口に出ます"
- contentinfo:
  - button "戻る"
  - button "最初へ"
  - button "表示設定"
  - button "音声"
  - button "係員呼出"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### 日本語 · STEP 3 완료

- 문서 언어: `ja` · 포커스: main "ステップ3、完了・受取"

```yaml
# 터치스크린
- banner:
  - text: ソウル交通公社 現在の駅 Jamsil (Lotte World)
  - list "progress":
    - listitem: 目的地選択
    - listitem: 確認・支払い
    - listitem: 3 完了・受取
  - group "Language / 언어":
    - button "한국어"
    - button "ENGLISH"
    - button "日本語" [pressed]
    - button "中文"
- paragraph: ステップ3、完了・受取
- main "ステップ3、完了・受取":
  - status:
    - heading "発券が完了しました" [level=2]
    - paragraph: 乗車券1枚が下の取出口に出ました
    - paragraph: 💳 お支払いのカードをお忘れなく
  - heading "この後の移動" [level=3]
  - list:
    - listitem: 1.改札機に乗車券をタッチして入場してください
    - listitem: 2.2号線 内回り · Gangnam方面のホームへ
    - listitem: 3.Gangnamで下車
    - listitem: 4.降車駅の保証金払い戻し機に乗車券を入れると500ウォンが戻ります
  - heading "画面の下を確認" [level=2]
  - paragraph: "[乗車券・おつり取出口]から乗車券をお取りください"
  - button "乗車券を受け取りました"
  - paragraph: ⏸ 乗車券を受け取るまでこの案内は消えません
- contentinfo:
  - button "最初へ"
  - button "表示設定"
  - button "音声"
  - button "係員呼出"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet 今使う装置
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### 中文 · STEP 0 시작하기

- 문서 언어: `zh-Hans` · 포커스: (첫 화면)

```yaml
# 터치스크린
- banner:
  - text: 首尔交通公社 非官方复刻 一次性车票发售·交通卡充值机 当前车站 Jamsil (Lotte World)
  - group "Language / 언어":
    - button "한국어"
    - button "ENGLISH"
    - button "日本語"
    - button "中文" [pressed]
- paragraph: 您要去哪里？
- main "您要去哪里？":
  - heading "您要去哪里？" [level=1]
  - paragraph: 只需选择目的地
  - button "开始"
  - text: 其他
  - button "交通卡充值"
  - button "优待票 发售"
  - button "购买 交通卡"
  - button "退款·换票种·再使用"
  - paragraph: ↗ 可随时在右上角更改语言 · 언어 · Language · 言語
- contentinfo:
  - text: 请触摸屏幕开始
  - button "显示设置"
  - button "语音"
  - button "呼叫工作人员"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### 中文 · STEP 1 도착역 선택

- 문서 언어: `zh-Hans` · 포커스: main "第1步，选择目的地"

```yaml
# 터치스크린
- banner:
  - text: 首尔交通公社 当前车站 Jamsil (Lotte World)
  - list "progress":
    - listitem: 1 选择目的地
    - listitem: 2 确认并付款
    - listitem: 3 完成并领取
  - group "Language / 언어":
    - button "한국어"
    - button "ENGLISH"
    - button "日本語"
    - button "中文" [pressed]
- paragraph: 第1步，选择目的地
- main "第1步，选择目的地":
  - heading "请选择目的地" [level=2]
  - button "从Jamsil (Lotte World)出发 从其他站出发"
  - tablist "线路":
    - tab "热门目的地" [selected]
    - tab "1号线"
    - tab "2号线"
    - tab "3号线"
    - tab "4号线"
    - tab "5号线"
    - tab "6号线"
    - tab "7号线"
    - tab "8号线"
    - tab "9号线"
  - button "132 1号线 City Hall 시청 换乘 201"
  - button "211 2号线 Seongsu 성수"
  - button "219 2号线 Samseong (COEX) 삼성"
  - button "222 2号线 Gangnam 강남"
  - button "239 2号线 Hongik Univ. 홍대입구"
  - button "327 3号线 Gyeongbokgung 경복궁"
  - button "328 3号线 Anguk (Bukchon) 안국"
  - button "339 3号线 Express Bus Terminal 고속터미널 换乘 734 923"
  - button "424 4号线 Myeong-dong 명동"
  - button "512 5号线 Gimpo Int'l Airport 김포공항 换乘 902"
  - button "526 5号线 Yeouido 여의도 换乘 915"
  - button "533 5号线 Gwanghwamun 광화문"
  - button "P550 5号线 Olympic Park 올림픽공원 换乘 936"
  - button "630 6号线 Itaewon 이태원"
  - region "keypad":
    - textbox "搜索目的地 Search destination":
      - /placeholder: 搜索目的地
    - group "keypad layout":
      - button "가나다"
      - button "ABC" [pressed]
      - button "123"
    - button "A"
    - button "B"
    - button "C"
    - button "D"
    - button "E"
    - button "F"
    - button "G"
    - button "H"
    - button "I"
    - button "J"
    - button "K"
    - button "L"
    - button "M"
    - button "N"
    - button "O"
    - button "P"
    - button "Q"
    - button "R"
    - button "S"
    - button "T"
    - button "U"
    - button "V"
    - button "W"
    - button "X"
    - button "Y"
    - button "Z"
    - button "删除"
- contentinfo:
  - button "上一步"
  - button "返回首页"
  - button "显示设置"
  - button "语音"
  - button "呼叫工作人员"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### 中文 · STEP 2 결제 수단

- 문서 언어: `zh-Hans` · 포커스: main "第2步，确认并付款"

```yaml
# 터치스크린
- banner:
  - text: 首尔交通公社 当前车站 Jamsil (Lotte World)
  - list "progress":
    - listitem: 选择目的地
    - listitem: 2 确认并付款
    - listitem: 3 完成并领取
  - group "Language / 언어":
    - button "한국어"
    - button "ENGLISH"
    - button "日本語"
    - button "中文" [pressed]
- paragraph: 第2步，确认并付款
- main "第2步，确认并付款":
  - text: 到达站 Gangnam 강남 人数·票种
  - button "张数 -" [disabled]: −
  - text: 成人 1张
  - button "张数 +": +
  - text: 应付金额 ₩2,150 KRW
  - button "路线·票价详情"
  - heading "请选择支付方式" [level=1]
  - button "银行卡·手机 信用卡·借记卡·旅行卡·手机支付 境外卡无法使用时可改用现金"
  - button "现金 纸币·硬币 找零从屏幕下方的出口出来"
- contentinfo:
  - button "上一步"
  - button "返回首页"
  - button "显示设置"
  - button "语音"
  - button "呼叫工作人员"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```

### 中文 · STEP 3 완료

- 문서 언어: `zh-Hans` · 포커스: main "第3步，完成并领取"

```yaml
# 터치스크린
- banner:
  - text: 首尔交通公社 当前车站 Jamsil (Lotte World)
  - list "progress":
    - listitem: 选择目的地
    - listitem: 确认并付款
    - listitem: 3 完成并领取
  - group "Language / 언어":
    - button "한국어"
    - button "ENGLISH"
    - button "日本語"
    - button "中文" [pressed]
- paragraph: 第3步，完成并领取
- main "第3步，完成并领取":
  - status:
    - heading "购票完成" [level=2]
    - paragraph: 1张车票已从下方出口送出
    - paragraph: 💳 请勿忘记取回付款卡
  - heading "接下来请这样走" [level=3]
  - list:
    - listitem: 1.在检票口刷车票进站
    - listitem: 2.2号线站台·内环 · 往Gangnam方向
    - listitem: 3.在Gangnam下车
    - listitem: 4.在下车站的押金退还机投入车票，可领回500韩元
  - heading "请看屏幕下方" [level=2]
  - paragraph: 请从[车票·找零出口]取走车票
  - button "已取走车票"
  - paragraph: ⏸ 取走车票前此提示不会消失
- contentinfo:
  - button "返回首页"
  - button "显示设置"
  - button "语音"
  - button "呼叫工作人员"
# 물리 조작부
- text: 교통카드 리더 Card reader
- button "교통카드 리더 Card reader T-money ))": T-money ))
- text: 카드 단말기 Card terminal
- button "카드 단말기 Card terminal ▲ IC칩 위로 · 대기 / chip up": ▲ IC칩 위로 · 대기 / chip up
- text: 지폐 투입구 Bill slot
- button "지폐 투입구 Bill slot ▲ ₩ 앞면 위로 / face up": ▲ ₩ 앞면 위로 / face up
- text: 동전 투입구 Coin slot
- button "동전 투입구 Coin slot 동전 / coins": 동전 / coins
- text: 승차권·거스름돈 배출구 Ticket & Change outlet 现在使用此装置
- button "승차권·거스름돈 배출구 Ticket & Change outlet"
```
