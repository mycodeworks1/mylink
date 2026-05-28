import { getHostname } from "./favicon";
import type {
  Activity,
  Link,
  PublicProfile,
  Project,
  RawLink,
} from "./types";

const rawLinks: RawLink[] = [
  {
    id: "github",
    title: "GitHub",
    url: "https://github.com/vercel/next.js",
    description: "오픈소스 코드와 실험적인 Next.js 예제를 모아둔 저장소",
    isActive: true,
  },
  {
    id: "blog",
    title: "Technical Blog",
    url: "https://nextjs.org/blog",
    description: "제품 개발 과정에서 배운 설계와 성능 개선 기록",
    isActive: true,
  },
  {
    id: "resume",
    title: "Resume",
    url: "https://www.figma.com",
    description: "프로젝트 중심으로 정리한 최신 이력서",
    isActive: true,
  },
];

export const publicProfile: PublicProfile = {
  uid: "demo-uid",
  username: "yoocheolmin",
  displayName: "유철민",
  role: "Frontend Engineer",
  bio: "제품의 문제를 구조화하고, 빠르게 검증 가능한 웹 경험으로 옮기는 개발자입니다. Next.js, Firebase, UI 시스템 설계에 관심이 많습니다.",
  photoURL: "https://avatars.githubusercontent.com/u/9919?v=4",
  isPublic: true,
  location: "Seoul, KR",
  publicUrl: "/yoocheolmin",
};

export const skills: string[] = [
  "Next.js",
  "React",
  "TypeScript",
  "Firebase",
  "Firestore",
  "Design System",
  "Accessibility",
  "Vercel",
];

export const projects: Project[] = [
  {
    id: "mylink",
    source: "github",
    githubFullName: "yoocheolmin/mylink",
    githubUrl: "https://github.com/vercel/next.js",
    githubLanguage: "TypeScript",
    githubStars: 128,
    githubForks: 12,
    githubTopics: ["profile", "nextjs", "firebase"],
    title: "MyLink",
    summary: "개발자 프로필과 프로젝트 포트폴리오를 한 페이지로 정리하는 프로필 허브",
    description:
      "Google 로그인, GitHub 공개 repository 큐레이션, 링크 클릭 집계를 중심으로 설계한 개인 프로필 서비스입니다.",
    techStack: ["Next.js", "Firebase", "Firestore"],
    demoUrl: "https://vercel.com",
    isActive: true,
    isFeatured: true,
  },
  {
    id: "dashboard-kit",
    source: "github",
    githubFullName: "yoocheolmin/dashboard-kit",
    githubUrl: "https://github.com/shadcn-ui/ui",
    githubLanguage: "TypeScript",
    githubStars: 84,
    githubForks: 8,
    githubTopics: ["dashboard", "ui", "charts"],
    title: "Dashboard Kit",
    summary: "운영성 지표를 빠르게 훑을 수 있는 내부 도구 UI 패턴 모음",
    description:
      "반복 관리 화면에 필요한 테이블, 필터, 상태 배지, 빈 상태 패턴을 컴포넌트 단위로 정리했습니다.",
    techStack: ["React", "CSS Modules", "Charts"],
    demoUrl: "",
    isActive: true,
    isFeatured: false,
  },
];

export const activities: Activity[] = [
  {
    id: "oss",
    title: "Open Source Sprint",
    role: "Frontend Maintainer",
    period: "2025.03 - 현재",
    description: "문서 사이트의 접근성 개선과 컴포넌트 예제 정리를 담당했습니다.",
    url: "https://github.com",
    isActive: true,
  },
  {
    id: "study",
    title: "Web Performance Study",
    role: "Organizer",
    period: "2024.09 - 2025.02",
    description: "Core Web Vitals, 렌더링 병목, 이미지 최적화를 주제로 주간 스터디를 운영했습니다.",
    url: "",
    isActive: true,
  },
];

export const links: Link[] = rawLinks.map((link, index) => ({
  ...link,
  sortOrder: index + 1,
  urlHostname: getHostname(link.url),
}));
