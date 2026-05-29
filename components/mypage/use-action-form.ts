"use client";

import { type FormEvent, useState, useTransition } from "react";

interface UseActionFormOptions {
  onSuccess?: () => void;
  confirmMessage?: string;
}

export function useActionForm(
  action: (formData: FormData) => Promise<void>,
  options?: UseActionFormOptions,
) {
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (options?.confirmMessage && !window.confirm(options.confirmMessage)) {
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    setMessage("");

    startTransition(async () => {
      try {
        await action(formData);
        form.reset();
        options?.onSuccess?.();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "처리에 실패했습니다.");
      }
    });
  }

  return { onSubmit, message, isPending };
}
