import React from "react";
import { Title } from "../primitive/TitleComponent.js";
import { Description } from "../primitive/DescriptionComponent.js";
import { Status } from "../primitive/StatusComponent.js";
import { Tooltip } from "../widget/TooltipComponent.js";
import { relativeTimeLabel, timestamp as timestampLabel } from "../format.js";
import type { TooltipContent } from "../tooltip.js";

/** A ListRow chip: a state string, or a state with its own tooltip. */
export type ListRowChip = string | { value: string; tooltip?: TooltipContent };

interface ListRowOwnProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  /** 1-6: the title's heading tag (default 5). */
  titleLevel?: number;
  /** A workflow state shown as a Status. */
  status?: string | null;
  /** An ISO time (or epoch ms, or Date) shown as a relative label. */
  timestamp?: string | number | Date | null;
  /** States shown as icon-less Status chips. */
  chips?: ReadonlyArray<ListRowChip>;
  /** A node before the heading (avatar, icon). */
  media?: React.ReactNode;
  /** Nodes on the right of the row. */
  actions?: React.ReactNode;
  /** The row's detail body, under its top line. */
  children?: React.ReactNode;
  className?: string;
  /** The data-sui-component marker (default "ListRow"). */
  componentName?: string;
  /** The HTML element to render (default "div"; "li" inside a list). */
  as?: string;
  tooltip?: TooltipContent;
}

/** ListRow; other props go to the row element. */
export interface ListRowProps extends ListRowOwnProps, Omit<React.HTMLAttributes<HTMLElement>, keyof ListRowOwnProps> {}

export function ListRow({ title, subtitle, titleLevel = 5, status, timestamp: timestampValue, chips = [], media, actions, children, className, componentName = "ListRow", as = "div", tooltip, ...rest }: ListRowProps) {
  const Tag = as as "div";
  const defaultTooltip = {
    component: componentName,
    layer: "container",
    description: "Dense repeated row with optional media slot, Title + Description heading, status chips, action slot, and detail body.",
    values: { title, subtitle: subtitle ?? "none", titleLevel, chipCount: chips.length, hasMedia: Boolean(media), hasActions: Boolean(actions), className: className ?? "none" }
  };
  const hasAside = chips.length > 0 || Boolean(actions) || Boolean(status) || Boolean(timestampValue);
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip} as="div">
    <Tag
      className={["sui-list-row", className].filter(Boolean).join(" ")}
      data-sui-component={componentName}
      {...rest}
    >
      <div className="sui-list-row-top">
        {media ? <div className="sui-list-row-media">{media}</div> : null}
        <div className="sui-list-row-content">
          <Title level={titleLevel}>{title}</Title>
          {subtitle ? <Description>{subtitle}</Description> : null}
        </div>
        {hasAside ? <div className="sui-list-row-aside">
          {timestampValue ? <small className="sui-card-timestamp" title={timestampLabel(timestampValue)}>{relativeTimeLabel(timestampValue)}</small> : null}
          {status ? <span className="sui-card-status"><Status state={status} /></span> : null}
          {chips.length ? <div className="sui-list-row-chips">{chips.map((chip) => typeof chip === "string"
            ? <Status key={chip} state={chip} icon={null} />
            : <Status key={chip.value} state={chip.value} tooltip={chip.tooltip} icon={null} />)}</div> : null}
          {actions ? <div className="sui-list-row-actions">{actions}</div> : null}
        </div> : null}
      </div>
      {children}
    </Tag>
  </Tooltip>;
}
