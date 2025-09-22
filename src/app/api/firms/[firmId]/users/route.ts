import { prisma } from "@/lib/db";
import { ensureFirmAccess, hasRole } from "@/lib/rbac";
import { badRequest, created, forbidden, ok } from "@/lib/http";

export async function GET(_: Request, { params }: { params: { firmId: string } }) {
  const session = await ensureFirmAccess(params.firmId);
  const users = await prisma.user.findMany({ where: { firmId: params.firmId }, select: { id: true, email: true, firstName: true, lastName: true, role: true, isActive: true } });
  return ok({ users });
}

export async function POST(request: Request, { params }: { params: { firmId: string } }) {
  const session = await ensureFirmAccess(params.firmId);
  if (!hasRole(session as any, ["firm_admin"])) return forbidden();
  const body = await request.json().catch(() => null);
  if (!body?.email || !body?.firstName || !body?.lastName || !body?.role) return badRequest("Missing fields");
  const user = await prisma.user.create({
    data: {
      firmId: params.firmId,
      email: body.email,
      firstName: body.firstName,
      lastName: body.lastName,
      role: body.role,
      isActive: true,
    },
  });
  return created({ id: user.id });
}


