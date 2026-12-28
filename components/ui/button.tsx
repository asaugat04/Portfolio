import clsx from "clsx";
import Link from "next/link";
import type { ComponentProps } from "react";

const tones = {
  brand: "[--cap:var(--brand)] [--legend:var(--on-brand)]",
  plain: "[--cap:#e3e3e3] [--legend:#121212] dark:[--cap:#303030] dark:[--legend:#f4f4f4]",
  danger: "[--cap:var(--danger)] [--legend:#ffffff] dark:[--legend:#121212]",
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
