export const CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Health", "Other"];

export function validateExpense(expense) {
  if (!expense || typeof expense.title !== "string" || !expense.title.trim()) {
    return "Please enter an expense name.";
  }
  if (!Number.isFinite(Number(expense.amount)) || Number(expense.amount) <= 0) {
    return "Amount must be greater than zero.";
  }
  if (!expense.date || Number.isNaN(new Date(`${expense.date}T00:00:00`).getTime())) {
    return "Please choose a valid date.";
  }
  if (!CATEGORIES.includes(expense.category)) {
    return "Please choose a valid category.";
  }
  return "";
}

export function addExpense(expenses, expense) {
  const error = validateExpense(expense);
  if (error) throw new Error(error);
  return [...expenses, { ...expense, id: expense.id || createId(), title: expense.title.trim(), amount: Number(expense.amount) }];
}

export function updateExpense(expenses, id, changes) {
  const current = expenses.find(item => item.id === id);
  if (!current) return expenses;
  const updated = { ...current, ...changes, id };
  const error = validateExpense(updated);
  if (error) throw new Error(error);
  return expenses.map(item => item.id === id ? { ...updated, title: updated.title.trim(), amount: Number(updated.amount) } : item);
}

export function deleteExpense(expenses, id) {
  return expenses.filter(item => item.id !== id);
}

export function calculateTotals(expenses, now = new Date()) {
  const month = now.getMonth();
  const year = now.getFullYear();
  const monthly = expenses.filter(item => {
    const date = new Date(`${item.date}T00:00:00`);
    return date.getMonth() === month && date.getFullYear() === year;
  });
  return {
    allTime: expenses.reduce((sum, item) => sum + Number(item.amount), 0),
    monthly: monthly.reduce((sum, item) => sum + Number(item.amount), 0),
    count: expenses.length
  };
}

export function getCategoryTotals(expenses, now = new Date()) {
  const month = now.getMonth();
  const year = now.getFullYear();
  return expenses.reduce((totals, item) => {
    const date = new Date(`${item.date}T00:00:00`);
    if (date.getMonth() === month && date.getFullYear() === year) {
      totals[item.category] = (totals[item.category] || 0) + Number(item.amount);
    }
    return totals;
  }, {});
}

export function filterExpenses(expenses, search = "", category = "all") {
  const query = search.trim().toLowerCase();
  return expenses.filter(item => {
    const matchesText = item.title.toLowerCase().includes(query);
    const matchesCategory = category === "all" || item.category === category;
    return matchesText && matchesCategory;
  }).sort((a, b) => b.date.localeCompare(a.date));
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  }).format(amount);
}

function createId() {
  return globalThis.crypto?.randomUUID?.() || `expense-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}