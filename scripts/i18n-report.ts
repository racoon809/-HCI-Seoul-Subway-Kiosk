/**
 * 원어민 검토표 생성: npm run i18n:report → docs/I18N_REVIEW.md · docs/I18N_REVIEW.csv
 * (vite-node로 실행 — 앱의 TypeScript 사전을 그대로 import한다)
 */
import { writeFileSync } from 'node:fs';
import { buildReviewCsv, buildReviewMarkdown, reviewRows } from './i18n-report-lib';

writeFileSync('docs/I18N_REVIEW.md', buildReviewMarkdown());
writeFileSync('docs/I18N_REVIEW.csv', buildReviewCsv());
const rows = reviewRows();
console.log(`✔ docs/I18N_REVIEW.md · .csv — 키 ${rows.length}개 × 4개 언어, AI 확인 요청 ${rows.filter((r) => r.note).length}건`);
