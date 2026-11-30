import { describe, it, expect } from 'vitest';
import { planKeyMigration } from '../../src/store/keys';

describe('localStorage 키 마이그레이션(appr.* → gm.*)', () => {
  it('appr.* 키만 gm.*로 옮긴다', () => {
    const plan = planKeyMigration(['appr.trk', 'appr.cur', 'other']);
    expect(plan).toEqual([
      { from: 'appr.trk', to: 'gm.trk' },
      { from: 'appr.cur', to: 'gm.cur' },
    ]);
  });
  it('gm.* 키가 이미 있으면 다시 옮기지 않는다', () => {
    const plan = planKeyMigration(['appr.trk', 'gm.trk']);
    expect(plan).toEqual([]);
  });
});
