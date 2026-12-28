"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { SingleKey } from "@/components/device/single-key";
import { routes } from "@/config/routes";

/** Pressing Escape, on screen or on the keyboard, goes home. */
export function EscapeKey() {
  const router = useRouter();
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && router.push(routes.home);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);
  return <SingleKey label="Esc" tone="plain" isDown={false} onPress={() => router.push(routes.home)} className="aspect-square w-full max-w-md" />;
}
