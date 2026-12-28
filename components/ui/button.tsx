import clsx from "clsx";
import Link from "next/link";
import type { ComponentProps } from "react";

const tones = {
  /** The main action on a neutral background. */
  brand: "[--cap:var(--brand)] [--legend:var(--on-brand)]",
  /** The main action on the coloured field, where yellow would disappear in light mode. */
  field: "[--cap:#1d1f23] [--legend:#ffffff] [--skirt:#000000] dark:[--cap:var(--brand)] dark:[--legend:var(--on-brand)] dark:[--skirt:#a87f00]",
  plain: "[--cap:#ffffff] [--legend:#1d1f23] dark:[--cap:#3a3f47] dark:[--legend:#f1f2f2]",
  danger: "[--cap:var(--danger)] [--legend:#ffffff] dark:[--legend:#1d1f23]",
} as const;

export type ButtonTone = keyof typeof tones;
const buttonClass = (tone: ButtonTone, className?: string) => clsx("keycap", tones[tone], className);

export function Button({ tone = "brand", className, type = "button", ...props }: ComponentProps<"button"> & { tone?: ButtonTone }) {
  return <button type={type} className={buttonClass(tone, className)} {...props} />;
}

export function ButtonLink({ tone = "brand", className, ...props }: ComponentProps<typeof Link> & { tone?: ButtonTone }) {
  return <Link className={buttonClass(tone, className)} {...props} />;
}

/** For files and other sites, which the router should not handle. */
export function ButtonAnchor({ tone = "brand", className, ...props }: ComponentProps<"a"> & { tone?: ButtonTone }) {
  return <a className={buttonClass(tone, className)} {...props} />;
}
