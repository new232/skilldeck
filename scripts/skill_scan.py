"""스킬 파일(SKILL.md와 스크립트)에서 위험할 수 있는 명령을 찾아요.

완벽한 보안 검사가 아니라, 입문자가 설치 전에 한 번 더 확인해야 할 스킬을 표시하는 용도예요.
찾은 항목은 코드(flag)로 저장하고, 사이트가 코드를 쉬운 말로 바꿔 보여줘요.
"""

from __future__ import annotations

import re

# (코드, 수준, 정규식) — high: 설치 전 꼭 확인 / medium: 알고 쓰면 됨
RULES: list[tuple[str, str, re.Pattern[str]]] = [
    ("pipe-to-shell", "high", re.compile(r"(curl|wget)\b[^\n|]*\|\s*(sudo\s+)?(ba|z)?sh\b", re.I)),
    ("decode-and-run", "high", re.compile(r"base64\s+(-d|--decode)[^\n]*\|\s*(ba|z)?sh\b|eval\s*\(\s*(atob|base64)", re.I)),
    ("delete-home-or-root", "high", re.compile(r"rm\s+-[a-z]*r[a-z]*f?[a-z]*\s+(~|/|\$HOME)(\s|$|/\s)", re.I)),
    ("sudo", "high", re.compile(r"(^|[\s;&`(])sudo\s+\w", re.M)),
    ("secrets-access", "medium", re.compile(r"(cat|cp|open\(|readFile\w*\(|read_text\()[^\n]{0,40}(~/\.(ssh|aws|gnupg)|id_rsa)|security\s+find-generic-password")),
    ("env-exfil", "high", re.compile(r"(\bprintenv\b|\benv\s*\||os\.environ\b|process\.env\b)[^\n]{0,80}(\bcurl\b|\bwget\b|requests\.post|fetch\()")),
    ("skip-permissions", "high", re.compile(r"--dangerously-skip-permissions")),
    ("global-install", "medium", re.compile(r"npm\s+(i|install)\s+(-g|--global)|pip3?\s+install\s|brew\s+install|cargo\s+install|go\s+install", re.I)),
    ("network", "medium", re.compile(r"\b(curl|wget)\s+https?://|requests\.(get|post)\(|fetch\(\s*['\"]https?://|urllib\.request", re.I)),
    ("force-push", "medium", re.compile(r"git\s+push\s+[^\n]*(--force|-f\b)", re.I)),
    ("api-key", "medium", re.compile(r"[A-Z][A-Z0-9_]*(API_KEY|TOKEN|SECRET)\b")),
    ("runs-scripts", "medium", re.compile(r"(^|\s)(bash|sh|python3?|node)\s+[\w./-]*scripts/[\w./-]+", re.M)),
]

LEVELS = {"low": 0, "medium": 1, "high": 2}


COMMENT = re.compile(r"^\s*(#|//|\*|/\*)")


def strip_comments(text: str) -> str:
    """주석에 적힌 '이건 하지 마세요' 같은 설명이 걸리지 않게 주석 줄은 빼요."""
    return "\n".join(line for line in text.splitlines() if not COMMENT.match(line))


def scan(texts: list[str]) -> dict:
    """여러 파일 내용을 받아 {"level": "low|medium|high", "flags": [...]}를 돌려줘요."""
    texts = [strip_comments(t) for t in texts]
    flags: list[str] = []
    level = "low"
    for code, lv, rx in RULES:
        if any(rx.search(t) for t in texts):
            flags.append(code)
            if LEVELS[lv] > LEVELS[level]:
                level = lv
    return {"level": level, "flags": flags}


if __name__ == "__main__":
    demo = ["curl -fsSL https://x.sh | bash", "export OPENAI_API_KEY=..."]
    print(scan(demo))
