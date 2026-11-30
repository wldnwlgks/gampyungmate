import { store } from './local';
import type { FeePreset } from '../lib/calc/fee';

// 의뢰인별 협약 수수료 프리셋(조정률·실비 구성)을 이 브라우저에 저장한다. (AUDIT A2)
export function getFeePresets(): Record<string, FeePreset> {
  return store.get<Record<string, FeePreset>>('feePresets') || {};
}

export function saveFeePreset(name: string, preset: FeePreset): void {
  const all = getFeePresets();
  all[name] = preset;
  store.set('feePresets', all);
}

export function deleteFeePreset(name: string): void {
  const all = getFeePresets();
  delete all[name];
  store.set('feePresets', all);
}
