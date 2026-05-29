interface InlineAddButtonProps {
  label: string;
  onClick: () => void;
  className?: string;
}

export function InlineAddButton({ label, onClick, className }: InlineAddButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center justify-center rounded-lg border-2 border-dashed border-foreground/55 bg-card p-6 text-sm font-extrabold text-muted-foreground shadow-[4px_4px_0_var(--foreground)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-primary hover:bg-accent hover:text-accent-strong hover:shadow-[5px_5px_0_var(--foreground)] ${className}`}
    >
      + {label} 추가
    </button>
  );
}
