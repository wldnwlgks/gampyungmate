// 법령·고시에 근거한 값은 모두 같은 형식의 근거 줄을 쓴다. (AUDIT D1)
// "근거 · {법령/고시명} · 시행일 {날짜} · 확인 상태: {확인됨/확인 필요}"
export interface LegalBasis {
  basis: string;
  effective?: string | null;
  verified?: string | null;
  note?: string | null;
}

export function formatBasisLine({ basis, effective, verified, note }: LegalBasis): string {
  const parts = [`근거 · ${basis}`, `시행일 ${effective || '확인 필요'}`, `확인 상태: ${verified || '확인 필요(감수 전)'}`];
  let line = parts.join(' · ');
  if (note) line += ' — ' + note;
  return line;
}
