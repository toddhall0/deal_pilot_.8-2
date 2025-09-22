import { signIn } from "next-auth/react";
import { badRequest, ok, unauthorized } from "@/lib/http";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body?.email || !body?.password) return badRequest("Email and password required");
  const res = await signIn("credentials", { redirect: false, ...body } as any);
  if ((res as any)?.error) return unauthorized("Invalid credentials");
  return ok({});
}


