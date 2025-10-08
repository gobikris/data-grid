import React from 'react';

const HeaderRow = ({ headers, headerBase, focusedCol, onResizeStart }) => {
  return (
    <tr>
      <th className={`${headerBase} w-28 bg-white sticky left-0 z-20`}></th>
      {headers.map((header, i) => (
        <th
          key={i}
          className={`${headerBase} text-left relative ${i === focusedCol ? "ring-2 ring-sky-300/70" : ""}`}
          title={header}
          aria-selected={i === focusedCol}
        >
          {header}
          <div
            className="absolute top-0 right-0 h-full w-2 cursor-col-resize"
            onMouseDown={(e) => onResizeStart(i, e)}
          />
        </th>
      ))}
    </tr>
  );
};

export default HeaderRow;
