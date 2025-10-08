import React, { useMemo } from 'react';

const SelectionLayer = ({ dragStart, dragEnd, cellRefsMap, overlayRef, columnWidths }) => {
  const style = useMemo(() => {
    if (!dragStart || !dragEnd) return { display: "none" };
    const keyStart = `${Math.min(dragStart.row, dragEnd.row)}-${Math.min(
      dragStart.col,
      dragEnd.col
    )}`;
    const keyEnd = `${Math.max(dragStart.row, dragEnd.row)}-${Math.max(
      dragStart.col,
      dragEnd.col
    )}`;
    const startEl = cellRefsMap.current[keyStart];
    const endEl = cellRefsMap.current[keyEnd];
    const container = overlayRef.current;
    if (!startEl || !endEl || !container) return { display: "none" };

    const cRect = container.getBoundingClientRect();
    const sRect = startEl.getBoundingClientRect();
    const eRect = endEl.getBoundingClientRect();
    const left = Math.min(sRect.left, eRect.left) - cRect.left + container.scrollLeft;
    const top = Math.min(sRect.top, eRect.top) - cRect.top + container.scrollTop;
    const right = Math.max(sRect.right, eRect.right) - cRect.left + container.scrollLeft;
    const bottom = Math.max(sRect.bottom, eRect.bottom) - cRect.top + container.scrollTop;
    return {
      position: "absolute",
      left: `${left - 2}px`,
      top: `${top - 2}px`,
      width: `${right - left + 4}px`,
      height: `${bottom - top + 4}px`,
      border: "2px solid rgba(14,165,233,0.6)", // sky-400/60
      borderRadius: "4px",
      pointerEvents: "none",
      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.6)",
      display: "block",
      zIndex: 5,
    };
  }, [dragStart, dragEnd, cellRefsMap, overlayRef, columnWidths]);

  return <div style={style} />;
};

export default SelectionLayer;
