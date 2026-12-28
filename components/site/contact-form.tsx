"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { sendMessage } from "@/app/(site)/contact/actions";
import { SingleKey } from "@/components/device/single-key";
import { Button } from "@/components/ui/button";
import { FieldShell, TextArea, TextInput } from "@/components/ui/field";
import { contactSchema, type ContactValues } from "@/lib/contact/schema";

const empty: ContactValues = { name: "", email: "", subject: "", body: "", website: "" };

export function ContactForm({ email }: { email: string }) {
  const form = useRef<HTMLFormElement>(null);
  const [isSent, setIsSent] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: empty,
  });

  const submit = handleSubmit(async (values) => {
    setProblem(null);
    try {
      const result = await sendMessage(values);
      if (!result.ok) return setProblem(result.message);
      reset(empty);
      setIsSent(true);
    } catch {
      setProblem("Your message was not sent. Check your connection and try again.");
    }
  });

  return (
    <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[1.35fr_1fr]">
      {isSent ? (
        <div role="status" className="content-center">
          <h2 className="display text-display">Sent</h2>
          <p className="mt-4 mb-8 max-w-[44ch] text-lead">Your message is with me. I will reply to the address you gave.</p>
          <Button tone="plain" onClick={() => setIsSent(false)}>Write another</Button>
        </div>
      ) : (
        <form ref={form} onSubmit={submit} noValidate className="grid gap-6 sm:grid-cols-2">
          <FieldShell label="Your name" error={errors.name?.message}>
            {(props) => <TextInput {...props} autoComplete="name" {...register("name")} />}
          </FieldShell>
          <FieldShell label="Your email" error={errors.email?.message}>
            {(props) => <TextInput {...props} type="email" autoComplete="email" {...register("email")} />}
          </FieldShell>
          <FieldShell label="Subject" optional error={errors.subject?.message} className="sm:col-span-2">
            {(props) => <TextInput {...props} {...register("subject")} />}
          </FieldShell>
          <FieldShell label="Message" error={errors.body?.message} className="sm:col-span-2">
            {(props) => <TextArea {...props} rows={7} {...register("body")} />}
          </FieldShell>
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <label htmlFor="website">Leave this empty</label>
            <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 sm:col-span-2">
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Sending" : "Send message"}</Button>
            {problem && (
              <p role="alert" className="max-w-[44ch] font-semibold text-danger">
                {problem} <a href={`mailto:${email}`} className="underline underline-offset-4">{email}</a>
              </p>
            )}
          </div>
        </form>
      )}
      <SingleKey
        label={isSent ? "Sent" : "Enter"}
        tone="brand"
        isDown={isSubmitting || isSent}
        onPress={() => (isSent ? setIsSent(false) : form.current?.requestSubmit())}
        className="mx-auto hidden aspect-square w-full max-w-md lg:block"
      />
    </div>
  );
}
