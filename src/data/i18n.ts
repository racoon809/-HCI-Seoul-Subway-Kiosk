/**
 * 전역 언어 사전 (한국어 · English · 日本語 · 中文) — v2.4 TypeScript 재구성
 * ─────────────────────────────────────────────
 * - Global Language Chip으로 즉시 전환되며, 단계 진행 상태는 유지된다.
 * - 역명은 한국어 화면에서 국문, 그 밖의 언어에서는 공식 로마자 역명 + 국문 보조 표기(현지 안내판과 대조 가능).
 * - 값이 함수인 항목은 매개변수를 받아 문장을 만든다.
 *
 * v2.4 구조 변경 (v2.3까지의 결함 → 이번 방어)
 *   ① 일·중 사전이 `{ ...DICT.en, ... }`로 영어를 먼저 물려받았다 → 키를 빠뜨려도 영어가 조용히 표시됐다.
 *      이제 4개 언어가 각자 완전한 `Dict` 객체다. 키가 하나라도 빠지거나 남으면 **tsc가 빌드를 막는다**.
 *   ② 함수형 문구의 매개변수 형식(숫자·문자열)과 개수를 인터페이스로 고정 — 언어마다 다른 시그니처를 쓸 수 없다.
 *   ③ 화면 어디에서도 쓰지 않는 키 18개를 제거(원어민 검토 범위 축소). tests/i18n.test.ts가 미사용 키를 다시 막는다.
 *   ④ 용어 통일: 일본어 '카드 투입구'가 두 가지(カード投入口 / カード挿入口)로 섞여 있던 것을 投入口로 통일.
 *   원어민 검토용 대조표는 `npm run i18n:report` → docs/I18N_REVIEW.md (자동 생성).
 */
import type { DeviceId, Lang, Mode, ProductId } from '../types';

const won = (n: number) => `${n.toLocaleString('ko-KR')}`;

/** 사전 인터페이스 — 4개 언어가 모두 이 형태를 정확히 만족해야 컴파일된다 */
export interface Dict {
  /* ── 공통 · 머리글 · 단계 ── */
  appName: string;
  currentStation: string;
  steps: readonly [string, string, string];
  chargeSteps: readonly [string, string, string];
  /* ── STEP 1 — 검색 · 키패드 · Station Card ── */
  searchPlaceholder: string;
  searchPlaceholderSub: string;
  searchHint: string;
  popular: string;
  allLines: string;
  resultsFor: (q: string, n: number) => string;
  noResults: string;
  keypadClear: string;
  keypadBack: string;
  keypadNum: string;
  keypadKo: string;
  keypadEn: string;
  transfer: string;
  selectHint: string;
  /* ── STEP 2 — 거래 요약 · 결제 수단 ── */
  from: string;
  to: string;
  people: string;
  peopleUnit: (n: number) => string;
  fare: string;
  deposit: string;
  depositNote: string;
  total: string;
  edit: string;
  route: string;
  transferAt: (st: string) => string;
  direct: string;
  cash: string;
  card: string;
  confirmLine: (to: string, n: number, total: number) => string;
  /* ── STEP 2 — 물리 조작 안내 · 결제 진행 ── */
  guideTitle: string;
  guideChoose: string;
  guideCard: string;
  guideCash: string;
  guideTakeCard: string;
  guideBelow: string;
  statusReading: string;
  statusApproved: string;
  cashInserted: string;
  cashRemain: string;
  cashDone: string;
  flow: readonly [string, string, string];
  /* ── STEP 3 — 완료 · 다음 이동 안내 ── */
  doneTitle: string;
  doneTicket: (n: number) => string;
  doneTake: string;
  change: (n: number) => string;
  takeCardToo: string;
  nextTitle: string;
  nextGate: string;
  nextBoard: (line: string, dir: string) => string;
  nextTransfer: (st: string, line: string, dir: string) => string;
  nextAlight: (st: string) => string;
  nextRefund: string;
  gotIt: string;
  gotCard: string;
  thanks: string;
  returning: (s: number) => string;
  extend: string;
  /* ── 하단 바 · 테마 · 도움 ── */
  home: string;
  back: string;
  help: string;
  helpMsg: string;
  themeLight: string;
  themeDark: string;
  themeLabel: string;
  lowReach: string;
  waitHold: string;
  waitHoldCard: string;
  /* ── 보조 과업 — 교통카드 충전 ── */
  chargeTitle: string;
  chargeTitleOk: string;
  chargeHint: string;
  balance: string;
  chooseAmount: string;
  keepCard: string;
  chargeAmount: string;
  afterBalance: string;
  cardKind: string;
  tmoney: string;
  chargeDoneTitle: string;
  chargeDoneSub: (n: number) => string;
  chargeTake: string;
  chargeNext: string;
  /* ── 오류 예방 · 단위 ── */
  wrongDevice: string;
  won: (n: number) => string;
  mockNote: string;
  /* ── 출발역 · 환승역 · 도착역 (Trip Builder) ── */
  slotOrigin: string;
  slotVia: string;
  slotViaSub: string;
  slotDest: string;
  slotChoose: string;
  slotNone: string;
  viaLockedNeedEnds: string;
  viaLockedDirect: string;
  hereBadge: string;
  swap: string;
  clearVia: string;
  pickingOrigin: string;
  pickingVia: string;
  pickingDest: string;
  transferOnly: string;
  /* ── v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 ── */
  buySteps: readonly [string, string, string];
  refundSteps: readonly [string, string, string];
  menuTitle: string;
  menuSenior: string;
  menuBuy: string;
  menuRefund: string;
  menuBuySub: string;
  menuTouchHint: string;
  buyTitle: string;
  buyPrompt: string;
  soldOut: string;
  cardPass: string;
  cardTmoney: string;
  cardClimate: string;
  cardClimateHaechi: string;
  refundTitle: string;
  refundPrompt: string;
  refundDeposit: string;
  refundDepositSub: string;
  refundChange: string;
  refundChangeSub: string;
  refundReuse: string;
  refundReuseSub: string;
  insertTicket: string;
  seniorNotice: string;
  seniorTicket: string;
  zoom: string;
  voice: string;
  distance: string;
  travelTime: string;
  minutes: (n: number) => string;
  kmUnit: (k: number) => string;
  noTransfer: string;
  transferCount: (n: number) => string;
  fareBase: string;
  fareMid: string;
  fareLong: string;
  fareDeposit: string;
  fareNote: string;
  buyCardDone: string;
  refundDone: string;
  /* ── v2.1 — 화면에 하드코딩돼 있던 문구 ── */
  seniorBanner: string;
  editOnlyThis: string;
  keepCurrent: string;
  selected: string;
  choosing: string;
  stationsCount: (n: number) => string;
  wonUnit: string;
  cancelAmountEdit: string;
  thisScreen: string;
  devShort: Readonly<Record<DeviceId, string>>;
  operator: string;
  unofficial: string;
  toward: (st: string) => string;
  fareDetail: string;
  themeContrast: string;
  languageLabel: string;
  /* ── v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 ── */
  payErrDeclined: string;
  payErrInsufficient: string;
  payErrRead: string;
  payErrCashReturned: (n: number) => string;
  payErrRetry: string;
  payErrRetryCash: string;
  guideReturnCard: string;
  statusFailed: string;
  cashCancel: string;
  guideReturnCash: string;
  idleTitle: string;
  idleBody: (n: number) => string;
  idleContinue: string;
  chargeLimit: string;
  chargeLimitNote: (n: number) => string;
  stepAnnounce: (n: number, label: string) => string;
  deviceNow: string;
  /* ── v4.1 — 언어 = 시작 · 할 일 · 결제 2분할 · 기계 그림 ── */
  taskLabel: string;
  taskDefault: string;
  taskTitle: string;
  taskTicket: string;
  taskTicketSub: string;
  taskCharge: string;
  taskChargeSub: string;
  otherTasks: string;
  langAgain: string;
  settings: string;
  summaryDest: string;
  summaryCount: string;
  ticketsLabel: (n: number) => string;
  seniorTicketsLabel: (n: number) => string;
  detailOpen: string;
  detailClose: string;
  payQuestion: string;
  payCardPhone: string;
  payCardPhoneSub: string;
  cardForeignOk: string;
  cardForeignFail: string;
  cardRecoverNote: string;
  cardFailNote: string;
  cashSubCoin: string;
  cashSubBill: string;
  cashChangeNote: string;
  lightWord: string;
  qCard: string;
  qCashCoin: string;
  qCashBill: string;
  rowTap: string;
  rowInsert: string;
  rowBill: string;
  rowCoin: string;
  rowOut: (where: string) => string;
  whereRight: string;
  whereLeft: string;
  whereNth: (n: number) => string;
  switchToCash: string;
  bandDown: string;
  bandRight: string;
  bandLeft: string;
  toPay: string;
  machineFront: string;
  /* v4.2 안 C — 오른쪽 위 언어 pill → [시작하기] → 출발역·도착역 */
  langPickTitle: string;
  startTitle: string;
  startBtn: string;
  startSub: string;
  originFrom: (name: string) => string;
  originChange: string;
  langChangeHint: string;
  /* ── 음성 안내 템플릿 ── */
  // {자리표시자}는 lib/guide.ts의 fillVoice()가 채운다. 금액 자리({amount}·{balance}·{inserted}·{remaining})에는
  // 통화 표기가 붙은 값(t.won)이 들어가므로 템플릿에 '원'·'₩'를 다시 쓰지 않는다.
  // 번역할 때 {…} 안의 이름은 바꾸지 않는다(4개 언어의 자리표시자 집합이 같아야 한다 — tests/voice.test.ts).
  voiceStation: string;
  voiceAdultTicket: string;
  voiceOriginSet: string;
  /** v2.6: 1단계 진입 시 기본 출발역(설치역)을 알린다 */
  voiceOriginPreset: string;
  voiceViaSet: string;
  voiceViaCleared: string;
  voiceDestSet: string;
  voiceSwapped: string;
  voiceCountSet: string;
  voiceItemTicket: string;
  voiceItemCharge: string;
  voicePayEnter: string;
  voicePayChoice: string;
  voiceSlot: string;
  voiceStart: string;
  voiceCardRead: string;
  voiceChargeSet: string;
  voiceMethodSet: string;
  voiceCashProgress: string;
  voicePayDone: string;
  voiceRefundSet: string;
}

/** 값이 문자열인 키 — 키 이름을 데이터로 들고 다니는 곳(서비스 메뉴·테마·상품)이 함수형 키를 고르지 못하게 한다 */
export type TextKey = { [K in keyof Dict]: Dict[K] extends string ? K : never }[keyof Dict];

const ko: Dict = {
  /* 공통 · 머리글 · 단계 */
  appName: '1회용 발매 · 교통카드 충전기',
  currentStation: '현재 역',
  steps: ['목적지 선택', '확인 및 결제', '완료 및 수령'],
  chargeSteps: ['카드 · 금액 선택', '확인 및 결제', '충전 완료'],
  /* STEP 1 — 검색 · 키패드 · Station Card */
  searchPlaceholder: '어디로 가시나요?',
  searchPlaceholderSub: 'Search destination',
  searchHint: '역 이름 · 초성(ㄱㄴㄷ) · 역 번호로 찾을 수 있어요',
  popular: '인기 목적지',
  allLines: '노선',
  resultsFor: (q, n) => `"${q}" 검색 결과 ${n}개`,
  noResults: '찾는 역이 없습니다. 다른 이름이나 역 번호로 찾아보세요.',
  keypadClear: '전체 지우기',
  keypadBack: '지우기',
  keypadNum: '123',
  keypadKo: '가나다',
  keypadEn: 'ABC',
  transfer: '환승',
  selectHint: '카드 전체를 누르면 선택됩니다',
  /* STEP 2 — 거래 요약 · 결제 수단 */
  from: '출발',
  to: '도착',
  people: '인원(매수)',
  peopleUnit: (n) => `${n}명`,
  fare: '운임',
  deposit: '보증금',
  depositNote: '하차 후 보증금 환급기에서 돌려받습니다',
  total: '결제할 금액',
  edit: '수정',
  route: '이동 경로',
  transferAt: (st) => `${st}에서 환승`,
  direct: '갈아타지 않고 한 번에',
  cash: '현금',
  card: '신용·체크카드',
  confirmLine: (to, n, total) => `${to} · ${n}장 · ${won(total)}원`,
  /* STEP 2 — 물리 조작 안내 · 결제 진행 */
  guideTitle: '아래 기계를 보세요',
  guideChoose: '결제 수단을 고르면\n사용할 투입구에 불이 켜집니다',
  guideCard: '화면 아래에서 깜빡이는\n[카드 단말기]에 카드를 대거나 꽂아 주세요',
  guideCash: '화면 아래에서 깜빡이는\n[지폐 투입구]에 지폐를 넣어 주세요',
  guideTakeCard: '결제가 끝났습니다.\n[카드 단말기]에서 카드를 뽑아 주세요',
  guideBelow: '화면 바로 아래',
  statusReading: '카드가 인식되었습니다. 결제 처리 중입니다… 카드를 빼지 마세요',
  statusApproved: '결제가 승인되었습니다',
  cashInserted: '넣은 금액',
  cashRemain: '남은 금액',
  cashDone: '금액이 충분합니다. 발급 중입니다…',
  flow: ['투입', '처리 중', '완료'],
  /* STEP 3 — 완료 · 다음 이동 안내 */
  doneTitle: '발권이 완료되었습니다',
  doneTicket: (n) => `승차권 ${n}장이 아래 배출구로 나왔습니다`,
  doneTake: '[승차권·거스름돈 배출구]에서 승차권을 가져가세요',
  change: (n) => `거스름돈 ${won(n)}원도 함께 나왔습니다`,
  takeCardToo: '결제한 카드를 꼭 챙기세요',
  nextTitle: '다음으로 이렇게 이동하세요',
  nextGate: '개찰구에 승차권을 찍고 들어가세요',
  nextBoard: (line, dir) => `${line} ${dir} 승강장`,
  nextTransfer: (st, line, dir) => `${st}에서 ${line}(${dir})으로 환승`,
  nextAlight: (st) => `${st}에서 내리기`,
  nextRefund: '내린 역의 보증금 환급기에 승차권을 넣으면 500원을 돌려받습니다',
  gotIt: '승차권을 받았어요',
  gotCard: '교통카드를 가져갔어요',
  thanks: '이용해 주셔서 감사합니다',
  returning: (s) => `${s}초 뒤 처음 화면으로 돌아갑니다`,
  extend: '시간 연장 +30초',
  /* 하단 바 · 테마 · 도움 */
  home: '처음으로',
  back: '이전',
  help: '도움 요청',
  helpMsg: '역무원을 호출했습니다. 잠시만 기다려 주세요.',
  themeLight: '라이트',
  themeDark: '다크',
  themeLabel: '화면 테마',
  lowReach: '낮은 화면',
  waitHold: '배출구에서 가져가실 때까지 이 안내는 사라지지 않습니다',
  waitHoldCard: '카드를 가져가실 때까지 이 안내는 사라지지 않습니다',
  /* 보조 과업 — 교통카드 충전 */
  chargeTitle: '교통카드를 리더에 올려 주세요',
  chargeTitleOk: '카드가 인식되었습니다',
  chargeHint: '화면 아래 왼쪽에서 깜빡이는 [교통카드 리더]에 카드를 올려 놓으세요',
  balance: '현재 잔액',
  chooseAmount: '충전할 금액을 고르세요',
  keepCard: '충전이 끝날 때까지 카드를 리더 위에 두세요',
  chargeAmount: '충전 금액',
  afterBalance: '충전 후 잔액',
  cardKind: '카드 종류',
  tmoney: '선불 교통카드 (T-money)',
  chargeDoneTitle: '충전이 완료되었습니다',
  chargeDoneSub: (n) => `새 잔액은 ${won(n)}원입니다`,
  chargeTake: '[교통카드 리더]에서 카드를 가져가세요',
  chargeNext: '이제 개찰구에 카드를 찍고 들어가세요',
  /* 오류 예방 · 단위 */
  wrongDevice: '지금은 사용하는 곳이 아닙니다. 불이 켜진 곳을 이용해 주세요.',
  won: (n) => `${won(n)}원`,
  mockNote: '프로토타입 모의 운임',
  /* 출발역 · 환승역 · 도착역 (Trip Builder) */
  slotOrigin: '출발역',
  slotVia: '환승역',
  slotViaSub: '선택 · 경유',
  slotDest: '도착역',
  slotChoose: '선택하세요',
  slotNone: '최단 경로 (지정 안 함)',
  viaLockedNeedEnds: '출발·도착역을 먼저 고르세요',
  viaLockedDirect: '환승 없이 한 번에 갑니다',
  hereBadge: '현재 역',
  swap: '출발·도착 바꾸기',
  clearVia: '환승역 지정 해제',
  pickingOrigin: '출발역을 고르세요',
  pickingVia: '갈아탈 역(환승역)을 고르세요 — 환승역만 표시됩니다',
  pickingDest: '도착역을 고르세요',
  transferOnly: '환승역',
  /* v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 */
  buySteps: ['카드 선택', '확인 및 결제', '카드 수령'],
  refundSteps: ['업무 선택', '승차권 투입', '처리 완료'],
  menuTitle: '언어를 누르면 바로 시작합니다',
  menuSenior: '우대권\n발매',
  menuBuy: '교통카드\n구매',
  menuRefund: '환불\n권종변경\n재사용',
  menuBuySub: '정기권 · 티머니 · 기후동행',
  menuTouchHint: '화면을 터치해 주세요',
  buyTitle: '교통카드 구매',
  buyPrompt: '구매하실 카드를 선택해 주세요.',
  soldOut: '판매 수량 소진',
  cardPass: '정기권',
  cardTmoney: '티머니 교통카드',
  cardClimate: '기후동행카드',
  cardClimateHaechi: '기후동행카드(해치)',
  refundTitle: '환불 · 권종변경 · 재사용',
  refundPrompt: '원하시는 업무를 선택해 주세요.',
  refundDeposit: '보증금 환급',
  refundDepositSub: '사용한 1회권을 넣으면 500원을 돌려드립니다',
  refundChange: '권종 변경',
  refundChangeSub: '일반 ↔ 우대 등 권종을 바꿉니다',
  refundReuse: '재사용(재충전)',
  refundReuseSub: '1회권을 다시 발매합니다',
  insertTicket: '아래 승차권 투입구에 1회권을 넣어 주세요',
  seniorNotice: '우대권은 신분증 확인 후 발급되며 운임은 0원(보증금 500원만)입니다.',
  seniorTicket: '우대용 1회권',
  zoom: '확대',
  voice: '음성',
  distance: '이동 거리',
  travelTime: '예상 소요',
  minutes: (n) => `약 ${n}분`,
  kmUnit: (k) => `${k.toFixed(1)}km`,
  noTransfer: '환승 없음',
  transferCount: (n) => `${n}회 환승`,
  fareBase: '기본운임(10km 이내)',
  fareMid: '10~50km 구간(5km당 100원)',
  fareLong: '50km 초과(8km당 100원)',
  fareDeposit: '보증금(환급)',
  fareNote: '1회권은 교통카드 운임보다 100원이 비쌉니다. 하차 후 보증금 환급기에서 500원을 돌려받으세요.',
  buyCardDone: '카드가 아래 배출구로 나옵니다. 카드를 가져가 주세요.',
  refundDone: '처리가 완료되었습니다. 아래 배출구를 확인해 주세요.',
  /* v2.1 — 화면에 하드코딩돼 있던 문구 */
  seniorBanner: '우대권 발매',
  editOnlyThis: '이 항목만 다시 고르세요. 나머지 선택은 그대로 유지됩니다.',
  keepCurrent: '변경 취소',
  selected: '선택됨',
  choosing: '고르는 중',
  stationsCount: (n) => `${n}개 역`,
  wonUnit: '원',
  cancelAmountEdit: '변경 취소하고 돌아가기',
  thisScreen: '지금 보는 화면',
  devShort: { reader: '리더', card: '카드', bill: '지폐', coin: '동전', outlet: '배출구' },
  operator: '서울교통공사',
  unofficial: '비공식 재현',
  toward: (st) => `${st} 방면`,
  fareDetail: '운임 산정 내역',
  themeContrast: '고대비',
  languageLabel: '언어',
  /* v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 */
  payErrDeclined: '카드 승인이 거절되었습니다',
  payErrInsufficient: '카드 잔액(한도)이 부족합니다',
  payErrRead: '카드를 읽지 못했습니다',
  payErrCashReturned: (n) => `넣은 돈 ${won(n)}원을 돌려드렸습니다`,
  payErrRetry: '다른 카드를 넣거나 현금으로 결제해 주세요',
  payErrRetryCash: '결제 수단을 다시 골라 주세요',
  guideReturnCard: '카드 단말기에서 카드를 먼저 빼 주세요',
  statusFailed: '결제 실패',
  cashCancel: '취소하고 넣은 돈 돌려받기',
  guideReturnCash: '배출구에서 넣은 돈을 가져가세요',
  idleTitle: '계속 이용하시겠어요?',
  idleBody: (n) => `${n}초 뒤 처음 화면으로 돌아갑니다. 지금까지 고른 내용은 지워집니다.`,
  idleContinue: '계속하기 (시간 연장)',
  chargeLimit: '한도 초과',
  chargeLimitNote: (n) => `충전 후 잔액은 ${won(n)}원을 넘을 수 없습니다`,
  stepAnnounce: (n, label) => `${n}단계, ${label}`,
  deviceNow: '지금 사용할 장치',
  /* v4.1 */
  taskLabel: '할 일',
  taskDefault: '기본값: 승차권',
  taskTitle: '무엇을 할까요?',
  taskTicket: '승차권 사기',
  taskTicketSub: '1회용 교통카드',
  taskCharge: '교통카드 충전',
  taskChargeSub: '티머니·기후동행카드',
  otherTasks: '다른 일',
  langAgain: '언어 다시 고르기',
  settings: '보기 설정',
  summaryDest: '도착역',
  summaryCount: '인원·권종',
  ticketsLabel: (n) => `어른 ${n}장`,
  seniorTicketsLabel: (n) => `우대 ${n}장`,
  detailOpen: '경로·운임 자세히',
  detailClose: '닫기',
  payQuestion: '결제 방식을 선택해주세요',
  payCardPhone: '카드 · 휴대폰',
  payCardPhoneSub: '신용·체크·트래블카드, 휴대폰 결제',
  cardForeignOk: '해외 카드 가능 · Visa · Mastercard',
  cardForeignFail: '국내 카드만',
  cardRecoverNote: '해외 카드가 안 되면 현금으로 바꿀 수 있어요',
  cardFailNote: '해외 카드는 안 돼요 — 현금을 이용해 주세요',
  cashSubCoin: '지폐 · 동전',
  cashSubBill: '지폐만',
  cashChangeNote: '거스름돈은 화면 아래 배출구로 나와요',
  lightWord: '초록 불',
  qCard: '카드를 초록 불 켜진 곳에 대거나 꽂아 주세요',
  qCashCoin: '돈을 초록 불 켜진 곳에 넣어 주세요',
  qCashBill: '지폐를 초록 불 켜진 곳에 넣어 주세요',
  rowTap: '카드·휴대폰을 단말기에 1초 대 주세요',
  rowInsert: '또는 금색 칩이 위로 오게 끝까지 꽂아 주세요',
  rowBill: '지폐는 앞면이 위로, 한 장씩 넣어 주세요',
  rowCoin: '동전은 여러 개를 한 번에 넣어도 돼요',
  rowOut: (where) => `표와 거스름돈은 ${where}에서 나와요`,
  whereRight: '맨 오른쪽',
  whereLeft: '맨 왼쪽',
  whereNth: (n) => `왼쪽에서 ${n}번째 칸`,
  switchToCash: '현금으로 바꾸기',
  bandDown: '화면 바로 아래, 초록 불이 켜진 곳',
  bandRight: '화면 오른쪽, 초록 불이 켜진 곳',
  bandLeft: '화면 왼쪽, 초록 불이 켜진 곳',
  toPay: '낼 돈',
  machineFront: '기계 앞면',
  langPickTitle: '오른쪽 위에서 언어를 고르세요',
  startTitle: '어디로 가시나요?',
  startBtn: '시작하기',
  startSub: '도착역만 고르면 됩니다',
  originFrom: (name) => `${name}에서 출발`,
  originChange: '다른 역에서 출발',
  langChangeHint: '언어는 오른쪽 위에서 언제든 바꿀 수 있습니다',
  /* 음성 안내 템플릿 */
  voiceStation: '{name}역',
  voiceAdultTicket: '일반 1회권',
  voiceOriginSet: '출발역으로 {station}이 선택되었습니다.',
  voiceOriginPreset: '출발역은 {station}입니다.',
  voiceViaSet: '환승역으로 {station}이 선택되었습니다.',
  voiceViaCleared: '환승역 지정을 해제했습니다.',
  voiceDestSet: '목적지로 {station}이 선택되었습니다.',
  voiceSwapped: '출발역과 도착역을 바꿨습니다. {origin}에서 {dest}까지 갑니다.',
  voiceCountSet: '{ticketType} {count}매, 결제할 금액은 {amount}입니다.',
  voiceItemTicket: '{dest}행 {ticketType} {count}매',
  voiceItemCharge: '교통카드 {amount} 충전',
  voicePayEnter: '선택하신 {item}, 결제할 금액은 {amount}입니다.',
  voicePayChoice: '카드·휴대폰, 현금 모두 쓸 수 있습니다.',
  voiceSlot: '{n}번 칸,',
  voiceStart: '시작하기를 눌러 주세요.',
  voiceCardRead: '교통카드가 인식되었습니다. 현재 잔액은 {balance}입니다. 충전할 금액을 고르세요.',
  voiceChargeSet: '{amount} 충전을 고르셨습니다.',
  voiceMethodSet: '{method} 결제를 선택하셨습니다.',
  voiceCashProgress: '{inserted}을 넣으셨습니다. 남은 금액은 {remaining}입니다.',
  voicePayDone: '{amount} 결제가 완료되었습니다.',
  voiceRefundSet: '{option} 업무를 선택하셨습니다.',
};

const en: Dict = {
  /* 공통 · 머리글 · 단계 */
  appName: 'Ticket & Top-up Machine',
  currentStation: 'You are at',
  steps: ['Destination', 'Review & Pay', 'Collect'],
  chargeSteps: ['Card & Amount', 'Review & Pay', 'Done'],
  /* STEP 1 — 검색 · 키패드 · Station Card */
  searchPlaceholder: 'Search destination',
  searchPlaceholderSub: '어디로 가시나요?',
  searchHint: 'Type a station name or station number (e.g. 222)',
  popular: 'Popular',
  allLines: 'Lines',
  resultsFor: (q, n) => `${n} result${n === 1 ? '' : 's'} for "${q}"`,
  noResults: 'No station found. Try another name or a station number.',
  keypadClear: 'Clear',
  keypadBack: 'Delete',
  keypadNum: '123',
  keypadKo: '가나다',
  keypadEn: 'ABC',
  transfer: 'Transfer',
  selectHint: 'Tap anywhere on a card to select',
  /* STEP 2 — 거래 요약 · 결제 수단 */
  from: 'From',
  to: 'To',
  people: 'Tickets',
  peopleUnit: (n) => `${n} ${n === 1 ? 'person' : 'people'}`,
  fare: 'Fare',
  deposit: 'Deposit',
  depositNote: 'Refunded at the Deposit Refund machine after your trip',
  total: 'Total to pay',
  edit: 'Edit',
  route: 'Route',
  transferAt: (st) => `Transfer at ${st}`,
  direct: 'Direct — no transfer',
  cash: 'Cash',
  card: 'Credit / Debit card',
  confirmLine: (to, n, total) => `${to} · ${n} ticket${n === 1 ? '' : 's'} · ₩${won(total)}`,
  /* STEP 2 — 물리 조작 안내 · 결제 진행 */
  guideTitle: 'Look below the screen',
  guideChoose: 'Pick a payment method —\nthe slot you need will light up',
  guideCard: 'Tap or insert your card at the\nblinking [Card terminal] below the screen',
  guideCash: 'Insert banknotes into the\nblinking [Bill slot] below the screen',
  guideTakeCard: 'Payment complete.\nPlease take your card from the [Card terminal]',
  guideBelow: 'Right below the screen',
  statusReading: 'Card detected. Processing payment… Do not remove your card',
  statusApproved: 'Payment approved',
  cashInserted: 'Inserted',
  cashRemain: 'Remaining',
  cashDone: 'Amount reached. Issuing…',
  flow: ['Insert', 'Processing', 'Done'],
  /* STEP 3 — 완료 · 다음 이동 안내 */
  doneTitle: 'Your ticket is ready',
  doneTicket: (n) => `${n} ticket${n === 1 ? ' has' : 's have'} come out of the outlet below`,
  doneTake: 'Take your ticket from the [Ticket & Change outlet]',
  change: (n) => `Your change ₩${won(n)} is there too`,
  takeCardToo: 'Don’t forget your payment card',
  nextTitle: 'Where to go next',
  nextGate: 'Tap your ticket at the ticket gate',
  nextBoard: (line, dir) => `${line} platform, ${dir}`,
  nextTransfer: (st, line, dir) => `Transfer at ${st} to ${line} (${dir})`,
  nextAlight: (st) => `Get off at ${st}`,
  nextRefund: 'Get ₩500 back by inserting your ticket into the Deposit Refund machine at your exit station',
  gotIt: 'I have my ticket',
  gotCard: 'I took my card',
  thanks: 'Thank you. Have a nice trip!',
  returning: (s) => `Returning to the start in ${s}s`,
  extend: 'More time +30s',
  /* 하단 바 · 테마 · 도움 */
  home: 'Start over',
  back: 'Back',
  help: 'Call staff',
  helpMsg: 'A staff member has been called. Please wait a moment.',
  themeLight: 'Light',
  themeDark: 'Dark',
  themeLabel: 'Screen theme',
  lowReach: 'Low reach',
  waitHold: 'This guide stays until you collect your ticket',
  waitHoldCard: 'This guide stays until you take your card',
  /* 보조 과업 — 교통카드 충전 */
  chargeTitle: 'Place your card on the reader',
  chargeTitleOk: 'Card detected',
  chargeHint: 'Put your card on the blinking [Card reader] at the lower left, below the screen',
  balance: 'Current balance',
  chooseAmount: 'Choose an amount to add',
  keepCard: 'Keep your card on the reader until top-up is complete',
  chargeAmount: 'Top-up amount',
  afterBalance: 'Balance after top-up',
  cardKind: 'Card type',
  tmoney: 'Prepaid transit card (T-money)',
  chargeDoneTitle: 'Top-up complete',
  chargeDoneSub: (n) => `Your new balance is ₩${won(n)}`,
  chargeTake: 'Take your card from the [Card reader]',
  chargeNext: 'Now tap your card at the ticket gate',
  /* 오류 예방 · 단위 */
  wrongDevice: 'Not this one. Please use the part that is lit up.',
  won: (n) => `₩${won(n)}`,
  mockNote: 'Prototype mock fare',
  /* 출발역 · 환승역 · 도착역 (Trip Builder) */
  slotOrigin: 'From',
  slotVia: 'Transfer',
  slotViaSub: 'optional · via',
  slotDest: 'To',
  slotChoose: 'Choose',
  slotNone: 'Fastest route (none)',
  viaLockedNeedEnds: 'Choose From and To first',
  viaLockedDirect: 'Direct — no transfer needed',
  hereBadge: 'You are here',
  swap: 'Swap From/To',
  clearVia: 'Remove transfer',
  pickingOrigin: 'Choose a departure station',
  pickingVia: 'Choose where to change trains — transfer stations only',
  pickingDest: 'Choose your destination',
  transferOnly: 'Transfer stations',
  /* v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 */
  buySteps: ['Select card', 'Confirm & pay', 'Take card'],
  refundSteps: ['Select service', 'Insert ticket', 'Done'],
  menuTitle: 'Touch your language to start',
  menuSenior: 'Discount\nTicket',
  menuBuy: 'Buy\nCard',
  menuRefund: 'Refund\nChange', // v4.4.2: 'Refund · Change · Reuse'가 다른 일 칸에서 잘림 → 두 낱말로
  menuBuySub: 'Pass · T-money · Climate Card',
  menuTouchHint: 'Touch the screen to start',
  buyTitle: 'Buy Transit Card',
  buyPrompt: 'Select the card you want to buy.',
  soldOut: 'Sold out',
  cardPass: 'Commuter Pass',
  cardTmoney: 'T-money Card',
  cardClimate: 'Climate Card',
  cardClimateHaechi: 'Climate Card (Haechi)',
  refundTitle: 'Refund · Change · Reuse',
  refundPrompt: 'Select a service.',
  refundDeposit: 'Deposit refund',
  refundDepositSub: 'Insert a used ticket to get ₩500 back',
  refundChange: 'Change ticket type',
  refundChangeSub: 'Regular ↔ discount, etc.',
  refundReuse: 'Reuse (reload)',
  refundReuseSub: 'Re-issue a single journey ticket',
  insertTicket: 'Insert your ticket into the slot below',
  seniorNotice: 'Discount tickets require ID verification. Fare ₩0 (₩500 deposit only).',
  seniorTicket: 'Discount single ticket',
  zoom: 'Zoom',
  voice: 'Voice',
  distance: 'Distance',
  travelTime: 'Est. time',
  minutes: (n) => `approx. ${n} min`,
  kmUnit: (k) => `${k.toFixed(1)} km`,
  noTransfer: 'No transfer',
  transferCount: (n) => `${n} transfer${n > 1 ? 's' : ''}`,
  fareBase: 'Base fare (up to 10 km)',
  fareMid: '10–50 km (₩100 per 5 km)',
  fareLong: 'Over 50 km (₩100 per 8 km)',
  fareDeposit: 'Deposit (refundable)',
  fareNote: 'Single tickets cost ₩100 more than card fare. Get your ₩500 deposit back at a refund machine after exit.',
  buyCardDone: 'Your card is dispensed below. Please take it.',
  refundDone: 'Done. Please check the outlet below.',
  /* v2.1 — 화면에 하드코딩돼 있던 문구 */
  seniorBanner: 'Discount ticket',
  editOnlyThis: 'Change just this item. Your other choices are kept.',
  keepCurrent: 'Keep current',
  selected: 'Selected',
  choosing: 'Choosing',
  stationsCount: (n) => `${n} stations`,
  wonUnit: 'KRW',
  cancelAmountEdit: 'Keep current amount',
  thisScreen: 'This screen',
  devShort: { reader: 'Reader', card: 'Card', bill: 'Bills', coin: 'Coins', outlet: 'Outlet' },
  operator: 'Seoul Metro',
  unofficial: 'Unofficial replica',
  toward: (st) => `toward ${st}`,
  fareDetail: 'Fare details',
  themeContrast: 'Contrast',
  languageLabel: 'Language',
  /* v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 */
  payErrDeclined: 'Your card was declined',
  payErrInsufficient: 'Insufficient balance or credit limit',
  payErrRead: 'The card could not be read',
  payErrCashReturned: (n) => `Your ₩${won(n)} has been returned`,
  payErrRetry: 'Insert another card or pay with cash',
  payErrRetryCash: 'Please choose a payment method again',
  guideReturnCard: 'Please take your card from the card terminal first',
  statusFailed: 'Payment failed',
  cashCancel: 'Cancel and get my money back',
  guideReturnCash: 'Take your money from the outlet',
  idleTitle: 'Are you still there?',
  idleBody: (n) => `Returning to the start screen in ${n} s. Your choices will be cleared.`,
  idleContinue: 'Continue (more time)',
  chargeLimit: 'Over limit',
  chargeLimitNote: (n) => `The balance after top-up cannot exceed ₩${won(n)}`,
  stepAnnounce: (n, label) => `Step ${n}, ${label}`,
  deviceNow: 'Use this device now',
  /* v4.1 */
  taskLabel: 'Task',
  taskDefault: 'Default: Ticket',
  taskTitle: 'What would you like to do?',
  taskTicket: 'Buy a ticket',
  taskTicketSub: 'Single-journey card',
  taskCharge: 'Top up a card',
  taskChargeSub: 'T-money · Climate Card',
  otherTasks: 'Other',
  langAgain: 'Choose language again',
  settings: 'Display',
  summaryDest: 'To',
  summaryCount: 'Tickets',
  ticketsLabel: (n) => `${n} adult`,
  seniorTicketsLabel: (n) => `${n} free pass`,
  detailOpen: 'Route & fare details',
  detailClose: 'Close',
  payQuestion: 'Please select a payment method',
  payCardPhone: 'Card · Phone',
  payCardPhoneSub: 'Credit · Debit · Travel card · Phone',
  cardForeignOk: 'Foreign cards OK · Visa · Mastercard',
  cardForeignFail: 'Korean cards only',
  cardRecoverNote: 'Card declined? You can switch to cash',
  cardFailNote: 'Foreign cards are not accepted. Please use cash',
  cashSubCoin: 'Bills · Coins',
  cashSubBill: 'Bills only',
  cashChangeNote: 'Change comes out below the screen',
  lightWord: 'green light',
  qCard: 'Tap or insert your card where the green light is',
  qCashCoin: 'Insert bills or coins where the green light is',
  qCashBill: 'Insert bills where the green light is',
  rowTap: 'Hold your card or phone on the terminal',
  rowInsert: 'Or insert it, gold chip up, all the way',
  rowBill: 'Bills: face up, one at a time',
  rowCoin: 'Coins: you can put in several at once',
  rowOut: (where) => `Ticket and change come out: ${where}`,
  whereRight: 'far right slot',
  whereLeft: 'far left slot',
  whereNth: (n) => `slot ${n} from the left`,
  switchToCash: 'Pay with cash',
  bandDown: 'Just below the screen, where the green light is',
  bandRight: 'To the right of the screen, where the green light is',
  bandLeft: 'To the left of the screen, where the green light is',
  toPay: 'To pay',
  machineFront: 'Machine front',
  langPickTitle: 'Choose your language at the top right',
  startTitle: 'Where are you going?',
  startBtn: 'Start',
  startSub: 'Only your destination is needed', // v4.4.2: 제목 "Where are you going?"을 되풀이하지 않게
  originFrom: (name) => `From ${name}`,
  originChange: 'Start elsewhere',
  langChangeHint: 'You can change the language at the top right at any time',
  /* 음성 안내 템플릿 */
  voiceStation: '{name} Station',
  voiceAdultTicket: 'Regular single ticket',
  voiceOriginSet: 'Departure set to {station}.',
  voiceOriginPreset: 'You are departing from {station}.',
  voiceViaSet: 'Transfer station set to {station}.',
  voiceViaCleared: 'Transfer station cleared.',
  voiceDestSet: 'Destination set to {station}.',
  voiceSwapped: 'Departure and destination swapped. From {origin} to {dest}.',
  voiceCountSet: '{ticketType}, quantity {count}. The total is {amount}.',
  voiceItemTicket: '{ticketType} to {dest}, quantity {count}',
  voiceItemCharge: 'a top-up of {amount}',
  voicePayEnter: 'You selected {item}. The total is {amount}.',
  voicePayChoice: 'You can use a card, phone, or cash.',
  voiceSlot: 'Slot {n}:',
  voiceStart: 'Press Start.',
  voiceCardRead: 'Card detected. Your current balance is {balance}. Choose a top-up amount.',
  voiceChargeSet: 'You chose a top-up of {amount}.',
  voiceMethodSet: 'You chose to pay by {method}.',
  voiceCashProgress: 'You have inserted {inserted}. {remaining} remaining.',
  voicePayDone: 'Payment of {amount} is complete.',
  voiceRefundSet: 'You selected {option}.',
};

const ja: Dict = {
  /* 공통 · 머리글 · 단계 */
  appName: '1回用乗車券発売・交通カードチャージ機',
  currentStation: '現在の駅',
  steps: ['目的地選択', '確認・支払い', '完了・受取'],
  chargeSteps: ['カード・金額', '確認・支払い', 'チャージ完了'],
  /* STEP 1 — 검색 · 키패드 · Station Card */
  searchPlaceholder: '行き先を検索',
  searchPlaceholderSub: 'Search destination',
  searchHint: '駅名(ローマ字)または駅番号を入力(例: 222)',
  popular: '人気の行き先',
  allLines: '路線',
  resultsFor: (q, n) => `「${q}」の検索結果 ${n}件`,
  noResults: '該当する駅がありません。別の駅名か駅番号でお試しください。',
  keypadClear: 'すべて消す',
  keypadBack: '1文字消す',
  keypadNum: '123',
  keypadKo: '가나다',
  keypadEn: 'ABC',
  transfer: '乗換',
  selectHint: 'カードのどこを押しても選べます',
  /* STEP 2 — 거래 요약 · 결제 수단 */
  from: '出発',
  to: '到着',
  people: '枚数',
  peopleUnit: (n) => `${n}名`,
  fare: '運賃',
  deposit: '保証金',
  depositNote: '降車後、保証金払い戻し機で返金されます',
  total: 'お支払い金額',
  edit: '修正',
  route: '経路',
  transferAt: (st) => `${st}で乗換`,
  direct: '直通(乗換なし)',
  cash: '現金',
  card: 'クレジット/デビット',
  confirmLine: (to, n, total) => `${to}・${n}枚・₩${won(total)}`,
  /* STEP 2 — 물리 조작 안내 · 결제 진행 */
  guideTitle: '画面の下を確認',
  guideChoose: 'お支払い方法を選ぶと\n使う投入口が光ります',
  guideCard: '画面の下で点滅している\n[カード端末]にカードをかざすか差し込んでください',
  guideCash: '画面の下で点滅している\n[紙幣投入口]に紙幣を入れてください',
  guideTakeCard: 'お支払いが完了しました。\n[カード端末]からカードをお取りください',
  guideBelow: '画面のすぐ下です',
  statusReading: 'カードを読み取り中です… カードを抜かないでください',
  statusApproved: 'お支払いが承認されました',
  cashInserted: '投入額',
  cashRemain: '残り',
  cashDone: '金額に達しました。発券中…',
  flow: ['投入', '処理中', '完了'],
  /* STEP 3 — 완료 · 다음 이동 안내 */
  doneTitle: '発券が完了しました',
  doneTicket: (n) => `乗車券${n}枚が下の取出口に出ました`,
  doneTake: '[乗車券・おつり取出口]から乗車券をお取りください',
  change: (n) => `おつり₩${won(n)}も一緒に出ています`,
  takeCardToo: 'お支払いのカードをお忘れなく',
  nextTitle: 'この後の移動',
  nextGate: '改札機に乗車券をタッチして入場してください',
  nextBoard: (line, dir) => `${line} ${dir}のホームへ`,
  nextTransfer: (st, line, dir) => `${st}で${line}(${dir})に乗換`,
  nextAlight: (st) => `${st}で下車`,
  nextRefund: '降車駅の保証金払い戻し機に乗車券を入れると500ウォンが戻ります',
  gotIt: '乗車券を受け取りました',
  gotCard: 'カードを受け取りました',
  thanks: 'ご利用ありがとうございました',
  returning: (s) => `${s}秒後に最初の画面に戻ります`,
  extend: '時間延長 +30秒',
  /* 하단 바 · 테마 · 도움 */
  home: '最初へ',
  back: '戻る',
  help: '係員呼出',
  helpMsg: '係員を呼び出しました。少々お待ちください。',
  themeLight: 'ライト',
  themeDark: 'ダーク',
  themeLabel: '画面テーマ',
  lowReach: '低い位置',
  waitHold: '乗車券を受け取るまでこの案内は消えません',
  waitHoldCard: 'カードを受け取るまでこの案内は消えません',
  /* 보조 과업 — 교통카드 충전 */
  chargeTitle: 'カードをリーダーに置いてください',
  chargeTitleOk: 'カードを認識しました',
  chargeHint: '画面の下・左側で点滅している\n[カードリーダー]にカードを置いてください',
  balance: '現在の残高',
  chooseAmount: 'チャージ金額を選択',
  keepCard: 'チャージが終わるまでカードをリーダーに置いたままにしてください',
  chargeAmount: 'チャージ金額',
  afterBalance: 'チャージ後の残高',
  cardKind: 'カードの種類',
  tmoney: '先払い交通カード(T-money)',
  chargeDoneTitle: 'チャージが完了しました',
  chargeDoneSub: (n) => `新しい残高は₩${won(n)}です`,
  chargeTake: '[カードリーダー]からカードをお取りください',
  chargeNext: '改札機にカードをタッチしてください',
  /* 오류 예방 · 단위 */
  wrongDevice: 'そこではありません。光っている所をお使いください。',
  won: (n) => `₩${won(n)}`,
  mockNote: 'プロトタイプの仮運賃',
  /* 출발역 · 환승역 · 도착역 (Trip Builder) */
  slotOrigin: '出発駅',
  slotVia: '乗換駅',
  slotViaSub: '任意・経由',
  slotDest: '到着駅',
  slotChoose: '選択',
  slotNone: '最短経路(指定なし)',
  viaLockedNeedEnds: '出発・到着駅を先に選択',
  viaLockedDirect: '乗り換えなしで行けます',
  hereBadge: '現在地',
  swap: '出発・到着を入れ替え',
  clearVia: '乗換駅を解除',
  pickingOrigin: '出発駅を選んでください',
  pickingVia: '乗り換える駅を選んでください(乗換駅のみ)',
  pickingDest: '行き先を選んでください',
  transferOnly: '乗換駅',
  /* v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 */
  buySteps: ['カード選択', '確認・支払い', 'カード受取'],
  refundSteps: ['業務選択', '乗車券投入', '処理完了'],
  menuTitle: '言語を押すとスタート',
  menuSenior: '優待券\n発売',
  menuBuy: '交通カード\n購入',
  menuRefund: '払い戻し\n変更', // v4.4.2: 확대 모드에서 잘림 → 짧게
  menuBuySub: '定期券・T-money・気候同行',
  menuTouchHint: '画面にタッチしてください',
  buyTitle: '交通カード購入',
  buyPrompt: '購入するカードを選択してください。',
  soldOut: '売り切れ',
  cardPass: '定期券',
  cardTmoney: 'T-money交通カード',
  cardClimate: '気候同行カード',
  cardClimateHaechi: '気候同行カード(ヘチ)',
  refundTitle: '払い戻し・券種変更・再使用',
  refundPrompt: 'ご希望の業務を選択してください。',
  refundDeposit: '保証金払い戻し',
  refundDepositSub: '使用済み1回券を入れると500ウォンを返金',
  refundChange: '券種変更',
  refundChangeSub: '一般 ↔ 優待など',
  refundReuse: '再使用(再チャージ)',
  refundReuseSub: '1回券を再発売します',
  insertTicket: '下の投入口に乗車券を入れてください',
  seniorNotice: '優待券は身分証確認後に発行され、運賃は0ウォン(保証金500ウォンのみ)です。',
  seniorTicket: '優待用1回券',
  zoom: '拡大',
  voice: '音声',
  distance: '移動距離',
  travelTime: '所要時間',
  minutes: (n) => `約${n}分`,
  kmUnit: (k) => `${k.toFixed(1)}km`,
  noTransfer: '乗換なし',
  transferCount: (n) => `乗換${n}回`,
  fareBase: '基本運賃(10km以内)',
  fareMid: '10〜50km(5kmごと100ウォン)',
  fareLong: '50km超(8kmごと100ウォン)',
  fareDeposit: '保証金(返金)',
  fareNote: '1回券は交通カード運賃より100ウォン高くなります。降車後、保証金払い戻し機で500ウォンをお受け取りください。',
  buyCardDone: 'カードが下の取出口から出ます。お取りください。',
  refundDone: '処理が完了しました。下の取出口をご確認ください。',
  /* v2.1 — 화면에 하드코딩돼 있던 문구 */
  seniorBanner: '優待券発売',
  editOnlyThis: 'この項目だけ選び直してください。他の選択はそのままです。',
  keepCurrent: '変更しない',
  selected: '選択済み',
  choosing: '選択中',
  stationsCount: (n) => `${n}駅`,
  wonUnit: 'ウォン',
  cancelAmountEdit: '金額を変えずに戻る',
  thisScreen: 'この画面',
  devShort: { reader: 'リーダー', card: 'カード', bill: '紙幣', coin: '硬貨', outlet: '取出口' },
  operator: 'ソウル交通公社',
  unofficial: '非公式の再現',
  toward: (st) => `${st}方面`,
  fareDetail: '運賃の内訳',
  themeContrast: '高コントラスト',
  languageLabel: '言語',
  /* v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 */
  payErrDeclined: 'カードが承認されませんでした',
  payErrInsufficient: 'カードの残高(限度額)が不足しています',
  payErrRead: 'カードを読み取れませんでした',
  payErrCashReturned: (n) => `投入された₩${won(n)}をお返ししました`,
  payErrRetry: '別のカードを入れるか、現金でお支払いください',
  payErrRetryCash: 'お支払い方法をもう一度お選びください',
  guideReturnCard: 'まずカード端末からカードをお取りください',
  statusFailed: '決済失敗',
  cashCancel: '取り消して返金を受ける',
  guideReturnCash: '取出口からお金をお取りください',
  idleTitle: 'ご利用を続けますか?',
  idleBody: (n) => `${n}秒後に最初の画面に戻ります。選んだ内容は消去されます。`,
  idleContinue: '続ける(時間延長)',
  chargeLimit: '上限超過',
  chargeLimitNote: (n) => `チャージ後の残高は₩${won(n)}を超えられません`,
  stepAnnounce: (n, label) => `ステップ${n}、${label}`,
  deviceNow: '今使う装置',
  /* v4.1 */
  taskLabel: '用件',
  taskDefault: '初期設定：乗車券',
  taskTitle: '何をしますか？',
  taskTicket: '乗車券を買う',
  taskTicketSub: '1回用交通カード',
  taskCharge: '交通カードのチャージ',
  taskChargeSub: 'T-money・気候同行カード',
  otherTasks: 'その他',
  langAgain: '言語を選び直す',
  settings: '表示設定',
  summaryDest: '到着駅',
  summaryCount: '人数・券種',
  ticketsLabel: (n) => `大人 ${n}枚`,
  seniorTicketsLabel: (n) => `優待 ${n}枚`,
  detailOpen: '経路・運賃の詳細',
  detailClose: '閉じる',
  payQuestion: 'お支払い方法を選択してください',
  payCardPhone: 'カード・スマホ',
  payCardPhoneSub: 'クレジット・デビット・トラベルカード・スマホ',
  cardForeignOk: '海外カード可 · Visa · Mastercard',
  cardForeignFail: '韓国国内のカードのみ',
  cardRecoverNote: '海外カードが使えないときは現金に切り替えできます',
  cardFailNote: '海外カードは使えません。現金をご利用ください',
  cashSubCoin: '紙幣・硬貨',
  cashSubBill: '紙幣のみ',
  cashChangeNote: 'おつりは画面の下の取出口に出ます',
  lightWord: '緑のランプ',
  qCard: '緑のランプのところにカードをかざすか差し込んでください',
  qCashCoin: '緑のランプのところにお金を入れてください',
  qCashBill: '緑のランプのところに紙幣を入れてください',
  rowTap: 'カードかスマホを端末に1秒かざしてください',
  rowInsert: 'またはICチップを上にして奥まで差し込んでください',
  rowBill: '紙幣は表を上にして1枚ずつ入れてください',
  rowCoin: '硬貨はまとめて入れられます',
  rowOut: (where) => `乗車券とおつりは${where}から出ます`,
  whereRight: 'いちばん右',
  whereLeft: 'いちばん左',
  whereNth: (n) => `左から${n}番目`,
  switchToCash: '現金に切り替える',
  bandDown: '画面のすぐ下、緑のランプのところ',
  bandRight: '画面の右、緑のランプのところ',
  bandLeft: '画面の左、緑のランプのところ',
  toPay: 'お支払い',
  machineFront: '機械の正面',
  langPickTitle: '右上で言語を選んでください',
  startTitle: 'どちらへ行きますか？',
  startBtn: 'スタート',
  startSub: '行き先を選ぶだけです',
  originFrom: (name) => `${name}から出発`,
  originChange: '別の駅から',
  langChangeHint: '言語は右上でいつでも変更できます',
  /* 음성 안내 템플릿 */
  voiceStation: '{name}駅',
  voiceAdultTicket: '普通1回券',
  voiceOriginSet: '出発駅に{station}が選ばれました。',
  voiceOriginPreset: '出発駅は{station}です。',
  voiceViaSet: '乗換駅に{station}が選ばれました。',
  voiceViaCleared: '乗換駅の指定を解除しました。',
  voiceDestSet: '目的地に{station}が選ばれました。',
  voiceSwapped: '出発駅と到着駅を入れ替えました。{origin}から{dest}までです。',
  voiceCountSet: '{ticketType}{count}枚、お支払い合計は{amount}です。',
  voiceItemTicket: '{dest}行き{ticketType}{count}枚',
  voiceItemCharge: '交通カードへの{amount}のチャージ',
  voicePayEnter: 'ご選択の{item}、お支払い金額は{amount}です。',
  voicePayChoice: 'カード・スマホ・現金のどれでも使えます。',
  voiceSlot: '{n}番、',
  voiceStart: 'スタートを押してください。',
  voiceCardRead: '交通カードを認識しました。現在の残高は{balance}です。チャージ金額を選んでください。',
  voiceChargeSet: '{amount}のチャージを選びました。',
  voiceMethodSet: '{method}でのお支払いを選びました。',
  voiceCashProgress: '{inserted}を投入しました。残りは{remaining}です。',
  voicePayDone: '{amount}のお支払いが完了しました。',
  voiceRefundSet: '{option}を選びました。',
};

const zh: Dict = {
  /* 공통 · 머리글 · 단계 */
  appName: '一次性车票发售·交通卡充值机',
  currentStation: '当前车站',
  steps: ['选择目的地', '确认并付款', '完成并领取'],
  chargeSteps: ['选择卡·金额', '确认并付款', '充值完成'],
  /* STEP 1 — 검색 · 키패드 · Station Card */
  searchPlaceholder: '搜索目的地',
  searchPlaceholderSub: 'Search destination',
  searchHint: '请输入站名(罗马字)或车站编号(例: 222)',
  popular: '热门目的地',
  allLines: '线路',
  resultsFor: (q, n) => `"${q}"的搜索结果 ${n}个`,
  noResults: '没有找到车站。请换一个站名或车站编号。',
  keypadClear: '全部清除',
  keypadBack: '删除',
  keypadNum: '123',
  keypadKo: '가나다',
  keypadEn: 'ABC',
  transfer: '换乘',
  selectHint: '点击卡片任意位置即可选择',
  /* STEP 2 — 거래 요약 · 결제 수단 */
  from: '出发',
  to: '到达',
  people: '张数',
  peopleUnit: (n) => `${n}人`,
  fare: '票价',
  deposit: '押金',
  depositNote: '下车后可在押金退还机领回',
  total: '应付金额',
  edit: '修改',
  route: '路线',
  transferAt: (st) => `在${st}换乘`,
  direct: '直达(无需换乘)',
  cash: '现金',
  card: '信用卡/借记卡',
  confirmLine: (to, n, total) => `${to}·${n}张·₩${won(total)}`,
  /* STEP 2 — 물리 조작 안내 · 결제 진행 */
  guideTitle: '请看屏幕下方',
  guideChoose: '选择付款方式后\n要使用的投入口会亮起',
  guideCard: '请在屏幕下方闪烁的\n[刷卡终端]刷卡或插卡',
  guideCash: '请将纸币放入屏幕下方\n闪烁的[纸币投入口]',
  guideTakeCard: '付款完成。\n请从[刷卡终端]取回您的卡',
  guideBelow: '就在屏幕正下方',
  statusReading: '正在读取卡片… 请勿拔出',
  statusApproved: '付款已批准',
  cashInserted: '已投入',
  cashRemain: '还需',
  cashDone: '金额已足够，正在出票…',
  flow: ['投入', '处理中', '完成'],
  /* STEP 3 — 완료 · 다음 이동 안내 */
  doneTitle: '购票完成',
  doneTicket: (n) => `${n}张车票已从下方出口送出`,
  doneTake: '请从[车票·找零出口]取走车票',
  change: (n) => `找零₩${won(n)}也在出口`,
  takeCardToo: '请勿忘记取回付款卡',
  nextTitle: '接下来请这样走',
  nextGate: '在检票口刷车票进站',
  nextBoard: (line, dir) => `${line}站台·${dir}`,
  nextTransfer: (st, line, dir) => `在${st}换乘${line}(${dir})`,
  nextAlight: (st) => `在${st}下车`,
  nextRefund: '在下车站的押金退还机投入车票，可领回500韩元',
  gotIt: '已取走车票',
  gotCard: '已取回卡',
  thanks: '感谢使用，祝您旅途愉快！',
  returning: (s) => `${s}秒后返回首页`,
  extend: '延长时间 +30秒',
  /* 하단 바 · 테마 · 도움 */
  home: '返回首页',
  back: '上一步',
  help: '呼叫工作人员',
  helpMsg: '已呼叫工作人员，请稍候。',
  themeLight: '浅色',
  themeDark: '深色',
  themeLabel: '屏幕主题',
  lowReach: '低位操作',
  waitHold: '取走车票前此提示不会消失',
  waitHoldCard: '取回卡片前此提示不会消失',
  /* 보조 과업 — 교통카드 충전 */
  chargeTitle: '请将卡放在读卡器上',
  chargeTitleOk: '已识别卡片',
  chargeHint: '请将卡放在屏幕下方左侧\n闪烁的[读卡器]上',
  balance: '当前余额',
  chooseAmount: '选择充值金额',
  keepCard: '充值完成前请勿拿开卡片',
  chargeAmount: '充值金额',
  afterBalance: '充值后余额',
  cardKind: '卡种',
  tmoney: '预付交通卡(T-money)',
  chargeDoneTitle: '充值完成',
  chargeDoneSub: (n) => `新余额为₩${won(n)}`,
  chargeTake: '请从[读卡器]取回卡片',
  chargeNext: '现在请在检票口刷卡进站',
  /* 오류 예방 · 단위 */
  wrongDevice: '不是这里。请使用亮灯的位置。',
  won: (n) => `₩${won(n)}`,
  mockNote: '原型模拟票价',
  /* 출발역 · 환승역 · 도착역 (Trip Builder) */
  slotOrigin: '出发站',
  slotVia: '换乘站',
  slotViaSub: '可选·经由',
  slotDest: '到达站',
  slotChoose: '选择',
  slotNone: '最短路线(不指定)',
  viaLockedNeedEnds: '请先选择出发站和到达站',
  viaLockedDirect: '无需换乘，直达',
  hereBadge: '当前位置',
  swap: '交换出发/到达',
  clearVia: '取消换乘站',
  pickingOrigin: '请选择出发站',
  pickingVia: '请选择换乘站(仅限换乘站)',
  pickingDest: '请选择目的地',
  transferOnly: '换乘站',
  /* v2.0 — 서비스 메뉴 · 우대권 · 구매 · 환불 · 경로 정보 · 운임 내역 */
  buySteps: ['选择卡', '确认并付款', '领取卡'],
  refundSteps: ['选择业务', '放入车票', '处理完成'],
  menuTitle: '点击语言即可开始',
  menuSenior: '优待票\n发售',
  menuBuy: '购买\n交通卡',
  menuRefund: '退款\n换票种\n再使用',
  menuBuySub: '定期票·T-money·气候同行卡',
  menuTouchHint: '请触摸屏幕开始',
  buyTitle: '购买交通卡',
  buyPrompt: '请选择要购买的卡。',
  soldOut: '已售罄',
  cardPass: '定期票',
  cardTmoney: 'T-money交通卡',
  cardClimate: '气候同行卡',
  cardClimateHaechi: '气候同行卡(Haechi)',
  refundTitle: '退款·换票种·再使用',
  refundPrompt: '请选择业务。',
  refundDeposit: '押金退还',
  refundDepositSub: '放入已使用车票可退还500韩元',
  refundChange: '票种变更',
  refundChangeSub: '普通 ↔ 优待等',
  refundReuse: '再使用(再充值)',
  refundReuseSub: '重新发售一次性车票',
  insertTicket: '请将车票放入下方投入口',
  seniorNotice: '优待票需核验身份证件，票价0韩元(仅押金500韩元)。',
  seniorTicket: '优待一次性车票',
  zoom: '放大',
  voice: '语音',
  distance: '距离',
  travelTime: '预计用时',
  minutes: (n) => `约${n}分钟`,
  kmUnit: (k) => `${k.toFixed(1)}公里`,
  noTransfer: '无需换乘',
  transferCount: (n) => `换乘${n}次`,
  fareBase: '基本票价(10km以内)',
  fareMid: '10~50km(每5km加100韩元)',
  fareLong: '超过50km(每8km加100韩元)',
  fareDeposit: '押金(可退)',
  fareNote: '一次性车票比交通卡票价贵100韩元。出站后请在押金退还机领回500韩元。',
  buyCardDone: '卡片将从下方出口送出，请取走。',
  refundDone: '处理完成，请查看下方出口。',
  /* v2.1 — 화면에 하드코딩돼 있던 문구 */
  seniorBanner: '优待票发售',
  editOnlyThis: '只需重新选择此项，其他选择保持不变。',
  keepCurrent: '不修改',
  selected: '已选择',
  choosing: '正在选择',
  stationsCount: (n) => `${n}个站`,
  wonUnit: '韩元',
  cancelAmountEdit: '不修改金额并返回',
  thisScreen: '当前屏幕',
  devShort: { reader: '读卡器', card: '银行卡', bill: '纸币', coin: '硬币', outlet: '出口' },
  operator: '首尔交通公社',
  unofficial: '非官方复刻',
  toward: (st) => `往${st}方向`,
  fareDetail: '票价明细',
  themeContrast: '高对比',
  languageLabel: '语言',
  /* v2.3 — 결제 실패 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · 단계 안내 */
  payErrDeclined: '银行卡交易被拒绝',
  payErrInsufficient: '卡内余额(额度)不足',
  payErrRead: '无法读取银行卡',
  payErrCashReturned: (n) => `已退还您投入的₩${won(n)}`,
  payErrRetry: '请插入其他银行卡或使用现金支付',
  payErrRetryCash: '请重新选择支付方式',
  guideReturnCard: '请先从刷卡终端取回银行卡',
  statusFailed: '支付失败',
  cashCancel: '取消并退还现金',
  guideReturnCash: '请从出口取回现金',
  idleTitle: '是否继续使用?',
  idleBody: (n) => `${n}秒后返回首页，已选内容将被清除。`,
  idleContinue: '继续(延长时间)',
  chargeLimit: '超出上限',
  chargeLimitNote: (n) => `充值后余额不得超过₩${won(n)}`,
  stepAnnounce: (n, label) => `第${n}步，${label}`,
  deviceNow: '现在使用此装置',
  /* v4.1 */
  taskLabel: '办理',
  taskDefault: '默认：乘车票',
  taskTitle: '您要办理什么？',
  taskTicket: '购买乘车票',
  taskTicketSub: '单程交通卡',
  taskCharge: '交通卡充值',
  taskChargeSub: 'T-money·气候同行卡',
  otherTasks: '其他',
  langAgain: '重新选择语言',
  settings: '显示设置',
  summaryDest: '到达站',
  summaryCount: '人数·票种',
  ticketsLabel: (n) => `成人 ${n}张`,
  seniorTicketsLabel: (n) => `优待 ${n}张`,
  detailOpen: '路线·票价详情',
  detailClose: '关闭',
  payQuestion: '请选择支付方式',
  payCardPhone: '银行卡·手机',
  payCardPhoneSub: '信用卡·借记卡·旅行卡·手机支付',
  cardForeignOk: '可用境外卡 · Visa · Mastercard',
  cardForeignFail: '仅限韩国国内卡',
  cardRecoverNote: '境外卡无法使用时可改用现金',
  cardFailNote: '不支持境外卡，请使用现金',
  cashSubCoin: '纸币·硬币',
  cashSubBill: '仅限纸币',
  cashChangeNote: '找零从屏幕下方的出口出来',
  lightWord: '绿灯',
  qCard: '请在亮绿灯处刷卡或插卡',
  qCashCoin: '请在亮绿灯处投入现金',
  qCashBill: '请在亮绿灯处投入纸币',
  rowTap: '请将银行卡或手机贴近终端1秒',
  rowInsert: '或将金色芯片朝上插到底',
  rowBill: '纸币正面朝上，一张一张放入',
  rowCoin: '硬币可一次投入多枚',
  rowOut: (where) => `车票和找零从${where}出来`,
  whereRight: '最右边',
  whereLeft: '最左边',
  whereNth: (n) => `左起第${n}个`,
  switchToCash: '改用现金',
  bandDown: '屏幕正下方亮绿灯的位置',
  bandRight: '屏幕右侧亮绿灯的位置',
  bandLeft: '屏幕左侧亮绿灯的位置',
  toPay: '应付',
  machineFront: '机器正面',
  langPickTitle: '请在右上角选择语言',
  startTitle: '您要去哪里？',
  startBtn: '开始',
  startSub: '只需选择目的地',
  originFrom: (name) => `从${name}出发`,
  originChange: '从其他站出发',
  langChangeHint: '可随时在右上角更改语言',
  /* 음성 안내 템플릿 */
  voiceStation: '{name}站',
  voiceAdultTicket: '普通单程票',
  voiceOriginSet: '出发站已选择{station}。',
  voiceOriginPreset: '出发站为{station}。',
  voiceViaSet: '换乘站已选择{station}。',
  voiceViaCleared: '已取消换乘站。',
  voiceDestSet: '目的地已选择{station}。',
  voiceSwapped: '已交换出发站和到达站。从{origin}到{dest}。',
  voiceCountSet: '{ticketType}{count}张，应付总额{amount}。',
  voiceItemTicket: '前往{dest}的{ticketType}{count}张',
  voiceItemCharge: '交通卡充值{amount}',
  voicePayEnter: '您选择了{item}，应付金额{amount}。',
  voicePayChoice: '银行卡、手机或现金均可使用。',
  voiceSlot: '{n}号口，',
  voiceStart: '请按"开始"。',
  voiceCardRead: '已识别交通卡。当前余额{balance}。请选择充值金额。',
  voiceChargeSet: '您选择了充值{amount}。',
  voiceMethodSet: '已选择{method}支付。',
  voiceCashProgress: '已投入{inserted}，还需{remaining}。',
  voicePayDone: '已完成{amount}的支付。',
  voiceRefundSet: '已选择{option}。',
};

export const DICT: Readonly<Record<Lang, Dict>> = { ko, en, ja, zh };

/** 과업별 3단계 라벨 */
export const stepsFor = (t: Dict, mode: Mode): readonly [string, string, string] =>
  ({ ticket: t.steps, senior: t.steps, charge: t.chargeSteps, buycard: t.buySteps, refund: t.refundSteps })[mode] ?? t.steps;

/** v4.1 W1 — 언어 타일: 각 언어를 그 언어의 글자로(국기는 쓰지 않는다: 국기는 나라를 뜻하고 언어와 1:1이 아니다) */
export const LANG_START: readonly { id: Lang; name: string; start: string; prompt: string; pickHere: string }[] = [
  { id: 'ko', name: '한국어', start: '시작하기', prompt: '언어를 누르면 바로 시작합니다', pickHere: '오른쪽 위에서 언어를 고르세요' },
  { id: 'en', name: 'English', start: 'Start', prompt: 'Touch your language to start', pickHere: 'Choose your language at the top right' },
  { id: 'zh', name: '中文', start: '开始', prompt: '点击语言即可开始', pickHere: '请在右上角选择语言' },
  { id: 'ja', name: '日本語', start: 'スタート', prompt: '言語を押すとスタート', pickHere: '右上で言語を選んでください' },
];

export const LANGS: readonly { id: Lang; label: string }[] = [
  { id: 'ko', label: '한국어' },
  { id: 'en', label: 'ENGLISH' },
  { id: 'ja', label: '日本語' },
  { id: 'zh', label: '中文' },
];

/** 다른 언어의 보조 표기(이중 표기)를 가져올 때 사용 */
export const other = (lang: Lang): Lang => (lang === 'ko' ? 'en' : 'ko');

/** 교통카드 구매 상품 */
export interface CardProduct {
  id: ProductId;
  key: TextKey;
  price: number;
  color: string;
  soldOut?: boolean;
}
export const CARD_PRODUCTS: readonly CardProduct[] = [
  { id: 'pass', key: 'cardPass', price: 2500, color: 'from-sky-400 via-amber-300 to-orange-400' },
  { id: 'tmoney', key: 'cardTmoney', price: 4000, color: 'from-sky-500 via-emerald-400 to-sky-300' },
  { id: 'climate', key: 'cardClimate', price: 3000, color: 'from-zinc-800 via-zinc-700 to-zinc-900' },
  { id: 'climate-haechi', key: 'cardClimateHaechi', price: 3000, soldOut: true, color: 'from-emerald-300 via-pink-300 to-emerald-200' },
];
