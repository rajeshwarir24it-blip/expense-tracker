const pages = document.querySelectorAll(".page");

/* LOGIN */
const loginForm = document.getElementById("loginForm");
const loginUser = document.getElementById("loginUser");
const logoutBtn = document.getElementById("logoutBtn");

/* TOAST */
const toast = document.getElementById("toast");

/* DASHBOARD */
const totalEl = document.getElementById("total");
const foodEl = document.getElementById("food");
const travelEl = document.getElementById("travel");
const shoppingEl = document.getElementById("shopping");
const othersEl = document.getElementById("others");
const budgetInput = document.getElementById("budgetInput");
const budgetStatus = document.getElementById("budgetStatus");

/* FORM */
const expenseForm = document.getElementById("expenseForm");
const nameInput = document.getElementById("name");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");

/* LIST */
const expenseList = document.getElementById("expenseList");
const searchEl = document.getElementById("search");
const categoryFilter = document.getElementById("categoryFilter");
const monthFilter = document.getElementById("monthFilter");

/* DARK MODE */
const darkToggle = document.getElementById("darkToggle");

/* CHART */
const chart = document.getElementById("chart");
const ctx = chart.getContext("2d");

/* DATA */
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let editIndex = null;
let budget = Number(localStorage.getItem("budget")) || 0;

/* PAGE SWITCH */
function showPage(id) {
  pages.forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

/* TOAST */
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

/* LOGIN */
loginForm.addEventListener("submit", e => {
  e.preventDefault();
  localStorage.setItem("loggedInUser", loginUser.value);
  logoutBtn.style.display = "block";
  showPage("home");
  showToast("Login successful ✅");
});

/* LOGOUT */
logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("loggedInUser");
  logoutBtn.style.display = "none";
  showPage("login");
  showToast("Logged out 👋");
});

/* BUDGET */
budgetInput.value = budget || "";
budgetInput.addEventListener("input", () => {
  budget = Number(budgetInput.value);
  localStorage.setItem("budget", budget);
  render();
});

/* ADD / EDIT */
expenseForm.addEventListener("submit", e => {
  e.preventDefault();

  const expenseData = {
    name: nameInput.value,
    amount: +amountInput.value,
    category: categoryInput.value,
    month: new Date().getMonth()
  };

  if (editIndex !== null) {
    expenses[editIndex] = expenseData;
    editIndex = null;
    showToast("Expense updated ✏️");
  } else {
    expenses.push(expenseData);
    showToast("Expense added ✅");
  }

  saveData();
  expenseForm.reset();
  showPage("list");
});

/* EDIT */
function editExpense(index) {
  const e = expenses[index];
  nameInput.value = e.name;
  amountInput.value = e.amount;
  categoryInput.value = e.category;
  editIndex = index;
  showPage("add");
}

/* DELETE */
function deleteExpense(index) {
  expenses.splice(index, 1);
  saveData();
  showToast("Expense deleted ❌");
}

/* SAVE */
function saveData() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
  render();
}

/* FILTER EVENTS */
searchEl.addEventListener("input", render);
categoryFilter.addEventListener("change", render);
monthFilter.addEventListener("change", render);

/* RENDER */
function render() {
  expenseList.innerHTML = "";
  let total = 0, f=0, t=0, s=0, o=0;
  const selectedMonth = monthFilter.value;

  expenses
    .filter(e =>
      (selectedMonth === "all" || e.month == selectedMonth) &&
      (categoryFilter.value === "all" || e.category === categoryFilter.value) &&
      e.name.toLowerCase().includes(searchEl.value.toLowerCase())
    )
    .forEach((e, i) => {
      total += e.amount;
      if (e.category === "Food") f += e.amount;
      else if (e.category === "Travel") t += e.amount;
      else if (e.category === "Shopping") s += e.amount;
      else o += e.amount;

      expenseList.innerHTML += `
        <li>
          ${e.name} - ₹${e.amount}
          <div>
            <button onclick="editExpense(${i})">✏️</button>
            <button onclick="deleteExpense(${i})">❌</button>
          </div>
        </li>
      `;
    });

  totalEl.textContent = "₹" + total;
  foodEl.textContent = f;
  travelEl.textContent = t;
  shoppingEl.textContent = s;
  othersEl.textContent = o;

  /* Budget status */
  if (budget > 0) {
    if (total > budget) {
      budgetStatus.textContent = `⚠ Budget exceeded by ₹${total - budget}`;
      budgetStatus.style.color = "red";
      showToast("Budget limit exceeded ⚠️");
    } else {
      budgetStatus.textContent = `Remaining budget: ₹${budget - total}`;
      budgetStatus.style.color = "green";
    }
  } else {
    budgetStatus.textContent = "";
  }

  drawChart(f, t, s, o);
}

/* CHART */
function drawChart(food, travel, shopping, others) {
  ctx.clearRect(0, 0, chart.width, chart.height);
  const data = [food, travel, shopping, others];
  const labels = ["Food", "Travel", "Shopping", "Others"];
  const colors = ["#f77f00", "#457b9d", "#1d3557", "#2a9d8f"];
  let x = 40;
  const max = Math.max(...data, 1);

  ctx.textAlign = "center";
  ctx.font = "12px Arial";

  data.forEach((v, i) => {
    const h = (v / max) * 120;
    ctx.fillStyle = colors[i];
    ctx.fillRect(x, 160 - h, 40, h);
    ctx.fillStyle = "#333";
    ctx.fillText(`₹${v}`, x + 20, 150 - h);
    ctx.fillText(labels[i], x + 20, 180);
    x += 70;
  });
}

/* CSV */
function exportCSV() {
  let csv = "Name,Amount,Category,Month\n";
  expenses.forEach(e => {
    csv += `${e.name},${e.amount},${e.category},${e.month+1}\n`;
  });
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "expenses.csv";
  a.click();
}

/* DARK MODE */
darkToggle.onclick = () => {
  document.body.classList.toggle("dark");
};

/* INIT */
if (localStorage.getItem("loggedInUser")) {
  logoutBtn.style.display = "block";
  showPage("home");
} else {
  showPage("login");
}

render();
