"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FieldShell, TextInput } from "@/components/ui/field";
import { routes } from "@/config/routes";
import { authClient } from "@/lib/auth/client";

export function LoginForm() {
  const [problem, setProblem] = useState<string>();
  const [isBusy, setIsBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setIsBusy(true);
    setProblem(undefined);
    const { error } = await authClient.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (!error) return window.location.assign(routes.admin);
    setIsBusy(false);
    // The same words for a wrong email and a wrong password, so neither can be guessed.
    if (error.status === 429) setProblem("Too many attempts. Wait 15 minutes and try again.");
    else if (error.status >= 500 || error.status === 0) setProblem("Sign in is not answering. Try again in a moment.");
    else setProblem("That email and password do not match.");
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-5">
      <FieldShell label="Email">{(props) => <TextInput {...props} name="email" type="email" autoComplete="username" required />}</FieldShell>
      <FieldShell label="Password">{(props) => <TextInput {...props} name="password" type="password" autoComplete="current-password" required />}</FieldShell>
      {problem && <p role="alert" className="font-semibold text-danger">{problem}</p>}
      <Button type="submit" disabled={isBusy} className="mt-3 w-full">{isBusy ? "Signing in" : "Sign in"}</Button>
    </form>
  );
}
