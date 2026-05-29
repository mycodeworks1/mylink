"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useState, useEffect } from "react";

import { SortableLinkCard } from "./sortable-link-card";
import { getFaviconUrl } from "@/lib/favicon";
import type { Link as LinkType } from "@/lib/types";
import { moveItem } from "@/lib/firebase/data-client";

interface SortableLinkListProps {
  initialLinks: LinkType[];
  uid: string;
  saveAction: (formData: FormData) => Promise<void>;
  removeAction: (formData: FormData) => Promise<void>;
}

export function SortableLinkList({
  initialLinks,
  uid,
  saveAction,
  removeAction,
}: SortableLinkListProps) {
  const [links, setLinks] = useState(initialLinks);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLinks(initialLinks);
  }, [initialLinks]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = links.findIndex((l) => l.id === active.id);
      const newIndex = links.findIndex((l) => l.id === over.id);

      setLinks((items) => arrayMove(items, oldIndex, newIndex));

      const direction = newIndex < oldIndex ? "up" : "down";
      const steps = Math.abs(newIndex - oldIndex);
      const currentId = String(active.id);
      
      try {
        for (let i = 0; i < steps; i++) {
           await moveItem(uid, "links", currentId, direction);
        }
      } catch (error) {
        console.error("Failed to reorder links", error);
        setLinks(initialLinks);
      }
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={links.map(l => l.id)} strategy={verticalListSortingStrategy}>
        <div className="grid gap-2.5">
          {links.map((link) => (
            <SortableLinkCard
              key={link.id}
              link={link}
              faviconUrl={getFaviconUrl(link.urlHostname)}
              saveAction={saveAction}
              removeAction={removeAction}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
