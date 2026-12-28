"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { deleteRecord, saveContact, savePageSeo, saveProfile, saveRecord } from "@/app/(admin)/admin/actions";
import { adminScreens } from "@/config/admin-navigation";
import type { SeoPageKey } from "@/config/pages";
import type { FormValues } from "@/lib/admin/fields";
import type { MediaItem } from "@/lib/admin/repository";
import { contactFields, getResource, profileFields, seoFields, type ResourceKey } from "@/lib/admin/resources";
import { ConfirmButton } from "./confirm-button";
import { RecordForm } from "./record-form";
import { runAction } from "./run-action";
import { SearchPreview } from "./search-preview";

export function RecordEditor({ resource, id, title, values, media }: {
  resource: ResourceKey;
  id: string | null;
  title: string;
  values: FormValues;
  media: MediaItem[];
}) {
  const router = useRouter();
  const { fields, singular } = getResource(resource);
  const list = adminScreens.list(resource);
  const isPost = resource === "posts";
  return (
    <RecordForm
      fields={fields}
      values={values}
      media={media}
      submitLabel={id ? "Save changes" : `Add ${singular}`}
      savedMessage={id ? "Changes saved" : "Added"}
      returnTo={id ? undefined : (saved) => (isPost ? adminScreens.record(resource, (saved as { id: string }).id) : list)}
      draftKey={isPost ? `draft:${resource}:${id ?? "new"}` : undefined}
      footnote={isPost ? (inputs) => <SearchPreview inputs={inputs} /> : undefined}
      save={(input) => saveRecord({ resource, id, values: input })}
      extra={
        id && (
          <ConfirmButton
            label="Delete"
            question={`Delete “${title}”?`}
            detail="It disappears from the site at once. This cannot be undone. To hide it instead, turn off “Show on the site”."
            onConfirm={async () => {
              const result = await runAction(() => deleteRecord({ resource, id }), "Deleted");
              if (!result.ok) return;
              localStorage.removeItem(`draft:${resource}:${id}`);
              router.push(list);
            }}
          />
        )
      }
    />
  );
}

export function ProfileEditor({ values, media }: { values: FormValues; media: MediaItem[] }) {
  return <RecordForm fields={profileFields} values={values} media={media} save={saveProfile} />;
}

export function ContactEditor({ values }: { values: FormValues }) {
  return <RecordForm fields={contactFields} values={values} save={saveContact} />;
}

export function SeoEditor({ pageKey, values, media }: { pageKey: SeoPageKey; values: FormValues; media: MediaItem[] }) {
  const save = useMemo(() => (input: FormValues) => savePageSeo({ key: pageKey, values: input }), [pageKey]);
  return <RecordForm fields={seoFields} values={values} media={media} save={save} />;
}
