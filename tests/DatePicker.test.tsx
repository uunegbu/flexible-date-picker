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
    fireEvent.click(screen.getByRole("button", { name: "June" }));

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
    fireEvent.click(screen.getByRole("button", { name: "June" }));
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
    expect(screen.getByRole("button", { name: /February 29/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /February 29/ }));
    expect(onChange).toHaveBeenCalledWith({ precision: "day-month", day: 29, month: 2 });
  });

  it("supports controlled values and clear callbacks", () => {
    const onChange = vi.fn();
    render(<DatePicker value={{ precision: "month", month: 6 }} onChange={onChange} />);
    expect(screen.getByText("June")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear date" }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("moves focus into the dialog and restores it after Escape", () => {
    render(<DatePicker />);
    const trigger = screen.getByRole("button", { name: "Choose date" });
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Date selection" })).toBeTruthy();
    expect(document.activeElement).not.toBe(trigger);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.activeElement).toBe(trigger);
  });

  it("applies the configured year bounds to month/year selections", () => {
    const onChange = vi.fn();
    render(<DatePicker mode="fixed" initialPrecision="month-year" minYear={2020} maxYear={2022} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Choose date" }));
    fireEvent.click(screen.getByRole("button", { name: "June" }));
    expect(onChange).toHaveBeenCalledWith({ precision: "month-year", month: 6, year: 2022 });
  });

  it("rejects invalid year ranges", () => {
    expect(() => render(<DatePicker minYear={2100} maxYear={1900} />)).toThrow(RangeError);
  });

  it("uses distinct dialog ids when multiple pickers are rendered", () => {
    render(<><DatePicker /><DatePicker /></>);
    const triggers = screen.getAllByRole("button", { name: "Choose date" });
    fireEvent.click(triggers[0]);
    fireEvent.click(triggers[1]);
    const dialogs = screen.getAllByRole("dialog", { name: "Date selection" });
    expect(dialogs).toHaveLength(2);
    expect(dialogs[0].id).not.toBe(dialogs[1].id);
  });
});
