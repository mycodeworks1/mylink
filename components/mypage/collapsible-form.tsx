"use client";

import { type ReactNode, useState } from "react";

import { Button } from "@/components/ui/button";

import { useActionForm } from "./use-action-form";

interface CollapsibleFormProps {
  triggerLabel: string;
  submitLabel: string;
  action: (formData: FormData) => Promise<void>;
  children: ReactNode;
  formClassName?: string;
}

export function CollapsibleForm({
  triggerLabel,
  submitLabel,
  action,
  children,
  formClassName = "grid gap-3",
}: CollapsibleFormProps) {
  const [open, setOpen] = useState(false);
  const { onSubmit, message, isPending } = useActionForm(action, {
    onSuccess: () => setOpen(false),
  });

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-[100px] w-full items-center justify-center rounded-lg border-2 border-dashed border-foreground/55 bg-card p-6 text-sm font-extrabold text-muted-foreground shadow-[4px_4px_0_var(--foreground)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-primary hover:bg-accent hover:text-accent-strong hover:shadow-[5px_5px_0_var(--foreground)]"
      >
        + {triggerLabel}
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} className={`rounded-lg border-2 border-foreground/85 bg-card p-4 shadow-[5px_5px_0_var(--foreground)] ${formClassName}`}>
      {children}
      {message ? (
        <p className="text-sm text-destructive md:col-span-2">{message}</p>
      ) : null}
      <div className="flex flex-wrap gap-2 md:col-span-2">
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? "저장 중" : submitLabel}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setOpen(false)}
          disabled={isPending}
        >
          취소
        </Button>
      </div>
    </form>
  );
}
