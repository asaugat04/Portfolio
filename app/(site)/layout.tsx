import { Suspense } from "react";
import { Analytics } from "@/components/site/analytics";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { PageTransition } from "@/components/site/page-transition";
import { SmoothScroll } from "@/components/site/smooth-scroll";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-svh flex-col">
      <a href="#main" className="fixed top-3 left-3 z-50 -translate-y-24 rounded-key bg-ink px-4 py-3 font-semibold text-paper focus:translate-y-0">
        Skip to content
      </a>
      <SmoothScroll />
      <Suspense fallback={null}>
        <PageTransition />
      </Suspense>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
      <Analytics />
    </div>
  );
}
