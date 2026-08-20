import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ChatShell from "@/components/ChatShell";
import { seedChats, seedSlugs } from "@/content/seed-chats";
import type { SeedSlug } from "@/lib/types";

export function generateStaticParams() {
  return seedSlugs.map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const chat = seedChats[slug as SeedSlug];
  return {
    title: chat ? chat.title : "Chat",
    robots: { index: false },
  };
}

export default async function SeedChatPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!seedSlugs.includes(slug as SeedSlug)) notFound();
  const chat = seedChats[slug as SeedSlug];
  return <ChatShell slug={chat.slug} seedMessages={[...chat.messages]} />;
}
