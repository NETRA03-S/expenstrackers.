import { addExpense, updateExpense, deleteExpense, calculateTotals, getCategoryTotals, filterExpenses, formatCurrency } from "./expense.js";

const $ = selector => document.querySelector(selector);
const STORAGE_KEY = "spendly-expenses";
let expenses = loadExpenses();
let editingId = null;

function loadExpenses() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveExpenses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

function render() {
  const totals = calculateTotals(expenses);
  $("#month-total").textContent = formatCurrency(totals.monthly);
  $("#all-total").textContent = formatCurrency(totals.allTime);
  $("#expense-count").textContent = totals.count;
  renderTransactions();
  renderCategories();
}

function renderTransactions() {
  const visible = filterExpenses(expenses, $("#search-input").value, $("#category-filter").value);
  $("#visible-count").textContent = `${visible.length} ${visible.length === 1 ? "item" : "items"}`;
  const list = $("#transaction-list");
  if (!visible.length) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">✦</div><h3>${expenses.length ? "No matching expenses." : "Your story starts here."}</h3><p>${expenses.length ? "Try another search or category." : "Add your first expense to see it appear here."}</p></div>`;
    return;
  }
  list.innerHTML = visible.map(item => `
    <article class="transaction">
      <div class="transaction-icon ${item.category.toLowerCase()}">${categoryIcon(item.category)}</div>
      <div class="transaction-info"><strong>${escapeHtml(item.title)}</strong><small>${item.category} · ${formatDate(item.date)}</small></div>
      <strong class="transaction-amount">−${formatCurrency(item.amount)}</strong>
      <div class="transaction-actions"><button data-edit="${item.id}" aria-label="Edit ${escapeHtml(item.title)}" title="Edit">✎</button><button data-delete="${item.id}" aria-label="Delete ${escapeHtml(item.title)}" title="Delete">×</button></div>
    </article>`).join("");
}

function renderCategories() {
  const totals = getCategoryTotals(expenses);
  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, amount]) => sum + amount, 0);
  $("#donut-total").textContent = formatCurrency(total);
  const colors = ["#d5f36a", "#a99af8", "#ffad8b", "#8ac8bd", "#f3d17a", "#a8b5c8"];
  let cursor = 0;
  const slices = entries.map(([, amount], index) => {
    const start = cursor;
    cursor += total ? amount / total * 100 : 0;
    return `${colors[index % colors.length]} ${start}% ${cursor}%`;
  });
  $("#category-donut").style.background = entries.length
    ? `conic-gradient(${slices.join(", ")})`
    : "conic-gradient(#e9e7e1 0% 100%)";
  $("#category-legend").innerHTML = entries.length ? entries.map(([name, amount], index) => `
    <div class="legend-row"><span class="legend-name"><i style="background:${colors[index % colors.length]}"></i>${name}</span><strong>${formatCurrency(amount)}</strong></div>`).join("")
    : '<p class="legend-empty">Your category breakdown will show here.</p>';
}

function categoryIcon(category) {
  return ({ Food: "☕", Travel: "✈", Shopping: "◈", Bills: "⌂", Health: "♡", Other: "✳" })[category] || "✳";
}

function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function openForm(expense = null) {
  editingId = expense?.id || null;
  $("#form-title").textContent = expense ? "Edit expense" : "Add an expense";
  $("#save-expense").innerHTML = expense ? 'Update expense <span>↗</span>' : 'Save expense <span>↗</span>';
  $("#expense-title").value = expense?.title || "";
  $("#expense-amount").value = expense?.amount || "";
  $("#expense-date").value = expense?.date || new Date().toISOString().slice(0, 10);
  $("#expense-category").value = expense?.category || "Food";
  $("#form-error").textContent = "";
  $("#modal-backdrop").hidden = false;
  $("#expense-title").focus();
}

function closeForm() {
  $("#modal-backdrop").hidden = true;
  $("#expense-form").reset();
  editingId = null;
}

$("#open-form").addEventListener("click", () => openForm());
$("#close-form").addEventListener("click", closeForm);
$("#modal-backdrop").addEventListener("click", event => {
  if (event.target === $("#modal-backdrop")) closeForm();
});
$("#expense-form").addEventListener("submit", event => {
  event.preventDefault();
  const expense = {
    title: $("#expense-title").value,
    amount: $("#expense-amount").value,
    date: $("#expense-date").value,
    category: $("#expense-category").value
  };
  try {
    expenses = editingId ? updateExpense(expenses, editingId, expense) : addExpense(expenses, expense);
    saveExpenses();
    render();
    closeForm();
  } catch (error) {
    $("#form-error").textContent = error.message;
  }
});
$("#transaction-list").addEventListener("click", event => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) {
    const expense = expenses.find(item => item.id === editButton.dataset.edit);
    if (expense) openForm(expense);
  }
  if (deleteButton) {
    expenses = deleteExpense(expenses, deleteButton.dataset.delete);
    saveExpenses();
    render();
  }
});
$("#search-input").addEventListener("input", renderTransactions);
$("#category-filter").addEventListener("change", renderTransactions);
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !$("#modal-backdrop").hidden) closeForm();
});

render();