"use client";

import { deleteMessage, setMessageRead } from "@/app/(admin)/admin/actions";
import type { MessageItem } from "@/lib/admin/repository";
import { formatDay } from "@/lib/format";
import { ConfirmButton } from "./confirm-button";
import { runAction } from "./run-action";

export function MessageList({ messages }: { messages: MessageItem[] }) {
  return (
    <ul className="grid gap-3">
      {messages.map((message) => (
        <li key={message.id}>
          <details
            className="rounded-screen bg-panel"
            onToggle={(event) => {
              if (event.currentTarget.open && !message.isRead) void runAction(() => setMessageRead({ id: message.id, isRead: true }));
            }}
          >
            <summary className="grid gap-x-6 p-5 sm:grid-cols-[1fr_auto]">
              <span className="min-w-0">
                <span className="flex items-center gap-2.5 font-semibold">
                  {!message.isRead && <span className="size-2.5 shrink-0 rounded-full bg-brand ring-1 ring-ink" role="img" aria-label="Unread" />}
                  <span className="truncate">{message.name}</span>
                </span>
                <span className="block truncate text-mute">{message.subject ?? message.body}</span>
              </span>
              <time dateTime={message.createdAt.toISOString()} className="text-small text-mute">{formatDay(message.createdAt)}</time>
            </summary>
            <div className="border-t border-line px-5 pt-4 pb-3">
              <p className="max-w-[68ch] whitespace-pre-wrap">{message.body}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5">
                <a href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.subject ?? "your message"}`)}`} className="text-link py-2 font-semibold break-all">
                  Reply to {message.email}
                </a>
                {message.isRead && (
                  <button type="button" onClick={() => runAction(() => setMessageRead({ id: message.id, isRead: false }), "Marked as unread")} className="min-h-11 font-semibold underline-offset-4 hover:underline">
                    Mark as unread
                  </button>
                )}
                <ConfirmButton label="Delete" question={`Delete the message from ${message.name}?`} detail="This cannot be undone." onConfirm={() => runAction(() => deleteMessage(message.id), "Message deleted")} />
              </div>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
