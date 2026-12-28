import clsx from "clsx";
import Image from "next/image";
import { paragraphs, splitOpening } from "@/lib/format";
import { Stars } from "./stars";

type AboutOpeningProps = { name: string; about: string; photoUrl: string | null; photoAlt: string | null };

/** The first sentence of the About text, set large beside the photo. The rest is a walk down the hill to Experience. */
export function AboutOpening({ name, about, photoUrl, photoAlt }: AboutOpeningProps) {
  const [first = "", ...story] = paragraphs(about);
  const { opening, rest } = splitOpening(first);
  return (
    <>
      <section className="relative isolate overflow-clip bg-field text-on-field">
        <Stars />
        <div className={clsx("shell grid items-center gap-x-8 gap-y-8 pt-8 lg:gap-x-16 pb-28 lg:pt-14 lg:pb-48", photoUrl && "sm:grid-cols-[1.15fr_1fr]")}>
          <div className="sm:self-end">
            <h1 className={opening ? "heading text-title" : "display text-display"}>About {name}</h1>
            {opening && <p className="display mt-5 max-w-[12ch] text-balance text-[clamp(2.75rem,1.2rem+5.6vw,7rem)]">{opening}</p>}
          </div>
          {photoUrl && (
            <Image src={photoUrl} alt={photoAlt ?? name} width={900} height={900} preload sizes="(min-width: 640px) 44vw, 92vw" className="aspect-square w-full rounded-screen object-cover sm:col-start-2 sm:row-span-2 sm:row-start-1" />
          )}
          {rest && <p className="max-w-[52ch] text-lead sm:self-start">{rest}</p>}
        </div>
        <Ridge />
      </section>

      {story.length > 0 && (
        <div className="shell relative">
          <Trail />
          <div className="grid max-w-[60ch] gap-6 pt-12 pb-20 pl-12 text-lead lg:gap-10 lg:pt-20 lg:pb-36 lg:pl-0">
            {story.map((text) => <p key={text}>{text}</p>)}
          </div>
        </div>
      )}
    </>
  );
}

/** The foot of the mountain from the home page. The near hill has the colour of the page below. */
function Ridge() {
  return (
    <svg viewBox="0 0 1440 180" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 -bottom-px -z-10 h-24 w-full lg:h-44">
      <path d="M0 120 90 78l70 26 120-74 86 58 60-22 130 66 110-40 96 34 150-96 92 70 74-26 120 62 100-44 142 50v98H0Z" className="fill-line" />
      <path d="M0 158 120 128l130 24 150-46 120 40 170-22 140 34 160-52 130 44 150-24 170 30v24H0Z" className="fill-paper" />
    </svg>
  );
}

const trail = "M50 0C96 90 88 170 50 250S4 400 40 500 100 660 62 760 30 920 50 1000";

/** The trail from the home page. Its dots light up as the page scrolls. On a phone it runs beside the text. */
function Trail() {
  const lineProps = { d: trail, fill: "none", strokeWidth: 7, strokeLinecap: "round", strokeDasharray: "0.1 20", vectorEffect: "non-scaling-stroke" } as const;
  return (
    <div aria-hidden="true" className="absolute inset-y-0 left-[max(1.125rem,4vw)] w-5 lg:right-[12%] lg:left-auto lg:w-60">
      {[false, true].map((isLit) => (
        <svg key={String(isLit)} viewBox="0 0 100 1000" preserveAspectRatio="none" className={clsx("absolute inset-0 size-full overflow-visible", isLit && "scroll-trail")}>
          <path {...lineProps} className={isLit ? "stroke-brand" : "stroke-line"} />
        </svg>
      ))}
    </div>
  );
}
