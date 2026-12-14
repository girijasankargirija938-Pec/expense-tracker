// ---------- State ----------
// The whole app is driven by this array. Every change updates it, saves it, then re-renders.
let transactions = [];
let filter = "all";
const STORAGE_KEY = "tracker-transactions";

// ---------- DOM references ----------
const form = document.getElementById("form");
const typeInput = document.getElementById("type");
const descInput = document.getElementById("desc");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const errorEl = document.getElementById("error");
const listEl = document.getElementById("list");
const emptyEl = document.getElementById("empty");
const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("totalIncome");
const expenseEl = document.getElementById("totalExpense");
const themeBtn = document.getElementById("themeBtn");

// ---------- Helpers ----------
function formatMoney(n) {
  return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions)); } catch (e) {}
}
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) transactions = saved;
  } catch (e) {}
}

// ---------- Render ----------
function render() {
  // Totals use ALL transactions, not just the filtered ones.
  const income = transactions.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);
  incomeEl.textContent = formatMoney(income);
  expenseEl.textContent = formatMoney(expense);
  const balance = income - expense;
  balanceEl.textContent = (balance < 0 ? "-" : "") + formatMoney(Math.abs(balance));

  const visible = transactions.filter(t => filter === "all" || t.type === filter);
  listEl.innerHTML = "";
  emptyEl.style.display = visible.length ? "none" : "block";
  emptyEl.textContent = transactions.length
    ? "Nothing to show for this filter."
    : "No transactions yet. Add your first one above.";

  visible.forEach(t => {
    const li = document.createElement("li");
    li.className = t.type;

    const info = document.createElement("div");
    info.className = "info";
    const title = document.createElement("div");
    title.className = "title";
    title.textContent = t.description; // textContent keeps user input safe from HTML injection
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = t.category + " · " + t.date;
    info.append(title, meta);

    const money = document.createElement("div");
    money.className = "money";
    money.textContent = (t.type === "income" ? "+" : "-") + formatMoney(t.amount);

    const del = document.createElement("button");
    del.className = "del";
    del.type = "button";
    del.textContent = "Delete";
    del.setAttribute("aria-label", "Delete " + t.description);
    del.addEventListener("click", () => deleteTransaction(t.id));

    li.append(info, money, del);
    listEl.appendChild(li);
  });
}

// ---------- Actions ----------
function addTransaction(e) {
  e.preventDefault();
  const description = descInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const type = typeInput.value; // "income" or "expense"

  if (!description) { errorEl.textContent = "Enter a description."; descInput.focus(); return; }
  if (isNaN(amount) || amount <= 0) { errorEl.textContent = "Enter an amount greater than 0."; amountInput.focus(); return; }
  errorEl.textContent = "";

  transactions.unshift({
    id: Date.now(),
    type, description, amount,
    category: categoryInput.value,
    date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
  });
  save();
  render();
  form.reset();
  descInput.focus();
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  save();
  render();
}

function setFilter(value) {
  filter = value;
  document.querySelectorAll(".filters button").forEach(b =>
    b.setAttribute("aria-pressed", String(b.dataset.filter === value)));
  render();
}

function toggleTheme() {
  const root = document.documentElement;
  const isDark = root.dataset.theme === "dark" ||
    (!root.dataset.theme && window.matchMedia("(prefers-color-scheme: dark)").matches);
  root.dataset.theme = isDark ? "light" : "dark";
  themeBtn.textContent = isDark ? "Dark mode" : "Light mode";
}

// ---------- Events & start ----------
form.addEventListener("submit", addTransaction);
document.querySelectorAll(".filters button").forEach(b =>
  b.addEventListener("click", () => setFilter(b.dataset.filter)));
themeBtn.addEventListener("click", toggleTheme);

load();
render();
