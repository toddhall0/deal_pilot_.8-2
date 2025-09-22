import { prisma } from "@/lib/db";
import { ensureFirmAccess } from "@/lib/rbac";
import { badRequest, created, ok } from "@/lib/http";

export async function GET(_: Request, { params }: { params: { firmId: string } }) {
  await ensureFirmAccess(params.firmId);
  const deals = await prisma.deal.findMany({ where: { firmId: params.firmId }, orderBy: { createdAt: "desc" } });
  return ok({ deals });
}

export async function POST(request: Request, { params }: { params: { firmId: string } }) {
  await ensureFirmAccess(params.firmId);
  const body = await request.json().catch(() => null);
  if (!body?.dealName || !body?.propertyAddress || !body?.buyer || !body?.seller) {
    return badRequest("Missing required fields");
  }
  const deal = await prisma.deal.create({
    data: {
      firmId: params.firmId,
      clientId: body.clientId ?? null,
      dealName: body.dealName,
      propertyAddress: body.propertyAddress,
      buyer: body.buyer,
      seller: body.seller,
      purchasePrice: body.purchasePrice ?? null,
      effectiveDate: body.effectiveDate ?? null,
      escrowOpeningDate: body.escrowOpeningDate ?? null,
      titleReviewDeadline: body.titleReviewDeadline ?? null,
      closingDate: body.closingDate ?? null,
    },
  });
  return created({ id: deal.id });
}


