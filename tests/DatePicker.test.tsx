import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "../src/DatePicker";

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
    render(<DatePicker onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Choose date" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Date precision" }), { target: { value: "year" } });
    fireEvent.click(screen.getByRole("button", { name: "2026" }));

    expect(onChange).toHaveBeenCalledWith({ precision: "year", year: 2026 });
  });

  it("allows developers to lock the picker to month and year", () => {
    const onChange = vi.fn();
    render(<DatePicker mode="fixed" initialPrecision="month-year" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Choose date" }));
    expect(screen.queryByRole("combobox", { name: "Date precision" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Jun" }));
    expect(onChange).toHaveBeenCalledWith({ precision: "month-year", month: 6, year: new Date().getFullYear() });
  });
});
