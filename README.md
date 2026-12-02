# 스킬 찾기 · Skill Finder

AI 에이전트 스킬을 쉬운 말(한국어·영어)로 찾는 사이트예요. skills.sh와 GitHub에서 인기 스킬을 모아, 입문자가 읽을 수 있는 한 줄 설명, 주제, 설치 전 확인 표시를 붙여 보여줘요.

## 구조

| 경로 | 내용 |
|---|---|
| `data/skills.json` | 스킬 목록 전체. 사이트는 빌드할 때 이 파일을 읽어요 |
| `lib/site.ts` | **운영 정보 (이름, 문의 이메일, 저장소 주소). 배포 전에 꼭 채워요** |
| `lib/search.ts` | 일상어 검색 ("토큰 줄이는 거" → 토큰 절약 주제) |
| `lib/bundles.ts` | 주제별 꾸러미 정의 |
| `lib/i18n.ts` | 한국어·영어 문구 |
| `app/[lang]/` | 페이지: 홈, 스킬 상세, 꾸러미, 선정 기준, 이용약관, 문의·삭제 요청 |
| `scripts/refresh_catalog.py` | 매주 목록을 다시 모으는 스크립트 |
| `scripts/skill_scan.py` | 스킬 파일에서 위험할 수 있는 명령을 찾는 검사 |
| `.github/workflows/refresh-skills.yml` | 매주 월요일 오전 9시(한국 시간)에 위 스크립트 실행 |
| `public/_headers` | Cloudflare Pages 보안·캐시 헤더 |

## 내 컴퓨터에서 보기

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 을 열어요.

## 배포하기 (처음 한 번, 약 30분)

> Vercel 무료(Hobby) 플랜은 비상업용만 허용돼요. 수익을 낼 계획이면 Cloudflare Pages나 Vercel Pro를 쓰세요. 가입 전에 각 서비스 약관을 확인하세요.

### 1. 운영 정보 채우기

`lib/site.ts`에 서비스 이름, 문의 이메일, GitHub 저장소 주소, 개인정보 보호책임자를 채워요. 비어 있으면 문의·개인정보 페이지에 "준비 중" 문구가 나가요.

### 2. Supabase (요청 게시판용 데이터베이스와 로그인)

1. [supabase.com](https://supabase.com)에서 새 프로젝트를 만들어요. 지역은 Northeast Asia (Seoul)을 추천해요.
2. 데이터베이스 만들기: **SQL Editor**에서 `supabase/migrations/` 폴더의 SQL 파일을 **이름 순서대로** 붙여 넣고 실행해요. (또는 `npx supabase link` 후 `npx supabase db push`)
3. 로그인 켜기 (Google + GitHub)

   GitHub 로그인 켜기:
   - GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**
   - Homepage URL: 내 사이트 주소, Authorization callback URL: `https://<프로젝트ID>.supabase.co/auth/v1/callback`
   - 만든 Client ID와 Client secret을 Supabase **Authentication → Sign In / Providers → GitHub**에 넣고 켜요.
   Google 로그인 켜기:
   - [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services → OAuth consent screen**에서 앱 이름, 지원 이메일, 개인정보처리방침 주소(`https://내도메인/ko/privacy/`)를 넣고 **게시(Publish)** 해요.
   - **Credentials → Create credentials → OAuth client ID → Web application**
   - Authorized redirect URI: `https://<프로젝트ID>.supabase.co/auth/v1/callback`
   - 만든 Client ID와 Client secret을 Supabase **Authentication → Sign In / Providers → Google**에 넣고 켜요.
4. Supabase **Authentication → URL Configuration**에서 Site URL을 내 사이트 주소로, Redirect URLs에 `https://내도메인/**`를 넣어요.
5. **Project Settings → API**에서 Project URL과 `anon` public 키를 복사해 둬요. (`service_role` 키는 절대 사이트에 넣지 마세요)
6. 운영자 지정: 내 계정으로 사이트에 한 번 로그인한 뒤, SQL Editor에서 (로그인한 이메일로 찾아요)
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = '내이메일@example.com';
   ```
   운영자는 숨김 처리(`update public.requests set hidden = true where id = ...`)와 신고 목록(`select * from public.reports`)을 볼 수 있어요.

### 3. Cloudflare Pages

1. 이 폴더를 GitHub 저장소로 올려요.
2. [Cloudflare 대시보드](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git**에서 저장소를 골라요.
3. 빌드 설정:
   | 항목 | 값 |
   |---|---|
   | Framework preset | Next.js (Static HTML Export) |
   | Build command | `npm run build` |
   | Build output directory | `out` |
4. 환경변수 (Settings → Environment variables, Production):
   | 이름 | 값 |
   |---|---|
   | `NODE_VERSION` | `22` |
   | `NEXT_PUBLIC_SITE_URL` | `https://내도메인` |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon 키 |

   `NEXT_PUBLIC_DEV_EMAIL_LOGIN`은 **넣지 마세요** (로컬 테스트 전용).
5. **Save and Deploy**. 이후 main에 커밋이 올라올 때마다 자동으로 다시 배포돼요.
6. 내 도메인은 Pages 프로젝트의 **Custom domains**에서 연결해요.

## 내 컴퓨터에서 게시판까지 테스트하기

Docker가 켜져 있으면:

```bash
npx supabase start
```

`npx supabase status`에 나오는 API URL과 anon key로 `.env.local`을 만들어요 (git에 올라가지 않아요).

```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_DEV_EMAIL_LOGIN=1
```

로컬에서는 GitHub 대신 이메일 링크로 로그인하고, 메일은 http://127.0.0.1:54324 에서 확인해요.

## 매주 자동 갱신 켜기

GitHub 저장소의 **Settings → Secrets and variables → Actions**에서:

- Secret `ANTHROPIC_API_KEY`: Claude API 키 (새 스킬 설명 쓰기에 필요)
- (선택) Variable `CLAUDE_MODEL`: 기본값 `claude-opus-5-5`. 비용을 줄이려면 `claude-haiku-5-5`

매주 월요일 Actions가 `data/skills.json`을 갱신해 커밋하고, Cloudflare Pages가 그 커밋을 보고 다시 배포해요. **Actions** 탭의 "스킬 목록 주간 갱신"에서 **Run workflow**로 바로 실행해 볼 수도 있어요.

### 갱신 스크립트가 하는 일

1. **skills.sh**에서 주제별로 검색해 설치 수 상위 스킬을 골라요 (요청 사이 3초 대기, [skills.sh 약관](https://skills.sh/terms)에 맞춰 결과는 저장해서 씀).
2. **GitHub**에서 별이 많은 스킬 저장소를 직접 찾아, skills.sh에 아직 없는 스킬을 최대 20개 더해요. skills.sh가 멈추면 기존 목록을 유지하고 GitHub로만 보충해요.
3. 각 스킬의 SKILL.md와 스크립트를 읽어 **별 수**와 **보안 검사 결과**를 붙여요.
4. 새 스킬만 Claude가 한국어·영어 한 줄 설명과 주제를 써요. 기존 스킬의 설명은 그대로 둬요.

```bash
DRY_RUN=1 GITHUB_TOKEN=$(gh auth token) python3 scripts/refresh_catalog.py      # Claude 없이 결과만 미리 보기
ENRICH_ONLY=1 GITHUB_TOKEN=$(gh auth token) python3 scripts/refresh_catalog.py  # 별 수·보안 검사만 다시
ANTHROPIC_API_KEY=... GITHUB_TOKEN=$(gh auth token) python3 scripts/refresh_catalog.py
```

### 보안 검사 표시

| 수준 | 사이트 표시 | 예 |
|---|---|---|
| high | 주의 필요 | 인터넷에서 받은 스크립트를 바로 실행, sudo, 홈 폴더 삭제, 환경변수를 외부로 전송 |
| medium | 설치 전 확인 | API 키 필요, 전역 설치, 외부 네트워크 호출, 스크립트 실행 |

자동 패턴 검사라서 놓치거나 잘못 표시할 수 있어요. 사이트 이용약관에 이 한계를 적어 두었어요.

## 테스트

실제 브라우저로 사이트 전체를 눌러 보는 테스트예요 (Anthropic `webapp-testing` 스킬 방식). 페이지 열림, 검색과 형태소 분석, 필터·정렬 주소 유지, 복사, 언어 전환, 키보드 접근, 게시판, 휴대폰 화면 넘침까지 32가지를 확인해요.

```bash
pip install playwright==1.49.1 && python -m playwright install chromium
python tests/e2e_site.py http://localhost:3000
```

UI 점검은 Vercel `web-design-guidelines` 스킬 규칙(접근성, 포커스, 폼, 애니메이션, 다크 모드 등)으로 했어요.

## 검색 방식

`lib/korean.ts`의 가벼운 한국어 형태소 분석기가 조사와 어미를 떼서 줄기를 남기고(“요약해주는” → “요약”), 두 글자 조각으로 붙여 쓴 말도 이어요. `lib/search.ts`는 줄기 일치(희귀한 말일수록 높은 점수, BM25 방식), 주제 사전, 모델 이름을 합쳐 순위를 매겨요.

## 아직 없는 것

- 운영자 화면 (지금은 Supabase 대시보드에서 숨김·신고 확인)
- 알림 (내 요청에 답이 달리면 알려주기), 제작자 프로필: 게시판 2단계
