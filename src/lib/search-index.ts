import { ROUTES } from '../routes';

export interface SearchItem {
  title: string;
  href: string; // ROUTES 내부 경로이거나 외부 URL
  desc: string;
  keywords: string;
  external?: boolean;
}

export const SITE_LINKS: [name: string, url: string, desc: string][] = [
  ['인터넷등기소', 'https://www.iros.go.kr', '등기사항증명서 열람·발급'],
  ['정부24', 'https://www.gov.kr', '토지·건축물대장, 지적도'],
  ['세움터', 'https://www.eais.go.kr', '건축물대장, 건축 인허가'],
  ['토지이음', 'https://www.eum.go.kr', '토지이용계획, 규제 정보'],
  ['일사편리', 'https://kras.go.kr', '부동산종합공부 열람'],
  ['부동산 공시가격 알리미', 'https://www.realtyprice.kr', '공시지가, 주택가격'],
  ['한국부동산원 R-ONE', 'https://www.r-one.co.kr', '지가변동률, 임대동향 통계'],
  ['국토교통부 실거래가', 'https://rt.molit.go.kr', '실거래가 조회'],
  ['브이월드', 'https://www.vworld.kr', '지도, 항공사진, 지적'],
  ['법원경매정보', 'https://www.courtauction.go.kr', '경매 사건 조회'],
  ['홈택스', 'https://www.hometax.go.kr', '전자세금계산서 발행·조회'],
  ['국가법령정보센터', 'https://www.law.go.kr', '법령·행정규칙 원문'],
  ['한국감정평가사협회', 'https://www.kapanet.or.kr', '협회 공지, 실무기준'],
];

export const DOCS_WHERE: [name: string, where: string, memo: string][] = [
  ['등기사항전부증명서', '인터넷등기소', '열람용과 발급용 구분'],
  ['토지대장·임야대장', '정부24', '무료 열람·발급'],
  ['건축물대장', '정부24, 세움터', '총괄표제부·일반·전유부 확인'],
  ['토지이용계획확인서', '토지이음', '용도지역·지구, 행위제한 확인'],
  ['지적도·임야도', '정부24, 일사편리', '경계·인접 필지 확인'],
  ['개별공시지가·표준지공시지가', '부동산 공시가격 알리미', '연도별 이력 조회'],
  ['공동주택·개별주택가격', '부동산 공시가격 알리미', ''],
  ['지가변동률', '한국부동산원 R-ONE', '시·군·구, 용도지역별 월간'],
  ['실거래가', '국토교통부 실거래가 공개시스템', '아파트·토지·상업용 등'],
  ['경매 물건·감정가', '법원경매정보', '사건번호로 조회'],
  ['법령·고시 원문', '국가법령정보센터', '감정평가 관련 법령, 보수기준 고시'],
];

export const SEARCH_INDEX: SearchItem[] = [
  { title: '업무 흐름', href: ROUTES.home, desc: '의뢰부터 수금까지 단계별 담당과 도구', keywords: '처음 시작 단계 순서 흐름 가이드' },
  { title: '진행·수금 관리표', href: ROUTES.tracker, desc: '건별 단계, 납기, 계산서, 입금 관리', keywords: '관리 대장 진행 납기 수금 미수금 입금 D-day 일정 접수 대장' },
  { title: '수수료 견적', href: ROUTES.fee, desc: '평가액 구간별 요율, 실비, 부가세', keywords: '수수료 보수 요율 견적 실비 여비 출장비 부가세 할증 할인' },
  { title: '세금계산서 발행 정보', href: ROUTES.invoice, desc: '사업자번호 확인, 공급가액·세액, 발급 기한', keywords: '세금계산서 계산서 부가세 부가가치세 공급가액 세액 사업자등록번호 홈택스 발행 역산 합계' },
  { title: '서류 발급처·자주 쓰는 사이트', href: ROUTES.docs, desc: '등기부, 대장, 토지이용계획, 실거래가 사이트', keywords: '사이트 링크 등기부 등기부등본 등기사항 대장 건축물대장 토지대장 토지이용계획 지적도 실거래가 공시지가 R-ONE 경매 홈택스 법령' },
  { title: '면적·단가 환산', href: ROUTES.area, desc: '평, ㎡, ha, 단보, 정보, 평당 가격', keywords: '평 제곱미터 ㎡ 헥타르 단보 정보 평당 3.3 면적 변환 환산 단가' },
  { title: '건폐율·용적률·연면적', href: ROUTES.ratio, desc: '층별 면적으로 연면적과 비율 계산', keywords: '건폐율 용적률 연면적 건축면적 대지면적 층별 지하' },
  { title: '시점수정 (지가변동률)', href: ROUTES.time, desc: '월별 변동률 일할 누적', keywords: '시점수정 지가변동률 변동률 누적 일할 시점' },
  { title: '공시지가기준법', href: ROUTES.land, desc: '비교표준지 × 보정치로 단가·가액', keywords: '공시지가 표준지 지역요인 개별요인 그밖의요인 단가 끝수' },
  { title: '거래사례비교법·시산가액 조정', href: ROUTES.sales, desc: '사례 3건 보정, 공시지가기준법과 가중 조정', keywords: '거래사례 비교 비준 사정보정 시산가액 조정 가중치 합리성' },
  { title: '원가법 (감가수정)', href: ROUTES.cost, desc: '정액법·정률법 적산가액', keywords: '원가법 감가 감가수정 재조달원가 내용연수 정액법 정률법 적산 건물' },
  { title: '수익환원법', href: ROUTES.income, desc: '보증금·임대료로 순수익과 수익가액', keywords: '수익 환원율 임대료 보증금 NOI 순수익 공실 운영경비 수익가액' },
  { title: '평가서 작성 도우미', href: ROUTES.report, desc: '금액 한글 표기, 개요 문구, 기재사항·발송 전 점검', keywords: '평가서 보고서 금액 한글 표지 개요 문구 기재사항 점검 체크' },
  { title: '사진대지', href: ROUTES.photos, desc: '현장 사진 분류·설명, A4 배치, PDF 저장', keywords: '사진 사진대지 사진용지 현장사진 촬영 카메라 이미지 PDF 위치도 지적도 전경 내부' },
  { title: '감정평가명세표', href: ROUTES.sheet, desc: '물건별 면적·단가·금액과 합계', keywords: '명세표 평가명세표 목록 면적 공부 사정 단가 금액 합계 CSV 엑셀' },
  { title: '건 정보·첨부·내 양식', href: ROUTES.case, desc: '붙여넣기로 정보 추출, 첨부 서류 모으기, 사무소 양식 자동 채우기', keywords: '건 정보 사건 붙여넣기 추출 자동 채우기 첨부 서류 자료함 압축 zip 내 양식 템플릿 워드 docx 엑셀 xlsx 한글 hwpx 필드 의뢰 메일 등기부 PDF' },
  { title: '탁상감정·담보검토', href: ROUTES.desk, desc: 'LTV, 방공제(최우선변제금), 선순위로 대출 가능 금액', keywords: '탁상 탁상감정 사전 담보 LTV 담보인정비율 방공제 최우선변제금 소액임차 선순위 근저당 대출 가능 금액' },
  { title: '내 문구집', href: ROUTES.phrases, desc: '자주 쓰는 문구 저장·태그·검색, {{필드}} 자동 치환', keywords: '문구집 문구 평가의견 기타의견 태그 검색 치환 복사 자주 쓰는' },
  { title: '소개·이용 안내·백업', href: ROUTES.about, desc: '자료 저장 방식, 백업 파일 저장·불러오기, 근거와 한계', keywords: '소개 문의 백업 복원 불러오기 저장 개인정보 면책 안내 출처 근거 지우기 이사 다른 컴퓨터' },
  { title: '개인정보처리방침', href: ROUTES.privacy, desc: '어떤 정보를 어떻게 다루는지', keywords: '개인정보 처리방침 프라이버시' },
  { title: '이용약관', href: ROUTES.terms, desc: '서비스 이용 조건(법률 검토 전 초안)', keywords: '이용약관 약관 면책' },
  { title: '정보체계 등록·보존기한', href: ROUTES.tracker, desc: '발급일부터 40일 등록, 원본 5년·관련 서류 2년 보존', keywords: '정보체계 등록 40일 보존 보관 5년 2년 발급일' },
  { title: '금액 한글 표기', href: ROUTES.report, desc: '514,800,000 → 금오억일천사백팔십만원정', keywords: '한글 금액 숫자 표기 원정 표지' },
  { title: '참고용 기본 양식·체크리스트', href: ROUTES.forms, desc: '자료요청 목록, 현장조사 체크리스트 등 샘플', keywords: '양식 서식 체크리스트 자료요청 현장조사 임대차 조사표 발송 점검' },
];

SITE_LINKS.forEach(([name, u, desc]) => SEARCH_INDEX.push({ title: '사이트: ' + name, href: u, desc, keywords: name + ' ' + desc, external: true }));
DOCS_WHERE.forEach(([name, where, memo]) => SEARCH_INDEX.push({ title: '서류: ' + name, href: ROUTES.docs, desc: where + '에서 발급·조회', keywords: name + ' ' + where + ' ' + memo }));

export function searchIndex(q: string): SearchItem[] {
  const query = q.trim().toLowerCase();
  if (!query) return [];
  const words = query.split(/\s+/);
  return SEARCH_INDEX
    .map((it) => {
      const hay = (it.title + ' ' + it.desc + ' ' + it.keywords).toLowerCase();
      let score = 0;
      for (const w of words) {
        if (!hay.includes(w)) return null;
        score += it.title.toLowerCase().includes(w) ? 3 : 1;
      }
      return { it, score };
    })
    .filter((x): x is { it: SearchItem; score: number } => x !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map((x) => x.it);
}
