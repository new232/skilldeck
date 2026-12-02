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

## 배포하기: Cloudflare Pages (상업적 이용 가능, 무료로 시작)

> Vercel 무료(Hobby) 플랜은 비상업용만 허용돼요. 수익을 낼 계획이면 Cloudflare Pages나 Vercel Pro를 쓰세요. 가입 전에 각 서비스 약관을 확인하세요.

1. `lib/site.ts`에 서비스 이름, 문의 이메일, GitHub 저장소 주소를 채워요.
2. 이 폴더를 GitHub 저장소로 올려요.
3. [Cloudflare 대시보드](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git**에서 저장소를 골라요.
4. 빌드 설정:
   | 항목 | 값 |
   |---|---|
   | Framework preset | Next.js (Static HTML Export) |
   | Build command | `npm run build` |
   | Build output directory | `out` |
   | 환경변수 `NODE_VERSION` | `22` |
5. **Save and Deploy**. 이후 main 브랜치에 커밋이 올라올 때마다 자동으로 다시 배포돼요.
6. 내 도메인은 Pages 프로젝트의 **Custom domains**에서 연결해요.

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

## 아직 없는 것

- 인기 검색어 순위, 요청 게시판 같은 커뮤니티 기능: 계정과 데이터베이스(예: Supabase)가 필요해요.
