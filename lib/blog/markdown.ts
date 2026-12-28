/** Signs that pasted plain text was written as Markdown. */
export const looksLikeMarkdown = (text: string) => /^(#{1,6} |[-*+] |\d+\. |> |```|\|.+\|)|\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\)/m.test(text);

/** Takes a leading "# Title" off, and makes other top headings one level smaller. The page title is the only h1. */
export function splitMarkdown(source: string) {
  const text = source.replace(/\r\n?/g, "\n").replace(/^---\n[\s\S]*?\n---\n/, "").trim();
  const [, title, rest] = text.match(/^# +(.+?)#*(?:\n([\s\S]*))?$/) ?? [];
  let isCode = false;
  const body = (title ? (rest ?? "") : text)
    .split("\n")
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) isCode = !isCode;
      return isCode ? line : line.replace(/^# /, "## ");
    })
    .join("\n")
    .trim();
  return { title: title?.trim() ?? null, body };
}
