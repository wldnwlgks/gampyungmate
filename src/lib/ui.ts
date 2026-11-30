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
