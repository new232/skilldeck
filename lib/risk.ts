import type { Lang } from "./i18n";

/** scripts/skill_scan.py의 검사 코드 → 쉬운 말 */
export const RISK_FLAGS: Record<string, { ko: string; en: string }> = {
  "pipe-to-shell": { ko: "인터넷에서 받은 스크립트를 바로 실행해요", en: "Runs a script downloaded from the internet right away" },
  "decode-and-run": { ko: "숨겨진(인코딩된) 명령을 풀어서 실행해요", en: "Decodes and runs hidden (encoded) commands" },
  "delete-home-or-root": { ko: "홈 폴더나 시스템 전체를 지울 수 있는 명령이 있어요", en: "Has a command that can delete your home folder or whole system" },
  sudo: { ko: "관리자 권한(sudo)으로 명령을 실행해요", en: "Runs commands with admin rights (sudo)" },
  "secrets-access": { ko: "SSH 키나 클라우드 인증 정보 파일을 읽어요", en: "Reads SSH keys or cloud credential files" },
  "env-exfil": { ko: "환경변수(비밀 키 포함 가능)를 외부로 보낼 수 있어요", en: "May send environment variables (which can hold secrets) elsewhere" },
  "skip-permissions": { ko: "에이전트의 권한 확인을 끄는 옵션을 써요", en: "Turns off the agent's permission checks" },
  "global-install": { ko: "프로그램을 컴퓨터 전체에 설치해요 (npm -g, pip, brew 등)", en: "Installs programs system-wide (npm -g, pip, brew and so on)" },
  network: { ko: "외부 인터넷 주소에 접속해요", en: "Connects to outside web addresses" },
  "force-push": { ko: "git 기록을 강제로 덮어쓰는 명령이 있어요", en: "Can force-overwrite git history" },
  "api-key": { ko: "API 키나 토큰이 필요해요 (유료 서비스일 수 있어요)", en: "Needs an API key or token (may be a paid service)" },
  "runs-scripts": { ko: "함께 들어 있는 스크립트를 실행해요", en: "Runs scripts bundled with the skill" },
};

export function riskLabel(level: string | undefined, lang: Lang): string | null {
  if (level === "high") return lang === "ko" ? "주의 필요" : "Caution";
  if (level === "medium") return lang === "ko" ? "설치 전 확인" : "Check first";
  return null;
}

export function flagText(code: string, lang: Lang): string {
  return RISK_FLAGS[code]?.[lang] ?? code;
}
