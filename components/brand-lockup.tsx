import { cn } from "@/lib/utils";

export function BrandLockup({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-extrabold", className)}>
      <span className="grid size-[34px] place-items-center rounded-lg border border-[#1f3f37] bg-foreground font-black text-background">
        M
      </span>
      <span>MyLink</span>
    </span>
  );
}
