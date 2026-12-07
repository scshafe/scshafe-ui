import React from "react";
import { timestamp } from "../format.js";
import { Tooltip } from "./TooltipComponent.js";
import type { TooltipContent } from "../tooltip.js";

/** One RecordMeta pill: a label and its value. */
export interface RecordMetaEntry {
  label: React.ReactNode;
  value: React.ReactNode;
}

export interface RecordMetaProps {
  /** The pills; null, undefined and false entries are skipped, so a list can use reactMetaEntry. */
  entries?: ReadonlyArray<RecordMetaEntry | null | undefined | false> | null;
  tooltip?: TooltipContent;
}

/** A RecordMeta entry, or null when the value is empty; an object value is shown as JSON. */
export function reactMetaEntry(label: string, value: unknown): RecordMetaEntry | null {
  if (value === undefined || value === null || value === "") return null;
  return { label, value: typeof value === "object" ? JSON.stringify(value) : String(value) };
}

/** A RecordMeta entry with the value as a timestamp, or null when it is empty. */
export function reactTimeMetaEntry(label: string, value: string | number | Date | null | undefined): RecordMetaEntry | null {
  if (value === undefined || value === null || value === "") return null;
  return { label, value: timestamp(value) };
}

export function RecordMeta({ entries, tooltip }: RecordMetaProps) {
  const filtered = (entries ?? []).filter((entry): entry is RecordMetaEntry => Boolean(entry));
  const defaultTooltip = {
    component: "RecordMeta",
    layer: "widget",
    description: "Metadata pill list for provenance and record details.",
    values: { entries: filtered.length }
  };
  if (filtered.length === 0) return null;
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip} as="div">
    <div
      className="sui-record-meta"
      data-sui-component="RecordMeta"
      role="group"
      aria-label="Record provenance"
    >
      {filtered.map((entry, index) => <span key={`${entry.label}:${index}`} className="sui-record-meta-pill"><span>{entry.label}</span>{entry.value}</span>)}
    </div>
  </Tooltip>;
}
