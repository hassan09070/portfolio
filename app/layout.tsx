import type { Metadata } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import { profile } from "@/content/profile";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `Ask ${profile.firstName} — ${profile.name}'s AI portfolio`,
    template: `%s · Ask ${profile.firstName}`,
  },
  description: `Chat with ${profile.firstName}'s AI twin — ${profile.title}. ${profile.summary}`,
  openGraph: {
    title: `Ask ${profile.firstName}`,
    description: `${profile.firstName}'s AI twin — ask anything about his work, research, and experience.`,
    url: siteUrl,
    siteName: `Ask ${profile.firstName}`,
    images: ["/og.png"],
    type: "website",
  },
};

const themeInit = `(function(){try{var t=localStorage.getItem('portfolio.theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})()`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body
        className={`${fraunces.variable} ${inter.variable} ${jetbrains.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
