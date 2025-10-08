# DataGrid Application

This is a spreadsheet-like DataGrid application built with React and Next.js, created as a solution to the requirements outlined in `oveview.txt`.

It features a polished, user-friendly design and supports a wide range of spreadsheet functionalities without relying on any third-party grid libraries.

## Features

- **Editable Cells**: Click a cell to start editing, press `Enter` or blur to save, or `Escape` to cancel.
- **Add Rows & Columns**: Dynamically expand the grid by adding new rows and columns.
- **Drag Selection**: Click and drag the mouse to select a rectangular range of cells.
- **Keyboard Navigation**: Navigate seamlessly using `Arrow Keys` and `Tab`.
- **Copy, Cut, and Paste**: 
  - Use `Ctrl+C` to copy and `Ctrl+X` to cut the selected cell range.
  - Use `Ctrl+V` to paste. 
  - **Auto-expanding paste**: The grid will automatically grow if the pasted content exceeds its boundaries.
  - Supports pasting tab-separated values from external applications like Excel or Google Sheets.
- **Shift-Click Selection**: Hold `Shift` and click a cell to extend the selection from the last focused cell.

## Component Structure

The application is built with a modular and maintainable component architecture:

- `src/app/page.js`: The main entry point that renders the `Grid` component.
- `src/app/components/Grid.jsx`: The primary container component that manages all state and logic, including grid data, selection, and clipboard operations.
- `src/app/components/grid/HeaderRow.jsx`: Renders the top header row (A, B, C, ...).
- `src/app/components/grid/LabelCell.jsx`: Renders the far-left label column (1, 2, 3, ...).
- `src/app/components/grid/Cell.jsx`: Represents a single, memoized cell in the grid, handling its own display and editing states.
- `src/app/components/grid/SelectionLayer.jsx`: A visual component that overlays the grid to show the current user selection.

## Data Model

The core data structure is a simple 2D array managed within the `Grid.jsx` component's state. 

`const [gridData, setGridData] = useState([]);`

Each element in the outer array represents a row, and each element in the inner array represents a cell's value (as a string). This straightforward model makes it easy to manipulate rows, columns, and individual cell values.

## Getting Started

Follow these instructions to get the project running on your local machine.

### Prerequisites

You must have [Node.js](https://nodejs.org/) and [npm](https://www.npmjs.com/) installed.

### Installation

1. Clone the repository to your local machine.
2. Navigate to the project directory in your terminal.
3. Install the required dependencies:
   ```sh
   npm install
   ```

### Running the Development Server

To start the application in development mode, run the following command:

```sh
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## Running Tests

The project includes a basic test suite to verify core functionality.

To run the tests, execute the following command:

```sh
npm test
```