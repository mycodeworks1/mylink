import Link from "next/link";

import { BrandLockup } from "@/components/brand-lockup";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-6">
      <section className="grid w-[min(100%,520px)] gap-[18px] rounded-lg border bg-card p-5 shadow-sm">
        <BrandLockup />
        <p className="text-xs font-extrabold uppercase text-copper">404</p>
        <h1 className="text-2xl font-bold leading-tight">프로필을 찾을 수 없습니다.</h1>
        <p className="leading-relaxed text-muted-foreground">
          존재하지 않거나 보류, 삭제, 비공개 상태인 핸들입니다.
        </p>
        <Link href="/" className={buttonVariants({ variant: "default", size: "lg" }) + " w-full"}>
          처음으로
        </Link>
      </section>
    </main>
  );
}
