import React from "react";
import { Tooltip } from "../widget/TooltipComponent.js";
import { useIcon } from "../widget/IconContext.js";
import type { TooltipContent } from "../tooltip.js";

/** The button styles the stylesheet defines; another string adds the class sui-button-<variant>. */
export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "chip" | "tab" | (string & {});

interface ButtonOwnProps {
  /** A semantic icon name, rendered through the icon seam. */
  icon?: string | null;
  /** primary, secondary (Button's default), ghost (IconButton's default), danger, chip, tab. */
  variant?: ButtonVariant | null;
  /** "mini" for the compact size; anything else is the default size. */
  size?: "mini" | "default" | null;
  tooltip?: TooltipContent;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

/** Button: the label is `children`, or `label` when there are none. Other props go to the
 * <button>. */
export interface ButtonProps extends ButtonOwnProps, Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonOwnProps> {
  label?: React.ReactNode;
}

/** IconButton: `label` is the accessible name (aria-label); `children` replace the icon. */
export interface IconButtonProps extends ButtonOwnProps, Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonOwnProps> {
  label?: string;
}

interface ButtonClassOptions {
  variant?: string | null;
  size?: string | null;
  iconOnly?: boolean;
  className?: string | null;
}

function buttonClassName({ variant = "secondary", size = null, iconOnly = false, className = null }: ButtonClassOptions = {}): string {
  return [
    "sui-button",
    variant ? `sui-button-${variant}` : null,
    size === "mini" ? "sui-button-mini" : null,
    iconOnly ? "sui-button-icon" : null,
    className
  ].filter(Boolean).join(" ");
}

export function Button({ label, children, icon, variant = "secondary", size, tooltip, className, disabled = false, type = "button", ...rest }: ButtonProps) {
  // C1: icon-name strings resolve through the INJECTED renderer (the host's
  // icon set, or nothing under the default).
  const renderIcon = useIcon();
  const renderedLabel = children ?? label;
  const defaultTooltip = {
    component: "Button",
    layer: "primitive",
    description: "Command button with configurable tone, optional icon, disabled state, and tooltip.",
    values: { label: label ?? renderedLabel, variant, size: size ?? "default", disabled }
  };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip}>
    <button
      type={type}
      className={buttonClassName({ variant, size, className })}
      disabled={disabled}
      data-sui-component="Button"
      {...rest}
    >
      {icon ? renderIcon(icon, { size: 14, "aria-hidden": "true" }) : null}
      {renderedLabel}
    </button>
  </Tooltip>;
}

export function IconButton({ label, icon, variant = "ghost", size, tooltip, className, disabled = false, type = "button", children, ...rest }: IconButtonProps) {
  const renderIcon = useIcon();
  const defaultTooltip = {
    component: "IconButton",
    layer: "primitive",
    description: "Icon-only command button. The label is carried through aria-label and tooltip.",
    values: { label, icon, variant, size: size ?? "default", disabled }
  };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip}>
    <button
      type={type}
      className={buttonClassName({ variant, size, iconOnly: true, className })}
      disabled={disabled}
      aria-label={label}
      data-sui-component="IconButton"
      {...rest}
    >
      {children ?? renderIcon(icon as string, { size: 14, "aria-hidden": "true" })}
    </button>
  </Tooltip>;
}
