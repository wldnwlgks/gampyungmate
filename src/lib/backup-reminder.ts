import { parseD } from './date';

// 마지막 백업 후 7일이 지나면 알린다. 백업을 한 번도 하지 않았으면 바로 알린다. (AUDIT D2)
export function shouldRemindBackup(lastBackupAt: string | null, today: string): boolean {
  if (!lastBackupAt) return true;
  const last = parseD(lastBackupAt);
  const now = parseD(today);
  if (!isFinite(last) || !isFinite(now)) return true;
  return Math.round((now - last) / 864e5) >= 7;
}
