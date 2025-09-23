import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function UserButton() {
	const session = await getServerSession(authOptions);

	if (!session) {
		return (
			<Link
				href="/login"
				className="px-3 py-2 text-sm rounded-md bg-primary text-primary-foreground border border-border"
			>
				Sign in
			</Link>
		);
	}

	return (
		<form action="/api/auth/signout" method="post" className="flex items-center gap-2">
			<span className="text-sm text-muted-foreground">{session.user?.email}</span>
			<button
				type="submit"
				className="px-3 py-2 text-sm rounded-md border border-border"
			>
				Sign out
			</button>
		</form>
	);
}


