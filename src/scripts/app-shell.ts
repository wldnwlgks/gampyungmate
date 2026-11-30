import { $, $$ } from '../lib/ui';
import { store } from '../store/local';
import { migrateLegacyKeys } from '../store/local';
import { migrateLegacyPhotosDb } from '../store/idb';
import { getTracker, saveTracker, getCurrentCaseId, setCurrentCaseId, newCase, caseLabel } from '../lib/case-store';
import { searchIndex, type SearchItem } from '../lib/search-index';
import { shouldRemindBackup } from '../lib/backup-reminder';
import { todayStr } from '../lib/date';

migrateLegacyKeys();
migrateLegacyPhotosDb();

/* ---------- 백업 알림 (AUDIT D2) ---------- */
(function backupReminder() {
  if (location.pathname.endsWith('/about/')) return; // 이용 안내·백업 화면에서는 안 띄운다
  const notice = document.getElementById('backup-notice');
  if (!notice) return;
  if (shouldRemindBackup(store.get<string>('lastBackupAt'), todayStr())) {
    const base = import.meta.env.BASE_URL;
    notice.innerHTML = `자료를 백업한 지 오래됐거나 아직 백업한 적이 없습니다. <a href="${base}about/" style="color:inherit;text-decoration:underline">이용 안내·백업</a>에서 백업 파일을 저장해 두세요.`;
    notice.hidden = false;
  }
})();

/* ---------- 역할별 보기 ---------- */
let role = store.get<string>('role') || 'all';
function applyRole() {
  $$('.seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-role') === role)));
  $$('nav.side [data-r]').forEach((el) => {
    const r = el.getAttribute('data-r') || '';
    (el as HTMLElement).hidden = role !== 'all' && !r.includes(role);
  });
  $$('#flow li[data-r]').forEach((el) => {
    const r = el.getAttribute('data-r') || '';
    (el as HTMLElement).hidden = role !== 'all' && !r.includes(role);
  });
}
$$('.seg button').forEach((b) =>
  b.addEventListener('click', () => {
    role = b.getAttribute('data-role') || 'all';
    store.set('role', role);
    applyRole();
  })
);
applyRole();

/* ---------- 작업 중인 건 선택 ---------- */
function drawCasePick() {
  const sel = $('#cur-case') as HTMLSelectElement | null;
  if (!sel) return;
  const rows = getTracker();
  const curId = getCurrentCaseId(rows);
  sel.innerHTML =
    rows.map((r) => `<option value="${r.id}" ${r.id === curId ? 'selected' : ''}>${esc(caseLabel(r)).slice(0, 60)}</option>`).join('') +
    '<option value="__new">+ 새 건 만들기</option>';
}
function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' } as Record<string, string>)[c]);
}
drawCasePick();
$('#cur-case')?.addEventListener('change', (e) => {
  const v = (e.target as HTMLSelectElement).value;
  if (v === '__new') {
    const rows = getTracker();
    const r = newCase();
    rows.unshift(r);
    saveTracker(rows);
    setCurrentCaseId(r.id);
  } else {
    setCurrentCaseId(v);
  }
  // 정적 다중 페이지 구성이라, 화면 간 자동 반영은 새로고침으로 처리한다(추후 전환 애니메이션 도입 시 개선).
  location.reload();
});

/* ---------- 전체 검색 ---------- */
const base = import.meta.env.BASE_URL;
let sHits: SearchItem[] = [];
let sAct = 0;
function hrefOf(it: SearchItem): string {
  return it.external ? it.href : base.replace(/\/$/, '') + it.href;
}
function drawSearch() {
  const q = ($('#q') as HTMLInputElement).value;
  const box = $('#sres') as HTMLElement;
  if (!q.trim()) {
    box.hidden = true;
    return;
  }
  sHits = searchIndex(q);
  sAct = 0;
  box.innerHTML = sHits.length
    ? sHits
        .map(
          (it, i) =>
            `<a href="${hrefOf(it)}" data-si="${i}" ${it.external ? 'target="_blank" rel="noopener"' : ''} class="${i === 0 ? 'act' : ''}"><em>${
              it.external ? '외부 사이트' : '도구'
            }</em>${esc(it.title)}<small>${esc(it.desc)}</small></a>`
        )
        .join('')
    : `<div class="empty">'${esc(q)}'에 맞는 항목이 없습니다. 다른 낱말로 찾아보세요.</div>`;
  box.hidden = false;
}
function pickSearch(i: number) {
  const it = sHits[i];
  if (!it) return;
  ($('#sres') as HTMLElement).hidden = true;
  ($('#q') as HTMLInputElement).value = '';
  location.href = hrefOf(it);
}
$('#q')?.addEventListener('input', drawSearch);
$('#q')?.addEventListener('keydown', (e: Event) => {
  const ke = e as KeyboardEvent;
  const as = $$('#sres a');
  if (ke.key === 'ArrowDown' || ke.key === 'ArrowUp') {
    ke.preventDefault();
    if (!as.length) return;
    sAct = (sAct + (ke.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length;
    as.forEach((a, i) => a.classList.toggle('act', i === sAct));
  } else if (ke.key === 'Enter') {
    ke.preventDefault();
    const it = sHits[sAct];
    if (it && it.external) (as[sAct] as HTMLElement)?.click();
    else pickSearch(sAct);
  } else if (ke.key === 'Escape') {
    ($('#sres') as HTMLElement).hidden = true;
    ($('#q') as HTMLInputElement).blur();
  }
});
$('#sres')?.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest('a');
  if (!a) return;
  const it = sHits[+(a.getAttribute('data-si') || -1)];
  if (it && it.external) {
    ($('#sres') as HTMLElement).hidden = true;
    return;
  }
  e.preventDefault();
  pickSearch(+(a.getAttribute('data-si') || -1));
});
document.addEventListener('click', (e) => {
  if (!(e.target as HTMLElement).closest('.search')) {
    const box = $('#sres') as HTMLElement | null;
    if (box) box.hidden = true;
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement as HTMLElement)?.tagName || '')) {
    e.preventDefault();
    ($('#q') as HTMLInputElement)?.focus();
  }
});

/* ---------- 현재 화면 표시 ---------- */
$$('nav.side a').forEach((a) => {
  const href = a.getAttribute('href') || '';
  try {
    if (new URL(href, location.origin).pathname === location.pathname) a.setAttribute('aria-current', 'page');
  } catch {
    /* noop */
  }
});

/* ---------- 모바일 사이드바(햄버거) ---------- */
(function mobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('side-nav');
  if (!toggle || !nav) return;
  const close = () => {
    document.body.classList.remove('nav-open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
  document.addEventListener('click', (e) => {
    if (!document.body.classList.contains('nav-open')) return;
    const t = e.target as HTMLElement;
    if (!t.closest('#side-nav') && !t.closest('#nav-toggle')) close();
  });
})();
