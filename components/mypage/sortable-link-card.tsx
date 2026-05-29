"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

import { LinkCard } from "./link-card";
import type { Link as LinkType } from "@/lib/types";

interface SortableLinkCardProps {
  link: LinkType;
  faviconUrl: string;
  saveAction: (formData: FormData) => Promise<void>;
  removeAction: (formData: FormData) => Promise<void>;
}

export function SortableLinkCard({
  link,
  faviconUrl,
  saveAction,
  removeAction,
}: SortableLinkCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    position: "relative" as const,
  };

  return (
    <div ref={setNodeRef} style={style} className={`flex gap-2 items-stretch ${isDragging ? "opacity-50" : ""}`}>
      <div
        className="flex items-center justify-center cursor-grab active:cursor-grabbing px-1 hover:bg-accent rounded-lg transition-colors"
        {...attributes}
        {...listeners}
        aria-label="링크 순서 변경"
      >
        <GripVertical className="h-5 w-5 text-muted-foreground" />
      </div>
      <div className="flex-1">
        <LinkCard
          link={link}
          faviconUrl={faviconUrl}
          saveAction={saveAction}
          removeAction={removeAction}
        />
      </div>
    </div>
  );
}
