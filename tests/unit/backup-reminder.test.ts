import { describe, it, expect } from 'vitest';
import { shouldRemindBackup } from '../../src/lib/backup-reminder';

describe('백업 알림 (AUDIT D2)', () => {
  it('한 번도 백업하지 않았으면 알린다', () => {
    expect(shouldRemindBackup(null, '2026-11-30')).toBe(true);
  });
  it('6일 전 백업이면 아직 알리지 않는다', () => {
    expect(shouldRemindBackup('2026-11-24', '2026-11-30')).toBe(false);
  });
  it('7일 전 백업이면 알린다', () => {
    expect(shouldRemindBackup('2026-11-23', '2026-11-30')).toBe(true);
  });
});
