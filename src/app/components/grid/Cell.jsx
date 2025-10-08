import React from 'react';

const Cell = React.memo(
  ({
    rowIndex,
    colIndex,
    value,
    isEditing,
    isFocused,
    isSelected,
    cellBase,
    inputRef,
    editValue,
    onChangeEditValue,
    onBlurSave,
    onInputKeyDown,
    onMouseDown,
    onMouseOver,
    onMouseUp,
    onClick,
    onDoubleClick,
    setCellRef,
  }) => {
    let cellStyle = `${cellBase} `;
    if (isEditing) {
      cellStyle += "bg-amber-50 ring-2 ring-amber-300";
    } else if (isSelected) {
      cellStyle += "bg-sky-500 text-white ring-2 ring-sky-400/60 shadow-inner";
    } else if (isFocused) {
      cellStyle += "ring-2 ring-sky-300/70";
    } else {
      cellStyle += "hover:bg-sky-50 hover:cursor-pointer text-gray-900";
    }

    return (
      <td
        ref={(el) => setCellRef(rowIndex, colIndex, el)}
        data-row={rowIndex}
        data-col={colIndex}
        tabIndex={-1}
        className={cellStyle}
        onMouseDown={onMouseDown}
        onMouseOver={onMouseOver}
        onMouseUp={onMouseUp}
        onClick={onClick}
        onDoubleClick={onDoubleClick}
        aria-selected={isSelected}
      >
        {isEditing ? (
          <input
            ref={inputRef}
            value={editValue}
            onChange={(e) => onChangeEditValue(e.target.value)}
            onBlur={onBlurSave}
            onKeyDown={onInputKeyDown}
            autoFocus
            className="w-full h-full bg-transparent p-0 border-0 focus:outline-none focus:ring-0 text-sm text-gray-900 caret-sky-700 placeholder-gray-400"
          />
        ) : (
          (value && <span className="whitespace-pre-wrap">{value}</span>) || (
            <span className="text-gray-400"></span>
          )
        )}
      </td>
    );
  },
  (prev, next) => {
    // Avoid re-render if visual state and value haven't changed
    return (
      prev.value === next.value &&
      prev.isEditing === next.isEditing &&
      prev.isFocused === next.isFocused &&
      prev.isSelected === next.isSelected &&
      prev.editValue === next.editValue
    );
  }
);

export default Cell;
