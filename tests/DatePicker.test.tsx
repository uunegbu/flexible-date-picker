import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DatePicker } from "../src/DatePicker";

afterEach(cleanup);

describe("DatePicker", () => {
  it("lets the user choose a month without a day or year", () => {
    const onChange = vi.fn();
    render(<DatePicker onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Choose date" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Date precision" }), { target: { value: "month" } });
    fireEvent.click(screen.getByRole("button", { name: "Jun" }));

    expect(onChange).toHaveBeenCalledWith({ precision: "month", month: 6 });
  });

  it("lets the user choose a year on its own", () => {
    const onChange = vi.fn();
    const year = new Date().getFullYear();
    render(<DatePicker onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Choose date" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Date precision" }), { target: { value: "year" } });
    fireEvent.click(screen.getByRole("button", { name: String(year) }));

    expect(onChange).toHaveBeenCalledWith({ precision: "year", year });
  });

  it("allows developers to lock the picker to month and year", () => {
    const onChange = vi.fn();
    render(<DatePicker mode="fixed" initialPrecision="month-year" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Choose date" }));
    expect(screen.queryByRole("combobox", { name: "Date precision" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Jun" }));
    expect(onChange).toHaveBeenCalledWith({ precision: "month-year", month: 6, year: new Date().getFullYear() });
  });

  it("keeps 29 February available for yearless day/month selections", () => {
    const onChange = vi.fn();
    render(<DatePicker onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Choose date" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Date precision" }), { target: { value: "day-month" } });
    const currentMonth = new Date().getMonth() + 1;
    const stepsBackToFebruary = (currentMonth - 2 + 12) % 12;
    for (let index = 0; index < stepsBackToFebruary; index += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    }
    expect(screen.getByRole("button", { name: "29", exact: true })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "29", exact: true }));
    expect(onChange).toHaveBeenCalledWith({ precision: "day-month", day: 29, month: 2 });
  });
});
