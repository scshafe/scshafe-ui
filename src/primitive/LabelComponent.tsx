import React from "react";
import { Tooltip } from "../widget/TooltipComponent.js";
import type { TooltipContent } from "../tooltip.js";

export interface LabelProps {
  /** The id of the form control this label is for. */
  htmlFor?: string | null;
  /** The label text. */
  children?: React.ReactNode;
  /** Append a visual required marker. */
  required?: boolean;
  tooltip?: TooltipContent;
}

/**
 * Atomic form label. Renders a <label> element with consistent typography
 * and an optional required marker. Pairs with Description below it and a
 * field control beside it.
 *
 * Props:
 *  - htmlFor: id of the form control this label is for
 *  - children: label text
 *  - required: when true, append a visual required marker
 *  - tooltip: tooltip metadata object or string
 */
export function Label({ htmlFor = null, children, required = false, tooltip = null }: LabelProps) {
  const defaultTooltip = {
    component: "Label",
    layer: "primitive",
    description: "Atomic form label that pairs with a Description and a field control.",
    values: { required }
  };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip}>
    <label
      htmlFor={htmlFor ?? undefined}
      className="sui-label"
      data-sui-component="Label"
    >
      {children}
      {required ? <span className="sui-label-required" aria-hidden="true"> *</span> : null}
    </label>
  </Tooltip>;
}
