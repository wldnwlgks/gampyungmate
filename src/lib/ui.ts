// 토스트 알림, 클립보드 복사 — 모든 화면이 함께 쓰는 #toast, #copybuf에 의존한다(Base.astro).
let toastTimer: ReturnType<typeof setTimeout> | undefined;

export function toast(message: string): void {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}

export function copyText(text: string): void {
  const fallback = () => {
    const b = document.getElementById('copybuf') as HTMLTextAreaElement | null;
    if (!b) return;
    b.value = text;
    b.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      /* noop */
    }
    toast(ok ? '복사했습니다' : '복사하지 못했습니다. 브라우저에서 직접 선택해 복사하세요');
  };
  try {
    navigator.clipboard.writeText(text).then(() => toast('복사했습니다'), fallback);
  } catch {
    fallback();
  }
}

export const $ = <T extends Element = Element>(sel: string, root: ParentNode = document): T | null => root.querySelector<T>(sel);
export const $$ = <T extends Element = Element>(sel: string, root: ParentNode = document): T[] => Array.from(root.querySelectorAll<T>(sel));

// 다른 AI 앱을 만들며 배운 교훈: "반영·적용·저장" 버튼은 연타(중복 클릭)해도 한 번만 처리되게 한다.
// 처리 중에는 버튼을 비활성화하고, 동기 처리라도 더블클릭을 막을 최소 쿨다운을 둔다.
// dedupeKey를 주면 바로 전과 같은 내용으로 다시 누를 때 처리를 건너뛰고 안내만 띄운다.
const MIN_COOLDOWN_MS = 350;

export function guardedClick(
  btn: HTMLButtonElement | null,
  handler: (e: MouseEvent) => void | Promise<void>,
  opts?: { dedupeKey?: () => string | null; dedupeMessage?: string }
): void {
  if (!btn) return;
  let busy = false;
  let lastKey: string | null = null;
  btn.addEventListener('click', (e) => {
    if (busy) return;
    if (opts?.dedupeKey) {
      const key = opts.dedupeKey();
      if (key != null && key === lastKey) {
        toast(opts.dedupeMessage || '이미 반영했습니다. 내용을 바꾼 뒤 다시 누르세요.');
        return;
      }
    }
    busy = true;
    btn.disabled = true;
    const done = () => {
      busy = false;
      btn.disabled = false;
    };
    const finish = () => {
      if (opts?.dedupeKey) lastKey = opts.dedupeKey();
    };
    const result = handler(e);
    if (result && typeof (result as Promise<void>).then === 'function') {
      (result as Promise<void>).then(finish, finish).finally(done);
    } else {
      finish();
      setTimeout(done, MIN_COOLDOWN_MS);
    }
  });
}
