import Link from "next/link";
import type { Metadata } from "next";

import { BrandLockup } from "@/components/brand-lockup";
import { buttonVariants } from "@/components/ui/button";
import { links, projects } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "이동 중 | MyLink",
};

export default async function RedirectStatePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ target?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const target = query?.target;
  const isProject = id.startsWith("project-");
  const item = isProject
    ? projects.find((project) => `project-${project.id}` === id)
    : links.find((link) => link.id === id);
  const targetLabel = isProject ? (target === "demo" ? "Demo" : "GitHub") : "외부 링크";

  return (
    <main className="grid min-h-screen place-items-center px-4 py-6">
      <section className="grid w-[min(100%,520px)] gap-[18px] rounded-lg border bg-card p-5 shadow-sm">
        <BrandLockup />
        {item ? (
          <>
            <p className="text-xs font-extrabold uppercase text-copper">Redirect check</p>
            <h1 className="text-2xl font-bold leading-tight">{targetLabel}로 이동하기 전입니다.</h1>
            <p className="text-muted-foreground">
              실제 구현에서는 서버가 공개 상태, 활성 여부, URL 유효성을 검증한 뒤 클릭 수를 증가시키고
              대상 URL로 리다이렉트합니다.
            </p>
            <div className="rounded-lg border border-[#b6d7ce] bg-accent p-3 text-sm text-accent-strong">
              검증 가능한 대상: {item.title}
            </div>
          </>
        ) : (
          <>
            <p className="text-xs font-extrabold uppercase text-copper">Expired link</p>
            <h1 className="text-2xl font-bold leading-tight">이 링크는 사용할 수 없습니다.</h1>
            <p className="text-muted-foreground">
              삭제되었거나 비활성화된 항목은 클릭 수를 증가시키지 않습니다.
            </p>
          </>
        )}
        <Link
          href="/yoocheolmin"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}
        >
          공개 프로필로 돌아가기
        </Link>
      </section>
    </main>
  );
}
