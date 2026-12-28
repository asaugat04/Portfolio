"use client";

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import clsx from "clsx";
import { GripVertical } from "lucide-react";
import Link from "next/link";
import { useId, useOptimistic, useTransition } from "react";
import { reorderRecords, setPublished } from "@/app/(admin)/admin/actions";
import { adminScreens } from "@/config/admin-navigation";
import type { ResourceKey } from "@/lib/admin/resources";
import { runAction } from "./run-action";

export type ListItem = { id: string; title: string; detail: string; isPublished: boolean };

export function RecordList({ resource, items, canReorder = true }: { resource: ResourceKey; items: ListItem[]; canReorder?: boolean }) {
  const id = useId();
  const [, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(items);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = shown.findIndex((item) => item.id === active.id);
    const to = shown.findIndex((item) => item.id === over.id);
    const next = arrayMove(shown, from, to);
    // The list snaps back by itself if the save fails.
    startTransition(async () => {
      setShown(next);
      await runAction(() => reorderRecords({ resource, ids: next.map((item) => item.id) }), "Order saved");
    });
  }

  function toggle(item: ListItem) {
    startTransition(async () => {
      setShown(shown.map((other) => (other.id === item.id ? { ...other, isPublished: !item.isPublished } : other)));
      await runAction(() => setPublished({ resource, id: item.id, isPublished: !item.isPublished }), item.isPublished ? "Hidden from the site" : "Shown on the site");
    });
  }

  return (
    <DndContext id={id} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={shown} strategy={verticalListSortingStrategy}>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
          {shown.map((item) => <Row key={item.id} item={item} canReorder={canReorder} href={adminScreens.record(resource, item.id)} onToggle={() => toggle(item)} />)}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function Row({ item, canReorder, href, onToggle }: { item: ListItem; canReorder: boolean; href: string; onToggle: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={clsx("relative flex items-center gap-2 rounded-key bg-panel p-2 pr-3", !canReorder && "pl-4", isDragging && "z-10 shadow-xl")}>
      {canReorder && (
        <button type="button" aria-label={`Move ${item.title}`} className="grid size-11 shrink-0 cursor-grab touch-none place-items-center text-mute" {...attributes} {...listeners}>
          <GripVertical aria-hidden="true" size={20} />
        </button>
      )}
      <Link href={href} className="min-w-0 flex-1 rounded-key py-1.5 underline-offset-4 hover:underline">
        <span className="block truncate font-semibold">{item.title}</span>
        <span className="block truncate text-small text-mute">{item.detail}</span>
      </Link>
      <button type="button" aria-pressed={item.isPublished} aria-label={`Show ${item.title} on the site`} onClick={onToggle} className={clsx("min-h-11 shrink-0 rounded-key px-3 text-small font-semibold", item.isPublished ? "text-ok" : "bg-paper text-mute")}>
        {item.isPublished ? "On the site" : "Draft"}
      </button>
    </li>
  );
}
