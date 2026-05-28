export interface PublicProfile {
  uid: string;
  username: string;
  displayName: string;
  role: string;
  bio: string;
  photoURL: string;
  isPublic: boolean;
  location: string;
  publicUrl: string;
}

export interface OwnerAccount {
  uid: string;
  email: string;
  provider: "google";
  username: string;
  displayName: string;
  photoURL: string;
  isOnboarded: boolean;
  publicUrl: string;
}

export interface Skill {
  label: string;
}

export interface RawLink {
  id: string;
  title: string;
  url: string;
  description: string;
  isActive: boolean;
}

export interface Link extends RawLink {
  sortOrder: number;
  urlHostname: string;
}

export interface Project {
  id: string;
  source: string;
  githubFullName: string;
  githubUrl: string;
  githubLanguage: string;
  githubStars: number;
  githubForks: number;
  githubTopics: string[];
  title: string;
  summary: string;
  description: string;
  techStack: string[];
  demoUrl: string;
  isActive: boolean;
  isFeatured: boolean;
}

export interface Activity {
  id: string;
  title: string;
  role: string;
  period: string;
  description: string;
  url: string;
  isActive: boolean;
}

export interface GithubCandidate {
  id: string;
  fullName: string;
  description: string;
  language: string;
  stars: number;
  topics: string[];
  status: string;
}

export interface OwnerStats {
  profileComplete: number;
  skills: number;
  projects: number;
  links: number;
  activities: number;
}
