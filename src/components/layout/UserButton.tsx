"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";

export function UserButton() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button className="text-sm" onClick={() => setOpen((v) => !v)}>
        Account
      </button>
      {open ? (
        <div className="absolute right-0 mt-2 w-40 rounded-md border border-border bg-card p-2 shadow-sm">
          <button className="w-full text-left text-sm px-2 py-1 rounded hover:bg-accent" onClick={() => signOut({ callbackUrl: "/login" })}>
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}


