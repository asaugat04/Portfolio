import { EscapeKey } from "@/components/site/escape-key";
import { ButtonLink } from "@/components/ui/button";
import { routes } from "@/config/routes";

export default function NotFound() {
  return (
    <div className="bg-field text-on-field">
      <div className="shell band grid grid-cols-[minmax(0,1fr)] items-center gap-10 md:grid-cols-2">
        <div>
          <h1 className="display text-display">This page is not here</h1>
          <p className="mt-5 mb-9 max-w-[40ch] text-lead">The link may be old, or the page has moved. Press Escape to go home.</p>
          <ButtonLink href={routes.home}>Go home</ButtonLink>
        </div>
        <EscapeKey />
      </div>
    </div>
  );
}
