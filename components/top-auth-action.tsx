"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "firebase/auth";

import { buttonVariants } from "@/components/ui/button";
import { getFirebaseClient } from "@/lib/firebase/client";
import { getOwnerStatus } from "@/lib/firebase/data-client";
import { cn } from "@/lib/utils";

type AuthIntent = "login" | "signup";

function TopAuthActionContent({ ownerUid }: { ownerUid?: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const isOwnerProfile = Boolean(ownerUid && user?.uid === ownerUid);

  useEffect(() => {
    const { auth } = getFirebaseClient();

    return auth.onAuthStateChanged((nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });
  }, []);

  async function handleGoogleAuth(intent: AuthIntent) {
    setErrorMessage("");
    setIsPending(true);

    try {
      const { auth, googleProvider } = getFirebaseClient();
      const { signInWithPopup } = await import("firebase/auth");
      const credential = await signInWithPopup(auth, googleProvider);
      const status = await getOwnerStatus(credential.user.uid);

      if (intent === "signup" || !status.isOnboarded) {
        window.location.assign(status.isOnboarded ? "/mypage" : "/onboarding");
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Google 인증에 실패했습니다.",
      );
    } finally {
      setIsPending(false);
    }
  }

  if (loading) {
    return null;
  }

  if (!user) {
    return (
      <div className="grid justify-items-end gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleGoogleAuth("login")}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            {isPending ? "처리 중" : "로그인"}
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleGoogleAuth("signup")}
            className={cn(buttonVariants({ variant: "default", size: "sm" }))}
          >
            회원가입
          </button>
        </div>
        {errorMessage ? (
          <p className="max-w-[260px] rounded-lg border border-[#f0c4bd] bg-danger-soft p-3 text-sm text-[#873131]">
            {errorMessage}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <button
        type="button"
        className={buttonVariants({ variant: "outline", size: "sm" })}
        onClick={async () => {
          const { auth } = getFirebaseClient();
          const { signOut } = await import("firebase/auth");
          await signOut(auth);
        }}
      >
        로그아웃
      </button>
      <Link
        href="/mypage"
        className={buttonVariants({
          variant: isOwnerProfile ? "default" : "outline",
          size: "sm",
        })}
      >
        {isOwnerProfile ? "편집" : "MyPage"}
      </Link>
    </div>
  );
}

export function TopAuthAction({ ownerUid }: { ownerUid?: string }) {
  return (
    <div className="fixed right-4 top-4 z-40">
      <TopAuthActionContent ownerUid={ownerUid} />
    </div>
  );
}
