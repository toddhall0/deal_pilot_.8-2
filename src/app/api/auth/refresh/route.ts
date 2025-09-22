import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ok, unauthorized } from "@/lib/http";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session) return unauthorized();
  return ok({ session });
}


