"use client";

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Shared shape for every dashboard route's `error.tsx` (section 25): never
 * a raw stack trace or backend error code — a short, honest explanation and
 * a real way to recover. `error.digest` (if present) is a safe, opaque
 * reference for support, not the message itself.
 */
export function RouteError({
  error,
  reset,
  title = "Something went wrong.",
  description = "We couldn't load this page.",
}: {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
  description?: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <TriangleAlert className="size-4 text-destructive" aria-hidden="true" />
          {title}
        </CardTitle>
        <CardDescription>
          {description} {error.digest && <span className="block text-xs">Reference: {error.digest}</span>}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button type="button" variant="outline" onClick={reset}>
          Retry
        </Button>
      </CardContent>
    </Card>
  );
}
