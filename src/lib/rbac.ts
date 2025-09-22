import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export type Role = "firm_admin" | "firm_viewer" | "client_admin" | "deal_admin" | "contributor" | "viewer";

export async function getSessionOrThrow() {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("UNAUTHENTICATED");
  return session;
}

export function hasRole(session: Awaited<ReturnType<typeof auth>>, roles: Role[]) {
  const role = session?.user?.role as Role | undefined;
  return !!role && roles.includes(role);
}

export async function ensureFirmAccess(firmId: string) {
  const session = await getSessionOrThrow();
  if (session.user.firmId !== firmId && !hasRole(session, ["firm_admin"])) {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export async function ensureDealAccess(dealId: string) {
  const session = await getSessionOrThrow();
  const deal = await prisma.deal.findUnique({ where: { id: dealId }, select: { firmId: true, id: true } });
  if (!deal) throw new Error("NOT_FOUND");

  if (deal.firmId !== session.user.firmId) {
    const permission = await prisma.dealPermission.findFirst({ where: { dealId, userId: session.user.id } });
    if (!permission && !hasRole(session, ["firm_admin", "deal_admin"])) {
      throw new Error("FORBIDDEN");
    }
  }
  return session;
}


