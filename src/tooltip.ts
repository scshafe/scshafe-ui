/** A component's self-description, shown as tooltip text only in developer mode (or when a host
 * passes it as a component's `tooltip`). */
export interface ComponentMetadata {
  component?: string;
  layer?: string;
  description?: string;
  /** Labelled values; an empty, null or undefined value is left out. */
  values?: Readonly<Record<string, unknown>> | ReadonlyArray<{ label: string; value: unknown } | null | undefined>;
}

/** What a component's `tooltip` prop takes: text, or component metadata rendered as text. Empty
 * text, null and undefined show no tooltip. */
export type TooltipContent = string | ComponentMetadata | null | undefined;

export interface ComponentTooltipOptions {
  devUxEnabled?: boolean;
}

export function componentTooltip(metadata: ComponentMetadata | null | undefined, { devUxEnabled = false }: ComponentTooltipOptions = {}): string {
  const { component, layer, description, values } = metadata ?? {};
  const parts: string[] = [];
  if (devUxEnabled && (component || layer)) parts.push("Dev UX: generic component metadata");
  if (component) parts.push(`Component: ${component}`);
  if (layer) parts.push(`Layer: ${layer}`);
  if (description) parts.push(`Purpose: ${description}`);

  const valueEntries: ReadonlyArray<{ label: string; value: unknown } | null | undefined> = Array.isArray(values)
    ? values
    : Object.entries(values ?? {}).map(([label, value]) => ({ label, value }));
  const renderedValues = valueEntries
    .filter((entry): entry is { label: string; value: unknown } => Boolean(entry) && entry?.value !== undefined && entry?.value !== null && entry?.value !== "")
    .map((entry) => `${entry.label}: ${String(entry.value)}`);
  if (renderedValues.length) parts.push(`Values: ${renderedValues.join("; ")}`);

  return parts.join(" | ");
}

export interface TooltipTextOptions {
  devUxEnabled?: boolean;
  fallback?: TooltipContent;
}

// Combines a user-provided tooltip with optional dev-ux metadata fallback.
// In normal mode: returns the user tooltip text (or "" if absent). In
// dev-ux mode: returns user text plus the fallback metadata joined with
// " | ". Tooltip wrapper uses an empty result to skip rendering.
export function tooltipText(tooltip: TooltipContent, { devUxEnabled = false, fallback = null }: TooltipTextOptions = {}): string {
  const userText = typeof tooltip === "string" ? tooltip : componentTooltip(tooltip, { devUxEnabled });
  if (!devUxEnabled) return userText;
  const fallbackText = fallback && fallback !== tooltip
    ? (typeof fallback === "string" ? fallback : componentTooltip(fallback, { devUxEnabled }))
    : null;
  return [userText, fallbackText].filter(Boolean).join(" | ");
}
