import { Component, type ErrorInfo, type ReactNode } from 'react';

/**
 * ErrorBoundary — 하위 컴포넌트에서 렌더링 예외가 나도 앱 전체가 흰 화면으로 꺼지지 않게 막는다.
 * - 연구자 패널 등 부가 기능은 해당 영역만 대체 UI로 바꾸고, 키오스크 화면은 계속 동작한다.
 * - 최상위에서 잡힌 경우에는 [다시 시도]로 화면을 다시 그릴 수 있게 한다.
 *
 * props
 *   name      : 오류 위치 표시용 이름 (예: '연구자 패널')
 *   compact   : true면 작은 안내 상자로 표시 (부가 기능용)
 *   onClose   : 대체 UI의 [닫기] 동작 (선택)
 */
interface Props {
  children: ReactNode;
  name?: string;
  compact?: boolean;
  onClose?: () => void;
}
interface State {
  error: unknown;
}

/** 던져진 값이 Error가 아닐 수도 있다(throw 'x') — 화면에 보여 줄 문자열로 바꾼다 */
const describe = (e: unknown): string => (e instanceof Error ? e.message : String(e));

export default class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: unknown): State {
    return { error };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo) {
    // 프로토타입: 콘솔에 남겨 UT 진행자가 확인할 수 있게 한다(외부 전송 없음)
    console.error(`[ErrorBoundary:${this.props.name ?? 'app'}]`, error, info?.componentStack);
  }

  reset = () => this.setState({ error: null });

  override render() {
    const { error } = this.state;
    const { children, name = '화면', compact = false, onClose } = this.props;
    if (error == null) return children;

    if (compact) {
      return (
        <div role="alert" lang="ko" className="fixed right-4 top-4 z-[60] w-[380px] rounded-2xl border-2 border-rose-300 bg-white p-4 text-[15px] text-zinc-900 shadow-2xl">
          <b className="block text-[16px]">⚠ {name}에서 오류가 발생했습니다</b>
          <p className="mt-1 text-zinc-600">키오스크 화면은 계속 사용할 수 있습니다.</p>
          <code className="mt-2 block break-all rounded bg-zinc-100 p-2 text-[13px]">{describe(error)}</code>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={this.reset} className="rounded-lg bg-zinc-900 px-3 py-2 font-semibold text-white">다시 시도</button>
            {onClose && <button type="button" onClick={() => { this.reset(); onClose(); }} className="rounded-lg border border-zinc-300 px-3 py-2 font-semibold">닫기</button>}
          </div>
        </div>
      );
    }

    return (
      <div role="alert" style={{ maxWidth: 720, margin: '48px auto', padding: '28px 32px', borderRadius: 16, background: '#fff', color: '#0f172a', font: '18px/1.7 system-ui, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif', boxShadow: '0 10px 30px rgba(0,0,0,.12)' }}>
        <h1 style={{ fontSize: 26, margin: '0 0 8px' }}>⚠ 일시적인 오류가 발생했습니다</h1>
        <p style={{ margin: '0 0 12px' }}>A temporary error occurred. 아래 버튼을 눌러 다시 시도해 주세요.</p>
        <code style={{ display: 'block', background: '#f1f5f9', padding: 10, borderRadius: 8, fontSize: 14, wordBreak: 'break-all' }}>{describe(error)}</code>
        <button type="button" onClick={this.reset} style={{ marginTop: 16, minHeight: 60, padding: '0 24px', borderRadius: 14, border: 0, background: '#0B1F4B', color: '#fff', fontSize: 20, fontWeight: 800 }}>
          다시 시도 · Try again
        </button>
      </div>
    );
  }
}
