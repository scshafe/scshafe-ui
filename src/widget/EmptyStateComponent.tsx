import React from "react";
import { Tooltip } from "./TooltipComponent.js";
import { useIcon } from "./IconContext.js";
import type { TooltipContent } from "../tooltip.js";

interface EmptyStateOwnProps {
  /** The content; when absent, `message`. */
  children?: React.ReactNode;
  message?: React.ReactNode;
  className?: string;
  /** The data-sui-component marker (default "EmptyState"). */
  componentName?: string;
  /** For example "status" for a loading message. */
  role?: React.AriaRole;
  tooltip?: TooltipContent;
  /** A semantic icon name, rendered through the icon seam before the content. */
  icon?: string | null;
}

/** EmptyState; other props go to its <div>. */
export interface EmptyStateProps extends EmptyStateOwnProps, Omit<React.HTMLAttributes<HTMLDivElement>, keyof EmptyStateOwnProps> {}

export function EmptyState({ children, message, className, componentName = "EmptyState", role, tooltip, icon = null, ...rest }: EmptyStateProps) {
  const renderIcon = useIcon();
  const content = children ?? message;
  const defaultTooltip = {
    component: componentName,
    layer: "widget",
    description: "Reusable empty, loading, or unavailable-state message.",
    values: { className: className ?? "none", role: role ?? "none", message: typeof content === "string" ? content : "custom content" }
  };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip} as="div">
    <div
      className={["sui-empty-state", className].filter(Boolean).join(" ")}
      data-sui-component={componentName}
      role={role}
      {...rest}
    >{icon ? <span className="sui-empty-icon">{renderIcon(icon, { size: 20, "aria-hidden": "true" })}</span> : null}{content}</div>
  </Tooltip>;
}
