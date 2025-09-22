"use client";

import * as React from "react";

export type Column<T> = {
  key: keyof T;
  header: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
};

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  filterPlaceholder = "Filter...",
}: {
  data: T[];
  columns: Column<T>[];
  filterPlaceholder?: string;
}) {
  const [query, setQuery] = React.useState("");
  const [sortKey, setSortKey] = React.useState<keyof T | null>(null);
  const [sortAsc, setSortAsc] = React.useState(true);

  const filtered = React.useMemo(() => {
    if (!query) return data;
    const q = query.toLowerCase();
    return data.filter((row) => Object.values(row).some((v) => String(v ?? "").toLowerCase().includes(q)));
  }, [data, query]);

  const sorted = React.useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp = String(av).localeCompare(String(bv));
      return sortAsc ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortAsc]);

  return (
    <div className="space-y-2">
      <input
        className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
        placeholder={filterPlaceholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="overflow-auto border border-border rounded-md">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              {columns.map((c) => (
                <th
                  key={String(c.key)}
                  className="text-left px-3 py-2 font-medium select-none"
                  onClick={() => {
                    if (!c.sortable) return;
                    if (sortKey === c.key) setSortAsc(!sortAsc);
                    else {
                      setSortKey(c.key);
                      setSortAsc(true);
                    }
                  }}
                >
                  {c.header}
                  {c.sortable && sortKey === c.key ? (sortAsc ? " ▲" : " ▼") : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, idx) => (
              <tr key={idx} className="border-t border-border">
                {columns.map((c) => (
                  <td key={String(c.key)} className="px-3 py-2">
                    {c.render ? c.render(row) : String(row[c.key] ?? "")}
                  </td>
                ))}
              </tr>
            ))}
            {sorted.length === 0 ? (
              <tr>
                <td className="px-3 py-6 text-center text-muted-foreground" colSpan={columns.length}>
                  No results
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
