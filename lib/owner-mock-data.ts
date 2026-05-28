import { activities, links, projects, publicProfile, skills } from "./mock-data";
import type { GithubCandidate, OwnerAccount, OwnerStats } from "./types";

export const ownerAccount: OwnerAccount = {
  uid: "demo-uid",
  email: "owner@example.com",
  provider: "google",
  username: publicProfile.username,
  displayName: publicProfile.displayName,
  photoURL: publicProfile.photoURL,
  isOnboarded: true,
  publicUrl: publicProfile.publicUrl,
};

export const githubCandidates: GithubCandidate[] = [
  {
    id: "repo-1",
    fullName: "yoocheolmin/mylink",
    description: "Developer profile hub built with Next.js and Firebase",
    language: "TypeScript",
    stars: 128,
    topics: ["nextjs", "firebase", "profile"],
    status: "추가됨",
  },
  {
    id: "repo-2",
    fullName: "yoocheolmin/form-lab",
    description: "Form validation and onboarding flow experiments",
    language: "TypeScript",
    stars: 42,
    topics: ["forms", "ux"],
    status: "선택 가능",
  },
];

export const ownerStats: OwnerStats = {
  profileComplete: 86,
  skills: skills.length,
  projects: projects.length,
  links: links.length,
  activities: activities.length,
};
