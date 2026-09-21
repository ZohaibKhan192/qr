import type { ReactNode } from "react";
import { requireSession } from "@/lib/auth/dal";
import { getCurrentUser } from "@/lib/api/users";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DashboardTopbar } from "@/components/dashboard/topbar";
import type { UserSummary } from "@/types/api";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  // Re-verifies the session close to this segment's data, on top of the
  // optimistic check in `src/proxy.ts` (see docs/frontend auth notes).
  const session = await requireSession();

  let user: UserSummary;
  try {
    user = await getCurrentUser(session.accessToken);
  } catch {
    // Backend unreachable/erroring — keep the shell usable with what the
    // verified session already tells us, rather than a hard failure.
    user = {
      id: session.userId,
      email: session.email,
      displayName: null,
      avatarUrl: null,
    };
  }

  return (
    <div className="flex min-h-svh">
      <DashboardSidebar className="hidden md:flex md:flex-col" />
      <div className="flex flex-1 flex-col">
        <DashboardTopbar user={user} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
