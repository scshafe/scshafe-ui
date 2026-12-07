import React from "react";
import { Tooltip } from "../widget/TooltipComponent.js";
import type { TooltipContent } from "../tooltip.js";

const KINDS: ReadonlySet<string> = new Set(["uuid", "slug", "hash", "id"]);

export type IdentifierKind = "uuid" | "slug" | "hash" | "id";
export type IdentifierTruncate = "head" | "tail" | "middle";

export interface IdentifierProps {
  /** The identifier. */
  value: string | null | undefined;
  /** uuid, slug, hash or id (default); anything else renders as id. */
  kind?: IdentifierKind | (string & {});
  /** Shorten a long value: "head", "tail" or "middle"; null (default) shows it whole. A
   * shortened value shows the whole one as its tooltip. */
  truncate?: IdentifierTruncate | null;
  tooltip?: TooltipContent;
}

function truncate(value: unknown, mode: IdentifierTruncate): string {
  if (!value || typeof value !== "string") return "";
  if (mode === "head") return value.length > 16 ? `${value.slice(0, 16)}…` : value;
  if (mode === "tail") return value.length > 16 ? `…${value.slice(-12)}` : value;
  if (mode === "middle") return value.length > 18 ? `${value.slice(0, 8)}…${value.slice(-6)}` : value;
  return value;
}

/**
 * Atomic primitive for displaying a stable identifier (UUID, slug, hash,
 * arbitrary ID). Renders monospace text with kind-aware semantics; the
 * Copyable composite wraps Identifier to add the copy affordance.
 *
 * Props:
 *  - value: the identifier string
 *  - kind: uuid | slug | hash | id (default "id")
 *  - truncate: null | "head" | "tail" | "middle" (default null = full)
 *  - tooltip: tooltip metadata object or string
 */
export function Identifier({ value, kind = "id", truncate: truncateMode = null, tooltip = null }: IdentifierProps) {
  const resolvedKind = KINDS.has(kind) ? kind : "id";
  const displayed = truncateMode ? truncate(value ?? "", truncateMode) : String(value ?? "");
  const effectiveTooltip = tooltip ?? (truncateMode ? value : null);
  const defaultTooltip = {
    component: "Identifier",
    layer: "primitive",
    description: "Monospace identifier display; kind annotates the value's role (uuid / slug / hash / id) for the dev-UX overlay.",
    values: { value, kind: resolvedKind, truncate: truncateMode ?? "full" }
  };
  return <Tooltip tooltip={effectiveTooltip} fallback={defaultTooltip}>
    <code
      className={`sui-identifier sui-identifier-${resolvedKind}`}
      data-sui-component="Identifier"
      data-sui-kind={resolvedKind}
    >{displayed}</code>
  </Tooltip>;
}
