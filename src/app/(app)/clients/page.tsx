"use client";

import { useEffect, useState } from "react";

type Client = { id: string; name: string; clientType?: string | null; primaryContactName?: string | null; primaryContactEmail?: string | null; primaryContactPhone?: string | null };

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const sesRes = await fetch("/api/auth/refresh", { method: "POST", cache: "no-store" });
        let ses: any = null;
        try {
          const sesText = await sesRes.text();
          ses = sesText ? JSON.parse(sesText) : null;
        } catch {
          ses = null;
        }
        const firmId = ses?.data?.session?.user?.firmId;
        if (!firmId) return setLoading(false);

        const res = await fetch(`/api/firms/${firmId}/clients?ts=${Date.now()}`, { cache: "no-store" });
        let data: any = null;
        try {
          const text = await res.text();
          data = text ? JSON.parse(text) : null;
        } catch {
          data = null;
        }
        setClients(data?.data?.clients ?? []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Clients</h1>
        <a className="px-3 py-2 text-sm rounded-md bg-primary text-primary-foreground border border-border" href="/clients/new">New Client</a>
      </div>
      <div className="border border-border rounded-md overflow-auto max-h-[60vh]">
        <table className="w-full text-sm">
          <thead className="bg-muted sticky top-0">
            <tr>
              <th className="text-left px-3 py-2">Name</th>
              <th className="text-left px-3 py-2">Primary Contact</th>
              <th className="text-left px-3 py-2">Email</th>
              <th className="text-left px-3 py-2">Phone</th>
              <th className="text-left px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.id} className="border-t border-border">
                <td className="px-3 py-2">{c.name}</td>
                <td className="px-3 py-2">{c.primaryContactName ?? ""}</td>
                <td className="px-3 py-2">{c.primaryContactEmail ?? ""}</td>
                <td className="px-3 py-2">{c.primaryContactPhone ?? ""}</td>
                <td className="px-3 py-2">
                  <a
                    className="inline-flex items-center px-2.5 py-1.5 rounded-md border border-border bg-secondary hover:bg-accent"
                    href={`/deals/new?clientId=${encodeURIComponent(c.id)}`}
                  >
                    New Deal
                  </a>
                </td>
              </tr>
            ))}
            {!loading && clients.length === 0 ? (
              <tr>
                <td className="px-3 py-6 text-center text-muted-foreground" colSpan={5}>No clients yet</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}


