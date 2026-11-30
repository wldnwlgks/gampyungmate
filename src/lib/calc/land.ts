import { sig } from '../format';

export type RoundUnit = 'none' | 's2' | 's3' | 'k';
export type RoundTotal = 'none' | 'k' | 'm';

export interface LandInput {
  pub: number; // 비교표준지 공시지가
  time: number; // 시점수정치
  region: number; // 지역요인
  etc: number; // 그 밖의 요인
  individualFactors: number[]; // 개별요인 세부 비교(가로·접근·환경·획지·행정·기타)
  area: number; // 대상 토지 면적
  roundUnit: RoundUnit;
  roundTotal: RoundTotal;
}

export interface LandResult {
  individual: number; // 개별요인(곱)
  raw: number; // 산출 단가
  unit: number; // 결정 단가
  total: number; // 감정평가액
}

export function calcLand(input: LandInput): LandResult {
  const individual = input.individualFactors.reduce((p, c) => p * c, 1);
  const raw = input.pub * input.time * input.region * individual * input.etc;

  let unit = raw;
  if (input.roundUnit === 's2') unit = sig(raw, 2);
  else if (input.roundUnit === 's3') unit = sig(raw, 3);
  else if (input.roundUnit === 'k') unit = Math.round(raw / 1000) * 1000;

  let total = unit * input.area;
  if (input.roundTotal === 'k') total = Math.floor(total / 1000) * 1000;
  else if (input.roundTotal === 'm') total = Math.floor(total / 10000) * 10000;

  return { individual, raw, unit, total };
}
