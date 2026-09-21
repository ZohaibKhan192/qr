import { QrCode, RefreshCcw } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function StaticDynamicCallout() {
  return (
    <Card className="mt-10 bg-muted/30">
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <div className="flex gap-3">
          <QrCode className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Static - free, no account</p>
            <p className="mt-1 text-sm text-muted-foreground">
              The content is permanent. Changing it means generating and reprinting a new code.
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <RefreshCcw className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Dynamic - free account required</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Points to a short link you control - edit the destination and see scan analytics
              without reprinting. Up to 10 active dynamic codes on the free plan.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
