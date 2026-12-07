import React from "react";
import { Tooltip } from "../widget/TooltipComponent.js";
import type { TooltipContent } from "../tooltip.js";

export interface DescriptionProps {
  /** The descriptive text. */
  children?: React.ReactNode;
  /** "muted" (default) or "default". */
  tone?: "muted" | "default";
  tooltip?: TooltipContent;
}

/**
 * Helper / descriptive text primitive. Pairs with Label above and a field
 * control beside; also used standalone under section Titles or inside
 * Cards.
 *
 * Props:
 *  - children: descriptive text
 *  - tone: default | muted (default "muted")
 *  - tooltip: tooltip metadata object or string
 */
export function Description({ children, tone = "muted", tooltip = null }: DescriptionProps) {
  const defaultTooltip = {
    component: "Description",
    layer: "primitive",
    description: "Short helper or contextual text shown next to a Title, Label, or field.",
    values: { tone }
  };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip}>
    <p
      className={`sui-description sui-description-${tone}`}
      data-sui-component="Description"
    >{children}</p>
  </Tooltip>;
}
