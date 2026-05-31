import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pre-Crime Umpire Agent | AI Cricket Decision Platform",
  description: "An advanced, AI-powered cricket third-umpire decision analytics platform using Gemini 2.5 Flash Vision and frame-by-frame FFmpeg metrics.",
  keywords: ["cricket", "third umpire", "gemini vision", "pre-crime umpire", "decision analysis", "ultra edge", "run out", "no ball", "hackathon"],
  authors: [{ name: "Antigravity AI" }],
  openGraph: {
    title: "Pre-Crime Umpire Agent",
    description: "AI Cricket Decision Analytics Platform Powered by Gemini 2.5 Flash",
    type: "website"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen text-zinc-100 bg-[#050507]">
        {children}
      </body>
    </html>
  );
}
