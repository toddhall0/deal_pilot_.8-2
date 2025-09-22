import { ok, unauthorized } from "@/lib/http";
import { getSessionOrThrow } from "@/lib/rbac";

// Placeholder: return empty list for now. Later integrate DB or external service.
export async function GET() {
  const session = await getSessionOrThrow().catch(() => null);
  if (!session) return unauthorized();
  return ok({ notifications: [] });
}


