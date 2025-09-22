import { prisma } from "@/lib/db";
import { ensureDealAccess } from "@/lib/rbac";
import { badRequest, created, ok } from "@/lib/http";

export async function GET(_: Request, { params }: { params: { dealId: string } }) {
  await ensureDealAccess(params.dealId);
  const notes = await prisma.note.findMany({ where: { dealId: params.dealId }, orderBy: { createdAt: "desc" }, include: { user: { select: { id: true, firstName: true, lastName: true } } } });
  return ok({ notes });
}

export async function POST(request: Request, { params }: { params: { dealId: string } }) {
  const session = await ensureDealAccess(params.dealId);
  const body = await request.json().catch(() => null);
  if (!body?.content) return badRequest("Content required");
  const note = await prisma.note.create({ data: { dealId: params.dealId, userId: session.user.id, content: body.content } });
  return created({ id: note.id });
}


