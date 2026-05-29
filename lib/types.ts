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

export interface PublicProfileBundle {
  profile: PublicProfile;
  skills: string[];
  links: Link[];
  projects: Project[];
  activities: Activity[];
}

export interface OwnerProfileBundle extends PublicProfileBundle {
  owner: OwnerAccount;
  stats: OwnerStats;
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
  clickCount: number;
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  description: string;
  techStack: string[];
  githubUrl: string;
  demoUrl: string;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder?: number;
  clickCount: number;
  // 수동 입력 모델에서 선택적으로만 채워지는 표시용 필드
  githubFullName?: string;
  githubLanguage?: string;
  githubStars?: number;
  githubForks?: number;
  githubTopics?: string[];
}

export interface Activity {
  id: string;
  title: string;
  role: string;
  period: string;
  description: string;
  url: string;
  isActive: boolean;
  sortOrder?: number;
}

export interface OwnerStats {
  profileComplete: number;
  skills: number;
  projects: number;
  links: number;
  activities: number;
}
