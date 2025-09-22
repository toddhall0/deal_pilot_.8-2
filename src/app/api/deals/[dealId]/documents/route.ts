import { prisma } from "@/lib/db";
import { ensureDealAccess } from "@/lib/rbac";
import { ok } from "@/lib/http";

export async function GET(_: Request, { params }: { params: { dealId: string } }) {
  await ensureDealAccess(params.dealId);
  const docs = await prisma.document.findMany({ where: { dealId: params.dealId }, orderBy: { createdAt: "desc" } });
  return ok({ documents: docs });
}


