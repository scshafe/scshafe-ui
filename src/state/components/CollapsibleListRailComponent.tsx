import React, { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectIsMobile, selectSurfaceListCollapsed, surfaceListCollapseToggled } from "../Layout.js";
import { paneSizeSet, selectPaneSize } from "../PaneSizes.js";
import { Tooltip } from "../../widget/TooltipComponent.js";
import { useIcon } from "../../widget/IconContext.js";
import type { TooltipContent } from "../../tooltip.js";

export interface CollapsibleListRailProps {
  /** The surface whose collapse state (Layout slice) and width (PaneSizes, "rail:<id>") the rail
   * keeps. */
  surfaceId: string;
  /** The rail's title, also used in the toggle and resize labels. */
  title: string;
  /** The rail's accessible name; defaults to the title. */
  ariaLabel?: string;
  children?: React.ReactNode;
  className?: string;
  /** Show the header with the toggle, title and actions (default true). */
  showHeader?: boolean;
  tooltip?: TooltipContent;
  /** Nodes in the header, after the title. */
  actions?: React.ReactNode;
  /** A drag and keyboard resize handle (default true). */
  resizable?: boolean;
  /** Width in pixels before the user resizes it (default 280). */
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  /** On a phone, show the rail expanded even if it was collapsed on a desktop. */
  expandOnMobile?: boolean;
}

const RESIZE_MIN_WIDTH = 200;
const RESIZE_MAX_WIDTH = 720;
const RESIZE_DEFAULT_WIDTH = 280;

export function CollapsibleListRail({ surfaceId, title, ariaLabel, children, className, showHeader = true, tooltip, actions, resizable = true, defaultWidth = RESIZE_DEFAULT_WIDTH, minWidth = RESIZE_MIN_WIDTH, maxWidth = RESIZE_MAX_WIDTH, expandOnMobile = false }: CollapsibleListRailProps) {
  const dispatch = useDispatch();
  const renderIcon = useIcon();
  const storedCollapsed = useSelector(selectSurfaceListCollapsed(surfaceId));
  const isMobile = useSelector(selectIsMobile);
  // M4 mobile-triage: opt-in force-expand for the chat rail's phone LIST view. A
  // rail the operator collapsed on DESKTOP carries its collapsed state to the phone,
  // where the master-detail list would then show only the header + expand toggle
  // (the body is conditionally UNRENDERED when collapsed — not CSS-hideable). When
  // `expandOnMobile` is set AND the viewport is mobile, ignore the stored collapse so
  // the session rows always render. Defaults false + isMobile is always false on
  // desktop/SSR/tests → every other rail is byte-identical.
  const collapsed = storedCollapsed && !(expandOnMobile && isMobile);
  const storedWidth = useSelector(selectPaneSize(`rail:${surfaceId}`));
  const effectiveWidth = typeof storedWidth === "number" ? storedWidth : defaultWidth;
  const toggle = () => dispatch(surfaceListCollapseToggled(surfaceId));
  const toggleLabel = collapsed ? `Expand ${title}` : `Collapse ${title}`;
  const railClassName = ["sui-collapsible-list-rail", collapsed ? "sui-collapsible-list-rail--collapsed" : "", showHeader ? "" : "sui-collapsible-list-rail--no-header", resizable && !collapsed ? "sui-collapsible-list-rail--resizable" : "", className].filter(Boolean).join(" ");
  const defaultTooltip = {
    component: "CollapsibleListRail",
    layer: "layout",
    description: "Manager-backed collapsible rail for dense lists.",
    values: { surfaceId, title, collapsed, width: effectiveWidth }
  };
  const handleResizePointerDown = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (collapsed) return;
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();
    const handleEl = event.currentTarget;
    const railElement = handleEl.closest<HTMLElement>(".sui-collapsible-list-rail");
    if (!railElement) return;
    handleEl.setPointerCapture(event.pointerId);
    handleEl.dataset.suiStartX = String(event.clientX);
    handleEl.dataset.suiStartWidth = String(railElement.getBoundingClientRect().width);
    handleEl.dataset.suiLastWidth = handleEl.dataset.suiStartWidth;
    railElement.dataset.suiResizing = "true";
  }, [collapsed]);

  const handleResizePointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const handleEl = event.currentTarget;
    if (!handleEl.hasPointerCapture(event.pointerId)) return;
    const startX = parseFloat(handleEl.dataset.suiStartX ?? "");
    const startWidth = parseFloat(handleEl.dataset.suiStartWidth ?? "");
    if (!Number.isFinite(startX) || !Number.isFinite(startWidth)) return;
    const railElement = handleEl.closest<HTMLElement>(".sui-collapsible-list-rail");
    if (!railElement) return;
    const dx = event.clientX - startX;
    const next = Math.max(minWidth, Math.min(maxWidth, startWidth + dx));
    railElement.style.width = `${next}px`;
    railElement.style.flexBasis = `${next}px`;
    handleEl.dataset.suiLastWidth = String(next);
  }, [minWidth, maxWidth]);

  const handleResizePointerEnd = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const handleEl = event.currentTarget;
    if (handleEl.hasPointerCapture(event.pointerId)) handleEl.releasePointerCapture(event.pointerId);
    const lastWidth = parseFloat(handleEl.dataset.suiLastWidth ?? "");
    const railElement = handleEl.closest<HTMLElement>(".sui-collapsible-list-rail");
    if (railElement) delete railElement.dataset.suiResizing;
    delete handleEl.dataset.suiStartX;
    delete handleEl.dataset.suiStartWidth;
    delete handleEl.dataset.suiLastWidth;
    if (Number.isFinite(lastWidth) && lastWidth > 0) {
      dispatch(paneSizeSet({ paneId: `rail:${surfaceId}`, size: lastWidth }));
    }
  }, [dispatch, surfaceId]);

  const handleResizeDoubleClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    const railElement = event.currentTarget.closest<HTMLElement>(".sui-collapsible-list-rail");
    if (railElement) {
      railElement.style.width = `${defaultWidth}px`;
      railElement.style.flexBasis = `${defaultWidth}px`;
    }
    dispatch(paneSizeSet({ paneId: `rail:${surfaceId}`, size: defaultWidth }));
  }, [dispatch, surfaceId, defaultWidth]);
  // Keyboard resizing (the drag handle is a focusable window splitter):
  // Left/Right step 16px (Shift: 64px), Home/End jump to the bounds, Enter
  // resets to the default width.
  const handleResizeKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 64 : 16;
    const next = event.key === "ArrowLeft" ? effectiveWidth - step
      : event.key === "ArrowRight" ? effectiveWidth + step
        : event.key === "Home" ? minWidth
          : event.key === "End" ? maxWidth
            : event.key === "Enter" ? defaultWidth
              : null;
    if (next === null) return;
    event.preventDefault();
    const size = Math.max(minWidth, Math.min(maxWidth, next));
    const railElement = event.currentTarget.closest<HTMLElement>(".sui-collapsible-list-rail");
    if (railElement) {
      railElement.style.width = `${size}px`;
      railElement.style.flexBasis = `${size}px`;
    }
    dispatch(paneSizeSet({ paneId: `rail:${surfaceId}`, size }));
  }, [dispatch, surfaceId, effectiveWidth, minWidth, maxWidth, defaultWidth]);
  // L2 fix for the mobile !important war: on a phone the rail is full-width by
  // package CSS, so the persisted desktop width must NOT render as an inline style
  // (inline px could only be beaten by !important).
  const inlineStyle = collapsed || !resizable || isMobile ? undefined : { width: `${effectiveWidth}px`, flexBasis: `${effectiveWidth}px` };
  return <Tooltip tooltip={tooltip} fallback={defaultTooltip} as="div">
    <aside
      className={railClassName}
      data-sui-component="CollapsibleListRail"
      data-sui-surface-id={surfaceId}
      data-sui-collapsed={collapsed ? "true" : "false"}
      aria-label={ariaLabel ?? title}
      style={inlineStyle}
    >
      {showHeader ? <div className="sui-collapsible-list-rail-header">
        <button
          type="button"
          className="sui-collapsible-list-rail-toggle"
          data-sui-action="toggle-list-rail"
          aria-pressed={!collapsed}
          aria-label={toggleLabel}
          title={toggleLabel}
          onClick={toggle}
        >{collapsed ? renderIcon("action.chevron-right", { size: 12 }) : renderIcon("action.chevron-left", { size: 12 })}</button>
        {collapsed ? null : <span className="sui-collapsible-list-rail-title">{title}</span>}
        {collapsed || !actions ? null : <span className="sui-collapsible-list-rail-actions">{actions}</span>}
      </div> : null}
      {collapsed ? null : <div className="sui-collapsible-list-rail-body">{children}</div>}
      {resizable && !collapsed ? (
        <div
          className="sui-collapsible-list-rail-resize-handle"
          role="separator"
          aria-orientation="vertical"
          aria-label={`Resize ${title}`}
          aria-valuemin={minWidth}
          aria-valuemax={maxWidth}
          aria-valuenow={Math.round(effectiveWidth)}
          aria-valuetext={`${Math.round(effectiveWidth)} pixels wide`}
          tabIndex={0}
          title="Drag, or use the Left and Right Arrow keys, to resize. Double-click or Enter resets."
          data-sui-component="CollapsibleListRailResize"
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onPointerUp={handleResizePointerEnd}
          onPointerCancel={handleResizePointerEnd}
          onDoubleClick={handleResizeDoubleClick}
          onKeyDown={handleResizeKeyDown}
        />
      ) : null}
    </aside>
  </Tooltip>;
}
