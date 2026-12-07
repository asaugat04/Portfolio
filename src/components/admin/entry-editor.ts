import {
  contentSchemas,
  type ContentData,
  type Section,
} from "@/schemas/content";
import type { EditorField } from "@/components/admin/editor-field";

const editorFields = {
  about: [
    {
      key: "greeting",
      label: "Welcome text",
    },
    {
      key: "name",
      label: "Name",
    },
    {
      key: "role",
      label: "Role",
    },
    {
      key: "description",
      label: "About description",
      type: "textarea",
    },
    {
      key: "image",
      label: "Illustration",
      type: "image",
    },
  ],
  certifications: [
    {
      key: "title",
      label: "Certification title",
    },
    {
      key: "description",
      label: "Description",
      type: "textarea",
    },
    {
      key: "image",
      label: "Certificate image",
      type: "image",
    },
  ],
  "contact-details": [
    {
      key: "name",
      label: "Display name",
    },
    {
      key: "email",
      label: "Public email",
      type: "email",
    },
    {
      key: "phone",
      label: "Phone number",
    },
    {
      key: "location",
      label: "Location",
    },
    {
      key: "image",
      label: "Profile photo",
      type: "image",
    },
  ],
  education: [
    {
      key: "year",
      label: "Year",
    },
    {
      key: "title",
      label: "Qualification",
    },
    {
      key: "organization",
      label: "Institution",
    },
    {
      key: "lineBreak",
      label: "Institution on a new line",
      type: "checkbox",
    },
  ],
  experience: [
    {
      key: "year",
      label: "Year",
    },
    {
      key: "title",
      label: "Position",
    },
    {
      key: "organization",
      label: "Organization",
    },
    {
      key: "description",
      label: "Description",
      type: "textarea",
    },
  ],
  projects: [
    {
      key: "title",
      label: "Project name",
    },
    {
      key: "subtitle",
      label: "Subtitle",
    },
    {
      key: "tags",
      label: "Technologies",
      type: "lines",
    },
    {
      key: "highlights",
      label: "Highlights",
      type: "lines",
    },
    {
      key: "image",
      label: "Project image (optional)",
      type: "image",
    },
    {
      key: "liveUrl",
      label: "Live project URL (optional)",
      type: "url",
    },
    {
      key: "codeUrl",
      label: "View code URL (optional)",
      type: "url",
    },
  ],
  resume: [
    {
      key: "url",
      label: "R\u00e9sum\u00e9 PDF",
      type: "pdf",
    },
    {
      key: "filename",
      label: "Download filename",
    },
  ],
  skills: [
    {
      key: "title",
      label: "Category",
    },
    {
      key: "description",
      label: "Skills",
      type: "textarea",
    },
  ],
  "social-links": [
    {
      key: "title",
      label: "Platform name",
    },
    {
      key: "url",
      label: "Profile URL",
      type: "url",
    },
    {
      key: "icon",
      label: "Icon",
      type: "icon",
    },
  ],
} satisfies { [K in Section]: (EditorField & { key: keyof ContentData<K> })[] };

export function getEntryEditor(section: Section) {
  const fields: EditorField[] = editorFields[section];
  return {
    fields,
    initialValues(data: Record<string, unknown> = {}) {
      return Object.fromEntries(
        fields.map(({ key, type }) => {
          const value = data[key];
          return [
            key,
            Array.isArray(value)
              ? value.join("\n")
              : typeof value === "boolean" || typeof value === "string"
                ? value
                : type === "checkbox"
                  ? true
                  : "",
          ];
        }),
      ) as Record<string, string | boolean>;
    },
    input(values: Record<string, string | boolean>, selectedKey?: string) {
      const data = Object.fromEntries(
        fields.map(({ key, type }) => [
          key,
          type === "lines"
            ? String(values[key])
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
            : values[key],
        ]),
      );
      const result = contentSchemas[section].safeParse(data);
      const uploadKey = fields.find(
        (field) => field.type === "image" || field.type === "pdf",
      )?.key;
      const error =
        !result.success &&
        result.error.issues.some(
          (issue) =>
            !uploadKey ||
            selectedKey !== uploadKey ||
            issue.path[0] !== uploadKey,
        )
          ? result.error.issues
              .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
              .join(". ")
          : undefined;
      return { data, error };
    },
  };
}
