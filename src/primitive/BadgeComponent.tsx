import React from "react";
import { Tooltip } from "../widget/TooltipComponent.js";
import { useIcon } from "../widget/IconContext.js";
import type { StatusTone } from "../layout/layoutShared.js";
import type { TooltipContent } from "../tooltip.js";

const TONE_CLASSES: ReadonlySet<string> = new Set(["blue", "green", "yellow", "orange", "red", "purple"]);

function normalizeTone(tone: unknown): StatusTone {
  if (!tone) return "blue";
  const value = String(tone).toLowerCase();
  return TONE_CLASSES.has(value) ? value as StatusTone : "blue";
}

export interface BadgeProps {
  /** The text or number shown (as text). */
  value: string | number | null | undefined;
  /** A secondary noun after the value ("3 open"); only a non-empty string renders. */
  label?: string | null;
  /** blue (default), green, yellow, orange, red or purple; anything else renders blue. */
  tone?: StatusTone | (string & {}) | null;
  /** Wrap the value in <strong>; defaults to true when a label shows. */
  emphasis?: boolean | null;
  tooltip?: TooltipContent;
  /** The data-sui-component marker (Status and StatCount render through Badge). */
  componentName?: string;
  /** A semantic icon name, rendered through the icon seam before the value. */
  icon?: string | null;
}

/**
 * Generic colored label primitive. The single source of truth for
 * categorical pills across the app — Chip, CountPill, and NumberPill all
 * collapse into Badge with variant props.
 *
 * Props:
 *  - value: primary display text or number (required for default + count variants)
 *  - label: optional secondary noun rendered after the value (count variant)
 *  - tone: blue | green | yellow | orange | red | purple (default blue)
 *  - emphasis: true to wrap the value in <strong> (default true for count, false otherwise)
 *  - tooltip: tooltip metadata object or string
 */
export function Badge({ value, label = null, tone = "blue", emphasis = null, tooltip = null, componentName = "Badge", icon = null }: BadgeProps) {
  // L3: optional leading glyph via the injected icon seam — no provider renders
  // nothing, so providerless markup (and the bucket-test pins) stay byte-identical.
  const renderIcon = useIcon();
  const resolvedTone = normalizeTone(tone);
  const text = String(value ?? "");
  const showLabel = typeof label === "string" && label.length > 0;
  const wrapInStrong = emphasis ?? showLabel;
  const defaultTooltip = {
    component: componentName,
    layer: "primitive",
    description: "Categorical label with tone-driven color; supports value, optional secondary noun, and count semantics.",
    values: { value: text, label: showLabel ? label : null, tone: resolvedTone }
  };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip}>
    <span
      className={`sui-badge sui-badge--${resolvedTone}`}
      data-sui-component={componentName}
      data-sui-tone={resolvedTone}
    >
      {icon ? renderIcon(icon, { size: 11, "aria-hidden": "true" }) : null}
      {wrapInStrong ? <strong>{text}</strong> : text}
      {showLabel ? <>{" "}<span className="sui-badge-label">{label}</span></> : null}
    </span>
  </Tooltip>;
}
