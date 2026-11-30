# KICKOFF_PROMPT.md — Claude Code에 붙여넣을 지시문

사용법: 저장소에 이 묶음(CLAUDE.md, docs/, prototype/)을 올린 뒤 Claude Code를 열고, 아래 지시문을 단계마다 하나씩 붙여 넣습니다. 한 번에 하나의 지시문만 주고, 끝나면 결과(PR 링크, 테스트 결과)를 확인한 뒤 다음으로 넘어갑니다.

---

## 지시문 0 — 시작 (처음 한 번)

```
너는 감평메이트 저장소의 개발자야. 감정평가사와 보조 직원이 매일 쓰는 업무 도우미 웹사이트를 만든다.

먼저 다음을 순서대로 끝까지 읽어:
1. CLAUDE.md (규칙. 다른 문서와 충돌하면 이게 우선)
2. docs/PRD.md (기능 명세, 부록 A 기준값)
3. docs/DOMAIN.md (실무 규칙, 확인 상태)
4. docs/AUDIT.md (실무 점검 결과와 우선순위)
5. docs/ROADMAP.md (단계별 할 일)
6. prototype/index.html (현재 동작하는 프로토타입. 수정하지 말고 이전 기준으로만 써)

읽은 뒤 코드를 쓰기 전에 다음을 짧게 보고해:
- 프로토타입의 화면 목록과 각 화면의 핵심 함수 이름
- ROADMAP 0-1을 어떤 순서로, 어떤 파일 구조로 할지 (CLAUDE.md 4절 구조 기준)
- 문서끼리 서로 맞지 않거나 애매한 곳 (있으면 추측하지 말고 질문으로)

보고만 하고 멈춰. 내가 확인하면 시작해.
```

## 지시문 1 — 0-1 뼈대

```
ROADMAP 0-1을 진행해.

- Astro(정적 출력) + TypeScript로 저장소를 만들고, prototype/index.html의 CSS를 src/styles로 옮겨 같은 모양을 유지해.
- 계산·파서 로직(수수료, 면적, 건폐율, 시점수정, 공시지가기준법, 거래사례, 원가법, 수익환원법, 탁상감정, 금액 파서, 한글 금액, 붙여넣기 추출)을 src/lib/ 순수 함수로 옮기고 Vitest 테스트를 붙여. PRD 부록 A 기준값이 전부 통과해야 해.
- 도구별 주소와 제목·설명·OG 태그, sitemap.xml, robots.txt, 404를 만들어.
- localStorage 키 appr.* → gm.* 마이그레이션, 예전 백업 파일 복원을 지원해.
- 이름을 감평메이트로 바꿔.
- GitHub Actions: PR마다 빌드·테스트, main에 머지되면 GitHub Pages 배포.

화면 기능은 프로토타입과 같은 입력에 같은 결과가 나와야 해. 새 기능은 아직 넣지 마.
작은 커밋으로 나누고, 끝나면 PR을 열고 "프로토타입과 달라진 점"을 PR 설명에 적어.
```

## 지시문 2 — 0-2 틀린 결과 고치기

```
docs/AUDIT.md의 A1, A2, A3, D1, D2, C4를 고쳐. 각 항목의 "고칠 방법"과 "완료 기준"을 그대로 따르고, 완료 기준은 테스트로 만들어.

- A1: 최우선변제금 연혁은 docs/DOMAIN.md 2.5절 표를 src/data/priority-repay.json으로 옮기되 verified는 null로 둬. 표에 없는 구간은 비워 두고 화면에 "확인 필요"를 띄워. 숫자를 지어내지 마.
- 법령·고시 값은 CLAUDE.md 2절 6번 형식(basis, effective, source, verified)으로.
- 끝나면 PR 설명에 감정평가사에게 확인받아야 할 값 목록을 체크리스트로 적어.
```

## 지시문 3 — 0-3 시간 절약 핵심

```
docs/AUDIT.md의 B1(명세표 표 붙여넣기), B3(지가변동률 붙여넣기), B4(홈택스 일괄발급 엑셀), B7(내 문구집)을 만들어.

- B1·B3: 엑셀·한글·웹 표를 복사했을 때 클립보드에 들어오는 형식(탭 구분, HTML 표)을 둘 다 처리하고, 적용 전에 미리보기를 보여 줘. tests/fixtures에 실제 붙여넣기 예시를 넣고 파서 테스트를 써.
- B4: 홈택스 전자세금계산서 일괄발급 엑셀 양식의 열 구성은 추측하지 마. 양식 파일을 내가 tests/fixtures/hometax-template.xlsx로 넣어 줄 테니, 없으면 그 단계에서 멈추고 요청해.
- B7: 문구집은 브라우저에만 저장, 태그·검색·{{필드}} 치환·복사. 백업에 포함.
- 그리고 개인정보처리방침·이용약관(무료 서비스판)·소개 페이지와 도구별 안내 글 초안을 만들어. 약관은 "법률 검토 전 초안" 표시.
```

## 지시문 4 — 1-1 회원·AI

```
ROADMAP 1-1을 진행해. Supabase 프로젝트 값은 내가 환경변수로 줄 거야(URL, anon key는 공개 설정 파일, 나머지는 Supabase 비밀값). 비밀값을 코드·커밋·로그에 남기지 마.

- supabase/migrations: PRD 9절의 profiles, entitlements, ai_usage, admin_audit와 RLS. 가입 시 profiles·entitlements(free) 행을 만드는 트리거.
- 로그인(이메일·카카오·구글), 회원 탈퇴.
- Edge Function ai: PRD 7절 순서 그대로. 추출은 claude-haiku-5-5, 구조화 출력 JSON 스키마, stop_reason 확인, 사용량만 기록하고 본문은 저장하지 마. 프롬프트는 prompts/*.md로 분리.
- 브라우저: AI 전송 전 주민번호·전화·계좌 마스킹(테스트 포함), 첫 사용 동의 화면.
- AUDIT B2: 등기부 추출 결과 표 → 탁상감정 선순위 합계·최초 설정일 자동 채움. 텍스트 PDF면 AI 없이 먼저 시도.
- Edge Function admin-grant와 /admin 화면: comp 부여·회수(사유 필수), 사용량 보기, admin_audit 기록.
- 함수 테스트는 Supabase 로컬 환경에서. Anthropic 호출은 테스트에서 가짜 응답으로 대체.
```

## 지시문 5 — 1-2 광고와 검색

```
ROADMAP 1-2를 진행해.
- site.config.json의 adsenseClient, adSlots, adfit 값으로 광고 자리를 채워. 값이 없으면 광고 자리를 만들지 마.
- 등급 확인 후 free·비회원에게만 광고 스크립트를 로드(2.5초 타임아웃). pro·comp는 스크립트를 아예 불러오지 마.
- ads.txt를 설정값으로 생성.
- 광고 자리는 CLAUDE.md 2절 10번 규칙을 지켜. 광고 때문에 화면이 밀리지 않게 최소 높이를 잡아.
- Playwright로 확인: 설정 없음 → 광고 없음, free → 광고 자리 3곳, comp → 광고 없음.
```

## 지시문 6 — 2단계 정기결제 (유료 전환 조건 충족 후)

```
ROADMAP 2단계를 진행해. 토스페이먼츠 테스트 키로 먼저 끝까지 동작시켜.
- 마이그레이션: subscriptions, billing_keys(RLS on, 정책 없음), payments.
- 함수 billing-issue: JWT 확인 → authKey로 빌링키 발급(POST /v1/billing/authorizations/issue, 시크릿 키 Basic 인증) → 첫 달 결제(POST /v1/billing/{billingKey}) → subscriptions·entitlements(pro) 갱신 → payments 기록. orderId는 중복되지 않게.
- 함수 billing-renew: x-cron-secret 확인, 갱신일이 된 구독 결제, 실패 시 past_due로 두고 3일 재시도 후 free, 해지 예약은 기간 끝에 canceled.
- 함수 billing-cancel: cancel_at_period_end = true.
- pg_cron + pg_net으로 매일 오전 3시(한국시간) billing-renew 호출.
- 결제 성공·실패 페이지, 내 계정 화면, 사업자 정보 푸터.
- 결제 금액·플랜은 서버 환경변수가 기준이고, 브라우저가 보낸 금액은 믿지 마.
```

---

## 매번 덧붙이면 좋은 한 줄

```
끝나면: 무엇을 바꿨는지, 테스트 결과(통과/실패 수), 내가 직접 확인해야 할 것, 감정평가사 확인이 필요한 것을 나눠서 짧게 보고해.
```
