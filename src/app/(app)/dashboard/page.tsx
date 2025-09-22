export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Firm Dashboard</h1>
        <div className="flex gap-2">
          <a className="px-3 py-2 text-sm rounded-md bg-primary text-primary-foreground border border-border" href="/deals/new">New Deal</a>
          <a className="px-3 py-2 text-sm rounded-md bg-secondary border border-border" href="/clients/new">New Client</a>
          <a className="px-3 py-2 text-sm rounded-md bg-secondary border border-border" href="/tasks">View Tasks</a>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 border border-border rounded-md bg-card">Active Deals</div>
        <div className="p-4 border border-border rounded-md bg-card">Total Revenue</div>
        <div className="p-4 border border-border rounded-md bg-card">Closing This Month</div>
        <div className="p-4 border border-border rounded-md bg-card">Overdue Tasks</div>
      </div>
    </div>
  );
}


