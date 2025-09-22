import { prisma } from "@/lib/db";
import { getSessionOrThrow } from "@/lib/rbac";
import { badRequest, ok, unauthorized } from "@/lib/http";
import { compare, hash } from "bcrypt";

export async function GET() {
  const session = await getSessionOrThrow().catch(() => null);
  if (!session) return unauthorized();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      role: true,
      firmId: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return ok({ user });
}

export async function PATCH(request: Request) {
  const session = await getSessionOrThrow().catch(() => null);
  if (!session) return unauthorized();
  const body = await request.json().catch(() => null);
  if (!body) return badRequest("Invalid JSON");

  const data: any = {};
  if (typeof body.firstName === "string") data.firstName = body.firstName;
  if (typeof body.lastName === "string") data.lastName = body.lastName;
  if (typeof body.phone === "string") data.phone = body.phone;

  if (body.currentPassword && body.newPassword) {
    const existing = await prisma.user.findUnique({ where: { id: session.user.id }, select: { passwordHash: true } });
    if (!existing?.passwordHash) return badRequest("Password change not available");
    const valid = await compare(body.currentPassword, existing.passwordHash);
    if (!valid) return badRequest("Current password incorrect");
    data.passwordHash = await hash(body.newPassword, 10);
  }

  const user = await prisma.user.update({ where: { id: session.user.id }, data, select: { id: true } });
  return ok({ id: user.id });
}


