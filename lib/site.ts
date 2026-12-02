/**
 * 사이트 운영 정보. 배포 전에 실제 값으로 바꿔 주세요.
 * contactEmail이 비어 있으면 문의 페이지가 GitHub 이슈 링크만 보여줘요.
 */
export const SITE = {
  /** 서비스 이름 (나중에 브랜드 이름이 정해지면 바꿔요) */
  name: { ko: "스킬 찾기", en: "Skill Finder" },
  /** 배포한 사이트 주소 (예: https://skillfinder.kr). 사이트맵과 공유 미리보기에 써요 */
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://example.com",
  /** 운영자 이름 또는 상호 */
  operator: "",
  /** 개인정보 보호책임자 (이름 또는 직책, 연락처). 한국 개인정보보호법상 처리방침에 적어야 해요 */
  privacyOfficer: "",
  /** 문의·삭제 요청을 받을 이메일 */
  contactEmail: "",
  /** GitHub 저장소 주소 (예: https://github.com/내아이디/skill-finder). 이슈로 삭제 요청을 받을 때 써요 */
  repoUrl: "",
  /** 약관 시행일 */
  termsEffective: "2026-12-02",
};
