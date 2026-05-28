import Link from "next/link";
import type { Metadata } from "next";

import { BrandLockup } from "@/components/brand-lockup";
import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "핸들 생성 | MyLink",
};

export default function OnboardingPage() {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-6">
      <section className="grid w-[min(100%,520px)] gap-[18px] rounded-lg border bg-card p-5 shadow-sm">
        <BrandLockup />

        <div>
          <p className="text-xs font-extrabold uppercase text-copper">Account setup</p>
          <h1 className="text-2xl font-bold leading-tight">공개 프로필 핸들을 정해주세요.</h1>
          <p className="text-muted-foreground">
            핸들이 완성되어야 계정 생성이 끝나고 공개 URL이 발행됩니다. 기존 핸들은 변경 후 바로
            재사용되지 않습니다.
          </p>
        </div>

        <label className="grid gap-2">
          <span className="text-sm font-bold text-muted-foreground">Username</span>
          <div className="flex items-center overflow-hidden rounded-lg border bg-card">
            <span className="pl-3 text-muted-foreground">mylink.app/</span>
            <Input
              defaultValue="yoocheolmin"
              aria-label="username"
              className="border-0 shadow-none focus-visible:ring-0"
            />
          </div>
        </label>

        <div className="rounded-lg border border-[#b6d7ce] bg-accent p-3 text-sm text-accent-strong">
          사용할 수 있는 핸들입니다. 소문자, 숫자, 하이픈만 사용할 수 있습니다.
        </div>

        <Link
          href="/mypage"
          className={cn(buttonVariants({ variant: "default", size: "lg" }), "w-full")}
        >
          계정 생성 완료
        </Link>
      </section>
    </main>
  );
}
