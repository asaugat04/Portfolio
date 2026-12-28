import { z } from "zod";

/** One description of a field drives its input, its validation and its limits. */
type BaseField = { name: string; label: string; help?: string; required?: boolean };

export type Field = BaseField &
  (
    | { type: "text" | "textarea"; max: number }
    | { type: "slug"; max: number }
    | { type: "url" | "email" | "image" | "host" }
    | { type: "list"; max: number; maxItems: number; style: "lines" | "tags" }
    | { type: "month" }
    | { type: "number"; min: number; max: number }
    | { type: "switch"; defaultOn?: boolean }
    | { type: "select"; options: readonly string[] }
  );

const emptyToNull = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? null : value;

const httpsUrl = z
  .url({ protocol: /^https?$/, error: "Enter a full address that starts with https://" })
  .max(500);

function fieldSchema(field: Field): z.ZodType {
  switch (field.type) {
    case "switch":
      return z.boolean();
    case "list":
      return z
        .array(z.string())
        .transform((items) => items.map((item) => item.trim()).filter(Boolean))
        .pipe(
          z
            .array(z.string().max(field.max, `Keep each one under ${field.max} characters`))
            .max(field.maxItems, `Up to ${field.maxItems} items`),
        );
    case "text":
    case "textarea":
      return z.string().trim().max(field.max, `Keep it under ${field.max} characters`);
    case "slug":
      return z
        .string()
        .trim()
        .max(field.max)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");
    case "email":
      return z.email("Enter a valid email address").max(254);
    case "host":
      return z
        .string()
        .trim()
        .toLowerCase()
        .regex(/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/, "Enter only the address, like name.hashnode.dev");
    case "url":
      return httpsUrl;
    case "image":
      return httpsUrl.refine(
        (value) => new URL(value).origin === "https://res.cloudinary.com",
        "Choose an image from the media library",
      );
    case "month":
      return z
        .string()
        .regex(/^(19|20)\d{2}-(0[1-9]|1[0-2])$/, "Choose a month")
        .transform((value) => new Date(`${value}-01T00:00:00.000Z`));
    case "number":
      return z.coerce.number<unknown>().int().min(field.min).max(field.max);
    case "select":
      return z.enum(field.options as [string, ...string[]]);
  }
}

export function buildSchema(fields: readonly Field[]) {
  const shape: Record<string, z.ZodType> = {};
  for (const field of fields) {
    const schema = fieldSchema(field);
    if (field.type === "switch" || field.type === "list") {
      shape[field.name] = schema;
    } else if (field.required) {
      shape[field.name] = z.preprocess(
        emptyToNull,
        z.unknown().refine((value): boolean => value != null, `${field.label} is required`).pipe(schema),
      );
    } else {
      shape[field.name] = z.preprocess(emptyToNull, schema.nullable());
    }
  }
  // Unknown keys are refused, so a crafted request cannot set a column that has no field.
  return z.strictObject(shape);
}

export type FormValues = Record<string, string | boolean | string[]>;

/** Turns a database row into what the form inputs hold. */
export function toFormValues(fields: readonly Field[], record?: Record<string, unknown> | null): FormValues {
  return Object.fromEntries(
    fields.map((field) => {
      const value = record?.[field.name];
      switch (field.type) {
        case "switch":
          return [field.name, record ? Boolean(value) : Boolean(field.defaultOn)];
        case "list":
          return [field.name, Array.isArray(value) ? value : []];
        case "month":
          return [field.name, value instanceof Date ? value.toISOString().slice(0, 7) : ""];
        default:
          return [field.name, value == null ? "" : String(value)];
      }
    }),
  );
}
