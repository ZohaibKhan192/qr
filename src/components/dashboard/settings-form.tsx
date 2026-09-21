"use client";

import { useActionState } from "react";
import { updateProfile, type ProfileActionState } from "@/app/(dashboard)/dashboard/settings/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { UserSummary } from "@/types/api";

const initialState: ProfileActionState = { status: "idle" };

export function SettingsForm({ user }: { user: UserSummary }) {
  const [state, formAction, pending] = useActionState(updateProfile, initialState);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>This is how you appear across QRForge.</CardDescription>
      </CardHeader>
      <form action={formAction}>
        <CardContent className="space-y-4">
          {state.status === "error" && state.message && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}
          {state.status === "success" && state.message && (
            <Alert role="status">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={user.email ?? ""} disabled readOnly />
            <p className="text-xs text-muted-foreground">
              Your email is managed by your account provider and can&apos;t be changed here.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="displayName">Display name</Label>
            <Input
              id="displayName"
              name="displayName"
              defaultValue={user.displayName ?? ""}
              placeholder="Jane Doe"
              maxLength={120}
              aria-invalid={state.fieldErrors?.displayName ? true : undefined}
              aria-describedby={
                state.fieldErrors?.displayName ? "display-name-error" : undefined
              }
            />
            {state.fieldErrors?.displayName && (
              <p id="display-name-error" className="text-sm text-destructive">
                {state.fieldErrors.displayName[0]}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="avatarUrl">Avatar URL</Label>
            <Input
              id="avatarUrl"
              name="avatarUrl"
              type="url"
              defaultValue={user.avatarUrl ?? ""}
              placeholder="https://example.com/avatar.png"
              aria-invalid={state.fieldErrors?.avatarUrl ? true : undefined}
              aria-describedby={state.fieldErrors?.avatarUrl ? "avatar-url-error" : undefined}
            />
            {state.fieldErrors?.avatarUrl && (
              <p id="avatar-url-error" className="text-sm text-destructive">
                {state.fieldErrors.avatarUrl[0]}
              </p>
            )}
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save changes"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
