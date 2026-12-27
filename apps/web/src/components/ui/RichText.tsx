import { Fragment, type ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * Renders the small Markdown-style format admins write blog posts in, as React elements
 * (never raw HTML, so pasted text cannot inject scripts). Works on the server and in the
 * admin preview.
 *
 *   ## Heading / ### Smaller heading      - item / 1. item lists
 *   **bold**  *italic*  [link text](https://…)      > quote
 *   ![photo description](https://…/photo.jpg)  on its own line
 *   ?? Question            FAQ item: the lines under it (same block) are the answer;
 *   Answer text…           FAQ items in a row become one collapsing list
 *
 * Blank lines separate paragraphs.
 */

const SAFE_URL = /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i;
const safeUrl = (url: string) => (SAFE_URL.test(url) ? url : null);
const isExternal = (url: string) => /^https?:\/\//i.test(url);

/** 1: **bold**, 2: *italic*, 3: _italic_ (not inside words like file_name), 4–5: [label](href) */
const INLINE = /\*\*(.+?)\*\*|\*([^*\n]+?)\*|\b_([^_\n]+?)_\b|\[([^\]\n]+)\]\(([^)\s]+)\)/g;

/** **bold**, *italic* / _italic_ and [links](url) inside one block of text. */
function inline(text: string, key = "i"): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let n = 0;
  for (const m of text.matchAll(INLINE)) {
    const at = m.index;
    if (at > last) out.push(text.slice(last, at));
    const [, bold, star, underscore, label, link] = m;
    const italic = star ?? underscore;
    const k = `${key}-${n++}`;
    if (bold !== undefined) out.push(<strong key={k}>{inline(bold, k)}</strong>);
    else if (italic !== undefined) out.push(<em key={k}>{inline(italic, k)}</em>);
    else if (label !== undefined && link !== undefined) {
      const href = safeUrl(link);
      out.push(
        href ? (
          <a
            key={k}
            href={href}
            className="font-semibold text-gold-700 underline underline-offset-2 hover:text-cocoa-900"
            {...(isExternal(href) ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}
          >
            {label}
          </a>
        ) : (
          label
        ),
      );
    }
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Lines of one paragraph, joined with line breaks. */
function lines(block: string[], key: string): ReactNode[] {
  return block.map((line, i) => (
    <Fragment key={`${key}-${i}`}>
      {i > 0 && <br />}
      {inline(line, `${key}-${i}`)}
    </Fragment>
  ));
}

const IMAGE = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;
const BULLET = /^[-*]\s+/;
const NUMBER = /^\d+[.)]\s+/;

function block(raw: string, key: string): ReactNode {
  const rows = raw.split("\n").map((l) => l.trimEnd());
  const first = rows[0] ?? "";

  const heading = /^(#{1,3})\s+(.*)$/.exec(first);
  if (heading && rows.length === 1) {
    const text = inline(heading[2] ?? "", key);
    return heading[1] === "###" ? (
      <h3 key={key} className="mt-4 mb-0 text-2xl text-cocoa-900">
        {text}
      </h3>
    ) : (
      <h2 key={key} className="mt-6 mb-0 text-subsection text-cocoa-900">
        {text}
      </h2>
    );
  }

  const image = IMAGE.exec(first.trim());
  if (image && rows.length === 1) {
    const src = safeUrl(image[2] ?? "");
    if (src) {
      const alt = image[1] ?? "";
      return (
        <figure key={key} className="m-0 flex flex-col gap-2">
          {/* Any image address an admin pastes, so no next/image size or domain rules. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} loading="lazy" className="w-full rounded-[14px]" />
          {alt && <figcaption className="text-center text-sm text-ink-muted">{alt}</figcaption>}
        </figure>
      );
    }
  }

  if (rows.every((r) => BULLET.test(r))) {
    return (
      <ul key={key} className="m-0 flex list-disc flex-col gap-1.5 pl-6">
        {rows.map((r, i) => (
          <li key={i}>{inline(r.replace(BULLET, ""), `${key}-${i}`)}</li>
        ))}
      </ul>
    );
  }
  if (rows.every((r) => NUMBER.test(r))) {
    return (
      <ol key={key} className="m-0 flex list-decimal flex-col gap-1.5 pl-6">
        {rows.map((r, i) => (
          <li key={i}>{inline(r.replace(NUMBER, ""), `${key}-${i}`)}</li>
        ))}
      </ol>
    );
  }
  if (rows.every((r) => r.startsWith(">"))) {
    return (
      <blockquote
        key={key}
        className="m-0 border-l-4 border-gold-500 pl-5 font-serif text-xl leading-snug text-cocoa-900"
      >
        {lines(
          rows.map((r) => r.replace(/^>\s?/, "")),
          key,
        )}
      </blockquote>
    );
  }
  return (
    <p key={key} className="m-0">
      {lines(rows, key)}
    </p>
  );
}

const FAQ = /^\?\?\s+/;

/**
 * FAQ items in a row, as the same native <details name> accordion as the site's FAQ lists
 * (FaqList): one open at a time, keyboard-accessible, no JavaScript.
 */
function faqList(items: string[], key: string): ReactNode {
  return (
    <div key={key} className="flex flex-col gap-2.5">
      {items.map((raw, i) => {
        const [question = "", ...answer] = raw.split("\n").map((l) => l.trimEnd());
        const k = `${key}-${i}`;
        return (
          <details
            key={k}
            name={key}
            open={i === 0}
            className="group overflow-hidden rounded-[14px] bg-cream-100"
          >
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-[18px] text-base leading-snug font-semibold text-cocoa-900 [&::-webkit-details-marker]:hidden">
              {inline(question.replace(FAQ, ""), `${k}-q`)}
              <span aria-hidden="true" className="text-xl text-gold-700">
                <span className="group-open:hidden">+</span>
                <span className="hidden group-open:inline">−</span>
              </span>
            </summary>
            {answer.some((l) => l.trim()) && (
              <p className="m-0 px-5 pb-[18px] text-[15px] leading-relaxed text-ink-muted">
                {lines(answer, `${k}-a`)}
              </p>
            )}
          </details>
        );
      })}
    </div>
  );
}

export function RichText({ text, className }: { text: string; className?: string }) {
  const blocks = text
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((b) => b.replace(/^\n+|\n+$/g, ""))
    .filter((b) => b.trim());

  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    if (!FAQ.test(blocks[i] ?? "")) {
      out.push(block(blocks[i] ?? "", `b${i}`));
      continue;
    }
    const start = i;
    const items: string[] = [];
    while (i < blocks.length && FAQ.test(blocks[i] ?? "")) items.push(blocks[i++] ?? "");
    i--;
    out.push(faqList(items, `faq${start}`));
  }

  return (
    <div className={cn("flex flex-col gap-5 text-[17px] leading-[1.75] text-ink", className)}>
      {out}
    </div>
  );
}
