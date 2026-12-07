import React from "react";
import { Title } from "../primitive/TitleComponent.js";
import { Description } from "../primitive/DescriptionComponent.js";
import { Button, type ButtonVariant } from "../primitive/ButtonComponent.js";
import { Tooltip } from "./TooltipComponent.js";
import type { TooltipContent } from "../tooltip.js";

/** Editor's second footer button (Cancel, Reset, …). */
export interface EditorSecondaryAction {
  label: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Default "ghost". */
  variant?: ButtonVariant;
  disabled?: boolean;
}

export interface EditorProps {
  /** The heading. */
  title?: React.ReactNode;
  /** 1-6: the heading tag (default 3). */
  titleLevel?: number;
  /** Helper text under the title. */
  description?: React.ReactNode;
  /** The form rows (typically Label and field pairs). */
  children?: React.ReactNode;
  /** Called on submit (the default action is prevented), unless submitDisabled. */
  onSubmit?: ((event: React.FormEvent<HTMLFormElement>) => void) | null;
  /** The submit button's text (default "Save"). */
  submitLabel?: React.ReactNode;
  /** The submit button's variant (default "primary"). */
  submitVariant?: ButtonVariant;
  submitDisabled?: boolean;
  secondaryAction?: EditorSecondaryAction | null;
  /** An error shown above the footer (role="alert"). */
  error?: React.ReactNode;
  tooltip?: TooltipContent;
}

/**
 * Mutation form composite. Assembles a Title + optional Description, a
 * body slot for Label+Field rows, and a footer with primary/secondary
 * buttons. Use Editor for write surfaces (project create, plan edit,
 * agent server create); use Reader for the read-only counterpart.
 *
 * Props:
 *  - title: heading text
 *  - titleLevel: 1-6 (default 3)
 *  - description: optional helper text
 *  - children: form rows (typically Label + field control pairs)
 *  - onSubmit: called when the form is submitted; receives the form Event
 *  - submitLabel: text for the primary submit button (default "Save")
 *  - submitVariant: Button variant for the submit button (default "primary")
 *  - submitDisabled: when true, the submit button is disabled
 *  - secondaryAction: optional { label, onClick, variant } for a second button
 *  - error: optional error message displayed above the footer
 *  - tooltip: tooltip metadata object or string
 */
export function Editor({
  title = null,
  titleLevel = 3,
  description = null,
  children,
  onSubmit = null,
  submitLabel = "Save",
  submitVariant = "primary",
  submitDisabled = false,
  secondaryAction = null,
  error = null,
  tooltip = null
}: EditorProps) {
  const defaultTooltip = {
    component: "Editor",
    layer: "widget",
    description: "Mutation form composite: Title + Description header, Label+Field rows in the body, Button footer.",
    values: { title: title ?? "none", titleLevel, submitDisabled, hasSecondary: Boolean(secondaryAction), hasError: Boolean(error) }
  };
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!onSubmit || submitDisabled) return;
    onSubmit(event);
  };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip} as="div">
    <form
      className="sui-editor"
      onSubmit={handleSubmit}
      data-sui-component="Editor"
    >
      {title || description ? (
        <header className="sui-editor-header">
          {title ? <Title level={titleLevel}>{title}</Title> : null}
          {description ? <Description>{description}</Description> : null}
        </header>
      ) : null}
      <div className="sui-editor-body">{children}</div>
      {error ? <p className="sui-editor-error" role="alert">{error}</p> : null}
      <footer className="sui-editor-footer">
        {secondaryAction ? (
          <Button
            variant={secondaryAction.variant ?? "ghost"}
            onClick={secondaryAction.onClick}
            disabled={secondaryAction.disabled ?? false}
            type="button"
          >{secondaryAction.label}</Button>
        ) : null}
        <Button
          variant={submitVariant}
          type="submit"
          disabled={submitDisabled}
        >{submitLabel}</Button>
      </footer>
    </form>
  </Tooltip>;
}
