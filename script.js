


// ===== GET HTML ELEMENTS =====

const authModal = document.getElementById("authModal");
const openAuthBtn = document.getElementById("openAuthBtn");
const closeAuthBtn = document.getElementById("closeAuthBtn");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");
const authMessage = document.getElementById("authMessage");

const logoutBtn = document.getElementById("logoutBtn");
const userDisplay = document.getElementById("userDisplay");
const accountStatus = document.getElementById("accountStatus");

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

let expenses = [];
let expenseChart = null;
let currentUser = null;

const GUEST_KEY = "expenses_guest";

// ===== DATE HELPERS =====

function getToday() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getWeekStart() {
    const date = new Date();
    date.setHours(0, 0, 0, 0);

    const day = date.getDay();
    const difference = day === 0 ? -6 : 1 - day;

    date.setDate(date.getDate() + difference);

    return date;
}

// ===== INITIAL SETUP =====

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

expenseDate.value = getToday();

// ===== STORAGE HELPERS =====

function getStorageKey() {
    if (currentUser) {
        return "expenses_user_" + currentUser.toLowerCase();
    }

    return GUEST_KEY;
}

function loadExpenses() {
    expenses = JSON.parse(localStorage.getItem(getStorageKey())) || [];
}

function saveExpenses() {
    localStorage.setItem(getStorageKey(), JSON.stringify(expenses));
}

// ===== DEMO EXPENSES FOR GUEST =====

function addDemoExpenses() {
    if (localStorage.getItem(GUEST_KEY)) {
        return;
    }

    const today = new Date();

    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(today.getDate() - 2);

    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    expenses = [
        {
            id: 1,
            name: "Demo - Canteen Lunch",
            amount: 60,
            category: "Food",
            date: formatDate(today)
        },
        {
            id: 2,
            name: "Demo - Bus Fare",
            amount: 30,
            category: "Travel",
            date: formatDate(yesterday)
        },
        {
            id: 3,
            name: "Demo - Stationery",
            amount: 120,
            category: "Shopping",
            date: formatDate(twoDaysAgo)
        }
    ];

    saveExpenses();
}

// ===== USER DISPLAY =====

function updateUserDisplay() {
    if (currentUser) {
        userDisplay.textContent = currentUser;
        accountStatus.textContent = "Personal Account";

        openAuthBtn.classList.add("hidden");
        logoutBtn.classList.remove("hidden");
    } else {
        userDisplay.textContent = "Guest User";
        accountStatus.textContent = "Guest Account";

        openAuthBtn.classList.remove("hidden");
        logoutBtn.classList.add("hidden");
    }
}

// ===== AUTH POPUP =====

openAuthBtn.addEventListener("click", function() {
    authModal.classList.remove("hidden");
    showAuth("login");
});

closeAuthBtn.addEventListener("click", function() {
    authModal.classList.add("hidden");
    authMessage.textContent = "";
});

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

loginTab.addEventListener("click", function() {
    showAuth("login");
});

signupTab.addEventListener("click", function() {
    showAuth("signup");
});

// ===== SIGN UP =====

signupForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document.getElementById("signupUsername").value.trim();
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
        authMessage.textContent = "Passwords do not match.";
        return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || {};
    const usernameKey = username.toLowerCase();

    if (users[usernameKey]) {
        authMessage.textContent = "Username already exists.";
        return;
    }

    users[usernameKey] = {
        username: username,
        password: password
    };

    localStorage.setItem("users", JSON.stringify(users));

    currentUser = username;
    loadExpenses();
    updateUserDisplay();
    updateDashboard();

    signupForm.reset();
    authModal.classList.add("hidden");
});

// ===== LOGIN =====

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value;

    const users = JSON.parse(localStorage.getItem("users")) || {};
    const user = users[username.toLowerCase()];

    if (!user || user.password !== password) {
        authMessage.textContent = "Invalid username or password.";
        return;
    }

    currentUser = user.username;

    loadExpenses();
    updateUserDisplay();
    updateDashboard();

    loginForm.reset();
    authModal.classList.add("hidden");
});

// ===== LOGOUT =====

logoutBtn.addEventListener("click", function() {
    currentUser = null;

    loadExpenses();
    addDemoExpenses();
    updateUserDisplay();
    updateDashboard();
});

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
    const total = expenses.reduce(function(sum, expense) {
        return sum + expense.amount;
    }, 0);

    totalAmount.textContent = "₹" + total.toLocaleString("en-IN");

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

    transactionCount.textContent = expenses.length;

    displayExpenses();
    updateChart();
}

// ===== DISPLAY EXPENSES =====

function displayExpenses() {
    expenseList.innerHTML = "";

    const filteredExpenses = getFilteredExpenses();

    emptyMessage.style.display =
        filteredExpenses.length === 0 ? "block" : "none";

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

// ===== START WEBSITE AS GUEST =====

loadExpenses();
addDemoExpenses();
updateUserDisplay();
updateDashboard();
