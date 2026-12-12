import type { Metadata } from "next";
import { IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const sansFont = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const monoFont = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Health Jarvis — Plain-English Lab Report Intelligence",
  description:
    "Turn complex blood tests and medical reports into clear, multilingual health insights backed by NIH MedlinePlus, openFDA, and USDA.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sansFont.variable} ${monoFont.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#fcfbfa] text-[#1d1916] font-sans selection:bg-[#ffc400]/40 selection:text-[#1d1916]">
        {children}
      </body>
    </html>
  );
}
