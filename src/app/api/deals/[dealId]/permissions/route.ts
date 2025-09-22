import { prisma } from "@/lib/db";
import { ensureDealAccess, hasRole } from "@/lib/rbac";
import { badRequest, created, forbidden, ok } from "@/lib/http";

export async function GET(_: Request, { params }: { params: { dealId: string } }) {
  await ensureDealAccess(params.dealId);
  const permissions = await prisma.dealPermission.findMany({ where: { dealId: params.dealId } });
  return ok({ permissions });
}

export async function POST(request: Request, { params }: { params: { dealId: string } }) {
  const session = await ensureDealAccess(params.dealId);
  if (!hasRole(session as any, ["firm_admin", "deal_admin"])) return forbidden();
  const body = await request.json().catch(() => null);
  if (!body?.userId || !body?.level) return badRequest("userId and level required");
  const perm = await prisma.dealPermission.upsert({
    where: { dealId_userId: { dealId: params.dealId, userId: body.userId } },
    update: { level: body.level },
    create: { dealId: params.dealId, userId: body.userId, level: body.level },
  });
  return created({ id: perm.id });
}


