import clsx from "clsx";
import { useId, type ComponentProps, type ReactNode } from "react";

export const inputClass =
  "block w-full min-h-12 rounded-key border border-input-line bg-panel px-3.5 py-2.5 text-base text-ink placeholder:text-mute focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-ink aria-invalid:border-2 aria-invalid:border-danger";

type ControlProps = { id: string; "aria-describedby"?: string; "aria-invalid"?: true };

/** Ties a label, a hint and an error to one input. */
export function FieldShell({ label, help, error, optional, children, className }: {
  label: string;
  help?: string;
  error?: string;
  optional?: boolean;
  className?: string;
  children: (props: ControlProps) => ReactNode;
}) {
  const id = useId();
  const describedBy = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={clsx("grid content-start gap-1.5", className)}>
      <label htmlFor={id} className="font-semibold">
        {label}
        {optional && <span className="font-normal text-mute"> (optional)</span>}
      </label>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {help && <p id={`${id}-help`} className="text-small text-mute">{help}</p>}
      {error && <p id={`${id}-error`} className="text-small font-semibold text-danger">{error}</p>}
    </div>
  );
}

export const TextInput = ({ className, ...props }: ComponentProps<"input">) => <input className={clsx(inputClass, className)} {...props} />;
export const TextArea = ({ className, ...props }: ComponentProps<"textarea">) => (
  <textarea className={clsx(inputClass, "field-sizing-content min-h-32 leading-normal", className)} {...props} />
);
