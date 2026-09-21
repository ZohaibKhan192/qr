"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";
import { DASHBOARD_HOME, LOGIN_ROUTE } from "@/constants/routes";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
} from "@/schemas/auth.schemas";

export interface AuthActionState {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string[]>;
}

function isSafeNextPath(next: FormDataEntryValue | null): next is string {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//");
}

export async function login(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const validated = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validated.success) {
    return {
      status: "error",
      fieldErrors: validated.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(validated.data);

  if (error) {
    return { status: "error", message: "Invalid email or password." };
  }

  const next = formData.get("next");
  redirect(isSafeNextPath(next) ? next : DASHBOARD_HOME);
}

export async function signup(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const validated = signupSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validated.success) {
    return {
      status: "error",
      fieldErrors: validated.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: validated.data.email,
    password: validated.data.password,
    options: {
      emailRedirectTo: `${env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    },
  });

  if (error) {
    // Supabase returns a distinct message for an already-registered email;
    // relay it as-is (it doesn't leak more than the signup form itself would).
    return { status: "error", message: error.message };
  }

  if (data.session) {
    redirect(DASHBOARD_HOME);
  }

  return {
    status: "success",
    message: "Check your email to confirm your account before signing in.",
  };
}

export async function loginWithGoogle(formData: FormData): Promise<void> {
  const next = formData.get("next");
  const redirectTo = new URL("/auth/callback", env.NEXT_PUBLIC_APP_URL);
  if (isSafeNextPath(next)) {
    redirectTo.searchParams.set("next", next);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: redirectTo.toString(),
    },
  });

  if (error || !data.url) {
    redirect(`${LOGIN_ROUTE}?error=auth_callback_failed`);
  }

  redirect(data.url);
}

export async function forgotPassword(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const validated = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!validated.success) {
    return {
      status: "error",
      fieldErrors: validated.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(validated.data.email, {
    redirectTo: `${env.NEXT_PUBLIC_APP_URL}/auth/callback?type=recovery`,
  });

  // Always return the same message, whether or not the address has an
  // account — confirming/denying account existence here would be a
  // user-enumeration leak.
  return {
    status: "success",
    message: "If an account exists for that email, we've sent a password reset link.",
  };
}

export async function resetPassword(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const validated = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!validated.success) {
    return {
      status: "error",
      fieldErrors: validated.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: validated.data.password });

  if (error) {
    return {
      status: "error",
      message: "We couldn't update your password. Request a new reset link and try again.",
    };
  }

  redirect(DASHBOARD_HOME);
}

export async function logout(): Promise<void> {
  const supabase = await createClient();
  // `scope: "local"` — supabase-js's own default (`"global"`) signs the
  // user out of every session/device, not just this one. "Log out" on one
  // browser silently ending an unrelated session elsewhere (another tab,
  // another device) is a surprising, unintended side effect for a plain
  // logout button; a deliberate "sign out everywhere" would be a separate,
  // explicitly-labeled action if this product ever adds one.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
