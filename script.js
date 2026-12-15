const form = document.getElementById("transaction-form");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");

const transactionList = document.getElementById("transaction-list");
const breakdown = document.getElementById("category-breakdown");

let transactions = [];

try {
    const savedData = JSON.parse(
        localStorage.getItem("myTransactions") || "[]"
    );

    transactions = Array.isArray(savedData) ? savedData : [];
} catch (error) {
    transactions = [];
}

const today = new Date();
const localDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

dateInput.value = localDate;
dateInput.max = localDate;

document.getElementById("today").textContent =
    today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

function formatMoney(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

function saveTransactions() {
    localStorage.setItem(
        "myTransactions",
        JSON.stringify(transactions)
    );
}

function updateDashboard() {
    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = income - expense;

    balanceElement.textContent = formatMoney(balance);
    incomeElement.textContent = formatMoney(income);
    expenseElement.textContent = formatMoney(expense);

    displayTransactions();
    displayBreakdown();
}

function displayTransactions() {
    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        transactionList.innerHTML =
            '<p class="empty">No transactions yet. Add your first one!</p>';
        return;
    }

    const sortedTransactions = [...transactions].sort(
        (a, b) => b.date.localeCompare(a.date) || b.id - a.id
    );

    sortedTransactions.forEach(item => {
        const div = document.createElement("div");
        div.className = "transaction";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = item.description;

        const details = document.createElement("p");
        details.textContent =
            `${item.category} • ${item.date}`;

        info.append(title, details);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const amount = document.createElement("strong");
        amount.textContent =
            `${item.type === "income" ? "+" : "-"}${formatMoney(item.amount)}`;

        amount.style.color =
            item.type === "income" ? "#16a675" : "#e45c68";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(item.id);
        });

        right.append(amount, deleteButton);
        div.append(info, right);

        transactionList.appendChild(div);
    });
}

function displayBreakdown() {
    breakdown.innerHTML = "";

    const expenses = transactions.filter(
        item => item.type === "expense"
    );

    const totalExpense = expenses.reduce(
        (sum, item) => sum + item.amount, 0
    );

    if (totalExpense === 0) {
        breakdown.innerHTML =
            '<p class="empty">Your expense breakdown will appear here.</p>';
        return;
    }

    const categories = {};

    expenses.forEach(item => {
        categories[item.category] =
            (categories[item.category] || 0) + item.amount;
    });

    Object.entries(categories)
        .sort((a, b) => b[1] - a[1])
        .forEach(([category, amount]) => {
            const percentage = (amount / totalExpense) * 100;

            const row = document.createElement("div");
            row.className = "category-row";

            const label = document.createElement("div");
            label.className = "category-label";

            const name = document.createElement("span");
            name.textContent = category;

            const value = document.createElement("strong");
            value.textContent =
                `${formatMoney(amount)} (${percentage.toFixed(1)}%)`;

            label.append(name, value);

            const progress = document.createElement("div");
            progress.className = "progress";

            const bar = document.createElement("div");
            bar.className = "progress-bar";
            bar.style.width = `${percentage}%`;

            progress.appendChild(bar);
            row.append(label, progress);
            breakdown.appendChild(row);
        });
}

function deleteTransaction(id) {
    transactions = transactions.filter(
        item => item.id !== id
    );

    saveTransactions();
    updateDashboard();
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!description || !Number.isFinite(amount) || amount <= 0 ||
        !Number.isSafeInteger(Math.round(amount * 100)) ||
        !date || date > localDate) {
        alert("Please enter valid transaction details.");
        return;
    }

    const transaction = {
        id: Date.now(),
        description: description,
        amount: Math.round(amount * 100) / 100,
        type: type,
        category: category,
        date: date
    };

    transactions.push(transaction);

    saveTransactions();
    updateDashboard();

    form.reset();
    dateInput.value = localDate;
});

updateDashboard();