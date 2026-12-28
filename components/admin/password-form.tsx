"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FieldShell, TextInput } from "@/components/ui/field";
import { authLimits } from "@/config/limits";
import { authClient } from "@/lib/auth/client";

export function PasswordForm() {
  const [problem, setProblem] = useState<string>();
  const [isBusy, setIsBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const newPassword = String(form.get("new"));
    if (newPassword !== form.get("repeat")) return setProblem("The two new passwords are different.");
    setIsBusy(true);
    setProblem(undefined);
    const { error } = await authClient.changePassword({
      currentPassword: String(form.get("current")),
      newPassword,
      // Anyone signed in with the old password is signed out.
      revokeOtherSessions: true,
    });
    setIsBusy(false);
    if (error) return setProblem(error.status === 429 ? "Too many attempts. Wait 15 minutes and try again." : "The current password is not right.");
    element.reset();
    toast.success("Password changed. Other devices are signed out.");
  }

  return (
    <form onSubmit={submit} className="grid max-w-lg gap-6 rounded-screen bg-panel p-6 sm:p-8">
      <h2 className="heading text-lead">Change password</h2>
      <FieldShell label="Current password">{(props) => <TextInput {...props} type="password" name="current" autoComplete="current-password" required />}</FieldShell>
      <FieldShell label="New password" help={`At least ${authLimits.minPasswordLength} characters. A few random words work well.`}>
        {(props) => <TextInput {...props} type="password" name="new" autoComplete="new-password" minLength={authLimits.minPasswordLength} required />}
      </FieldShell>
      <FieldShell label="New password again">{(props) => <TextInput {...props} type="password" name="repeat" autoComplete="new-password" minLength={authLimits.minPasswordLength} required />}</FieldShell>
      {problem && <p role="alert" className="font-semibold text-danger">{problem}</p>}
      <Button type="submit" disabled={isBusy} className="mt-2 w-fit">{isBusy ? "Changing" : "Change password"}</Button>
    </form>
  );
}
