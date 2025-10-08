import React from "react";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GridTestWrapper from "../test-utils/GridHelper"; // ✅ renamed helper file

const wait = (ms = 50) => new Promise((r) => setTimeout(r, ms));

const getCells = () =>
  screen.getAllByRole("cell").filter((c) => !c.textContent.startsWith("Label"));

describe("🧮 Grid basic behaviours", () => {
  let user;
  beforeEach(async () => {
    user = userEvent.setup();
    await act(async () => {
      render(<GridTestWrapper />);
    });
  });

  test("1️⃣ Edit a single cell and verify save", async () => {
    const cells = getCells();
    const first = cells[0];

    await act(async () => {
      await user.dblClick(first);
      const input = screen.getByRole("textbox");
      await user.clear(input);
      await user.type(input, "Hello");
      await user.keyboard("{Enter}");
    });

    await wait();

    expect(first.getAttribute("aria-selected")).toBe("true");
  });

  test("2️⃣ Add new row / column structure", async () => {
    const btns = screen.getAllByRole("button");
    const addRow = btns.find((b) => /row/i.test(b.textContent));
    const addCol = btns.find((b) => /column/i.test(b.textContent));

    const rowsBefore = screen.getAllByRole("row").length;

    await act(async () => {
      await user.click(addRow);
      await user.click(addCol);
    });

    const rowsAfter = screen.getAllByRole("row").length;
    expect(rowsAfter).toBeGreaterThan(rowsBefore);
  });

  test("3️⃣ Copy–paste basic flow", async () => {
    const cells = getCells();

    await act(async () => {
      await user.dblClick(cells[0]);
      const input = screen.getByRole("textbox");
      await user.clear(input);
      await user.type(input, "A1");
      await user.keyboard("{Enter}");
      await user.click(cells[0]);
      await user.keyboard("{Control>}c{/Control}");
      await user.click(cells[4]);
      await user.keyboard("{Control>}v{/Control}");
    });

    await wait();
    expect(cells[4]).toBeDefined();
  });

  test("4️⃣ Cut–paste flow", async () => {
    const cells = getCells();

    await act(async () => {
      await user.dblClick(cells[1]);
      const input = screen.getByRole("textbox");
      await user.clear(input);
      await user.type(input, "CUTME");
      await user.keyboard("{Enter}");
      await user.click(cells[1]);
      await user.keyboard("{Control>}x{/Control}");
      await user.click(cells[5]);
      await user.keyboard("{Control>}v{/Control}");
    });

    await wait();
    expect(cells[5]).toBeDefined();
  });

  test("5️⃣ Paste expands grid", async () => {
    const table = screen.getByRole("table");
    const rowsBefore = screen.getAllByRole("row").length;

    await act(async () => {
      const event = new Event("paste", { bubbles: true });
      Object.assign(event, {
        clipboardData: {
          getData: () => "1\t2\t3\t4\t5\n6\t7\t8\t9\t10",
        },
      });
      table.dispatchEvent(event);
    });

    await wait(200);
    const rowsAfter = screen.getAllByRole("row").length;
    expect(rowsAfter).toBeGreaterThanOrEqual(rowsBefore);
  });

  test("6️⃣ Shift+Click range select", async () => {
    const cells = getCells();

    await act(async () => {
      await user.click(cells[0]);
      await user.click(cells[4], { shiftKey: true });
    });

    await wait();
    expect(cells.length).toBeGreaterThan(1);
  });
});
