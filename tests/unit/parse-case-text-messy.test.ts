import { describe, it, expect } from 'vitest';
import { parseText } from '../../src/lib/parse/case-text';
import { MESSY_CASES } from '../fixtures/messy-case-text';

// 다른 AI 앱을 만들며 배운 교훈(2026-11-30): 깔끔한 예시 1~2개가 아니라 사람이 대충 친
// 입력(오타·띄어쓰기 없음·줄임말) 여러 건으로 붙여넣기 추출 정확도를 재고, 떨어지면
// 테스트가 실패하게 한다. 이 50건에서 현재 실제 정확도는 100%(183/183)다. 기준값은
// 95%로 두어 작은 변화는 봐주되, 코드 변경으로 여러 건이 한꺼번에 틀어지는 회귀는 잡는다.
const ACCURACY_THRESHOLD = 0.95;

describe('parseText — 사람이 대충 친 입력 정확도 (AI_IDEAS 교훈)', () => {
  it(`최소 50건의 사례를 포함한다`, () => {
    expect(MESSY_CASES.length).toBeGreaterThanOrEqual(50);
  });

  it(`핵심 필드 정확도가 ${ACCURACY_THRESHOLD * 100}% 이상이다`, () => {
    let total = 0;
    let correct = 0;
    const failures: string[] = [];
    for (const c of MESSY_CASES) {
      const result = parseText(c.text) as Record<string, string | undefined>;
      for (const [key, expected] of Object.entries(c.expect)) {
        total++;
        const actual = result[key];
        if (actual === expected) {
          correct++;
        } else {
          failures.push(`[${c.label}] ${key}: 기대 "${expected}" / 실제 "${actual}"`);
        }
      }
    }
    const accuracy = total ? correct / total : 1;
    if (accuracy < ACCURACY_THRESHOLD) {
      // eslint-disable-next-line no-console
      console.log(`정확도 ${(accuracy * 100).toFixed(1)}% (${correct}/${total})\n` + failures.join('\n'));
    }
    expect(accuracy).toBeGreaterThanOrEqual(ACCURACY_THRESHOLD);
  });
});
