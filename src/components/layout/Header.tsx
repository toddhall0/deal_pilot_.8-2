import Link from "next/link";
import { UserButton } from "./UserButton";

export function Header() {
  return (
    <header className="h-14 border-b border-border bg-card flex items-center justify-between px-4">
      <Link href="/dashboard" className="font-semibold">
        Deal Pilot
      </Link>
      <div className="flex items-center gap-4">
        <UserButton />
      </div>
    </header>
  );
}


