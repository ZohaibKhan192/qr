"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

/**
 * Shows a one-time success toast when `paramName` is present in the URL
 * (set by a Server Action's redirect after create/delete — those actions
 * navigate away, so a toast triggered mid-action would never be seen), then
 * strips the param so refreshing/sharing the URL doesn't repeat it.
 */
export function MutationToast({ paramName, message }: { paramName: string; message: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const flag = searchParams.get(paramName);

  useEffect(() => {
    if (!flag) return;
    toast.success(message);
    const params = new URLSearchParams(searchParams);
    params.delete(paramName);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    // Only ever fire once per navigation that actually carries the flag.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flag]);

  return null;
}
