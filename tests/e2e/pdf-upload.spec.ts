import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

// 실제 화면 흐름: PDF 업로드 → 이 브라우저 안에서 글자 레이어 추출 → 텍스트 칸 채움.
// 테스트용 PDF는 jsPDF의 기본 글꼴(한글 글리프 없음)로 만들어 영문 텍스트만 담는다 —
// pdf.js 글자 추출 경로(파일 선택 → getPdfJs → extractPdfText) 자체를 확인하는 것이 목적이고,
// 한글 등기부 문구 판정은 parse-registry-text.test.ts(Vitest)와 paste-analyze-preview-apply
// 스펙(붙여넣기 경로)에서 이미 확인한다.

test('등기부 PDF를 올리면 글자를 읽어 붙여넣기 칸에 채운다', async ({ page }) => {
  await page.goto('desk/');

  const base64: string = await page.evaluate(async () => {
    await new Promise<void>((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('jsPDF load failed'));
      document.head.appendChild(s);
    });
    const jspdf = (window as any).jspdf;
    const doc = new jspdf.jsPDF();
    doc.text('TEST REGISTRY DOCUMENT', 10, 10);
    doc.text('SECTION GAPGU / EULGU SAMPLE TEXT FOR E2E TEST', 10, 20);
    return doc.output('datauristring').split(',')[1];
  });

  const tmpPath = path.join(os.tmpdir(), `gm-e2e-registry-${Date.now()}.pdf`);
  fs.writeFileSync(tmpPath, Buffer.from(base64, 'base64'));

  try {
    await expect(page.locator('#dk-reg-text')).toHaveValue('');
    await page.locator('#dk-reg-file').setInputFiles(tmpPath);
    // pdf.js 로딩 + 글자 추출은 비동기라 값이 채워질 때까지 기다린다.
    await expect(page.locator('#dk-reg-text')).not.toHaveValue('', { timeout: 15000 });
    const text = await page.locator('#dk-reg-text').inputValue();
    expect(text).toContain('TEST REGISTRY DOCUMENT');
  } finally {
    fs.unlinkSync(tmpPath);
  }
});
