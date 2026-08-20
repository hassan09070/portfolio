import type { Metadata } from "next";
import ChatShell from "@/components/ChatShell";

// User-created chats — messages live entirely in the visitor's browser
// (localStorage); the server only renders the shell.

export const metadata: Metadata = {
  title: "Chat",
  robots: { index: false },
};

export default async function DynamicChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ChatShell slug={id} seedMessages={[]} />;
}
