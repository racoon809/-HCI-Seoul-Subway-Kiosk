# 다국어 문구 원어민 검토표 (자동 생성)

> 이 파일은 `npm run i18n:report`가 `src/data/i18n.ts`에서 만든다. 직접 고치지 말고 사전을 고친 뒤 다시 생성한다.
> `tests/i18n.test.ts`가 이 파일과 현재 사전이 같은지 검사하므로, 사전만 바꾸고 다시 생성하지 않으면 테스트가 실패한다.

## 검토 방법

1. 일본어·중국어 원어민 검토자는 자기 언어 열만 읽고, 어색한 문구의 **키**와 대안을 적어 돌려준다. 같은 내용의 CSV(`docs/I18N_REVIEW.csv`)를 스프레드시트에서 열어 메모 열에 적어도 된다.
2. `↵`는 화면 줄바꿈 위치다. 함수형 문구는 견본 값(역명 Gangnam, 금액 470 등)을 넣은 실제 문장으로 보여 준다.
3. **AI 사전 검토** 열은 개발 중 AI가 남긴 확인 요청이다. 원어민 검토 결과가 아니며, 맞는지는 검토자가 판단한다.
4. 역명은 4개 언어 모두 공식 로마자 표기(일·중 화면도 동일)를 쓴다 — 현지 안내판과 같게 하려는 설계 결정이므로 검토 범위 밖이다.

## 요약 — 키 249개 × 4개 언어 · AI 확인 요청 6건 · 원어민 검토 **미실시**

| 키 | 화면 위치 | 한국어 | English | 日本語 | 中文 | AI 사전 검토 |
|---|---|---|---|---|---|---|
| `appName` | 공통 · 머리글 · 단계 | 1회용 발매 · 교통카드 충전기 | Ticket & Top-up Machine | 1回用乗車券発売・交通カードチャージ機 | 一次性车票发售·交通卡充值机 |  |
| `currentStation` | 공통 · 머리글 · 단계 | 현재 역 | You are at | 現在の駅 | 当前车站 |  |
| `steps` | 공통 · 머리글 · 단계 | 목적지 선택 / 확인 및 결제 / 완료 및 수령 | Destination / Review & Pay / Collect | 目的地選択 / 確認・支払い / 完了・受取 | 选择目的地 / 确认并付款 / 完成并领取 |  |
| `chargeSteps` | 공통 · 머리글 · 단계 | 카드 · 금액 선택 / 확인 및 결제 / 충전 완료 | Card & Amount / Review & Pay / Done | カード・金額 / 確認・支払い / チャージ完了 | 选择卡·金额 / 确认并付款 / 充值完成 |  |
| `searchPlaceholder` | STEP 1 — 검색 · 키패드 · Station Card | 어디로 가시나요? | Search destination | 行き先を検索 | 搜索目的地 |  |
| `searchPlaceholderSub` | STEP 1 — 검색 · 키패드 · Station Card | Search destination | 어디로 가시나요? | Search destination | Search destination |  |
| `searchHint` | STEP 1 — 검색 · 키패드 · Station Card | 역 이름 · 초성(ㄱㄴㄷ) · 역 번호로 찾을 수 있어요 | Type a station name or station number (e.g. 222) | 駅名(ローマ字)または駅番号を入力(例: 222) | 请输入站名(罗马字)或车站编号(例: 222) |  |
| `popular` | STEP 1 — 검색 · 키패드 · Station Card | 인기 목적지 | Popular | 人気の行き先 | 热门目的地 |  |
| `allLines` | STEP 1 — 검색 · 키패드 · Station Card | 노선 | Lines | 路線 | 线路 |  |
| `resultsFor` | STEP 1 — 검색 · 키패드 · Station Card | "Gangnam" 검색 결과 7개 | 7 results for "Gangnam" | 「Gangnam」の検索結果 7件 | "Gangnam"的搜索结果 7个 | zh가 ASCII 따옴표("")를 씀. 중국어 표기 관례(“ ”) 확인 |
| `noResults` | STEP 1 — 검색 · 키패드 · Station Card | 찾는 역이 없습니다. 다른 이름이나 역 번호로 찾아보세요. | No station found. Try another name or a station number. | 該当する駅がありません。別の駅名か駅番号でお試しください。 | 没有找到车站。请换一个站名或车站编号。 |  |
| `keypadClear` | STEP 1 — 검색 · 키패드 · Station Card | 전체 지우기 | Clear | すべて消す | 全部清除 |  |
| `keypadBack` | STEP 1 — 검색 · 키패드 · Station Card | 지우기 | Delete | 1文字消す | 删除 |  |
| `keypadNum` | STEP 1 — 검색 · 키패드 · Station Card | 123 | 123 | 123 | 123 |  |
| `keypadKo` | STEP 1 — 검색 · 키패드 · Station Card | 가나다 | 가나다 | 가나다 | 가나다 |  |
| `keypadEn` | STEP 1 — 검색 · 키패드 · Station Card | ABC | ABC | ABC | ABC |  |
| `transfer` | STEP 1 — 검색 · 키패드 · Station Card | 환승 | Transfer | 乗換 | 换乘 |  |
| `selectHint` | STEP 1 — 검색 · 키패드 · Station Card | 카드 전체를 누르면 선택됩니다 | Tap anywhere on a card to select | カードのどこを押しても選べます | 点击卡片任意位置即可选择 |  |
| `from` | STEP 2 — 거래 요약 · 결제 수단 | 출발 | From | 出発 | 出发 |  |
| `to` | STEP 2 — 거래 요약 · 결제 수단 | 도착 | To | 到着 | 到达 |  |
| `people` | STEP 2 — 거래 요약 · 결제 수단 | 인원(매수) | Tickets | 枚数 | 张数 |  |
| `peopleUnit` | STEP 2 — 거래 요약 · 결제 수단 | 3명 | 3 people | 3名 | 3人 |  |
| `fare` | STEP 2 — 거래 요약 · 결제 수단 | 운임 | Fare | 運賃 | 票价 |  |
| `deposit` | STEP 2 — 거래 요약 · 결제 수단 | 보증금 | Deposit | 保証金 | 押金 |  |
| `depositNote` | STEP 2 — 거래 요약 · 결제 수단 | 하차 후 보증금 환급기에서 돌려받습니다 | Refunded at the Deposit Refund machine after your trip | 降車後、保証金払い戻し機で返金されます | 下车后可在押金退还机领回 |  |
| `total` | STEP 2 — 거래 요약 · 결제 수단 | 결제할 금액 | Total to pay | お支払い金額 | 应付金额 |  |
| `edit` | STEP 2 — 거래 요약 · 결제 수단 | 수정 | Edit | 修正 | 修改 |  |
| `route` | STEP 2 — 거래 요약 · 결제 수단 | 이동 경로 | Route | 経路 | 路线 |  |
| `transferAt` | STEP 2 — 거래 요약 · 결제 수단 | Sadang에서 환승 | Transfer at Sadang | Sadangで乗換 | 在Sadang换乘 |  |
| `direct` | STEP 2 — 거래 요약 · 결제 수단 | 갈아타지 않고 한 번에 | Direct — no transfer | 直通(乗換なし) | 直达(无需换乘) |  |
| `cash` | STEP 2 — 거래 요약 · 결제 수단 | 현금 | Cash | 現金 | 现金 |  |
| `card` | STEP 2 — 거래 요약 · 결제 수단 | 신용·체크카드 | Credit / Debit card | クレジット/デビット | 信用卡/借记卡 |  |
| `confirmLine` | STEP 2 — 거래 요약 · 결제 수단 | Gangnam · 2장 · 470원 | Gangnam · 2 tickets · ₩470 | Gangnam・2枚・₩470 | Gangnam·2张·₩470 |  |
| `guideTitle` | STEP 2 — 물리 조작 안내 · 결제 진행 | 아래 기계를 보세요 | Look below the screen | 画面の下を確認 | 请看屏幕下方 |  |
| `guideChoose` | STEP 2 — 물리 조작 안내 · 결제 진행 | 결제 수단을 고르면 ↵ 사용할 투입구에 불이 켜집니다 | Pick a payment method — ↵ the slot you need will light up | お支払い方法を選ぶと ↵ 使う投入口が光ります | 选择付款方式后 ↵ 要使用的投入口会亮起 |  |
| `guideCard` | STEP 2 — 물리 조작 안내 · 결제 진행 | 화면 아래에서 깜빡이는 ↵ [카드 단말기]에 카드를 대거나 꽂아 주세요 | Tap or insert your card at the ↵ blinking [Card terminal] below the screen | 画面の下で点滅している ↵ [カード端末]にカードをかざすか差し込んでください | 请在屏幕下方闪烁的 ↵ [刷卡终端]刷卡或插卡 |  |
| `guideCash` | STEP 2 — 물리 조작 안내 · 결제 진행 | 화면 아래에서 깜빡이는 ↵ [지폐 투입구]에 지폐를 넣어 주세요 | Insert banknotes into the ↵ blinking [Bill slot] below the screen | 画面の下で点滅している ↵ [紙幣投入口]に紙幣を入れてください | 请将纸币放入屏幕下方 ↵ 闪烁的[纸币投入口] |  |
| `guideTakeCard` | STEP 2 — 물리 조작 안내 · 결제 진행 | 결제가 끝났습니다. ↵ [카드 단말기]에서 카드를 뽑아 주세요 | Payment complete. ↵ Please take your card from the [Card terminal] | お支払いが完了しました。 ↵ [カード端末]からカードをお取りください | 付款完成。 ↵ 请从[刷卡终端]取回您的卡 |  |
| `guideBelow` | STEP 2 — 물리 조작 안내 · 결제 진행 | 화면 바로 아래 | Right below the screen | 画面のすぐ下です | 就在屏幕正下方 |  |
| `statusReading` | STEP 2 — 물리 조작 안내 · 결제 진행 | 카드가 인식되었습니다. 결제 처리 중입니다… 카드를 빼지 마세요 | Card detected. Processing payment… Do not remove your card | カードを読み取り中です… カードを抜かないでください | 正在读取卡片… 请勿拔出 |  |
| `statusApproved` | STEP 2 — 물리 조작 안내 · 결제 진행 | 결제가 승인되었습니다 | Payment approved | お支払いが承認されました | 付款已批准 |  |
| `cashInserted` | STEP 2 — 물리 조작 안내 · 결제 진행 | 넣은 금액 | Inserted | 投入額 | 已投入 |  |
| `cashRemain` | STEP 2 — 물리 조작 안내 · 결제 진행 | 남은 금액 | Remaining | 残り | 还需 |  |
| `cashDone` | STEP 2 — 물리 조작 안내 · 결제 진행 | 금액이 충분합니다. 발급 중입니다… | Amount reached. Issuing… | 金額に達しました。発券中… | 金额已足够，正在出票… |  |
| `flow` | STEP 2 — 물리 조작 안내 · 결제 진행 | 투입 / 처리 중 / 완료 | Insert / Processing / Done | 投入 / 処理中 / 完了 | 投入 / 处理中 / 完成 |  |
| `doneTitle` | STEP 3 — 완료 · 다음 이동 안내 | 발권이 완료되었습니다 | Your ticket is ready | 発券が完了しました | 购票完成 |  |
| `doneTicket` | STEP 3 — 완료 · 다음 이동 안내 | 승차권 2장이 아래 배출구로 나왔습니다 | 2 tickets have come out of the outlet below | 乗車券2枚が下の取出口に出ました | 2张车票已从下方出口送出 |  |
| `doneTake` | STEP 3 — 완료 · 다음 이동 안내 | [승차권·거스름돈 배출구]에서 승차권을 가져가세요 | Take your ticket from the [Ticket & Change outlet] | [乗車券・おつり取出口]から乗車券をお取りください | 请从[车票·找零出口]取走车票 | v4.4.6: zh 문구의 일본어 가운뎃점 "・"(U+30FB)를 중국어 간격 부호 "·"(U+00B7)로 바꿈(멘토 최종 피드백 "선택 언어 통일" 후속, 장치 용어집 tests/i18n.test.ts 함께 수정). 원어민 검토 때 "·" 대신 "/" 등이 더 자연스러운지 확인 |
| `change` | STEP 3 — 완료 · 다음 이동 안내 | 거스름돈 350원도 함께 나왔습니다 | Your change ₩350 is there too | おつり₩350も一緒に出ています | 找零₩350也在出口 |  |
| `takeCardToo` | STEP 3 — 완료 · 다음 이동 안내 | 결제한 카드를 꼭 챙기세요 | Don’t forget your payment card | お支払いのカードをお忘れなく | 请勿忘记取回付款卡 |  |
| `nextTitle` | STEP 3 — 완료 · 다음 이동 안내 | 다음으로 이렇게 이동하세요 | Where to go next | この後の移動 | 接下来请这样走 |  |
| `nextGate` | STEP 3 — 완료 · 다음 이동 안내 | 개찰구에 승차권을 찍고 들어가세요 | Tap your ticket at the ticket gate | 改札機に乗車券をタッチして入場してください | 在检票口刷车票进站 |  |
| `nextBoard` | STEP 3 — 완료 · 다음 이동 안내 | Line 4 to Oido 승강장 | Line 4 platform, to Oido | Line 4 to Oidoのホームへ | Line 4站台·to Oido |  |
| `nextTransfer` | STEP 3 — 완료 · 다음 이동 안내 | Sadang에서 Line 2(Inner Circle)으로 환승 | Transfer at Sadang to Line 2 (Inner Circle) | SadangでLine 2(Inner Circle)に乗換 | 在Sadang换乘Line 2(Inner Circle) |  |
| `nextAlight` | STEP 3 — 완료 · 다음 이동 안내 | Gangnam에서 내리기 | Get off at Gangnam | Gangnamで下車 | 在Gangnam下车 |  |
| `nextRefund` | STEP 3 — 완료 · 다음 이동 안내 | 내린 역의 보증금 환급기에 승차권을 넣으면 500원을 돌려받습니다 | Get ₩500 back by inserting your ticket into the Deposit Refund machine at your exit station | 降車駅の保証金払い戻し機に乗車券を入れると500ウォンが戻ります | 在下车站的押金退还机投入车票，可领回500韩元 |  |
| `gotIt` | STEP 3 — 완료 · 다음 이동 안내 | 승차권을 받았어요 | I have my ticket | 乗車券を受け取りました | 已取走车票 |  |
| `gotCard` | STEP 3 — 완료 · 다음 이동 안내 | 교통카드를 가져갔어요 | I took my card | カードを受け取りました | 已取回卡 |  |
| `thanks` | STEP 3 — 완료 · 다음 이동 안내 | 이용해 주셔서 감사합니다 | Thank you. Have a nice trip! | ご利用ありがとうございました | 感谢使用，祝您旅途愉快！ |  |
| `returning` | STEP 3 — 완료 · 다음 이동 안내 | 15초 뒤 처음 화면으로 돌아갑니다 | Returning to the start in 15s | 15秒後に最初の画面に戻ります | 15秒后返回首页 |  |
| `extend` | STEP 3 — 완료 · 다음 이동 안내 | 시간 연장 +30초 | More time +30s | 時間延長 +30秒 | 延长时间 +30秒 |  |
| `home` | 하단 바 · 테마 · 도움 | 처음으로 | Start over | 最初へ | 返回首页 |  |
| `back` | 하단 바 · 테마 · 도움 | 이전 | Back | 戻る | 上一步 |  |
| `help` | 하단 바 · 테마 · 도움 | 도움 요청 | Call staff | 係員呼出 | 呼叫工作人员 |  |
| `helpMsg` | 하단 바 · 테마 · 도움 | 역무원을 호출했습니다. 잠시만 기다려 주세요. | A staff member has been called. Please wait a moment. | 係員を呼び出しました。少々お待ちください。 | 已呼叫工作人员，请稍候。 |  |
| `themeLight` | 하단 바 · 테마 · 도움 | 라이트 | Light | ライト | 浅色 |  |
| `themeDark` | 하단 바 · 테마 · 도움 | 다크 | Dark | ダーク | 深色 |  |
| `themeLabel` | 하단 바 · 테마 · 도움 | 화면 테마 | Screen theme | 画面テーマ | 屏幕主题 |  |
| `lowReach` | 하단 바 · 테마 · 도움 | 낮은 화면 | Low reach | 低い位置 | 低位操作 |  |
| `waitHold` | 하단 바 · 테마 · 도움 | 배출구에서 가져가실 때까지 이 안내는 사라지지 않습니다 | This guide stays until you collect your ticket | 乗車券を受け取るまでこの案内は消えません | 取走车票前此提示不会消失 |  |
| `waitHoldCard` | 하단 바 · 테마 · 도움 | 카드를 가져가실 때까지 이 안내는 사라지지 않습니다 | This guide stays until you take your card | カードを受け取るまでこの案内は消えません | 取回卡片前此提示不会消失 |  |
| `chargeTitle` | 보조 과업 — 교통카드 충전 | 교통카드를 리더에 올려 주세요 | Place your card on the reader | カードをリーダーに置いてください | 请将卡放在读卡器上 |  |
| `chargeTitleOk` | 보조 과업 — 교통카드 충전 | 카드가 인식되었습니다 | Card detected | カードを認識しました | 已识别卡片 |  |
| `chargeHint` | 보조 과업 — 교통카드 충전 | 화면 아래 왼쪽에서 깜빡이는 [교통카드 리더]에 카드를 올려 놓으세요 | Put your card on the blinking [Card reader] at the lower left, below the screen | 画面の下・左側で点滅している ↵ [カードリーダー]にカードを置いてください | 请将卡放在屏幕下方左侧 ↵ 闪烁的[读卡器]上 |  |
| `balance` | 보조 과업 — 교통카드 충전 | 현재 잔액 | Current balance | 現在の残高 | 当前余额 |  |
| `chooseAmount` | 보조 과업 — 교통카드 충전 | 충전할 금액을 고르세요 | Choose an amount to add | チャージ金額を選択 | 选择充值金额 |  |
| `keepCard` | 보조 과업 — 교통카드 충전 | 충전이 끝날 때까지 카드를 리더 위에 두세요 | Keep your card on the reader until top-up is complete | チャージが終わるまでカードをリーダーに置いたままにしてください | 充值完成前请勿拿开卡片 |  |
| `chargeAmount` | 보조 과업 — 교통카드 충전 | 충전 금액 | Top-up amount | チャージ金額 | 充值金额 |  |
| `afterBalance` | 보조 과업 — 교통카드 충전 | 충전 후 잔액 | Balance after top-up | チャージ後の残高 | 充值后余额 |  |
| `cardKind` | 보조 과업 — 교통카드 충전 | 카드 종류 | Card type | カードの種類 | 卡种 |  |
| `tmoney` | 보조 과업 — 교통카드 충전 | 선불 교통카드 (T-money) | Prepaid transit card (T-money) | 先払い交通カード(T-money) | 预付交通卡(T-money) |  |
| `chargeDoneTitle` | 보조 과업 — 교통카드 충전 | 충전이 완료되었습니다 | Top-up complete | チャージが完了しました | 充值完成 |  |
| `chargeDoneSub` | 보조 과업 — 교통카드 충전 | 새 잔액은 600원입니다 | Your new balance is ₩600 | 新しい残高は₩600です | 新余额为₩600 |  |
| `chargeTake` | 보조 과업 — 교통카드 충전 | [교통카드 리더]에서 카드를 가져가세요 | Take your card from the [Card reader] | [カードリーダー]からカードをお取りください | 请从[读卡器]取回卡片 |  |
| `chargeNext` | 보조 과업 — 교통카드 충전 | 이제 개찰구에 카드를 찍고 들어가세요 | Now tap your card at the ticket gate | 改札機にカードをタッチしてください | 现在请在检票口刷卡进站 |  |
| `wrongDevice` | 오류 예방 · 단위 | 지금은 사용하는 곳이 아닙니다. 불이 켜진 곳을 이용해 주세요. | Not this one. Please use the part that is lit up. | そこではありません。光っている所をお使いください。 | 不是这里。请使用亮灯的位置。 |  |
| `won` | 오류 예방 · 단위 | 470원 | ₩470 | ₩470 | ₩470 |  |
| `mockNote` | 오류 예방 · 단위 | 프로토타입 모의 운임 | Prototype mock fare | プロトタイプの仮運賃 | 原型模拟票价 |  |
| `slotOrigin` | 출발역 · 환승역 · 도착역 (Trip Builder) | 출발역 | From | 出発駅 | 出发站 |  |
| `slotVia` | 출발역 · 환승역 · 도착역 (Trip Builder) | 환승역 | Transfer | 乗換駅 | 换乘站 |  |
| `slotViaSub` | 출발역 · 환승역 · 도착역 (Trip Builder) | 선택 · 경유 | optional · via | 任意・経由 | 可选·经由 |  |
| `slotDest` | 출발역 · 환승역 · 도착역 (Trip Builder) | 도착역 | To | 到着駅 | 到达站 |  |
| `slotChoose` | 출발역 · 환승역 · 도착역 (Trip Builder) | 선택하세요 | Choose | 選択 | 选择 |  |
| `slotNone` | 출발역 · 환승역 · 도착역 (Trip Builder) | 최단 경로 (지정 안 함) | Fastest route (none) | 最短経路(指定なし) | 最短路线(不指定) |  |
| `viaLockedNeedEnds` | 출발역 · 환승역 · 도착역 (Trip Builder) | 출발·도착역을 먼저 고르세요 | Choose From and To first | 出発・到着駅を先に選択 | 请先选择出发站和到达站 |  |
| `viaLockedDirect` | 출발역 · 환승역 · 도착역 (Trip Builder) | 환승 없이 한 번에 갑니다 | Direct — no transfer needed | 乗り換えなしで行けます | 无需换乘，直达 |  |
| `hereBadge` | 출발역 · 환승역 · 도착역 (Trip Builder) | 현재 역 | You are here | 現在地 | 当前位置 |  |
| `swap` | 출발역 · 환승역 · 도착역 (Trip Builder) | 출발·도착 바꾸기 | Swap From/To | 出発・到着を入れ替え | 交换出发/到达 |  |
| `clearVia` | 출발역 · 환승역 · 도착역 (Trip Builder) | 환승역 지정 해제 | Remove transfer | 乗換駅を解除 | 取消换乘站 |  |
| `pickingOrigin` | 출발역 · 환승역 · 도착역 (Trip Builder) | 출발역을 고르세요 | Choose a departure station | 出発駅を選んでください | 请选择出发站 |  |
| `pickingVia` | 출발역 · 환승역 · 도착역 (Trip Builder) | 갈아탈 역(환승역)을 고르세요 — 환승역만 표시됩니다 | Choose where to change trains — transfer stations only | 乗り換える駅を選んでください(乗換駅のみ) | 请选择换乘站(仅限换乘站) |  |
| `pickingDest` | 출발역 · 환승역 · 도착역 (Trip Builder) | 도착역을 고르세요 | Choose your destination | 行き先を選んでください | 请选择目的地 |  |
| `transferOnly` | 출발역 · 환승역 · 도착역 (Trip Builder) | 환승역 | Transfer stations | 乗換駅 | 换乘站 |  |
| `buySteps` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 카드 선택 / 확인 및 결제 / 카드 수령 | Select card / Confirm & pay / Take card | カード選択 / 確認・支払い / カード受取 | 选择卡 / 确认并付款 / 领取卡 |  |
| `refundSteps` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 업무 선택 / 승차권 투입 / 처리 완료 | Select service / Insert ticket / Done | 業務選択 / 乗車券投入 / 処理完了 | 选择业务 / 放入车票 / 处理完成 |  |
| `menuTitle` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 언어를 누르면 바로 시작합니다 | Touch your language to start | 言語を押すとスタート | 点击语言即可开始 |  |
| `menuSenior` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 우대권 ↵ 발매 | Discount ↵ Ticket | 優待券 ↵ 発売 | 优待票 ↵ 发售 |  |
| `menuBuy` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 교통카드 ↵ 구매 | Buy ↵ Card | 交通カード ↵ 購入 | 购买 ↵ 交通卡 |  |
| `menuRefund` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 환불 ↵ 권종변경 ↵ 재사용 | Refund ↵ Change | 払い戻し ↵ 変更 | 退款 ↵ 换票种 ↵ 再使用 |  |
| `menuBuySub` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 정기권 · 티머니 · 기후동행 | Pass · T-money · Climate Card | 定期券・T-money・気候同行 | 定期票·T-money·气候同行卡 |  |
| `menuTouchHint` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 화면을 터치해 주세요 | Touch the screen to start | 画面にタッチしてください | 请触摸屏幕开始 |  |
| `buyTitle` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 교통카드 구매 | Buy Transit Card | 交通カード購入 | 购买交通卡 |  |
| `buyPrompt` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 구매하실 카드를 선택해 주세요. | Select the card you want to buy. | 購入するカードを選択してください。 | 请选择要购买的卡。 |  |
| `soldOut` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 판매 수량 소진 | Sold out | 売り切れ | 已售罄 |  |
| `cardPass` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 정기권 | Commuter Pass | 定期券 | 定期票 |  |
| `cardTmoney` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 티머니 교통카드 | T-money Card | T-money交通カード | T-money交通卡 |  |
| `cardClimate` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 기후동행카드 | Climate Card | 気候同行カード | 气候同行卡 | ja·zh "気候同行 / 气候同行"은 직역. 서울시가 쓰는 현지어 공식 명칭이 있으면 그것으로 통일 필요 |
| `cardClimateHaechi` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 기후동행카드(해치) | Climate Card (Haechi) | 気候同行カード(ヘチ) | 气候同行卡(Haechi) | 위와 같음(기후동행카드 명칭) |
| `refundTitle` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 환불 · 권종변경 · 재사용 | Refund · Change · Reuse | 払い戻し・券種変更・再使用 | 退款·换票种·再使用 |  |
| `refundPrompt` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 원하시는 업무를 선택해 주세요. | Select a service. | ご希望の業務を選択してください。 | 请选择业务。 |  |
| `refundDeposit` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 보증금 환급 | Deposit refund | 保証金払い戻し | 押金退还 |  |
| `refundDepositSub` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 사용한 1회권을 넣으면 500원을 돌려드립니다 | Insert a used ticket to get ₩500 back | 使用済み1回券を入れると500ウォンを返金 | 放入已使用车票可退还500韩元 |  |
| `refundChange` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 권종 변경 | Change ticket type | 券種変更 | 票种变更 |  |
| `refundChangeSub` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 일반 ↔ 우대 등 권종을 바꿉니다 | Regular ↔ discount, etc. | 一般 ↔ 優待など | 普通 ↔ 优待等 |  |
| `refundReuse` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 재사용(재충전) | Reuse (reload) | 再使用(再チャージ) | 再使用(再充值) |  |
| `refundReuseSub` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 1회권을 다시 발매합니다 | Re-issue a single journey ticket | 1回券を再発売します | 重新发售一次性车票 |  |
| `insertTicket` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 아래 승차권 투입구에 1회권을 넣어 주세요 | Insert your ticket into the slot below | 下の投入口に乗車券を入れてください | 请将车票放入下方投入口 |  |
| `seniorNotice` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 우대권은 신분증 확인 후 발급되며 운임은 0원(보증금 500원만)입니다. | Discount tickets require ID verification. Fare ₩0 (₩500 deposit only). | 優待券は身分証確認後に発行され、運賃は0ウォン(保証金500ウォンのみ)です。 | 优待票需核验身份证件，票价0韩元(仅押金500韩元)。 |  |
| `seniorTicket` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 우대용 1회권 | Discount single ticket | 優待用1回券 | 优待一次性车票 |  |
| `zoom` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 확대 | Zoom | 拡大 | 放大 |  |
| `voice` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 음성 | Voice | 音声 | 语音 |  |
| `distance` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 이동 거리 | Distance | 移動距離 | 距离 |  |
| `travelTime` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 예상 소요 | Est. time | 所要時間 | 预计用时 |  |
| `minutes` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 약 25분 | approx. 25 min | 約25分 | 约25分钟 |  |
| `kmUnit` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 12.5km | 12.5 km | 12.5km | 12.5公里 |  |
| `noTransfer` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 환승 없음 | No transfer | 乗換なし | 无需换乘 |  |
| `transferCount` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 2회 환승 | 2 transfers | 乗換2回 | 换乘2次 |  |
| `fareBase` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 기본운임(10km 이내) | Base fare (up to 10 km) | 基本運賃(10km以内) | 基本票价(10km以内) |  |
| `fareMid` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 10~50km 구간(5km당 100원) | 10–50 km (₩100 per 5 km) | 10〜50km(5kmごと100ウォン) | 10~50km(每5km加100韩元) |  |
| `fareLong` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 50km 초과(8km당 100원) | Over 50 km (₩100 per 8 km) | 50km超(8kmごと100ウォン) | 超过50km(每8km加100韩元) |  |
| `fareDeposit` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 보증금(환급) | Deposit (refundable) | 保証金(返金) | 押金(可退) |  |
| `fareNote` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 1회권은 교통카드 운임보다 100원이 비쌉니다. 하차 후 보증금 환급기에서 500원을 돌려받으세요. | Single tickets cost ₩100 more than card fare. Get your ₩500 deposit back at a refund machine after exit. | 1回券は交通カード運賃より100ウォン高くなります。降車後、保証金払い戻し機で500ウォンをお受け取りください。 | 一次性车票比交通卡票价贵100韩元。出站后请在押金退还机领回500韩元。 |  |
| `buyCardDone` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 카드가 아래 배출구로 나옵니다. 카드를 가져가 주세요. | Your card is dispensed below. Please take it. | カードが下の取出口から出ます。お取りください。 | 卡片将从下方出口送出，请取走。 |  |
| `refundDone` | v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 | 처리가 완료되었습니다. 아래 배출구를 확인해 주세요. | Done. Please check the outlet below. | 処理が完了しました。下の取出口をご確認ください。 | 处理完成，请查看下方出口。 |  |
| `seniorBanner` | v2.1 — 화면에 하드코딩돼 있던 문구 | 우대권 발매 | Discount ticket | 優待券発売 | 优待票发售 |  |
| `editOnlyThis` | v2.1 — 화면에 하드코딩돼 있던 문구 | 이 항목만 다시 고르세요. 나머지 선택은 그대로 유지됩니다. | Change just this item. Your other choices are kept. | この項目だけ選び直してください。他の選択はそのままです。 | 只需重新选择此项，其他选择保持不变。 |  |
| `keepCurrent` | v2.1 — 화면에 하드코딩돼 있던 문구 | 변경 취소 | Keep current | 変更しない | 不修改 |  |
| `selected` | v2.1 — 화면에 하드코딩돼 있던 문구 | 선택됨 | Selected | 選択済み | 已选择 |  |
| `choosing` | v2.1 — 화면에 하드코딩돼 있던 문구 | 고르는 중 | Choosing | 選択中 | 正在选择 |  |
| `stationsCount` | v2.1 — 화면에 하드코딩돼 있던 문구 | 48개 역 | 48 stations | 48駅 | 48个站 |  |
| `wonUnit` | v2.1 — 화면에 하드코딩돼 있던 문구 | 원 | KRW | ウォン | 韩元 |  |
| `cancelAmountEdit` | v2.1 — 화면에 하드코딩돼 있던 문구 | 변경 취소하고 돌아가기 | Keep current amount | 金額を変えずに戻る | 不修改金额并返回 |  |
| `thisScreen` | v2.1 — 화면에 하드코딩돼 있던 문구 | 지금 보는 화면 | This screen | この画面 | 当前屏幕 |  |
| `devShort` | v2.1 — 화면에 하드코딩돼 있던 문구 | 리더 / 카드 / 지폐 / 동전 / 배출구 | Reader / Card / Bills / Coins / Outlet | リーダー / カード / 紙幣 / 硬貨 / 取出口 | 读卡器 / 银行卡 / 纸币 / 硬币 / 出口 |  |
| `operator` | v2.1 — 화면에 하드코딩돼 있던 문구 | 서울교통공사 | Seoul Metro | ソウル交通公社 | 首尔交通公社 |  |
| `unofficial` | v2.1 — 화면에 하드코딩돼 있던 문구 | 비공식 재현 | Unofficial replica | 非公式の再現 | 非官方复刻 |  |
| `toward` | v2.1 — 화면에 하드코딩돼 있던 문구 | Jamsil 방면 | toward Jamsil | Jamsil方面 | 往Jamsil方向 |  |
| `fareDetail` | v2.1 — 화면에 하드코딩돼 있던 문구 | 운임 산정 내역 | Fare details | 運賃の内訳 | 票价明细 |  |
| `themeContrast` | v2.1 — 화면에 하드코딩돼 있던 문구 | 고대비 | Contrast | 高コントラスト | 高对比 |  |
| `languageLabel` | v2.1 — 화면에 하드코딩돼 있던 문구 | 언어 | Language | 言語 | 语言 |  |
| `payErrDeclined` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 카드 승인이 거절되었습니다 | Your card was declined | カードが承認されませんでした | 银行卡交易被拒绝 |  |
| `payErrInsufficient` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 카드 잔액(한도)이 부족합니다 | Insufficient balance or credit limit | カードの残高(限度額)が不足しています | 卡内余额(额度)不足 |  |
| `payErrRead` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 카드를 읽지 못했습니다 | The card could not be read | カードを読み取れませんでした | 无法读取银行卡 |  |
| `payErrCashReturned` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 넣은 돈 500원을 돌려드렸습니다 | Your ₩500 has been returned | 投入された₩500をお返ししました | 已退还您投入的₩500 |  |
| `payErrRetry` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 다른 카드를 넣거나 현금으로 결제해 주세요 | Insert another card or pay with cash | 別のカードを入れるか、現金でお支払いください | 请插入其他银行卡或使用现金支付 |  |
| `payErrRetryCash` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 결제 수단을 다시 골라 주세요 | Please choose a payment method again | お支払い方法をもう一度お選びください | 请重新选择支付方式 |  |
| `guideReturnCard` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 카드 단말기에서 카드를 먼저 빼 주세요 | Please take your card from the card terminal first | まずカード端末からカードをお取りください | 请先从刷卡终端取回银行卡 |  |
| `statusFailed` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 결제 실패 | Payment failed | 決済失敗 | 支付失败 |  |
| `cashCancel` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 취소하고 넣은 돈 돌려받기 | Cancel and get my money back | 取り消して返金を受ける | 取消并退还现金 |  |
| `guideReturnCash` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 배출구에서 넣은 돈을 가져가세요 | Take your money from the outlet | 取出口からお金をお取りください | 请从出口取回现金 |  |
| `idleTitle` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 계속 이용하시겠어요? | Are you still there? | ご利用を続けますか? | 是否继续使用? |  |
| `idleBody` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 20초 뒤 처음 화면으로 돌아갑니다. 지금까지 고른 내용은 지워집니다. | Returning to the start screen in 20 s. Your choices will be cleared. | 20秒後に最初の画面に戻ります。選んだ内容は消去されます。 | 20秒后返回首页，已选内容将被清除。 | 4개 언어 모두 "선택 내용이 지워진다"는 경고를 담음 — 고령층에게 위협적으로 들리지 않는지 확인 |
| `idleContinue` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 계속하기 (시간 연장) | Continue (more time) | 続ける(時間延長) | 继续(延长时间) |  |
| `chargeLimit` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 한도 초과 | Over limit | 上限超過 | 超出上限 |  |
| `chargeLimitNote` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 충전 후 잔액은 500원을 넘을 수 없습니다 | The balance after top-up cannot exceed ₩500 | チャージ後の残高は₩500を超えられません | 充值后余额不得超过₩500 |  |
| `stepAnnounce` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 2단계, LABEL | Step 2, LABEL | ステップ2、LABEL | 第2步，LABEL | 화면 낭독기가 단계 전환 때 읽는 문장(v2.5부터 음성 안내는 읽지 않음). 낭독 속도·끊김을 실제 화면 낭독기로 들어 볼 것 |
| `deviceNow` | v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 | 지금 사용할 장치 | Use this device now | 今使う装置 | 现在使用此装置 |  |
| `taskLabel` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 할 일 | Task | 用件 | 办理 |  |
| `taskDefault` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 기본값: 승차권 | Default: Ticket | 初期設定：乗車券 | 默认：乘车票 |  |
| `taskTitle` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 무엇을 할까요? | What would you like to do? | 何をしますか？ | 您要办理什么？ |  |
| `taskTicket` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 승차권 사기 | Buy a ticket | 乗車券を買う | 购买乘车票 |  |
| `taskTicketSub` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 1회용 교통카드 | Single-journey card | 1回用交通カード | 单程交通卡 |  |
| `taskCharge` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 교통카드 충전 | Top up a card | 交通カードのチャージ | 交通卡充值 |  |
| `taskChargeSub` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 티머니·기후동행카드 | T-money · Climate Card | T-money・気候同行カード | T-money·气候同行卡 |  |
| `otherTasks` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 다른 일 | Other | その他 | 其他 |  |
| `langAgain` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 언어 다시 고르기 | Choose language again | 言語を選び直す | 重新选择语言 |  |
| `settings` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 보기 설정 | Display | 表示設定 | 显示设置 |  |
| `summaryDest` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 도착역 | To | 到着駅 | 到达站 |  |
| `summaryCount` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 인원·권종 | Tickets | 人数・券種 | 人数·票种 |  |
| `ticketsLabel` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 어른 3장 | 3 adult | 大人 3枚 | 成人 3张 |  |
| `seniorTicketsLabel` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 우대 2장 | 2 free pass | 優待 2枚 | 优待 2张 |  |
| `detailOpen` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 경로·운임 자세히 | Route & fare details | 経路・運賃の詳細 | 路线·票价详情 |  |
| `detailClose` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 닫기 | Close | 閉じる | 关闭 |  |
| `payQuestion` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 결제 방식을 선택해주세요 | Please select a payment method | お支払い方法を選択してください | 请选择支付方式 |  |
| `payCardPhone` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 카드 · 휴대폰 | Card · Phone | カード・スマホ | 银行卡·手机 |  |
| `payCardPhoneSub` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 신용·체크·트래블카드, 휴대폰 결제 | Credit · Debit · Travel card · Phone | クレジット・デビット・トラベルカード・スマホ | 信用卡·借记卡·旅行卡·手机支付 |  |
| `cardForeignOk` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 해외 카드 가능 · Visa · Mastercard | Foreign cards OK · Visa · Mastercard | 海外カード可 · Visa · Mastercard | 可用境外卡 · Visa · Mastercard |  |
| `cardForeignFail` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 국내 카드만 | Korean cards only | 韓国国内のカードのみ | 仅限韩国国内卡 |  |
| `cardRecoverNote` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 해외 카드가 안 되면 현금으로 바꿀 수 있어요 | Card declined? You can switch to cash | 海外カードが使えないときは現金に切り替えできます | 境外卡无法使用时可改用现金 |  |
| `cardFailNote` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 해외 카드는 안 돼요 — 현금을 이용해 주세요 | Foreign cards are not accepted. Please use cash | 海外カードは使えません。現金をご利用ください | 不支持境外卡，请使用现金 |  |
| `cashSubCoin` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 지폐 · 동전 | Bills · Coins | 紙幣・硬貨 | 纸币·硬币 |  |
| `cashSubBill` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 지폐만 | Bills only | 紙幣のみ | 仅限纸币 |  |
| `cashChangeNote` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 거스름돈은 화면 아래 배출구로 나와요 | Change comes out below the screen | おつりは画面の下の取出口に出ます | 找零从屏幕下方的出口出来 |  |
| `lightWord` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 초록 불 | green light | 緑のランプ | 绿灯 |  |
| `qCard` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 카드를 초록 불 켜진 곳에 대거나 꽂아 주세요 | Tap or insert your card where the green light is | 緑のランプのところにカードをかざすか差し込んでください | 请在亮绿灯处刷卡或插卡 |  |
| `qCashCoin` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 돈을 초록 불 켜진 곳에 넣어 주세요 | Insert bills or coins where the green light is | 緑のランプのところにお金を入れてください | 请在亮绿灯处投入现金 |  |
| `qCashBill` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 지폐를 초록 불 켜진 곳에 넣어 주세요 | Insert bills where the green light is | 緑のランプのところに紙幣を入れてください | 请在亮绿灯处投入纸币 |  |
| `rowTap` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 카드·휴대폰을 단말기에 1초 대 주세요 | Hold your card or phone on the terminal | カードかスマホを端末に1秒かざしてください | 请将银行卡或手机贴近终端1秒 |  |
| `rowInsert` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 또는 금색 칩이 위로 오게 끝까지 꽂아 주세요 | Or insert it, gold chip up, all the way | またはICチップを上にして奥まで差し込んでください | 或将金色芯片朝上插到底 |  |
| `rowBill` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 지폐는 앞면이 위로, 한 장씩 넣어 주세요 | Bills: face up, one at a time | 紙幣は表を上にして1枚ずつ入れてください | 纸币正面朝上，一张一张放入 |  |
| `rowCoin` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 동전은 여러 개를 한 번에 넣어도 돼요 | Coins: you can put in several at once | 硬貨はまとめて入れられます | 硬币可一次投入多枚 |  |
| `rowOut` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 표와 거스름돈은 LEFTMOST에서 나와요 | Ticket and change come out: LEFTMOST | 乗車券とおつりはLEFTMOSTから出ます | 车票和找零从LEFTMOST出来 |  |
| `whereRight` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 맨 오른쪽 | far right slot | いちばん右 | 最右边 |  |
| `whereLeft` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 맨 왼쪽 | far left slot | いちばん左 | 最左边 |  |
| `whereNth` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 왼쪽에서 4번째 칸 | slot 4 from the left | 左から4番目 | 左起第4个 |  |
| `switchToCash` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 현금으로 바꾸기 | Pay with cash | 現金に切り替える | 改用现金 |  |
| `bandDown` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 화면 바로 아래, 초록 불이 켜진 곳 | Just below the screen, where the green light is | 画面のすぐ下、緑のランプのところ | 屏幕正下方亮绿灯的位置 |  |
| `bandRight` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 화면 오른쪽, 초록 불이 켜진 곳 | To the right of the screen, where the green light is | 画面の右、緑のランプのところ | 屏幕右侧亮绿灯的位置 |  |
| `bandLeft` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 화면 왼쪽, 초록 불이 켜진 곳 | To the left of the screen, where the green light is | 画面の左、緑のランプのところ | 屏幕左侧亮绿灯的位置 |  |
| `toPay` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 낼 돈 | To pay | お支払い | 应付 |  |
| `machineFront` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 기계 앞면 | Machine front | 機械の正面 | 机器正面 |  |
| `langPickTitle` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 오른쪽 위에서 언어를 고르세요 | Choose your language at the top right | 右上で言語を選んでください | 请在右上角选择语言 |  |
| `startTitle` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 어디로 가시나요? | Where are you going? | どちらへ行きますか？ | 您要去哪里？ |  |
| `startBtn` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 시작하기 | Start | スタート | 开始 |  |
| `startSub` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 도착역만 고르면 됩니다 | Only your destination is needed | 行き先を選ぶだけです | 只需选择目的地 |  |
| `originFrom` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | SAMPLESTATION에서 출발 | From SAMPLESTATION | SAMPLESTATIONから出発 | 从SAMPLESTATION出发 |  |
| `originChange` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 다른 역에서 출발 | Start elsewhere | 別の駅から | 从其他站出发 |  |
| `langChangeHint` | v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 | 언어는 오른쪽 위에서 언제든 바꿀 수 있습니다 | You can change the language at the top right at any time | 言語は右上でいつでも変更できます | 可随时在右上角更改语言 |  |
| `voiceStation` | 음성 안내 템플릿 | {name}역 | {name} Station | {name}駅 | {name}站 |  |
| `voiceAdultTicket` | 음성 안내 템플릿 | 일반 1회권 | Regular single ticket | 普通1回券 | 普通单程票 |  |
| `voiceOriginSet` | 음성 안내 템플릿 | 출발역으로 {station}이 선택되었습니다. | Departure set to {station}. | 出発駅に{station}が選ばれました。 | 出发站已选择{station}。 |  |
| `voiceOriginPreset` | 음성 안내 템플릿 | 출발역은 {station}입니다. | You are departing from {station}. | 出発駅は{station}です。 | 出发站为{station}。 |  |
| `voiceViaSet` | 음성 안내 템플릿 | 환승역으로 {station}이 선택되었습니다. | Transfer station set to {station}. | 乗換駅に{station}が選ばれました。 | 换乘站已选择{station}。 |  |
| `voiceViaCleared` | 음성 안내 템플릿 | 환승역 지정을 해제했습니다. | Transfer station cleared. | 乗換駅の指定を解除しました。 | 已取消换乘站。 |  |
| `voiceDestSet` | 음성 안내 템플릿 | 목적지로 {station}이 선택되었습니다. | Destination set to {station}. | 目的地に{station}が選ばれました。 | 目的地已选择{station}。 |  |
| `voiceSwapped` | 음성 안내 템플릿 | 출발역과 도착역을 바꿨습니다. {origin}에서 {dest}까지 갑니다. | Departure and destination swapped. From {origin} to {dest}. | 出発駅と到着駅を入れ替えました。{origin}から{dest}までです。 | 已交换出发站和到达站。从{origin}到{dest}。 |  |
| `voiceCountSet` | 음성 안내 템플릿 | {ticketType} {count}매, 결제할 금액은 {amount}입니다. | {ticketType}, quantity {count}. The total is {amount}. | {ticketType}{count}枚、お支払い合計は{amount}です。 | {ticketType}{count}张，应付总额{amount}。 |  |
| `voiceItemTicket` | 음성 안내 템플릿 | {dest}행 {ticketType} {count}매 | {ticketType} to {dest}, quantity {count} | {dest}行き{ticketType}{count}枚 | 前往{dest}的{ticketType}{count}张 |  |
| `voiceItemCharge` | 음성 안내 템플릿 | 교통카드 {amount} 충전 | a top-up of {amount} | 交通カードへの{amount}のチャージ | 交通卡充值{amount} |  |
| `voicePayEnter` | 음성 안내 템플릿 | 선택하신 {item}, 결제할 금액은 {amount}입니다. | You selected {item}. The total is {amount}. | ご選択の{item}、お支払い金額は{amount}です。 | 您选择了{item}，应付金额{amount}。 |  |
| `voicePayChoice` | 음성 안내 템플릿 | 카드·휴대폰, 현금 모두 쓸 수 있습니다. | You can use a card, phone, or cash. | カード・スマホ・現金のどれでも使えます。 | 银行卡、手机或现金均可使用。 |  |
| `voiceSlot` | 음성 안내 템플릿 | {n}번 칸, | Slot {n}: | {n}番、 | {n}号口， |  |
| `voiceStart` | 음성 안내 템플릿 | 시작하기를 눌러 주세요. | Press Start. | スタートを押してください。 | 请按"开始"。 |  |
| `voiceCardRead` | 음성 안내 템플릿 | 교통카드가 인식되었습니다. 현재 잔액은 {balance}입니다. 충전할 금액을 고르세요. | Card detected. Your current balance is {balance}. Choose a top-up amount. | 交通カードを認識しました。現在の残高は{balance}です。チャージ金額を選んでください。 | 已识别交通卡。当前余额{balance}。请选择充值金额。 |  |
| `voiceChargeSet` | 음성 안내 템플릿 | {amount} 충전을 고르셨습니다. | You chose a top-up of {amount}. | {amount}のチャージを選びました。 | 您选择了充值{amount}。 |  |
| `voiceMethodSet` | 음성 안내 템플릿 | {method} 결제를 선택하셨습니다. | You chose to pay by {method}. | {method}でのお支払いを選びました。 | 已选择{method}支付。 |  |
| `voiceCashProgress` | 음성 안내 템플릿 | {inserted}을 넣으셨습니다. 남은 금액은 {remaining}입니다. | You have inserted {inserted}. {remaining} remaining. | {inserted}を投入しました。残りは{remaining}です。 | 已投入{inserted}，还需{remaining}。 |  |
| `voicePayDone` | 음성 안내 템플릿 | {amount} 결제가 완료되었습니다. | Payment of {amount} is complete. | {amount}のお支払いが完了しました。 | 已完成{amount}的支付。 |  |
| `voiceRefundSet` | 음성 안내 템플릿 | {option} 업무를 선택하셨습니다. | You selected {option}. | {option}を選びました。 | 已选择{option}。 |  |
