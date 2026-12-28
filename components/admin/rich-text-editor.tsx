"use client";

import { Image } from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";
import { Markdown } from "@tiptap/markdown";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import clsx from "clsx";
import {
  Bold, Code, FileUp, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Minus, Quote, Redo2, SquareCode, Strikethrough, Table, Undo2,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { inputClass } from "@/components/ui/field";
import { blogLimits } from "@/config/limits";
import type { MediaItem } from "@/lib/admin/repository";
import { looksLikeMarkdown, splitMarkdown } from "@/lib/blog/markdown";
import { isLibraryImage } from "@/lib/media/url";
import { ImageDialog } from "./media-library";
import { uploadImage } from "./upload-image";

const extensions = [
  StarterKit.configure({
    // The post title is the h1. Underlined words would look like links.
    heading: { levels: [2, 3, 4] },
    underline: false,
    link: { openOnClick: false, defaultProtocol: "https", HTMLAttributes: { target: null, rel: null } },
  }),
  Image,
  TableKit,
  Placeholder.configure({ placeholder: "Write, paste Markdown, or drop an image here" }),
  Markdown,
];

/** The editor keeps an empty line at the end to click into. It is not part of the post. */
const toHtml = (editor: Editor) => editor.getHTML().replace(/(<p><\/p>)+$/, "");

/** Visitors only get images from the media library, so others are left out here, where it can be said. */
function withoutForeignImages(text: string, pattern: RegExp) {
  const kept = text.replace(pattern, (image, src: string) => (isLibraryImage(src) ? image : ""));
  if (kept !== text) toast.error("Images from other sites were left out. Upload them with the image button.");
  return kept;
}

const htmlImage = /<img\b[^>]*?\bsrc\s*=\s*["']?([^"'\s>]*)[^>]*>/gi;
const markdownImage = /!\[[^\]]*\]\(\s*<?([^)\s>]+)[^)]*\)/g;

const imageAttributes = ({ url, width, height }: MediaItem) => ({ src: url, alt: "", ...(width && height && { width, height }) });

type Props = {
  id: string;
  label: string;
  value: string;
  media: MediaItem[];
  isInvalid?: boolean;
  onChange: (html: string) => void;
  /** Called with the "# Title" of pasted or imported Markdown. Returns false to keep it in the text. */
  onTitle?: (title: string) => boolean;
};

export default function RichTextEditor({ id, label, value, media, isInvalid, onChange, onTitle }: Props) {
  const lastHtml = useRef(value);
  const latest = useRef({ onChange, onTitle });
  useEffect(() => {
    latest.current = { onChange, onTitle };
  });

  function insertMarkdown(editor: Editor, text: string) {
    const { title, body } = splitMarkdown(withoutForeignImages(text, markdownImage));
    const isTaken = !title || latest.current.onTitle?.(title);
    editor.chain().focus().insertContent(isTaken ? body : `## ${title}\n\n${body}`, { contentType: "markdown" }).run();
  }

  async function insertFiles(editor: Editor, files: File[], position?: number) {
    for (const file of files) {
      const item = await uploadImage(file);
      if (!item || editor.isDestroyed) continue;
      const at = Math.min(position ?? editor.state.selection.to, editor.state.doc.content.size);
      editor.chain().insertContentAt(at, { type: "image", attrs: imageAttributes(item) }).run();
    }
  }

  const imagesIn = (data: DataTransfer | null) => [...(data?.files ?? [])].filter((file) => file.type.startsWith("image/"));

  const editor = useEditor({
    // Next.js hides visited screens and shows them again. The editor has to be made anew each time.
    immediatelyRender: false,
    extensions,
    content: value,
    editorProps: {
      attributes: { id, role: "textbox", "aria-multiline": "true", "aria-label": label, class: "prose prose-lg prose-site min-h-96 outline-none" },
      transformPastedHTML: (html) => withoutForeignImages(html, htmlImage),
      handlePaste: (_view, event) => {
        const data = event.clipboardData;
        if (!data || !editor || editor.isActive("codeBlock")) return false;
        const files = imagesIn(data);
        const text = data.getData("text/plain");
        // Word processors add a picture of the text, so files only count when there is no text.
        if (files.length > 0 && !text) {
          void insertFiles(editor, files);
          return true;
        }
        const isFormatted = data.types.includes("text/html") && !data.types.includes("vscode-editor-data");
        if (isFormatted || !looksLikeMarkdown(text)) return false;
        insertMarkdown(editor, text);
        return true;
      },
      handleDrop: (view, event) => {
        const files = imagesIn(event.dataTransfer);
        if (!editor || files.length === 0) return false;
        event.preventDefault();
        void insertFiles(editor, files, view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos);
        return true;
      },
    },
    onUpdate: ({ editor: current }) => {
      const html = toHtml(current);
      if (html === lastHtml.current) return;
      lastHtml.current = html;
      latest.current.onChange(html);
    },
  });

  // A restored draft or a fresh copy from the server arrives as a new value.
  useEffect(() => {
    if (!editor || value === lastHtml.current) return;
    lastHtml.current = value;
    editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);

  if (!editor) return null;
  return (
    <div className={clsx("min-w-0 rounded-key border bg-panel focus-within:border-ink focus-within:ring-1 focus-within:ring-ink", isInvalid ? "border-2 border-danger" : "border-input-line")}>
      <Toolbar editor={editor} media={media} onImport={(text) => insertMarkdown(editor, text)} />
      <EditorContent editor={editor} className="editor-body cursor-text px-4 py-6 sm:px-8" onClick={(event) => event.target === event.currentTarget && editor.commands.focus("end")} />
      <WordCount editor={editor} />
    </div>
  );
}

function WordCount({ editor }: { editor: Editor }) {
  const words = useEditorState({ editor, selector: ({ editor: current }) => current.getText().split(/\s+/).filter(Boolean).length });
  return (
    <p className="border-t border-line px-4 py-2.5 text-small text-mute sm:px-8">
      {words} {words === 1 ? "word" : "words"}, {Math.max(1, Math.round(words / blogLimits.wordsPerMinute))} min read
    </p>
  );
}

function ToolButton({ icon: Icon, label, isActive, onClick, disabled }: { icon: LucideIcon; label: string; isActive?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={isActive}
      disabled={disabled}
      // Pressing a button must not take the selection away from the text.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={clsx("grid size-10 shrink-0 place-items-center rounded-key disabled:opacity-35 pointer-coarse:size-11", isActive ? "bg-brand text-on-brand" : "hover:bg-paper")}
    >
      <Icon aria-hidden="true" size={19} />
    </button>
  );
}

const Divider = () => <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-line" />;
const extraButton = "min-h-10 rounded-key px-2.5 text-small font-semibold hover:bg-paper";

function Toolbar({ editor, media, onImport }: { editor: Editor; media: MediaItem[]; onImport: (markdown: string) => void }) {
  const images = useRef<HTMLDialogElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState<string | null>(null);
  const on = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      strike: current.isActive("strike"),
      code: current.isActive("code"),
      h2: current.isActive("heading", { level: 2 }),
      h3: current.isActive("heading", { level: 3 }),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
      blockquote: current.isActive("blockquote"),
      codeBlock: current.isActive("codeBlock"),
      link: current.isActive("link"),
      image: current.isActive("image"),
      table: current.isActive("table"),
      alt: String(current.getAttributes("image").alt ?? ""),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();

  function applyLink() {
    const typed = link?.trim() ?? "";
    setLink(null);
    if (!typed) return void run().extendMarkRange("link").unsetLink().run();
    const href = /^(https?:|mailto:|[/#])/i.test(typed) ? typed : `https://${typed}`;
    if (editor.state.selection.empty && !on.link) {
      run().insertContent({ type: "text", text: typed, marks: [{ type: "link", attrs: { href } }] }).run();
    } else if (!run().extendMarkRange("link").setLink({ href }).run()) {
      toast.error("That address cannot be used as a link.");
    }
  }

  return (
    <div className="sticky top-16 z-20 rounded-t-key border-b border-line bg-panel p-1.5">
      <div role="toolbar" aria-label="Formatting" className="flex items-center gap-0.5 max-sm:overflow-x-auto sm:flex-wrap">
        <ToolButton icon={Heading2} label="Heading" isActive={on.h2} onClick={() => run().toggleHeading({ level: 2 }).run()} />
        <ToolButton icon={Heading3} label="Small heading" isActive={on.h3} onClick={() => run().toggleHeading({ level: 3 }).run()} />
        <Divider />
        <ToolButton icon={Bold} label="Bold" isActive={on.bold} onClick={() => run().toggleBold().run()} />
        <ToolButton icon={Italic} label="Italic" isActive={on.italic} onClick={() => run().toggleItalic().run()} />
        <ToolButton icon={Strikethrough} label="Strikethrough" isActive={on.strike} onClick={() => run().toggleStrike().run()} />
        <ToolButton icon={Code} label="Code in a sentence" isActive={on.code} onClick={() => run().toggleCode().run()} />
        <ToolButton icon={Link2} label="Link" isActive={on.link || link !== null} onClick={() => setLink(link === null ? String(editor.getAttributes("link").href ?? "") : null)} />
        <Divider />
        <ToolButton icon={List} label="Bulleted list" isActive={on.bulletList} onClick={() => run().toggleBulletList().run()} />
        <ToolButton icon={ListOrdered} label="Numbered list" isActive={on.orderedList} onClick={() => run().toggleOrderedList().run()} />
        <ToolButton icon={Quote} label="Quote" isActive={on.blockquote} onClick={() => run().toggleBlockquote().run()} />
        <ToolButton icon={SquareCode} label="Code block" isActive={on.codeBlock} onClick={() => run().toggleCodeBlock().run()} />
        <Divider />
        <ToolButton icon={ImagePlus} label="Add an image" onClick={() => images.current?.showModal()} />
        <ToolButton icon={Table} label="Add a table" disabled={on.table} onClick={() => run().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />
        <ToolButton icon={Minus} label="Line across the page" onClick={() => run().setHorizontalRule().run()} />
        <Divider />
        <ToolButton icon={Undo2} label="Undo" disabled={!on.canUndo} onClick={() => run().undo().run()} />
        <ToolButton icon={Redo2} label="Redo" disabled={!on.canRedo} onClick={() => run().redo().run()} />
        <ToolButton icon={FileUp} label="Import a Markdown file" onClick={() => file.current?.click()} />
      </div>

      {link !== null && (
        <div className="flex flex-wrap items-center gap-2 px-1 pt-2 pb-1">
          <input
            autoFocus
            aria-label="Link address"
            placeholder="https://"
            value={link}
            onChange={(event) => setLink(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setLink(null);
              if (event.key !== "Enter") return;
              // Enter would otherwise save the whole post.
              event.preventDefault();
              applyLink();
            }}
            className={clsx(inputClass, "min-w-0 flex-1")}
          />
          <button type="button" className={extraButton} onClick={applyLink}>{on.link && !link.trim() ? "Remove link" : "Apply link"}</button>
        </div>
      )}
      {on.image && (
        <label className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 pt-2 pb-1 text-small font-semibold">
          Describe the image
          <input
            value={on.alt}
            maxLength={200}
            placeholder="For people who cannot see it"
            onChange={(event) => editor.commands.updateAttributes("image", { alt: event.target.value })}
            onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
            className={clsx(inputClass, "min-w-48 flex-1 font-normal")}
          />
        </label>
      )}
      {on.table && (
        <div role="group" aria-label="Table" className="flex flex-wrap gap-1 pt-1.5">
          <button type="button" className={extraButton} onClick={() => run().addRowAfter().run()}>Add row</button>
          <button type="button" className={extraButton} onClick={() => run().addColumnAfter().run()}>Add column</button>
          <button type="button" className={extraButton} onClick={() => run().deleteRow().run()}>Delete row</button>
          <button type="button" className={extraButton} onClick={() => run().deleteColumn().run()}>Delete column</button>
          <button type="button" className={extraButton} onClick={() => run().deleteTable().run()}>Delete table</button>
        </div>
      )}

      <input
        ref={file}
        type="file"
        accept=".md,.markdown,.txt"
        className="sr-only"
        tabIndex={-1}
        aria-label="Markdown file"
        onChange={async (event) => {
          const chosen = event.target.files?.[0];
          event.target.value = "";
          if (!chosen) return;
          if (chosen.size > blogLimits.body) toast.error("That file is too long for one post.");
          else onImport(await chosen.text());
        }}
      />
      <ImageDialog ref={images} media={media} onChoose={(item) => run().insertContent({ type: "image", attrs: imageAttributes(item) }).run()} />
    </div>
  );
}
