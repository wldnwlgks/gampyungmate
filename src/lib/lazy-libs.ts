// 외부 스크립트(JSZip, pdf.js, jsPDF)는 쓸 때만 불러온다. 실패해도 그 기능만 꺼진다.
const cache: Record<string, Promise<boolean>> = {};

function loadScript(key: string, url: string, check: () => boolean): Promise<boolean> {
  if (check()) return Promise.resolve(true);
  if (key in cache) return cache[key];
  cache[key] = new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = url;
    s.onload = () => resolve(check());
    s.onerror = () => {
      delete cache[key];
      resolve(false);
    };
    document.head.appendChild(s);
  });
  return cache[key];
}

export const getJSZip = () => loadScript('zip', 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', () => !!(window as any).JSZip);
export const getJsPdf = () => loadScript('jspdf', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', () => !!(window as any).jspdf);
export async function getPdfJs(): Promise<boolean> {
  const ok =
    (await loadScript('pdf', 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', () => !!(window as any).pdfjsLib)) &&
    (await loadScript('pdfw', 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js', () => !!(window as any).pdfjsWorker));
  if (ok) (window as any).pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  return ok;
}
