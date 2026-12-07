import React from "react";
import { Tooltip } from "../widget/TooltipComponent.js";
import type { TooltipContent } from "../tooltip.js";

const LEVELS: ReadonlySet<number> = new Set([1, 2, 3, 4, 5, 6]);

function tagForLevel(level: number): "h1" | "h2" | "h3" | "h4" | "h5" | "h6" {
  return LEVELS.has(level) ? `h${level}` as "h1" : "h3";
}

export interface TitleProps {
  /** The title text. */
  children?: React.ReactNode;
  /** 1-6: the heading tag (default 3, an h3). */
  level?: number;
  tooltip?: TooltipContent;
}

/**
 * Atomic title primitive. Renders the appropriate semantic heading tag
 * (h1-h6) with consistent typography. Cards, Panels, and Readers
 * compose Title + Description; this keeps the title styling consistent
 * across them.
 *
 * Props:
 *  - children: title text
 *  - level: 1-6, default 3 (h3 — typical card / section heading)
 *  - tooltip: tooltip metadata object or string
 */
export function Title({ children, level = 3, tooltip = null }: TitleProps) {
  const Tag = tagForLevel(level);
  const defaultTooltip = {
    component: "Title",
    layer: "primitive",
    description: "Semantic heading text; level chooses the h1-h6 tag without changing the visual style scale globally.",
    values: { level }
  };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip}>
    <Tag
      className={`sui-title sui-title-h${level}`}
      data-sui-component="Title"
      data-sui-level={level}
    >{children}</Tag>
  </Tooltip>;
}
