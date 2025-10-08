import React from 'react';

// Row label cell
const LabelCell = ({ label, labelBase, isFocused }) => {
  return (
    <td
      className={`${labelBase} text-left ${isFocused ? "ring-2 ring-sky-300/70" : ""}`}
      aria-selected={isFocused}
    >
      {label}
    </td>
  );
};

export default LabelCell;
