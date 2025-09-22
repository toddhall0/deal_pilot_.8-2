import { prisma } from "@/lib/db";
import { ensureFirmAccess } from "@/lib/rbac";
import { badRequest, created, ok } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(_: Request, context: { params: Promise<{ firmId: string }> }) {
  const { firmId } = await context.params;
  await ensureFirmAccess(firmId);
  const rows = await prisma.client.findMany({ where: { firmId } });
  const clients = rows.map((c) => ({
    id: c.id,
    name: c.name,
    clientType: (c as any).clientType ?? null,
    primaryContactName: (c as any).primaryContactName ?? null,
    primaryContactEmail: (c as any).primaryContactEmail ?? null,
    primaryContactPhone: (c as any).primaryContactPhone ?? null,
    address: (c as any).address ?? null,
    createdAt: (c as any).createdAt ?? null,
    updatedAt: (c as any).updatedAt ?? null,
  }));
  return ok({ clients });
}

export async function POST(request: Request, context: { params: Promise<{ firmId: string }> }) {
  const { firmId } = await context.params;
  await ensureFirmAccess(firmId);
  const body = await request.json().catch(() => null);
  if (!body?.name) return badRequest("Name required");
  const client = await prisma.client.create({
    data: {
      firmId,
      name: body.name,
      clientType: body.clientType ?? null,
      address: body.address ?? null,
      primaryContactName: body.primary_contact_name ?? body.primaryContactName ?? null,
      primaryContactEmail: body.primary_contact_email ?? body.primaryContactEmail ?? null,
      primaryContactPhone: body.primary_contact_phone ?? body.primaryContactPhone ?? null,
    },
  });
  return created({ id: client.id });
}


