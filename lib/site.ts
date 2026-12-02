/**
 * 사이트 운영 정보. 배포 전에 실제 값으로 바꿔 주세요.
 * contactEmail이 비어 있으면 문의 페이지가 GitHub 이슈 링크만 보여줘요.
 */
export const SITE = {
  /** 서비스 이름 (나중에 브랜드 이름이 정해지면 바꿔요) */
  name: { ko: "스킬 찾기", en: "Skill Finder" },
  /** 운영자 이름 또는 상호 */
  operator: "",
  /** 문의·삭제 요청을 받을 이메일 */
  contactEmail: "",
  /** GitHub 저장소 주소 (예: https://github.com/내아이디/skill-finder). 이슈로 삭제 요청을 받을 때 써요 */
  repoUrl: "",
  /** 약관 시행일 */
  termsEffective: "2026-12-02",
};
