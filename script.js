
// ===== GET HTML ELEMENTS =====

const authSection = document.getElementById("authSection");
const appSection = document.getElementById("appSection");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");
const authMessage = document.getElementById("authMessage");

const expenseForm = document.getElementById("expenseForm");
const expenseName = document.getElementById("expenseName");
const expenseAmount = document.getElementById("expenseAmount");
const expenseCategory = document.getElementById("expenseCategory");
const expenseDate = document.getElementById("expenseDate");

const totalAmount = document.getElementById("totalAmount");
const monthlyAmount = document.getElementById("monthlyAmount");
const transactionCount = document.getElementById("transactionCount");

const expenseList = document.getElementById("expenseList");
const emptyMessage = document.getElementById("emptyMessage");
const expenseFilter = document.getElementById("expenseFilter");

const userDisplay = document.getElementById("userDisplay");
const logoutBtn = document.getElementById("logoutBtn");

let currentUser = null;
let expenses = [];
let expenseChart = null;


// ===== DATE HELPERS =====

// Get today's date in YYYY-MM-DD format
function getToday() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Get the beginning of the current week (Monday)
function getWeekStart() {
    const date = new Date();
    date.setHours(0, 0, 0, 0);

    const day = date.getDay();
    const difference = day === 0 ? -6 : 1 - day;

    date.setDate(date.getDate() + difference);

    return date;
}

// Display today's date in the dashboard
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

expenseDate.value = getToday();


// ===== LOGIN / SIGNUP TABS =====

function showAuth(type) {
    authMessage.textContent = "";

    if (type === "login") {
        loginForm.classList.remove("hidden");
        signupForm.classList.add("hidden");

        loginTab.classList.add("active");
        signupTab.classList.remove("active");
    } else {
        signupForm.classList.remove("hidden");
        loginForm.classList.add("hidden");

        signupTab.classList.add("active");
        loginTab.classList.remove("active");
    }
}


// ===== SIGNUP =====

signupForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document.getElementById("signupUsername")
        .value.trim();

    const password = document.getElementById("signupPassword")
        .value;

    const confirmPassword = document.getElementById("confirmPassword")
        .value;

    if (password !== confirmPassword) {
        authMessage.textContent = "Passwords do not match.";
        return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || {};

    if (users[username.toLowerCase()]) {
        authMessage.textContent = "Username already exists.";
        return;
    }

    users[username.toLowerCase()] = {
        username: username,
        password: password
    };

    localStorage.setItem("users", JSON.stringify(users));

    authMessage.style.color = "#42d392";
    authMessage.textContent = "Account created! Please login.";

    signupForm.reset();

    showAuth("login");
});


// ===== LOGIN =====

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document.getElementById("loginUsername")
        .value.trim();

    const password = document.getElementById("loginPassword")
        .value;

    const users = JSON.parse(localStorage.getItem("users")) || {};

    const user = users[username.toLowerCase()];

    if (!user || user.password !== password) {
        authMessage.style.color = "#ff8585";
        authMessage.textContent = "Invalid username or password.";
        return;
    }

    currentUser = user.username;

    loginForm.reset();

    openDashboard();
});


// ===== OPEN DASHBOARD =====

function openDashboard() {
    authSection.classList.add("hidden");
    appSection.classList.remove("hidden");

    userDisplay.textContent = currentUser;

    // Load expenses belonging to the logged-in user
    const storageKey = "expenses_" + currentUser.toLowerCase();

    expenses = JSON.parse(localStorage.getItem(storageKey)) || [];

    expenseFilter.value = "all";
    expenseDate.value = getToday();

    updateDashboard();
}


// ===== LOGOUT =====

logoutBtn.addEventListener("click", function() {
    currentUser = null;
    expenses = [];

    if (expenseChart) {
        expenseChart.destroy();
        expenseChart = null;
    }

    appSection.classList.add("hidden");
    authSection.classList.remove("hidden");

    showAuth("login");

    expenseList.innerHTML = "";
    totalAmount.textContent = "₹0";
    monthlyAmount.textContent = "₹0";
    transactionCount.textContent = "0";

    loginForm.reset();
});


// ===== SAVE EXPENSES =====

function saveExpenses() {
    const storageKey = "expenses_" + currentUser.toLowerCase();

    localStorage.setItem(storageKey, JSON.stringify(expenses));
}


// ===== ADD EXPENSE =====

expenseForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = expenseName.value.trim();
    const amount = Number(expenseAmount.value);
    const category = expenseCategory.value;
    const date = expenseDate.value;

    if (!name || amount <= 0 || !category || !date) {
        alert("Please enter valid expense details.");
        return;
    }

    const expense = {
        id: Date.now(),
        name: name,
        amount: amount,
        category: category,
        date: date
    };

    expenses.push(expense);

    saveExpenses();
    updateDashboard();

    expenseForm.reset();
    expenseDate.value = getToday();
});


// ===== DELETE EXPENSE =====

function deleteExpense(id) {
    expenses = expenses.filter(function(expense) {
        return expense.id !== id;
    });

    saveExpenses();
    updateDashboard();
}


// ===== FILTER EXPENSES =====

function getFilteredExpenses() {
    const filter = expenseFilter.value;

    if (filter === "all") {
        return expenses;
    }

    if (filter === "week") {
        const weekStart = getWeekStart();
        const today = new Date();
        today.setHours(23, 59, 59, 999);

        return expenses.filter(function(expense) {
            const expenseDay = new Date(expense.date + "T00:00:00");

            return expenseDay >= weekStart && expenseDay <= today;
        });
    }

    if (filter === "month") {
        const currentMonth = getToday().slice(0, 7);

        return expenses.filter(function(expense) {
            return expense.date.slice(0, 7) === currentMonth;
        });
    }

    return expenses;
}


// ===== UPDATE DASHBOARD =====

function updateDashboard() {

    // Calculate total expenses
    const total = expenses.reduce(function(sum, expense) {
        return sum + expense.amount;
    }, 0);

    totalAmount.textContent = "₹" + total.toLocaleString("en-IN");

    // Calculate current month's expenses
    const currentMonth = getToday().slice(0, 7);

    const monthlyTotal = expenses
        .filter(function(expense) {
            return expense.date.slice(0, 7) === currentMonth;
        })
        .reduce(function(sum, expense) {
            return sum + expense.amount;
        }, 0);

    monthlyAmount.textContent =
        "₹" + monthlyTotal.toLocaleString("en-IN");

    // Calculate transaction count
    transactionCount.textContent = expenses.length;

    // Update transaction list and chart
    displayExpenses();
    updateChart();
}


// ===== DISPLAY EXPENSES =====

function displayExpenses() {
    expenseList.innerHTML = "";

    const filteredExpenses = getFilteredExpenses();

    emptyMessage.style.display =
        filteredExpenses.length === 0 ? "block" : "none";

    // Sort expenses from newest to oldest
    const sortedExpenses = [...filteredExpenses].sort(function(a, b) {
        return b.date.localeCompare(a.date) || b.id - a.id;
    });

    sortedExpenses.forEach(function(expense) {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = expense.name;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = expense.category;

        const dateCell = document.createElement("td");
        dateCell.textContent = expense.date;

        const amountCell = document.createElement("td");
        amountCell.textContent =
            "₹" + expense.amount.toLocaleString("en-IN");
        amountCell.className = "amount-cell";

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            deleteExpense(expense.id);
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(nameCell);
        row.appendChild(categoryCell);
        row.appendChild(dateCell);
        row.appendChild(amountCell);
        row.appendChild(actionCell);

        expenseList.appendChild(row);
    });
}


// ===== CATEGORY CHART =====

function updateChart() {
    const categories = ["Food", "Travel", "Shopping", "Bills", "Other"];

    const filteredExpenses = getFilteredExpenses();

    const categoryTotals = categories.map(function(category) {
        return filteredExpenses
            .filter(function(expense) {
                return expense.category === category;
            })
            .reduce(function(sum, expense) {
                return sum + expense.amount;
            }, 0);
    });

    const chartCanvas = document.getElementById("expenseChart");

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(chartCanvas, {
        type: "doughnut",

        data: {
            labels: categories,

            datasets: [{
                data: categoryTotals,

                backgroundColor: [
                    "#42d392",
                    "#5b8def",
                    "#e5a04b",
                    "#9673d3",
                    "#e47777"
                ],

                borderWidth: 3,
                borderColor: "#131c2e"
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom",

                    labels: {
                        color: "#cbd5e1",
                        padding: 20
                    }
                }
            }
        }
    });
}


// ===== FILTER EVENT =====

expenseFilter.addEventListener("change", function() {
    displayExpenses();
    updateChart();
});