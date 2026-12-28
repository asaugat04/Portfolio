import type { Metadata } from "next";
import SiteLayout from "./(site)/layout";
import NotFound from "./(site)/not-found";

export const metadata: Metadata = { title: "Page not found" };

/** Addresses that match no route at all. */
export default function RootNotFound() {
  return (
    <SiteLayout params={Promise.resolve({})}>
      <NotFound />
    </SiteLayout>
  );
}
