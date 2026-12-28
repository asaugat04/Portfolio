import type { Metadata } from "next";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | Dashboard" },
  robots: { index: false, follow: false },
};

export default function AdminGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster position="bottom-right" toastOptions={{ unstyled: true, classNames: { toast: "flex w-full items-center gap-3 rounded-key bg-ink px-4 py-3 font-semibold text-paper shadow-lg", error: "!bg-danger !text-panel" } }} />
    </>
  );
}
