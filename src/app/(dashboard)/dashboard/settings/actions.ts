"use server";

import { refresh } from "next/cache";
import { requireSession } from "@/lib/auth/dal";
import { updateCurrentUser } from "@/lib/api/users";
import { updateProfileSchema } from "@/schemas/profile.schemas";
import { ApiError } from "@/lib/api/errors";

export interface ProfileActionState {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string[]>;
}

export async function updateProfile(
  _prevState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const rawAvatarUrl = formData.get("avatarUrl");

  const validated = updateProfileSchema.safeParse({
    displayName: formData.get("displayName") || undefined,
    avatarUrl: rawAvatarUrl === "" ? null : (rawAvatarUrl ?? undefined),
  });

  if (!validated.success) {
    return { status: "error", fieldErrors: validated.error.flatten().fieldErrors };
  }

  const session = await requireSession();

  try {
    await updateCurrentUser(session.accessToken, validated.data);
  } catch (error) {
    const message = error instanceof ApiError ? error.userMessage : "Couldn't save your changes.";
    return { status: "error", message };
  }

  // Re-renders server components (e.g. the topbar's user menu) with the
  // updated profile without a full page reload.
  refresh();

  return { status: "success", message: "Your profile has been updated." };
}
