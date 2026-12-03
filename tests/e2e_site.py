"""사이트 전체를 실제 브라우저로 눌러 보는 테스트 (Anthropic webapp-testing 스킬 방식).

사용법:
  pip install playwright==1.49.1 && python -m playwright install chromium
  python tests/e2e_site.py http://localhost:3000        # 개발 서버
  python tests/e2e_site.py http://localhost:3002        # 빌드 결과

게시판 테스트는 Supabase가 연결돼 있을 때만 의미가 있어요 (없으면 "준비 중" 화면을 확인해요).
"""

from __future__ import annotations

import sys
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import Page, sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000").rstrip("/")
results: list[tuple[str, bool, str]] = []


def check(name: str, ok: bool, detail: str = "") -> None:
    results.append((name, ok, detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  ({detail})" if detail and not ok else ""), flush=True)


def qs(page: Page) -> dict[str, list[str]]:
    return parse_qs(urlparse(page.url).query)


def no_overflow(page: Page) -> bool:
    # 휴대폰 흉내 모드에서는 내용이 넘치면 innerWidth도 같이 커지므로, 정한 화면 폭과 비교해요
    width = page.viewport_size["width"] if page.viewport_size else 375
    return page.evaluate(f"document.documentElement.scrollWidth <= {width} + 1")


with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(locale="ko-KR", viewport={"width": 1280, "height": 900})
    ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=BASE)
    page = ctx.new_page()
    errors: list[str] = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" and "favicon" not in m.text else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    # 1. 주요 페이지가 오류 없이 열리는지
    pages = ["/ko/", "/en/", "/ko/bundles/", "/ko/bundles/save-tokens/", "/ko/skills/anthropics--skills--pdf/",
             "/en/skills/juliusbrussee--caveman--caveman/", "/ko/about/", "/ko/terms/", "/ko/privacy/", "/ko/contact/",
             "/ko/requests/", "/ko/requests/new/"]
    for path in pages:
        errors.clear()
        resp = page.goto(BASE + path)
        page.wait_for_load_state("networkidle")
        h1 = page.locator("h1").first
        check(f"열림 {path}", bool(resp and resp.ok) and h1.count() == 1 and not errors, f"status={resp.status if resp else None} errors={errors[:2]}")

    # 2. 첫 화면은 언어별 주소로 보내요
    page.goto(BASE + "/")
    page.wait_for_url("**/ko/**", timeout=5000)
    check("첫 방문 → /ko/ 로 이동", "/ko/" in page.url, page.url)

    # 3. 일상어 검색 + 형태소 분석
    page.goto(BASE + "/ko/")
    page.wait_for_load_state("networkidle")
    page.fill("#q", "토큰 줄여주는 거")
    page.keyboard.press("Enter")
    page.wait_for_function("location.search.includes('q=')")
    page.wait_for_selector(".tile")
    titles = page.locator(".tile-title").all_inner_texts()
    check("검색: 토큰 절약 스킬이 1위", "토큰" in (titles[0] if titles else ""), str(titles[:2]))
    check("검색: '이렇게 이해했어요'에 주제 표시", page.locator(".understood mark", has_text="토큰 절약").count() == 1)
    check("검색: 형태소 핵심어 표시", page.locator(".understood .kw", has_text="토큰").count() >= 1)

    # 4. 주제 필터와 정렬이 주소에 남는지
    page.locator(".topic-row .pill", has_text="토큰 절약").click()
    page.wait_for_function("location.search.includes('topic=')")
    check("주제 필터 → 주소에 topic", "topic" in qs(page))
    page.select_option("#sort", "stars")
    page.wait_for_function("location.search.includes('sort=stars')")
    page.reload()
    page.wait_for_load_state("networkidle")
    check("정렬 → 새로고침해도 유지", page.locator("#sort").input_value() == "stars")

    # 4-0. 무한 스크롤: 더 보기 버튼 없이 바닥에 가면 이어서 붙어요
    page.goto(BASE + "/ko/")
    page.wait_for_load_state("networkidle")
    check("홈: 카드 8개 → 모두 보기 버튼", page.locator(".tiles .tile").count() == 8 and page.locator(".load-more button").count() == 1)
    page.locator(".load-more button").click()
    first = page.locator(".tiles .tile").count()
    page.locator(".scroll-end").scroll_into_view_if_needed()
    page.wait_for_function(f"document.querySelectorAll('.tiles .tile').length > {first}")
    check("무한 스크롤: 바닥에서 더 불러옴", page.locator(".tiles .tile").count() > first and page.locator(".load-more").count() == 0 and page.locator(".bundle-grid").count() == 0, str(first))

    # 4-1. 비핸스식 검색: 입력하면 제안이 펼쳐지고, 최근 검색이 남아요
    page.goto(BASE + "/ko/")
    page.wait_for_load_state("networkidle")
    page.click("#q")
    check("제안: 최근 검색 표시", page.locator(".sbox-recent", has_text="토큰 줄여주는 거").count() >= 1)
    page.fill("#q", "게임")
    page.wait_for_selector(".sbox-list")
    check("제안: 주제·스킬 바로가기", page.locator(".sbox-topic").count() >= 1 and page.locator(".sbox-skill").count() >= 1)
    page.keyboard.press("ArrowDown")
    page.keyboard.press("ArrowDown")
    page.keyboard.press("Enter")
    page.wait_for_function("location.search.includes('topic=')")
    check("제안: 키보드로 주제 고르기", "topic" in qs(page), page.url)

    # 4-2. 필터 패널 + 여러 주제
    page.goto(BASE + "/ko/")
    page.wait_for_load_state("networkidle")
    page.click(".filter-btn")
    page.wait_for_selector("dialog.fpanel[open]")
    page.locator(".fpanel .pill", has_text="게임").click()
    page.locator(".fpanel .pill", has_text="이펙트").click()
    page.wait_for_function("decodeURIComponent(location.search).includes(',')")
    page.locator(".fpanel .fcheck", has_text="스크립트 실행이 없는").click()
    page.wait_for_function("location.search.includes('safe=1')")
    page.locator(".fpanel-foot .btn").click()
    check("필터 패널: 닫히고 개수 배지", page.locator("dialog.fpanel[open]").count() == 0 and page.locator(".filter-count").inner_text() == "3")
    check("필터 패널: 적용된 필터 칩", page.locator(".applied-chip", has_text="확인 표시 없음").count() == 1)
    page.keyboard.press("Escape")

    # 5. 설치 명령 복사
    page.goto(BASE + "/ko/skills/anthropics--skills--pdf/")
    page.wait_for_load_state("networkidle")
    page.locator(".detail-side .copy").click()
    copied = page.evaluate("navigator.clipboard.readText()")
    check("설치 명령 복사", copied.startswith("npx skills add anthropics/skills"), copied)
    check("복사 후 '복사됨' 표시", page.locator(".detail-side .copy").inner_text() == "복사됨")

    # 6. 언어 전환
    page.locator(".lang-switch a", has_text="EN").click()
    page.wait_for_url("**/en/skills/**")
    check("언어 전환 → 같은 스킬의 영어 페이지", "/en/skills/anthropics--skills--pdf/" in page.url, page.url)

    # 7. 키보드: 본문 건너뛰기 링크
    page.goto(BASE + "/ko/")
    page.wait_for_load_state("networkidle")
    page.keyboard.press("Tab")
    focused = page.evaluate("document.activeElement.className")
    check("Tab 첫 칸 = 본문 건너뛰기 링크", "skip-link" in focused, focused)

    # 8. 접근성 기본: 이미지 alt, 버튼 이름
    page.goto(BASE + "/ko/?q=%EA%B2%8C%EC%9E%84")
    page.wait_for_selector(".tile")
    no_alt = page.evaluate("[...document.images].filter(i => !i.hasAttribute('alt')).length")
    unnamed = page.evaluate("[...document.querySelectorAll('button')].filter(b => !(b.innerText.trim() || b.getAttribute('aria-label'))).length")
    check("모든 이미지에 alt", no_alt == 0, f"{no_alt}개")
    check("모든 버튼에 이름", unnamed == 0, f"{unnamed}개")

    # 9. 게시판
    page.goto(BASE + "/ko/requests/")
    page.wait_for_load_state("networkidle")
    board_ready = page.locator(".board-note", has_text="준비").count() == 0
    if board_ready:
        page.wait_for_selector(".quest, .board-empty", timeout=8000)
        page.locator(".seg .pill", has_text="해결됨").click()
        page.wait_for_function("location.search.includes('status=solved')")
        page.wait_for_selector(".quest, .board-empty")
        open_rows = page.locator(".quest-open").count()
        check("게시판 '해결됨' 필터 → 주소에 status, 열린 요청 숨김", open_rows == 0, f"open={open_rows}")
        login = page.locator(".header-actions button", has_text="로그인")
        if login.count():
            login.click()
            dlg = page.locator("dialog.signin")
            check("로그인 창: Google·GitHub 버튼", dlg.locator(".provider").count() == 2)
            page.keyboard.press("Escape")
            check("로그인 창: Esc로 닫힘", not dlg.evaluate("d => d.open"))
        page.goto(BASE + "/ko/requests/new/?q=" + "PDF%20%ED%95%A9%EC%B9%98%EA%B8%B0")
        page.wait_for_selector(".similar li", timeout=8000)
        check("요청 작성: 비슷한 스킬을 먼저 보여줌", "PDF" in page.locator(".similar").inner_text())
    else:
        check("게시판: Supabase 없으면 '준비 중' 안내", True)

    # 10. 휴대폰 화면에서 가로 넘침 없음
    m = browser.new_context(viewport={"width": 375, "height": 812}, is_mobile=True, locale="ko-KR")
    mp = m.new_page()
    for path in ["/ko/", "/ko/requests/", "/ko/skills/anthropics--skills--pdf/", "/en/"]:
        mp.goto(BASE + path)
        mp.wait_for_load_state("networkidle")
        check(f"휴대폰 가로 넘침 없음 {path}", no_overflow(mp))

    browser.close()

failed = [r for r in results if not r[1]]
print(f"\n{len(results) - len(failed)}/{len(results)} 통과")
sys.exit(1 if failed else 0)
