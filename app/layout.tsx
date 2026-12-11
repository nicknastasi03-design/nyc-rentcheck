import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import NycNowBar from "@/components/NycNowBar";

const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});
const jetbrainsMono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "RentCheck NYC — Should Your Apartment Be Rent-Stabilized?",
  description:
    "Check NYC PLUTO building age, unit count, and HPD registration to see if your apartment qualifies for NYC Rent Stabilization.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${dmSans.variable} ${newsreader.variable} ${jetbrainsMono.variable} min-h-screen antialiased`}
      >
        <NycNowBar current="rent" />
        {children}
      </body>
    </html>
  );
}
