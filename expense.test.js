import { describe, it, expect } from "vitest";
import {
  validateExpense, addExpense, updateExpense, deleteExpense,
  calculateTotals, getCategoryTotals, filterExpenses, formatCurrency
} from "../src/expense.js";

const sample = [
  { id: "1", title: "Coffee", amount: 100, date: "2026-12-02", category: "Food" },
  { id: "2", title: "Bus ticket", amount: 50, date: "2026-12-04", category: "Travel" },
  { id: "3", title: "Old shoes", amount: 500, date: "2026-11-04", category: "Shopping" }
];

describe("validateExpense", () => {
  const valid = { title: "Coffee", amount: 100, date: "2026-12-02", category: "Food" };
  it("accepts a valid expense", () => expect(validateExpense(valid)).toBe(""));
  it("rejects missing or blank title", () => {
    expect(validateExpense(null)).toBe("Please enter an expense name.");
    expect(validateExpense({ ...valid, title: " " })).toBe("Please enter an expense name.");
  });
  it("rejects invalid amounts", () => {
    expect(validateExpense({ ...valid, amount: 0 })).toBe("Amount must be greater than zero.");
    expect(validateExpense({ ...valid, amount: "abc" })).toBe("Amount must be greater than zero.");
  });
  it("rejects invalid date", () => expect(validateExpense({ ...valid, date: "not-a-date" })).toBe("Please choose a valid date."));
  it("rejects unknown category", () => expect(validateExpense({ ...valid, category: "Gaming" })).toBe("Please choose a valid category."));
});

describe("expense actions", () => {
  it("adds a trimmed expense with a numeric amount", () => {
    const result = addExpense([], { title: "  Tea ", amount: "25", date: "2026-12-02", category: "Food", id: "4" });
    expect(result[0]).toMatchObject({ id: "4", title: "Tea", amount: 25 });
  });
  it("throws when adding invalid data", () => {
    expect(() => addExpense([], { title: "", amount: 20, date: "2026-12-02", category: "Food" })).toThrow();
  });
  it("updates an existing expense", () => {
    const result = updateExpense(sample, "1", { title: "  Latte ", amount: "150" });
    expect(result[0]).toMatchObject({ title: "Latte", amount: 150 });
    expect(sample[0].title).toBe("Coffee");
  });
  it("returns the original list when update id is missing", () => expect(updateExpense(sample, "missing", {})).toBe(sample));
  it("rejects invalid updates", () => expect(() => updateExpense(sample, "1", { amount: 0 })).toThrow());
  it("deletes only the selected expense", () => {
    expect(deleteExpense(sample, "2").map(item => item.id)).toEqual(["1", "3"]);
  });
});

describe("expense summaries", () => {
  const now = new Date(2026, 11, 15);
  it("calculates all-time and current-month totals", () => {
    expect(calculateTotals(sample, now)).toEqual({ allTime: 650, monthly: 150, count: 3 });
  });
  it("returns zero totals for an empty list", () => {
    expect(calculateTotals([], now)).toEqual({ allTime: 0, monthly: 0, count: 0 });
  });
  it("groups current-month amounts by category", () => {
    expect(getCategoryTotals(sample, now)).toEqual({ Food: 100, Travel: 50 });
  });
  it("returns an empty category summary when there are no matching expenses", () => {
    expect(getCategoryTotals([], now)).toEqual({});
  });
});

describe("filterExpenses", () => {
  it("filters by title without case sensitivity and sorts newest first", () => {
    expect(filterExpenses(sample, "COF").map(item => item.id)).toEqual(["1"]);
    expect(filterExpenses(sample).map(item => item.id)).toEqual(["3", "2", "1"]);
  });
  it("filters by category", () => expect(filterExpenses(sample, "", "Travel").map(item => item.id)).toEqual(["2"]));
  it("combines search and category filters", () => expect(filterExpenses(sample, "coffee", "Travel")).toEqual([]));
});

it("formats Indian rupees", () => {
  expect(formatCurrency(1000)).toContain("1,000");
});