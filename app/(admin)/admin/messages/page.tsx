import type { Metadata } from "next";
import { MessageList } from "@/components/admin/message-list";
import { ScreenHeading } from "@/components/admin/screen-heading";
import { listMessages } from "@/lib/admin/repository";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  const messages = await listMessages();
  return (
    <>
      <ScreenHeading title="Messages" description="From the contact form. Each one is also sent to your email." />
      {messages.length === 0 ? <p className="rounded-screen bg-panel p-8 text-mute">No messages yet. They appear here as soon as someone writes.</p> : <MessageList messages={messages} />}
    </>
  );
}
