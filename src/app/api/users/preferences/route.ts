import { prisma } from "@/lib/db";
import { badRequest, ok, unauthorized } from "@/lib/http";
import { getSessionOrThrow } from "@/lib/rbac";

// Using User.settings JSONB for simple key-value preferences per user
export async function GET() {
  const session = await getSessionOrThrow().catch(() => null);
  if (!session) return unauthorized();
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { settings: true } as any });
  const settings = (user as any)?.settings ?? {};
  return ok({ settings });
}

export async function PATCH(request: Request) {
  const session = await getSessionOrThrow().catch(() => null);
  if (!session) return unauthorized();
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return badRequest("Invalid JSON");
  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: { settings: body as any },
    select: { id: true },
  });
  return ok({ id: updated.id });
}


