import React from "react";
import { Status } from "../primitive/StatusComponent.js";
import { MarkdownContent } from "../MarkdownContentComponent.js";
import { Tooltip } from "./TooltipComponent.js";
import type { TooltipContent } from "../tooltip.js";

/** One section of a message. */
export interface MessageBubblePart {
  id: string;
  /** A small label above the content. */
  label?: React.ReactNode;
  /** Render `content` as markdown (MarkdownContent); otherwise as text. */
  markdown?: boolean;
  content: string;
}

export interface MessageBubbleMessage {
  /** "assistant" (default), "user", or another role: the class sui-message--<role>. */
  role?: string;
  title?: React.ReactNode;
  timeLabel?: React.ReactNode;
  /** A workflow state shown as a Status. */
  status?: string | null;
  statusTooltip?: TooltipContent;
  /** Marks the final message of a turn. */
  isFinal?: boolean;
  /** The avatar text; defaults to the role's first two letters. */
  avatar?: React.ReactNode;
  /** The parts group's accessible name; defaults to "<title> content". */
  ariaLabel?: string;
  parts?: ReadonlyArray<MessageBubblePart>;
}

export interface MessageBubbleProps {
  message: MessageBubbleMessage;
  tooltip?: TooltipContent;
}

export function MessageBubble({ message, tooltip }: MessageBubbleProps) {
  const role = message.role ?? "assistant";
  const defaultTooltip = {
    component: "MessageBubble",
    layer: "widget",
    description: "Chat-style message wrapper with role, status, and content slots.",
    values: { role, title: message.title, partCount: message.parts?.length ?? 0, status: message.status ?? "none" }
  };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip} as="div">
    <article
      className={`sui-message sui-message--${role}${message.isFinal ? " sui-message--final" : ""}`}
      data-sui-component="MessageBubble"
    >
      <span className="sui-message-avatar" aria-hidden="true">{message.avatar ?? role.slice(0, 2).toUpperCase()}</span>
      <div className="sui-message-bubble">
        <div className="sui-message-toolbar">
          <span><strong>{message.title}</strong>{message.timeLabel ? <small>{message.timeLabel}</small> : null}</span>
          {message.status ? <span className="sui-message-toolbar-actions"><Status state={message.status} tooltip={message.statusTooltip} /></span> : null}
        </div>
        <div className="sui-message-parts" role="group" aria-label={message.ariaLabel ?? `${message.title} content`}>
          {(message.parts ?? []).map((part) => <section key={part.id} className="sui-message-part">
            {part.label ? <small className="sui-message-part-label">{part.label}</small> : null}
            {part.markdown ? <MarkdownContent value={part.content} className="sui-message-markdown" /> : <p>{part.content}</p>}
          </section>)}
        </div>
      </div>
    </article>
  </Tooltip>;
}
