import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-svh place-items-center bg-field px-4 py-10">
      <div className="w-full max-w-md rounded-screen bg-panel p-6 sm:p-9">
        <h1 className="display text-title">Sign in</h1>
        <LoginForm />
      </div>
    </main>
  );
}
