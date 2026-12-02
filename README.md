# 스킬 찾기 · Skill Finder

AI 에이전트 스킬을 쉬운 말(한국어·영어)로 찾는 사이트예요. skills.sh에서 인기 스킬을 모아, 입문자가 읽을 수 있는 한 줄 설명과 주제를 붙여 보여줘요.

## 구조

| 경로 | 내용 |
|---|---|
| `data/skills.json` | 스킬 목록 전체. 사이트는 빌드할 때 이 파일을 읽어요 |
| `lib/search.ts` | 일상어 검색 ("토큰 줄이는 거" → 토큰 절약 주제) |
| `lib/bundles.ts` | 주제별 꾸러미 정의 |
| `lib/i18n.ts` | 한국어·영어 문구 |
| `app/[lang]/` | 페이지: 홈(검색), 스킬 상세, 꾸러미, 선정 기준 |
| `scripts/refresh_catalog.py` | 매주 목록을 다시 모으는 스크립트 |
| `.github/workflows/refresh-skills.yml` | 매주 월요일 오전 9시(한국 시간)에 위 스크립트 실행 |

## 내 컴퓨터에서 보기

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 을 열어요.

## 배포하기 (Vercel 기준)

1. 이 폴더를 GitHub 저장소로 올려요.
2. [vercel.com](https://vercel.com)에서 그 저장소를 가져오면(Import) 설정 없이 배포돼요. 정적 사이트라서 Netlify, Cloudflare Pages, GitHub Pages에도 `npm run build` 후 `out/` 폴더를 올리면 돼요.
3. 자동 갱신을 켜려면 GitHub 저장소의 **Settings → Secrets and variables → Actions**에서:
   - Secret `ANTHROPIC_API_KEY`: Claude API 키
   - (선택) Variable `CLAUDE_MODEL`: 기본값은 `claude-opus-5-5`. 비용을 더 줄이려면 `claude-haiku-5-5`

이후 매주 월요일 Actions가 `data/skills.json`을 갱신해 커밋하고, Vercel이 그 커밋을 보고 사이트를 다시 배포해요. **Actions** 탭의 "스킬 목록 주간 갱신"에서 **Run workflow**로 바로 실행해 볼 수도 있어요.

## 갱신 스크립트

```bash
DRY_RUN=1 python3 scripts/refresh_catalog.py   # Claude 없이 수집 결과만 확인
ANTHROPIC_API_KEY=... python3 scripts/refresh_catalog.py
```

- 기존 스킬은 설치 수만 바꾸고, 다듬어 둔 설명과 주제는 그대로 둬요.
- 새 스킬만 Claude가 한국어·영어 한 줄 설명과 주제를 써요. 은퇴했거나 너무 특수한 스킬은 Claude가 걸러요.
- 수집된 스킬이 100개 미만이면(skills.sh 장애 등) 그 주는 갱신하지 않아요.

## 아직 없는 것

- **인기 검색어 순위**: 검색 기록을 저장할 곳(예: Supabase)이 필요해요.
- **Claude 추천**: 검색 결과를 Claude가 다시 골라주는 기능. 서버 API가 필요하고 검색마다 비용이 들어요.
