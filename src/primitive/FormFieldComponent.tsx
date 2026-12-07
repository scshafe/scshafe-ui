import React from "react";
import { Tooltip } from "../widget/TooltipComponent.js";
import type { TooltipContent } from "../tooltip.js";

export interface SelectFieldOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
  title?: string;
}

interface SelectFieldOwnProps {
  id?: string;
  /** Marks the label as data-sui-field (for host styling or tests). */
  field?: string;
  /** The visible label and the select's accessible name. */
  label?: string;
  value?: string | null;
  options?: ReadonlyArray<SelectFieldOption>;
  disabled?: boolean;
  tooltip?: TooltipContent;
  className?: string;
  /** Called with the selected option's value. Without it the select is uncontrolled. */
  onChange?: ((value: string) => void) | null;
  optionDisabled?: (option: SelectFieldOption) => boolean | undefined;
  optionTitle?: (option: SelectFieldOption) => string | undefined;
  /** The single option shown when `options` is empty (default "None"). */
  emptyLabel?: string;
  /** Keep a value that is not among the options as an extra option. */
  preserveUnknownValue?: boolean;
}

/** SelectField; other props go to the <select>. */
export interface SelectFieldProps extends SelectFieldOwnProps, Omit<React.SelectHTMLAttributes<HTMLSelectElement>, keyof SelectFieldOwnProps> {}

interface InputFieldOwnProps {
  id?: string;
  /** The visible label and the input's accessible name. */
  label?: string;
  value?: string | number | null;
  placeholder?: string;
  type?: React.HTMLInputTypeAttribute;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: React.HTMLInputAutoCompleteAttribute;
  disabled?: boolean;
  /** Read-only also when there is no onChange. */
  readOnly?: boolean;
  required?: boolean;
  tooltip?: TooltipContent;
  className?: string;
  /** Called with the input's new value. */
  onChange?: ((value: string) => void) | null;
}

/** InputField; other props go to the <input>. */
export interface InputFieldProps extends InputFieldOwnProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, keyof InputFieldOwnProps> {}

interface TextAreaFieldOwnProps {
  id?: string;
  /** The accessible name (the label is visually hidden). */
  label?: string;
  value?: string | null;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
  /** Read-only also when there is no onChange. */
  readOnly?: boolean;
  tooltip?: TooltipContent;
  className?: string;
  /** Called with the text area's new value. */
  onChange?: ((value: string) => void) | null;
}

/** TextAreaField; other props go to the <textarea>. */
export interface TextAreaFieldProps extends TextAreaFieldOwnProps, Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, keyof TextAreaFieldOwnProps> {}

export function SelectField({ id, field, label, value, options = [], disabled = false, tooltip, className, onChange, optionDisabled, optionTitle, emptyLabel = "None", preserveUnknownValue = false, ...rest }: SelectFieldProps) {
  const defaultTooltip = {
    component: "SelectField",
    layer: "primitive",
    description: "Compact labeled select used for option sets in dense toolbars and composers.",
    values: { field, label, value, optionCount: options.length, disabled }
  };
  const hasValue = options.some((option) => option.value === value);
  const valueProps = onChange ? { value: value ?? "" } : { defaultValue: value ?? "" };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip}>
    <label
      className={`sui-select-field${className ? ` ${className}` : ""}`}
      data-sui-field={field}
      htmlFor={id}
      data-sui-component="SelectField"
    >
      <span>{label}</span>
      <select
        id={id}
        {...valueProps}
        disabled={disabled || options.length === 0}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        aria-label={label}
        {...rest}
      >
        {value && preserveUnknownValue && !hasValue ? <option value={value}>{value}</option> : null}
        {options.length === 0 ? <option value="">{emptyLabel}</option> : options.map((option) => <option key={option.value} value={option.value} disabled={optionDisabled?.(option) ?? option.disabled ?? false} title={optionTitle?.(option) ?? option.title ?? undefined}>{option.label}</option>)}
      </select>
    </label>
  </Tooltip>;
}

export function InputField({ id, label, value, placeholder, type = "text", inputMode, autoComplete, disabled = false, readOnly = false, required = false, tooltip, className, onChange, ...rest }: InputFieldProps) {
  const defaultTooltip = {
    component: "InputField",
    layer: "primitive",
    description: "Single-line labeled text input. Use for short string values; pair with Description for hints, TextAreaField for multi-line, MarkdownEditor for prose bodies.",
    values: { label, type, disabled, readOnly, required, valueLength: String(value ?? "").length }
  };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip}>
    <label
      className={`sui-input-field${className ? ` ${className}` : ""}`}
      htmlFor={id}
      data-sui-component="InputField"
    >
      <span className="sui-input-field-label">{label}{required ? <span className="sui-input-field-required" aria-hidden="true"> *</span> : null}</span>
      <input
        id={id}
        type={type}
        value={value ?? ""}
        placeholder={placeholder}
        inputMode={inputMode}
        autoComplete={autoComplete}
        disabled={disabled}
        readOnly={readOnly || !onChange}
        required={required}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        aria-label={label}
        {...rest}
      />
    </label>
  </Tooltip>;
}

export function TextAreaField({ id, label, value, placeholder, rows = 3, disabled = false, readOnly = false, tooltip, className, onChange, ...rest }: TextAreaFieldProps) {
  const defaultTooltip = {
    component: "TextAreaField",
    layer: "primitive",
    description: "Multi-line text entry surface. It can be read-only for catalog examples or writable in product flows.",
    values: { label, rows, disabled, readOnly, valueLength: String(value ?? "").length }
  };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip}>
    <label
      className={`sui-text-area-field${className ? ` ${className}` : ""}`}
      htmlFor={id}
      data-sui-component="TextAreaField"
    >
      <span className="sui-visually-hidden">{label}</span>
      <textarea
        id={id}
        value={value ?? ""}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        readOnly={readOnly || !onChange}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        aria-label={label}
        {...rest}
      />
    </label>
  </Tooltip>;
}
