import type { ReactNode } from "react";
import { SiteLogo } from "@/components/layout/site-logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-8 px-4 py-12">
      <SiteLogo />
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
