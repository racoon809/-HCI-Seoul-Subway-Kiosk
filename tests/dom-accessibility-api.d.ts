/**
 * dom-accessibility-api 0.5.x는 타입 파일이 있지만 package.json "exports"에 연결돼 있지 않아
 * moduleResolution "bundler"에서 찾지 못한다. 테스트가 쓰는 세 함수만 직접 선언한다.
 */
declare module 'dom-accessibility-api' {
  export function computeAccessibleName(root: Element, options?: Record<string, unknown>): string;
  export function getRole(element: Element): string | null;
  export function isInaccessible(element: Element): boolean;
}
