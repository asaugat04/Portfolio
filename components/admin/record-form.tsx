"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, type ReactNode } from "react";
import { Controller, useForm, useWatch, type Control, type Resolver } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FieldShell, inputClass, TextArea, TextInput } from "@/components/ui/field";
import type { ActionResult } from "@/lib/admin/action";
import { buildSchema, slugify, type Field, type FormValues } from "@/lib/admin/fields";
import type { MediaItem } from "@/lib/admin/repository";
import { DraftNotice } from "./draft-notice";
import { ImagePicker } from "./media-library";
import { runAction } from "./run-action";

export type Inputs = Record<string, string | boolean>;

// Only the blog needs it, so the other screens do not load it.
const RichTextEditor = dynamic(() => import("./rich-text-editor"), {
  ssr: false,
  loading: () => <div className="h-96 animate-pulse rounded-key bg-paper" />,
});

const question = "Leave without saving your changes?";

const separators = { lines: "\n", tags: ", " } as const;

/** Lists are typed as text. The server receives them as real lists. */
function toInputs(fields: readonly Field[], values: FormValues): Inputs {
  return Object.fromEntries(
    fields.map((field) => {
      const value = values[field.name];
      return [field.name, field.type === "list" && Array.isArray(value) ? value.join(separators[field.style]) : (value as string | boolean)];
    }),
  );
}

function toPayload(fields: readonly Field[], inputs: Inputs): FormValues {
  return Object.fromEntries(
    fields.map((field) => {
      const value = inputs[field.name];
      if (field.type !== "list") return [field.name, value];
      return [field.name, String(value).split(field.style === "lines" ? "\n" : ",").map((item) => item.trim()).filter(Boolean)];
    }),
  );
}

export function RecordForm({ fields, values, media = [], submitLabel = "Save changes", savedMessage = "Saved", returnTo, draftKey, footnote, extra, save }: {
  fields: readonly Field[];
  values: FormValues;
  media?: MediaItem[];
  submitLabel?: string;
  savedMessage?: string;
  /** Where to go after saving. */
  returnTo?: (saved: unknown) => string;
  /** Keeps unsaved text in this browser under this name, so a crash or a lost session does not lose it. */
  draftKey?: string;
  /** Shown under the last field, with the current values. */
  footnote?: (inputs: Inputs) => ReactNode;
  extra?: ReactNode;
  save: (values: FormValues) => Promise<ActionResult<unknown>>;
}) {
  const router = useRouter();
  const initial = useMemo(() => toInputs(fields, values), [fields, values]);

  const resolver = useMemo<Resolver<Inputs>>(() => {
    // The same rules the server applies, so most mistakes show before anything is sent.
    const schema = buildSchema(fields);
    return (inputs) => {
      const parsed = schema.safeParse(toPayload(fields, inputs));
      if (parsed.success) return { values: inputs, errors: {} };
      const errors: Record<string, { type: string; message: string }> = {};
      for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= { type: "invalid", message: issue.message };
      return { values: {}, errors };
    };
  }, [fields]);

  const { register, control, handleSubmit, reset, setError, getValues, setValue, formState: { errors, isDirty, isSubmitting } } = useForm<Inputs>({ defaultValues: initial, resolver });

  // Next.js keeps visited screens alive, so fresh server values have to be put in by hand.
  useEffect(() => reset(initial), [initial, reset]);

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    // Links inside the dashboard do not unload the page, so the browser would not ask.
    const ask = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest("a[href]:not([target])");
      if (!link || event.metaKey || event.ctrlKey || window.confirm(question)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    // The Back button first lands on a copy of this screen, which leaves time to ask.
    const addCopy = () => {
      if (!window.history.state?.unsaved) window.history.pushState({ ...window.history.state, unsaved: true }, "");
    };
    const askOnBack = () => {
      if (!window.confirm(question)) return addCopy();
      stop();
      window.history.back();
    };
    const stop = () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", ask, true);
      window.removeEventListener("popstate", askOnBack);
    };
    addCopy();
    window.addEventListener("popstate", askOnBack);
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", ask, true);
    return stop;
  }, [isDirty]);

  const submit = handleSubmit(async (inputs) => {
    const result = await runAction(() => save(toPayload(fields, inputs)), savedMessage);
    if (!result.ok) {
      Object.entries(result.fieldErrors ?? {}).forEach(([name, message], index) => setError(name, { message }, { shouldFocus: index === 0 }));
      return;
    }
    if (draftKey) localStorage.removeItem(draftKey);
    reset(returnTo ? initial : inputs);
    if (returnTo) router.push(returnTo(result.data));
    router.refresh();
  });

  const slug = fields.find((field) => field.type === "slug");
  function fillSlug(name: string) {
    if (slug?.type !== "slug" || slug.from !== name || getValues(slug.name)) return;
    const text = slugify(String(getValues(name)), slug.max);
    if (text) setValue(slug.name, text, { shouldDirty: true, shouldValidate: true });
  }

  /** Imported Markdown often starts with the title. It is used only while the title field is empty. */
  function takeTitle(title: string) {
    const field = fields.find(({ name }) => name === "title");
    if (field?.type !== "text" || getValues("title") || title.length > field.max) return false;
    setValue("title", title, { shouldDirty: true });
    fillSlug("title");
    return true;
  }

  function renderField(field: Field) {
    const error = errors[field.name]?.message;
    const isWide = field.isWide || field.type === "textarea" || field.type === "list" || field.type === "image" || field.type === "switch" || field.type === "richtext";
    const shell = { label: field.label, help: field.help, error, optional: !field.required && field.type !== "switch", className: isWide ? "sm:col-span-2" : undefined };

    if (field.type === "switch") {
      return (
        <div key={field.name} className="sm:col-span-2">
          <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3.5 font-semibold">
            <input type="checkbox" role="switch" className="peer sr-only" {...register(field.name)} />
            <span aria-hidden="true" className="relative h-7 w-12 shrink-0 rounded-full bg-input-line transition-colors peer-checked:bg-brand peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5 peer-checked:after:bg-on-brand" />
            {field.label}
          </label>
          {field.help && <p className="text-small text-mute">{field.help}</p>}
        </div>
      );
    }
    if (field.type === "image") {
      return (
        <FieldShell key={field.name} {...shell}>
          {({ id }) => (
            <Controller control={control} name={field.name} render={({ field: input }) => <ImagePicker id={id} label={field.label} value={String(input.value ?? "")} media={media} onChange={input.onChange} />} />
          )}
        </FieldShell>
      );
    }
    if (field.type === "richtext") {
      return (
        <FieldShell key={field.name} {...shell} optional={false}>
          {({ id }) => (
            <Controller
              control={control}
              name={field.name}
              render={({ field: input }) => (
                <RichTextEditor id={id} label={field.label} value={String(input.value ?? "")} media={media} isInvalid={Boolean(error)} onChange={input.onChange} onTitle={takeTitle} />
              )}
            />
          )}
        </FieldShell>
      );
    }
    return (
      <FieldShell key={field.name} {...shell}>
        {(props) => {
          const input = { ...props, ...register(field.name, { onBlur: () => fillSlug(field.name) }) };
          if (field.type === "textarea") return <TextArea {...input} />;
          if (field.type === "list") return field.style === "lines" ? <TextArea {...input} /> : <TextInput {...input} />;
          if (field.type === "select") {
            return (
              <select {...input} className={inputClass}>
                <option value="">Choose one</option>
                {field.options.map((option) => <option key={option}>{option}</option>)}
              </select>
            );
          }
          if (field.type === "month") return <TextInput {...input} type="month" placeholder="2026-01" />;
          if (field.type === "date") return <TextInput {...input} type="date" />;
          if (field.type === "number") return <TextInput {...input} inputMode="numeric" />;
          if (field.type === "url") return <TextInput {...input} type="url" placeholder="https://" />;
          return <TextInput {...input} type={field.type === "email" ? "email" : "text"} />;
        }}
      </FieldShell>
    );
  }

  const groups = [...new Set(fields.map((field) => field.group))];

  return (
    <form
      onSubmit={submit}
      noValidate
      onKeyDown={(event) => {
        if (event.key !== "s" || !(event.metaKey || event.ctrlKey)) return;
        event.preventDefault();
        void submit();
      }}
    >
      {draftKey && <DraftNotice storageKey={draftKey} control={control} isDirty={isDirty} saved={initial} onRestore={(inputs) => Object.entries(inputs).forEach(([name, value]) => name in initial && setValue(name, value, { shouldDirty: true }))} />}
      <div className="grid grid-cols-1 gap-6">
        {groups.map((group, index) => (
          <Panel key={group ?? ""} heading={group}>
            {fields.filter((field) => field.group === group).map(renderField)}
            {footnote && index === groups.length - 1 && <Footnote control={control} render={footnote} />}
          </Panel>
        ))}
      </div>
      <div className="sticky bottom-0 mt-2 flex flex-wrap items-center gap-x-5 gap-y-3 bg-paper pt-5 pb-4">
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving" : submitLabel}</Button>
        {isDirty && !isSubmitting && <p className="text-small text-mute">Not saved yet</p>}
        {extra && <div className="ml-auto">{extra}</div>}
      </div>
    </form>
  );
}

function Panel({ heading, children }: { heading?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={heading && id} className="rounded-screen bg-panel p-5 sm:p-8">
      {heading && <h2 id={id} className="heading mb-6 text-lead">{heading}</h2>}
      <div className="grid grid-cols-1 gap-x-6 gap-y-7 sm:grid-cols-2">{children}</div>
    </section>
  );
}

/** Apart from the form, so typing redraws only this. */
function Footnote({ control, render }: { control: Control<Inputs>; render: (inputs: Inputs) => ReactNode }) {
  const inputs = useWatch({ control }) as Inputs;
  return <div className="sm:col-span-2">{render(inputs)}</div>;
}
