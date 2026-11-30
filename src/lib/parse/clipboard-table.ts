// 엑셀·한글·웹 표를 복사했을 때 클립보드에 들어오는 두 형식(탭 구분 텍스트, HTML 표)을
// 모두 처리한다. (AUDIT B1·B3) DOMParser 없이 정규식으로 처리해 Node(Vitest)에서도 테스트할 수 있다.

function decodeHtmlEntities(s: string): string {
  return s
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_m, d) => String.fromCodePoint(+d));
}

function stripTags(s: string): string {
  return decodeHtmlEntities(s.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
}

function parseHtmlTable(html: string): string[][] {
  const tableMatch = /<table[\s\S]*?<\/table>/i.exec(html);
  const tableHtml = tableMatch ? tableMatch[0] : html;
  const rowMatches = tableHtml.match(/<tr[\s\S]*?<\/tr>/gi) || [];
  return rowMatches.map((rowHtml) => {
    const cellMatches = rowHtml.match(/<t[dh][\s\S]*?<\/t[dh]>/gi) || [];
    return cellMatches.map((cellHtml) => stripTags(cellHtml));
  });
}

function parseTsvText(text: string): string[][] {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .map((line) => line.split('\t').map((c) => c.trim()));
}

// html이 표를 담고 있으면 HTML을 우선 쓰고, 아니면 탭 구분 텍스트로 처리한다.
export function parseClipboardTable(text: string, html?: string | null): string[][] {
  if (html && /<table/i.test(html)) return parseHtmlTable(html);
  return parseTsvText(text || '');
}

// 헤더 행에서 키워드로 열 번호를 찾는다. 열 이름 순서가 바뀌어도 동작한다.
export function findColumn(header: string[], keywords: string[]): number {
  for (let i = 0; i < header.length; i++) {
    const cell = header[i].toLowerCase();
    if (keywords.some((k) => cell.includes(k.toLowerCase()))) return i;
  }
  return -1;
}
