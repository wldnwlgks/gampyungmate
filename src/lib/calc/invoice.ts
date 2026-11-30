// 사업자등록번호 체크디짓 검증 (국세청 공개 알고리즘)
export function bizOk(s: unknown): boolean | null {
  const d = String(s).replace(/\D/g, '');
  if (d.length !== 10) return null;
  const w = [1, 3, 7, 1, 3, 7, 1, 3, 5];
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += +d[i] * w[i];
  sum += Math.floor((+d[8] * 5) / 10);
  return (10 - (sum % 10)) % 10 === +d[9];
}

export function bizFmt(s: unknown): string {
  const d = String(s).replace(/\D/g, '').slice(0, 10);
  if (d.length > 5) return d.slice(0, 3) + '-' + d.slice(3, 5) + '-' + d.slice(5);
  if (d.length > 3) return d.slice(0, 3) + '-' + d.slice(3);
  return d;
}

export type InvoiceAmountMode = 'sup' | 'tot'; // 공급가액으로 입력 / 합계로 입력

export interface InvoiceAmounts {
  supply: number;
  vat: number;
  total: number;
}

export function calcInvoiceAmounts(mode: InvoiceAmountMode, amount: number): InvoiceAmounts {
  if (mode === 'sup') {
    const supply = Math.round(amount);
    const vat = Math.floor(supply * 0.1);
    return { supply, vat, total: supply + vat };
  }
  const total = Math.round(amount);
  const supply = Math.round(total / 1.1);
  return { supply, vat: total - supply, total };
}
