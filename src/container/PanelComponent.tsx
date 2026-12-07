import React from "react";
import { Title } from "../primitive/TitleComponent.js";
import { Description } from "../primitive/DescriptionComponent.js";
import { Tooltip } from "../widget/TooltipComponent.js";
import type { TooltipContent } from "../tooltip.js";

interface PanelOwnProps {
  children?: React.ReactNode;
  className?: string;
  /** The data-sui-component marker (default "Panel"). */
  componentName?: string;
  /** The HTML element to render (default "section"). */
  as?: string;
  tooltip?: TooltipContent;
}

/** Panel; other props go to the panel element. */
export interface PanelProps extends PanelOwnProps, Omit<React.HTMLAttributes<HTMLElement>, keyof PanelOwnProps> {}

interface PanelHeaderOwnProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Shown on the right when there are no children. */
  aside?: React.ReactNode;
  /** Nodes on the right (they replace `aside`). */
  children?: React.ReactNode;
  className?: string;
  /** 1-6: the title's heading tag (default 2). */
  headingLevel?: number;
  /** The data-sui-component marker (default "PanelHeader"). */
  componentName?: string;
  tooltip?: TooltipContent;
}

/** PanelHeader; other props go to its <div>. */
export interface PanelHeaderProps extends PanelHeaderOwnProps, Omit<React.HTMLAttributes<HTMLDivElement>, keyof PanelHeaderOwnProps> {}

export function Panel({ children, className, componentName = "Panel", as = "section", tooltip, ...rest }: PanelProps) {
  const Tag = as as "section";
  const defaultTooltip = {
    component: componentName,
    layer: "container",
    description: "Bounded content region with standard panel spacing and surface treatment.",
    values: { as, className: className ?? "none" }
  };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip} as="div">
    <Tag
      className={["sui-panel", className].filter(Boolean).join(" ")}
      data-sui-component={componentName}
      {...rest}
    >{children}</Tag>
  </Tooltip>;
}

export function PanelHeader({ title, description, aside, children, className, headingLevel = 2, componentName = "PanelHeader", tooltip, ...rest }: PanelHeaderProps) {
  const defaultTooltip = {
    component: componentName,
    layer: "container",
    description: "Compact panel heading row with optional description, aside, and child actions.",
    values: { title, description: description ?? "none", aside: aside ?? "none" }
  };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip} as="div">
    <div
      className={["sui-panel-header", className].filter(Boolean).join(" ")}
      data-sui-component={componentName}
      {...rest}
    >
      <div>
        <Title level={headingLevel}>{title}</Title>
        {description ? <Description>{description}</Description> : null}
      </div>
      {children ?? (aside ? <span>{aside}</span> : null)}
    </div>
  </Tooltip>;
}
