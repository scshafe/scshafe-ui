import React from "react";
import { Tooltip } from "./widget/TooltipComponent.js";
import type { TooltipContent } from "./tooltip.js";

export interface MarkdownContentProps {
  /** The markdown text; a non-string renders nothing. */
  value?: string | null;
  className?: string;
  tooltip?: TooltipContent;
}

type MarkdownBlockData =
  | { type: "code"; language: string; text: string }
  | { type: "heading"; level: number; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string }
  | { type: "paragraph"; text: string };

function markdownText(value: unknown): string {
  return typeof value === "string" ? value.replace(/\r\n?/g, "\n") : "";
}

function safeMarkdownHref(value: unknown): string | null {
  // Read as a browser reads it: outer spaces and controls trimmed, tabs and newlines dropped.
  const href = typeof value === "string" ? value.replace(/^[\u0000- ]+|[\u0000- ]+$/g, "").replace(/[\t\n\r]/g, "") : "";
  if (!href) return null;
  // "//host", also spelled with backslashes (browsers read them as slashes), leaves the page's
  // origin: not a path. Same rule as safeUrl in @scshafe/ui/ssr.
  if (/^[/\\]{2}/.test(href)) return null;
  if (href.startsWith("#") || href.startsWith("/")) return href;
  try {
    const url = new URL(href);
    return ["http:", "https:", "mailto:"].includes(url.protocol) ? href : null;
  } catch {
    return null;
  }
}

function earliestToken(text: string, start: number): { token: string; index: number } | null {
  const candidates = ["`", "[", "**", "*"].map((token) => ({ token, index: text.indexOf(token, start) })).filter((entry) => entry.index >= 0);
  if (!candidates.length) return null;
  return candidates.sort((left, right) => left.index - right.index || right.token.length - left.token.length)[0] ?? null;
}

function renderInline(text: string, keyPrefix = "inline"): React.ReactNode[] {
  const source = markdownText(text);
  const nodes: React.ReactNode[] = [];
  let index = 0;
  let tokenIndex = 0;
  const pushText = (value: string | undefined) => {
    if (value) nodes.push(value);
  };

  while (index < source.length) {
    const found = earliestToken(source, index);
    if (!found) {
      pushText(source.slice(index));
      break;
    }
    if (found.index > index) pushText(source.slice(index, found.index));
    const tokenKey = `${keyPrefix}:${tokenIndex++}`;

    if (found.token === "`") {
      const end = source.indexOf("`", found.index + 1);
      if (end > found.index) {
        nodes.push(<code key={tokenKey}>{source.slice(found.index + 1, end)}</code>);
        index = end + 1;
        continue;
      }
    }

    if (found.token === "[") {
      const labelEnd = source.indexOf("](", found.index + 1);
      const hrefEnd = labelEnd >= 0 ? source.indexOf(")", labelEnd + 2) : -1;
      if (labelEnd > found.index && hrefEnd > labelEnd) {
        const label = source.slice(found.index + 1, labelEnd);
        const href = safeMarkdownHref(source.slice(labelEnd + 2, hrefEnd));
        if (href) {
          nodes.push(<a key={tokenKey} href={href} target={href.startsWith("#") || href.startsWith("/") ? undefined : "_blank"} rel={href.startsWith("#") || href.startsWith("/") ? undefined : "noreferrer"}>{renderInline(label, `${tokenKey}:label`)}</a>);
        } else {
          nodes.push(<React.Fragment key={tokenKey}>{renderInline(label, `${tokenKey}:label`)}</React.Fragment>);
        }
        index = hrefEnd + 1;
        continue;
      }
    }

    if (found.token === "**") {
      const end = source.indexOf("**", found.index + 2);
      if (end > found.index + 2) {
        nodes.push(<strong key={tokenKey}>{renderInline(source.slice(found.index + 2, end), `${tokenKey}:strong`)}</strong>);
        index = end + 2;
        continue;
      }
    }

    if (found.token === "*" && source[found.index + 1] !== "*") {
      const end = source.indexOf("*", found.index + 1);
      if (end > found.index + 1) {
        nodes.push(<em key={tokenKey}>{renderInline(source.slice(found.index + 1, end), `${tokenKey}:em`)}</em>);
        index = end + 1;
        continue;
      }
    }

    pushText(source[found.index]);
    index = found.index + 1;
  }

  return nodes;
}

function renderInlineWithBreaks(text: string, keyPrefix: string): React.ReactNode[] {
  return markdownText(text).split("\n").flatMap((line, index, lines) => {
    const nodes = renderInline(line, `${keyPrefix}:line:${index}`);
    return index < lines.length - 1 ? [...nodes, <br key={`${keyPrefix}:br:${index}`} />] : nodes;
  });
}

function parseMarkdownBlocks(value: unknown): MarkdownBlockData[] {
  const lines = markdownText(value).split("\n");
  const blocks: MarkdownBlockData[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] as string;
    const trimmed = line.trim();
    if (!trimmed) {
      index += 1;
      continue;
    }

    const fenceMatch = trimmed.match(/^```([^`]*)$/);
    if (fenceMatch) {
      const language = fenceMatch[1]?.trim().split(/\s+/)[0] ?? "";
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !(lines[index] as string).trim().startsWith("```")) {
        codeLines.push(lines[index] as string);
        index += 1;
      }
      if (index < lines.length) index += 1;
      blocks.push({ type: "code", language, text: codeLines.join("\n") });
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({ type: "heading", level: (headingMatch[1] as string).length, text: headingMatch[2] as string });
      index += 1;
      continue;
    }

    const unorderedMatch = trimmed.match(/^[-*+]\s+(.+)$/);
    if (unorderedMatch) {
      const items: string[] = [];
      while (index < lines.length) {
        const itemMatch = (lines[index] as string).trim().match(/^[-*+]\s+(.+)$/);
        if (!itemMatch) break;
        items.push(itemMatch[1] as string);
        index += 1;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }

    const orderedMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      const items: string[] = [];
      while (index < lines.length) {
        const itemMatch = (lines[index] as string).trim().match(/^\d+[.)]\s+(.+)$/);
        if (!itemMatch) break;
        items.push(itemMatch[1] as string);
        index += 1;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }

    const quoteMatch = trimmed.match(/^>\s?(.*)$/);
    if (quoteMatch) {
      const quoteLines: string[] = [];
      while (index < lines.length) {
        const itemMatch = (lines[index] as string).trim().match(/^>\s?(.*)$/);
        if (!itemMatch) break;
        quoteLines.push(itemMatch[1] as string);
        index += 1;
      }
      blocks.push({ type: "quote", text: quoteLines.join("\n") });
      continue;
    }

    const paragraphLines = [line];
    index += 1;
    while (index < lines.length) {
      const candidate = lines[index] as string;
      const candidateTrimmed = candidate.trim();
      if (!candidateTrimmed) break;
      if (/^```/.test(candidateTrimmed) || /^(#{1,6})\s+/.test(candidateTrimmed) || /^[-*+]\s+/.test(candidateTrimmed) || /^\d+[.)]\s+/.test(candidateTrimmed) || /^>\s?/.test(candidateTrimmed)) break;
      paragraphLines.push(candidate);
      index += 1;
    }
    blocks.push({ type: "paragraph", text: paragraphLines.join("\n") });
  }

  return blocks;
}

function MarkdownBlock({ block, index }: { block: MarkdownBlockData; index: number }) {
  const keyPrefix = `markdown:block:${index}`;
  if (block.type === "code") return <pre className="sui-markdown-code-block"><code>{block.text}</code></pre>;
  if (block.type === "heading") {
    const HeadingTag = `h${block.level}` as "h1";
    return <HeadingTag>{renderInline(block.text, `${keyPrefix}:heading`)}</HeadingTag>;
  }
  if (block.type === "list") {
    const ListTag = block.ordered ? "ol" : "ul";
    return <ListTag>{block.items.map((item, itemIndex) => <li key={`${keyPrefix}:item:${itemIndex}`}>{renderInlineWithBreaks(item, `${keyPrefix}:item:${itemIndex}`)}</li>)}</ListTag>;
  }
  if (block.type === "quote") return <blockquote>{renderInlineWithBreaks(block.text, `${keyPrefix}:quote`)}</blockquote>;
  return <p>{renderInlineWithBreaks(block.text, `${keyPrefix}:paragraph`)}</p>;
}

export function MarkdownContent({ value, className, tooltip }: MarkdownContentProps) {
  const blocks = parseMarkdownBlocks(value);
  const defaultTooltip = {
    component: "MarkdownContent",
    layer: "widget",
    description: "Safe structured markdown renderer for chat and detail surfaces.",
    values: { blocks: blocks.length, valueLength: markdownText(value).length }
  };
  if (!blocks.length) return null;
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip} as="div">
    <div
      className={["sui-markdown", className].filter(Boolean).join(" ")}
      data-sui-component="MarkdownContent"
    >{blocks.map((block, index) => <MarkdownBlock key={`markdown-block:${index}`} block={block} index={index} />)}</div>
  </Tooltip>;
}
