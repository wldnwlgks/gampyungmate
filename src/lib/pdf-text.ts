// PDF 글자 레이어를 브라우저 안에서만 뽑는다(pdf.js). 서버로 보내지 않는다(CLAUDE.md 2절 1번).
// 스캔본처럼 글자 레이어가 없는 PDF는 빈 문자열에 가까운 결과가 나온다 — 그 경우를 호출한 쪽에서
// 안내하고, OCR이나 직접 붙여넣기로 넘어가게 한다(CLAUDE.md 2절 4번: AI 없이 먼저).

import { getPdfJs } from './lazy-libs';

export async function extractPdfText(blob: Blob): Promise<string> {
  const ok = await getPdfJs();
  if (!ok) throw new Error('PDF 도구를 불러오지 못했습니다. 인터넷 연결을 확인하세요.');
  const pdfjsLib = (window as any).pdfjsLib;
  const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), disableWorker: true }).promise;
  const pages: string[] = [];
  const n = Math.min(doc.numPages, 30);
  for (let i = 1; i <= n; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let lastY: number | null = null;
    let line: string[] = [];
    for (const item of content.items as any[]) {
      const y = item.transform?.[5] ?? 0;
      if (lastY !== null && Math.abs(y - lastY) > 2) {
        lines.push(line.join(' '));
        line = [];
      }
      line.push(item.str);
      lastY = y;
    }
    if (line.length) lines.push(line.join(' '));
    pages.push(lines.join('\n'));
  }
  return pages.join('\n\n');
}
