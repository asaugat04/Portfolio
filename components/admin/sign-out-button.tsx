"use client";

import { useState } from "react";
import { routes } from "@/config/routes";
import { authClient } from "@/lib/auth/client";

export function SignOutButton() {
  const [isBusy, setIsBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={isBusy}
      className="min-h-11 px-2 font-semibold underline-offset-4 hover:underline"
      onClick={async () => {
        setIsBusy(true);
        await authClient.signOut();
        // A full load drops every dashboard screen the router kept in memory.
        window.location.assign(routes.login);
      }}
    >
      Sign out
    </button>
  );
}
