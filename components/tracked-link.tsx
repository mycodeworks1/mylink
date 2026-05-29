"use client";

import { type ReactNode } from "react";

interface TrackedLinkProps {
  ownerUid: string;
  kind: "link" | "project";
  id: string;
  url: string;
  className?: string;
  children: ReactNode;
}

export function TrackedLink({
  ownerUid,
  kind,
  id,
  url,
  className,
  children,
}: TrackedLinkProps) {
  const safeUrl = normalizeExternalUrl(url);

  function handleClick() {
    if (!safeUrl) {
      return;
    }

    // 새 탭으로 열리므로 증가 요청은 백그라운드에서 안전하게 완료된다.
    import("@/lib/firebase/data-client")
      .then(({ incrementClick }) => incrementClick(ownerUid, kind, id))
      .catch(() => {});
  }

  return (
    <a
      href={safeUrl || "#"}
      target="_blank"
      rel="noreferrer noopener"
      className={className}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}

function normalizeExternalUrl(value: string) {
  try {
    const parsed = new URL(value);

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }

    return parsed.toString();
  } catch {
    return "";
  }
}
