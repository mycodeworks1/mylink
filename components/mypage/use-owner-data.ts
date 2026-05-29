"use client";

import { useEffect, useState } from "react";
import {
  collection,
  doc,
  type DocumentData,
  onSnapshot,
} from "firebase/firestore";

import { getFirebaseClient } from "@/lib/firebase/client";
import { getHostname } from "@/lib/favicon";
import type { Activity, Link, Project, PublicProfile } from "@/lib/types";

function asString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0) {
  return typeof value === "number" ? value : fallback;
}

function asBoolean(value: unknown, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

function asStringArray(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function publicUrlFor(username: string) {
  return `/${username}`;
}

function toProfile(uid: string, data: DocumentData): PublicProfile {
  const username = asString(data.username);
  return {
    uid,
    username,
    displayName: asString(data.displayName, "이름 없음"),
    role: asString(data.role, "Developer"),
    bio: asString(data.bio),
    photoURL: asString(data.photoURL),
    isPublic: asBoolean(data.isPublic, true),
    location: asString(data.location),
    publicUrl: publicUrlFor(username),
  };
}

function toLink(id: string, data: DocumentData): Link {
  const url = asString(data.url);
  return {
    id,
    title: asString(data.title, "Untitled"),
    url,
    description: asString(data.description),
    isActive: asBoolean(data.isActive, true),
    sortOrder: asNumber(data.sortOrder),
    urlHostname: asString(data.urlHostname) || getHostname(url),
    clickCount: asNumber(data.clickCount),
  };
}

function toProject(id: string, data: DocumentData): Project {
  return {
    id,
    title: asString(data.title, "Untitled"),
    summary: asString(data.summary),
    description: asString(data.description),
    techStack: asStringArray(data.techStack),
    githubUrl: asString(data.githubUrl),
    demoUrl: asString(data.demoUrl),
    isActive: asBoolean(data.isActive, true),
    isFeatured: asBoolean(data.isFeatured),
    sortOrder: asNumber(data.sortOrder),
    clickCount: asNumber(data.clickCount),
    githubFullName: asString(data.githubFullName),
    githubLanguage: asString(data.githubLanguage),
    githubStars: asNumber(data.githubStars),
    githubForks: asNumber(data.githubForks),
    githubTopics: asStringArray(data.githubTopics),
  };
}

function toActivity(id: string, data: DocumentData): Activity {
  return {
    id,
    title: asString(data.title, "Untitled"),
    role: asString(data.role),
    period: asString(data.period),
    description: asString(data.description),
    url: asString(data.url),
    isActive: asBoolean(data.isActive, true),
    sortOrder: asNumber(data.sortOrder),
  };
}

function sortByOrder<T extends { sortOrder?: number; id: string }>(items: T[]) {
  return items.sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id.localeCompare(b.id),
  );
}

export interface OwnerData {
  loading: boolean;
  exists: boolean;
  isOnboarded: boolean;
  email: string;
  profile: PublicProfile | null;
  skills: string[];
  links: Link[];
  projects: Project[];
  activities: Activity[];
}

export function useOwnerData(uid: string | undefined): OwnerData {
  const [data, setData] = useState<OwnerData>({
    loading: true,
    exists: false,
    isOnboarded: false,
    email: "",
    profile: null,
    skills: [],
    links: [],
    projects: [],
    activities: [],
  });

  useEffect(() => {
    if (!uid) {
      return;
    }

    const { db } = getFirebaseClient();
    const profileRef = doc(db, "publicProfiles", uid);

    const unsubs = [
      onSnapshot(doc(db, "users", uid), (snap) => {
        const docData = snap.data();
        setData((prev) => ({
          ...prev,
          loading: false,
          exists: snap.exists(),
          isOnboarded: Boolean(docData?.isOnboarded),
          email: asString(docData?.email),
        }));
      }),
      onSnapshot(profileRef, (snap) => {
        setData((prev) => ({
          ...prev,
          loading: false,
          profile: snap.exists() ? toProfile(uid, snap.data()) : null,
        }));
      }),
      onSnapshot(collection(profileRef, "skills"), (snap) => {
        const skills = snap.docs
          .map((item) => ({
            label: asString(item.data().label),
            sortOrder: asNumber(item.data().sortOrder),
            id: item.id,
          }))
          .filter((skill) => skill.label)
          .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id))
          .map((skill) => skill.label);
        setData((prev) => ({ ...prev, skills }));
      }),
      onSnapshot(collection(profileRef, "links"), (snap) => {
        setData((prev) => ({
          ...prev,
          links: sortByOrder(snap.docs.map((item) => toLink(item.id, item.data()))),
        }));
      }),
      onSnapshot(collection(profileRef, "projects"), (snap) => {
        setData((prev) => ({
          ...prev,
          projects: sortByOrder(
            snap.docs.map((item) => toProject(item.id, item.data())),
          ),
        }));
      }),
      onSnapshot(collection(profileRef, "activities"), (snap) => {
        setData((prev) => ({
          ...prev,
          activities: sortByOrder(
            snap.docs.map((item) => toActivity(item.id, item.data())),
          ),
        }));
      }),
    ];

    return () => unsubs.forEach((unsub) => unsub());
  }, [uid]);

  return data;
}
