import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/dal";
import { getCurrentUser } from "@/lib/api/users";
import { getUsage } from "@/lib/api/usage";
import { SettingsForm } from "@/components/dashboard/settings-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await requireSession();
  const user = await getCurrentUser(session.accessToken);
  const usage = await getUsage(session.accessToken).catch(() => null);

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your account profile.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Plan &amp; usage</CardTitle>
          <CardDescription>QRForge is currently free for everyone - no paid plans exist yet.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Plan</span>
            <span className="font-medium">Free</span>
          </div>
          {usage && (
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Active dynamic QR codes</span>
              <span className="font-medium">
                {usage.usage.dynamicQrCodes} / {usage.limits.dynamicQrCodes}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      <SettingsForm user={user} />
    </div>
  );
}
