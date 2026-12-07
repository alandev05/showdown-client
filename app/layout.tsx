import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import SessionLoader from "@/components/SessionLoader";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const metadata: Metadata = {
  title: "Showdown",
  description:
    "A pokerbot arena: enter bots from GitHub, run round-robin Kuhn poker tournaments.",
};


function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col md:flex-row">
        <SessionLoader />
        <Suspense
          fallback={
            <aside className="w-full shrink-0 border-b border-gray-200 md:w-56 md:border-r md:border-b-0" />
          }
        >
          <Nav />
        </Suspense>
        <main className="min-w-0 flex-1 p-4 md:p-8">
          {children}
        </main>
      </body>
    </html>
  );
}

export { metadata };
export default RootLayout;
