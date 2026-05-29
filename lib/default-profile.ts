import { getHostname } from "@/lib/favicon";
import { ownerUsername } from "@/lib/owner";
import type { PublicProfileBundle } from "@/lib/types";

const fallbackLinks = [
  {
    id: "github",
    title: "GitHub",
    url: "https://github.com/yoocheolmin",
    description: "코드와 프로젝트 작업 기록",
  },
  {
    id: "blog",
    title: "Technical Blog",
    url: "https://nextjs.org/blog",
    description: "제품 개발과 웹 기술에 대한 기록",
  },
  {
    id: "resume",
    title: "Resume",
    url: "https://www.figma.com",
    description: "프로젝트 중심으로 정리한 이력서",
  },
];

export function getDefaultPublicProfileBundle(
  username = ownerUsername,
): PublicProfileBundle {
  return {
    profile: {
      uid: "default-owner",
      username,
      displayName: "유철민",
      role: "Frontend Engineer",
      bio: "제품의 문제를 구조화하고, 빠르게 검증 가능한 웹 경험으로 옮기는 개발자입니다. Next.js, Firebase, UI 시스템 설계에 관심이 많습니다.",
      photoURL: "https://avatars.githubusercontent.com/u/9919?v=4",
      isPublic: true,
      location: "Seoul, KR",
      publicUrl: username === ownerUsername ? "/" : `/${username}`,
    },
    skills: [
      "Next.js",
      "React",
      "TypeScript",
      "Firebase",
      "Firestore",
      "Design System",
      "Accessibility",
      "Vercel",
    ],
    links: fallbackLinks.map((link, index) => ({
      ...link,
      isActive: true,
      sortOrder: index + 1,
      urlHostname: getHostname(link.url),
      clickCount: 0,
    })),
    projects: [
      {
        id: "mylink",
        title: "MyLink",
        summary: "개발자 프로필과 프로젝트 포트폴리오를 한 페이지로 정리하는 프로필 허브",
        description:
          "Google 로그인, 프로젝트 큐레이션, 링크 관리를 중심으로 설계한 개인 프로필 서비스입니다.",
        techStack: ["Next.js", "Firebase", "Firestore"],
        githubUrl: "https://github.com/yoocheolmin",
        demoUrl: "",
        isActive: true,
        isFeatured: true,
        sortOrder: 1,
        clickCount: 0,
        githubFullName: "yoocheolmin/mylink",
        githubLanguage: "TypeScript",
        githubStars: 0,
        githubForks: 0,
        githubTopics: ["profile", "nextjs", "firebase"],
      },
    ],
    activities: [
      {
        id: "web-study",
        title: "Web Product Study",
        role: "Organizer",
        period: "2025.03 - 현재",
        description:
          "Next.js, Firebase, UI 시스템을 중심으로 제품 개발 흐름을 실험하고 정리합니다.",
        url: "",
        isActive: true,
        sortOrder: 1,
      },
    ],
  };
}
