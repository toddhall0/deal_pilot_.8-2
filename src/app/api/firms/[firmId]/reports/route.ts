import { prisma } from "@/lib/db";
import { ensureFirmAccess } from "@/lib/rbac";
import { ok } from "@/lib/http";

export async function GET(_: Request, { params }: { params: { firmId: string } }) {
  await ensureFirmAccess(params.firmId);

  const [activeDeals, overdueTasks, closingThisMonth] = await Promise.all([
    prisma.deal.count({ where: { firmId: params.firmId, status: "active" } }),
    prisma.task.count({ where: { deal: { firmId: params.firmId }, status: "pending", dueDate: { lt: new Date() } } }),
    prisma.deal.count({ where: { firmId: params.firmId, closingDate: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1), lt: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1) } } }),
  ]);

  // Placeholder for totalRevenue until cashflows exist
  const totalRevenue = 0;

  return ok({ metrics: { activeDeals, totalRevenue, closingThisMonth, overdueTasks } });
}


