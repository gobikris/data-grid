import React, { useCallback, useEffect, useMemo, useRef, useState, useReducer } from "react";
import { TbRowInsertBottom, TbColumnInsertRight, TbArrowBackUp, TbArrowForwardUp } from "react-icons/tb";
import { HiOutlineInformationCircle } from "react-icons/hi";

import HeaderRow from "./grid/HeaderRow";
import LabelCell from "./grid/LabelCell";
import Cell from "./grid/Cell";
import SelectionLayer from "./grid/SelectionLayer";


const initialRows = 4;
const initialCols = 4;
const defaultColWidth = 120;

const initialGridData = Array(initialRows).fill(null).map(() => Array(initialCols).fill(""));

// --- Reducer for state history (Undo/Redo) ---
const historyReducer = (state, action) => {
  const { past, present, future } = state;
  switch (action.type) {
    case 'UNDO':
      if (past.length === 0) return state;
      const previous = past[past.length - 1];
      const newPast = past.slice(0, past.length - 1);
      return {
        past: newPast,
        present: previous,
        future: [present, ...future],
      };
    case 'REDO':
      if (future.length === 0) return state;
      const next = future[0];
      const newFuture = future.slice(1);
      return {
        past: [...past, present],
        present: next,
        future: newFuture,
      };
    case 'SET':
      const { newPresent } = action;
      if (JSON.stringify(newPresent) === JSON.stringify(present)) return state;
      return {
        past: [...past, present],
        present: newPresent,
        future: [],
      };
    default:
      return state;
  }
};

// --- Main Grid Component ---
const Grid = () => {
  // --- State Management ---
  const [history, dispatch] = useReducer(historyReducer, {
    past: [],
    present: initialGridData,
    future: [],
  });

  const { present: gridData } = history;
  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const [columnWidths, setColumnWidths] = useState(
    Array(initialCols).fill(defaultColWidth)
  );
  const [resizingCol, setResizingCol] = useState(null);

  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState("");
  const inputRef = useRef(null);

  const [dragStart, setDragStart] = useState(null);
  const [dragEnd, setDragEnd] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [focusedCell, setFocusedCell] = useState({ row: 0, col: 0 });
  const [showTooltip, setShowTooltip] = useState(false);

  const tableRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const cellRefsMap = useRef({});

  const setCellRef = useCallback((row, col, el) => {
    const key = `${row}-${col}`;
    if (el) {
      cellRefsMap.current[key] = el;
    } else {
      delete cellRefsMap.current[key];
    }
  }, []);

  // --- Memoized Derived State ---
  const headers = useMemo(
    () =>
      Array(gridData[0].length)
        .fill(null)
        .map((_, i) => `Head ${i + 1}`),
    [gridData]
  );
  const rowLabels = useMemo(
    () =>
      Array(gridData.length)
        .fill(null)
        .map((_, i) => `Label ${i + 1}`),
    [gridData]
  );

  // --- Core Editing Functions ---
  const startEdit = (row, col) => {
    setEditingCell({ row, col });
    setEditValue(gridData[row][col]);
    setFocusedCell({ row, col });
  };

  const saveEdit = () => {
    if (!editingCell) return;
    const newGrid = gridData.map((r) => [...r]);
    newGrid[editingCell.row][editingCell.col] = editValue;
    dispatch({ type: 'SET', newPresent: newGrid });
    setEditingCell(null);
    setEditValue("");
  };

  const cancelEdit = () => {
    setEditingCell(null);
    setEditValue("");
  };

  // --- Grid Modification Functions ---
  const addRow = () => {
    const newRow = Array(gridData[0].length).fill("");
    const newGrid = [...gridData, newRow];
    dispatch({ type: 'SET', newPresent: newGrid });
  };
  const addColumn = () => {
    const newGrid = gridData.map((r) => [...r, ""]);
    dispatch({ type: 'SET', newPresent: newGrid });
    setColumnWidths(widths => [...widths, defaultColWidth]);
  };

  // --- Column Resize Handlers ---
  const handleResizeStart = (colIndex, e) => {
    e.preventDefault();
    setResizingCol({ index: colIndex, startX: e.clientX, startWidth: columnWidths[colIndex] });
  };

  // --- Mouse Event Handlers ---
  const handleMouseDown = useCallback((e) => {
    const row = Number(e.currentTarget.dataset.row);
    const col = Number(e.currentTarget.dataset.col);
    if (tableRef.current) tableRef.current.focus();
    setDragStart({ row, col });
    setDragEnd({ row, col });
    setIsDragging(true);
    setEditingCell(null);
    setFocusedCell({ row, col });
  }, []);

  const handleMouseOver = useCallback(
    (e) => {
      if (!isDragging) return;
      const row = Number(e.currentTarget.dataset.row);
      const col = Number(e.currentTarget.dataset.col);
      setDragEnd({ row, col });
      setFocusedCell({ row, col });
    },
    [isDragging]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setResizingCol(null);
  }, []);

  const handleCellClick = useCallback(
    (e) => {
      const row = Number(e.currentTarget.dataset.row);
      const col = Number(e.currentTarget.dataset.col);
      if (tableRef.current) tableRef.current.focus();
      if (e.shiftKey) {
        const anchor = dragStart || focusedCell || { row: 0, col: 0 };
        setDragStart(anchor);
        setDragEnd({ row, col });
        setIsDragging(false);
        setFocusedCell({ row, col });
        setEditingCell(null);
      } else {
        startEdit(row, col);
      }
    },
    [dragStart, focusedCell]
  );

  // --- Selection Logic ---
  const isCellSelected = (row, col) => {
    if (!dragStart || !dragEnd) return false;
    const rowMin = Math.min(dragStart.row, dragEnd.row);
    const rowMax = Math.max(dragStart.row, dragEnd.row);
    const colMin = Math.min(dragStart.col, dragEnd.col);
    const colMax = Math.max(dragStart.col, dragEnd.col);
    return row >= rowMin && row <= rowMax && col >= colMin && col <= colMax;
  };

  const getSelectedRange = () => {
    if (!dragStart || !dragEnd) return null;
    const rowMin = Math.min(dragStart.row, dragEnd.row);
    const rowMax = Math.max(dragStart.row, dragEnd.row);
    const colMin = Math.min(dragStart.col, dragEnd.col);
    const colMax = Math.max(dragStart.col, dragEnd.col);
    return { rowMin, rowMax, colMin, colMax };
  };

  // --- Clipboard Handlers ---
  const handleCopy = (e) => {
    const range = getSelectedRange();
    if (!range) return;
    if(e.clipboardData) {
      e.preventDefault();
      let copiedData = "";
      for (let r = range.rowMin; r <= range.rowMax; r++) {
        const row = [];
        for (let c = range.colMin; c <= range.colMax; c++) {
          row.push(gridData[r][c] ?? "");
        }
        copiedData += row.join("\t") + (r < range.rowMax ? "\n" : "");
      }
      e.clipboardData.setData("text/plain", copiedData);
    }
  };

  const handleCut = (e) => {
    const range = getSelectedRange();
    if (!range) return;
    if(e.clipboardData) {
      e.preventDefault();
      let copiedData = "";
      const newGrid = gridData.map((r) => [...r]);
      for (let r = range.rowMin; r <= range.rowMax; r++) {
        const row = [];
        for (let c = range.colMin; c <= range.colMax; c++) {
          row.push(newGrid[r][c] ?? "");
          newGrid[r][c] = "";
        }
        copiedData += row.join("\t") + (r < range.rowMax ? "\n" : "");
      }
      e.clipboardData.setData("text/plain", copiedData);
      dispatch({ type: 'SET', newPresent: newGrid });
    }
  };

  const handlePaste = (e) => {
    const anchor = dragStart || focusedCell;
    if (!anchor) return;
    if(e.clipboardData) {
      e.preventDefault();
      const startRow = anchor.row;
      const startCol = anchor.col;
      const pasteData = e.clipboardData.getData("text/plain");
      if (!pasteData) return;
      const rows = pasteData.split(/\r\n|\n|\r/);
      const pasteValues = rows.map((r) => r.split("\t"));

      const neededRows = startRow + pasteValues.length;
      const neededCols =
        startCol + Math.max(...pasteValues.map((r) => r.length || 0), 0);

      const newGrid = gridData.map((r) => [...r]);

      while (newGrid.length < neededRows) {
        newGrid.push(Array(newGrid[0].length).fill(""));
      }

      if (newGrid[0].length < neededCols) {
        for (let r = 0; r < newGrid.length; r++) {
          for (let c = newGrid[r].length; c < neededCols; c++) {
            newGrid[r].push("");
          }
        }
      }

      for (let r = 0; r < pasteValues.length; r++) {
        for (let c = 0; c < (pasteValues[r].length || 0); c++) {
          newGrid[startRow + r][startCol + c] = pasteValues[r][c];
        }
      }

      dispatch({ type: 'SET', newPresent: newGrid });
      setDragStart(null);
      setDragEnd(null);
    }
  };



  // --- Undo/Redo Handlers ---
  const handleUndo = () => dispatch({ type: 'UNDO' });
  const handleRedo = () => dispatch({ type: 'REDO' });

  // --- Keyboard Event Handlers ---
  const handleInputKeyDown = (e) => {
    if (!editingCell) return;
    if (e.key === "Tab") {
      e.preventDefault();
      saveEdit();
      let { row, col } = editingCell;
      if (e.shiftKey) {
        if (col === 0) {
          row = Math.max(0, row - 1);
          col = gridData[0].length - 1;
        } else {
          col = col - 1;
        }
      } else {
        if (col === gridData[0].length - 1) {
          row = Math.min(gridData.length - 1, row + 1);
          col = 0;
        } else {
          col = col + 1;
        }
      }
      setEditingCell(null);
      setFocusedCell({ row, col });
    } else if (e.key === "Enter") {
      e.preventDefault();
      saveEdit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelEdit();
    }
  };

  const handleKeyDown = (e) => {
    if (editingCell) return;

    if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') {
            e.preventDefault();
            handleUndo();
            return;
        }
        if (e.key === 'y') {
            e.preventDefault();
            handleRedo();
            return;
        }
    }

    let { row, col } = focusedCell;

    switch (e.key) {
      case "ArrowUp":
        e.preventDefault();
        row = Math.max(0, row - 1);
        setFocusedCell({ row, col });
        setDragStart(null);
        setDragEnd(null);
        break;
      case "ArrowDown":
        e.preventDefault();
        row = Math.min(gridData.length - 1, row + 1);
        setFocusedCell({ row, col });
        setDragStart(null);
        setDragEnd(null);
        break;
      case "ArrowLeft":
        e.preventDefault();
        col = Math.max(0, col - 1);
        setFocusedCell({ row, col });
        setDragStart(null);
        setDragEnd(null);
        break;
      case "ArrowRight":
        e.preventDefault();
        col = Math.min(gridData[0].length - 1, col + 1);
        setFocusedCell({ row, col });
        setDragStart(null);
        setDragEnd(null);
        break;
      case "Tab":
        e.preventDefault();
        if (e.shiftKey) {
          if (col === 0) {
            row = Math.max(0, row - 1);
            col = gridData[0].length - 1;
          } else {
            col = col - 1;
          }
        } else {
          if (col === gridData[0].length - 1) {
            row = Math.min(gridData.length - 1, row + 1);
            col = 0;
          } else {
            col = col + 1;
          }
        }
        setFocusedCell({ row, col });
        setDragStart(null);
        setDragEnd(null);
        break;
      case "Enter":
        e.preventDefault();
        startEdit(row, col);
        break;
      default:
        break;
    }
  };

  // --- Effects ---
  useEffect(() => {
    if (editingCell && inputRef.current) {
      inputRef.current.focus();
      const val = inputRef.current.value;
      inputRef.current.value = "";
      inputRef.current.value = val;
    }
  }, [editingCell]);



  useEffect(() => {
    const handleResizeMove = (e) => {
        if (!resizingCol) return;
        const dx = e.clientX - resizingCol.startX;
        const newWidth = resizingCol.startWidth + dx;
        const newWidths = [...columnWidths];
        newWidths[resizingCol.index] = Math.max(newWidth, 50); // Minimum width
        setColumnWidths(newWidths);
    };

    const handleResizeEnd = () => {
        setResizingCol(null);
    };

    if (resizingCol) {
        document.addEventListener('mousemove', handleResizeMove);
        document.addEventListener('mouseup', handleResizeEnd);
    }

    return () => {
        document.removeEventListener('mousemove', handleResizeMove);
        document.removeEventListener('mouseup', handleResizeEnd);
    };
  }, [resizingCol, columnWidths]);

  // --- Style Definitions ---
  const cellBase =
    "border border-gray-200 p-2.5 text-sm leading-5 transition-colors duration-150 select-none align-top min-h-[40px]";
  const headerBase =
    "border border-gray-200 px-4 py-3 font-semibold bg-gradient-to-b from-rose-100 to-rose-200 text-gray-900 sticky top-0 z-10 drop-shadow-sm";
  const labelBase =
    "border border-gray-200 px-4 py-3 font-semibold bg-gradient-to-b from-emerald-100 to-emerald-200 text-gray-900 sticky left-0 z-10 drop-shadow-sm";

  // --- Component JSX ---
  return (
    <div className="p-5 md:p-6 bg-gradient-to-br from-slate-50 to-gray-100 min-h-screen">

      {/* Control Panel */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 mb-6 p-6 relative">
        {/* Help Icon with Custom Tooltip */}
        <div className="absolute top-4 right-4">
          <HiOutlineInformationCircle 
            className="h-6 w-6 text-gray-400 hover:text-blue-500 transition-colors cursor-pointer"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
          />
          
          {/* Custom Tooltip */}
          {showTooltip && (
            <div className="absolute top-full right-0 mt-2 w-80 bg-gray-900 text-white text-sm rounded-lg p-4 shadow-xl z-50">
              {/* Tooltip Arrow */}
              <div className="absolute bottom-full right-4 w-0 h-0 border-l-4 border-r-4 border-b-4 border-l-transparent border-r-transparent border-b-gray-900"></div>
              <div className="flex items-start gap-2">
                <span className="text-lg">💡</span>
                <div className="space-y-2">
                  <div className="font-semibold text-blue-300">Quick Tips</div>
                  <div className="space-y-1 text-gray-200">
                    <div><strong>Navigation:</strong> Arrow keys, Tab, Shift+Tab</div>
                    <div><strong>Editing:</strong> Enter to edit, Escape to cancel</div>
                    <div><strong>Selection:</strong> Drag to select, Shift+Click to extend</div>
                    <div><strong>Clipboard:</strong> Ctrl+C (copy), Ctrl+X (cut), Ctrl+V (paste)</div>
                    <div><strong>History:</strong> Ctrl+Z (undo), Ctrl+Y (redo)</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* History Section */}
          <div className="space-y-3 bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg" title="📝 History Controls - Manage your editing history with undo/redo actions. Use Ctrl+Z for undo and Ctrl+Y for redo.">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide flex items-center gap-2">
              <TbArrowBackUp className="h-4 w-4 text-blue-500" />
              History
            </h3>
            <div className="flex gap-2">
              <button
                onClick={handleUndo}
                disabled={!canUndo}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-gray-500 hover:bg-gray-600 active:bg-gray-700 text-white px-3 py-2.5 rounded-lg font-medium shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-md"
                title="🔄 Undo last action (Ctrl+Z) - Reverses your most recent edit, cell addition, or deletion"
              >
                <TbArrowBackUp className="h-4 w-4" aria-hidden="true" />
                <span className="text-sm">Undo</span>
              </button>
              <button
                onClick={handleRedo}
                disabled={!canRedo}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-gray-500 hover:bg-gray-600 active:bg-gray-700 text-white px-3 py-2.5 rounded-lg font-medium shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-md"
                title="🔁 Redo last undone action (Ctrl+Y) - Restores the action you just undid"
              >
                <TbArrowForwardUp className="h-4 w-4" aria-hidden="true" />
                <span className="text-sm">Redo</span>
              </button>
            </div>
          </div>

          {/* Grid Structure Section */}
          <div className="space-y-3 bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg" title="🏗️ Grid Structure Controls - Add new rows and columns to expand your spreadsheet. New rows are added at the bottom, columns on the right.">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide flex items-center gap-2">
              <TbColumnInsertRight className="h-4 w-4 text-green-500" />
              Grid Structure
            </h3>
            <div className="flex gap-2">
              <button
                onClick={addRow}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white px-3 py-2.5 rounded-lg font-medium shadow-sm transition-all duration-200 hover:shadow-md"
                title="➕ Add Row - Inserts a new empty row at the bottom of the grid"
              >
                <TbRowInsertBottom className="h-4 w-4" aria-hidden="true" />
                <span className="text-sm">Add Row</span>
              </button>
              <button
                onClick={addColumn}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white px-3 py-2.5 rounded-lg font-medium shadow-sm transition-all duration-200 hover:shadow-md"
                title="➕ Add Column - Inserts a new empty column on the right side of the grid"
              >
                <TbColumnInsertRight className="h-4 w-4" aria-hidden="true" />
                <span className="text-sm">Add Column</span>
              </button>
            </div>
          </div>

          {/* Grid Info Section */}
          <div className="space-y-3 bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg" title="📊 Grid Information - Real-time statistics about your current grid size and cell count. Updates automatically as you modify the grid.">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide flex items-center gap-2">
              <HiOutlineInformationCircle className="h-4 w-4 text-purple-500" />
              Grid Info
            </h3>
            <div className="bg-gray-50 rounded-lg p-3 space-y-1">
              <div className="flex justify-between items-center" title="Current number of rows in your grid">
                <span className="text-xs text-gray-600">Rows:</span>
                <span className="text-sm font-medium text-gray-900">{gridData.length}</span>
              </div>
              <div className="flex justify-between items-center" title="Current number of columns in your grid">
                <span className="text-xs text-gray-600">Columns:</span>
                <span className="text-sm font-medium text-gray-900">{gridData[0]?.length || 0}</span>
              </div>
              <div className="flex justify-between items-center" title="Total number of cells (rows × columns)">
                <span className="text-xs text-gray-600">Total Cells:</span>
                <span className="text-sm font-medium text-gray-900">{gridData.length * (gridData[0]?.length || 0)}</span>
              </div>
            </div>
          </div>

          {/* Selection Info Section */}
          <div className="space-y-3 bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg" title="🎯 Selection & Navigation - Shows your current position, selection area, and editing status. Use arrow keys, Tab, or click to navigate.">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide flex items-center gap-2">
              <HiOutlineInformationCircle className="h-4 w-4 text-orange-500" />
              Selection
            </h3>
            <div className="bg-gray-50 rounded-lg p-3 space-y-1">
              <div className="flex justify-between items-center" title="Currently focused cell position (Row, Column)">
                <span className="text-xs text-gray-600">Active:</span>
                <span className="text-sm font-medium text-gray-900">
                  R{focusedCell.row + 1}C{focusedCell.col + 1}
                </span>
              </div>
              <div className="flex justify-between items-center" title="Size of your current selection (rows × columns)">
                <span className="text-xs text-gray-600">Selected:</span>
                <span className="text-sm font-medium text-gray-900">
                  {dragStart && dragEnd ? 
                    `${Math.abs(dragEnd.row - dragStart.row) + 1}×${Math.abs(dragEnd.col - dragStart.col) + 1}` : 
                    '1×1'
                  }
                </span>
              </div>
              <div className="flex justify-between items-center" title="Current editing state - Ready for navigation or currently editing a cell">
                <span className="text-xs text-gray-600">Status:</span>
                <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                  {editingCell ? 'Editing' : 'Ready'}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="relative overflow-auto rounded-2xl shadow-xl border border-gray-200 bg-white"
      >
        <SelectionLayer
          dragStart={dragStart}
          dragEnd={dragEnd}
          cellRefsMap={cellRefsMap}
          overlayRef={scrollContainerRef}
          columnWidths={columnWidths}
        />
        <table
          ref={tableRef}
          tabIndex={0}
          className="border-collapse text-sm w-full text-left focus:outline-none focus:ring-0 focus:shadow-none"
          onKeyDown={handleKeyDown}
          onMouseLeave={handleMouseUp}
          onCopy={handleCopy}
          onCut={handleCut}
          onPaste={handlePaste}
          aria-label="Spreadsheet-like data grid"
          style={{ tableLayout: 'fixed' }}
          title="📋 Interactive Data Grid - Click to edit, drag to select, use arrow keys/Tab to navigate. Press Enter to edit, Escape to cancel. Ctrl+C/X/V for clipboard operations."
        >
          <colgroup>
            <col style={{ width: '112px' }} />
            {columnWidths.map((width, i) => (
              <col key={i} style={{ width: `${width}px` }} />
            ))}
          </colgroup>
          <thead className="sticky top-0 z-10 bg-white">
            <HeaderRow
              headers={headers}
              headerBase={headerBase}
              focusedCol={focusedCell.col}
              onResizeStart={handleResizeStart}
            />
          </thead>

          <tbody>
            {gridData.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className={rowIndex % 2 === 0 ? "bg-white hover:bg-neutral-50" : "bg-neutral-50 hover:bg-neutral-100"}
              >
                <LabelCell
                  label={rowLabels[rowIndex]}
                  labelBase={labelBase}
                  isFocused={focusedCell.row === rowIndex}
                />

                {row.map((cell, colIndex) => {
                  const isEditing =
                    editingCell &&
                    editingCell.row === rowIndex &&
                    editingCell.col === colIndex;
                  const isFocused =
                    focusedCell.row === rowIndex &&
                    focusedCell.col === colIndex;
                  const isSelected = isCellSelected(rowIndex, colIndex);

                  return (
                    <Cell
                      key={colIndex}
                      rowIndex={rowIndex}
                      colIndex={colIndex}
                      value={cell}
                      isEditing={isEditing}
                      isFocused={isFocused}
                      isSelected={isSelected}
                      cellBase={cellBase}
                      inputRef={inputRef}
                      editValue={isEditing ? editValue : ""}
                      onChangeEditValue={setEditValue}
                      onBlurSave={saveEdit}
                      onInputKeyDown={handleInputKeyDown}
                      onMouseDown={handleMouseDown}
                      onMouseOver={handleMouseOver}
                      onMouseUp={handleMouseUp}
                      onClick={handleCellClick}
                      onDoubleClick={() => startEdit(rowIndex, colIndex)}
                      setCellRef={setCellRef}
                    />
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default Grid;
