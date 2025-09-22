import type { Metadata } from "next";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import "../globals.css";

export const metadata: Metadata = {
  title: "Deal Pilot",
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid grid-rows-[auto_1fr]">
      <Header />
      <div className="grid grid-cols-[260px_1fr]">
        <Sidebar />
        <main className="p-6 bg-background">{children}</main>
      </div>
    </div>
  );
}


