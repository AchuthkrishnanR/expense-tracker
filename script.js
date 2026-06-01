const description =
    document.getElementById(
        "description"
    );

const amount =
    document.getElementById(
        "amount"
    );

const type =
    document.getElementById(
        "type"
    );

const addBtn =
    document.getElementById(
        "add-btn"
    );

const transactionList =
    document.getElementById(
        "transaction-list"
    );

const balance =
    document.getElementById(
        "balance"
    );

const incomeElement =
    document.getElementById(
        "income"
    );

const expenseElement =
    document.getElementById(
        "expense"
    );

const totalTransactions =
    document.getElementById(
        "total-transactions"
    );

const incomeCount =
    document.getElementById(
        "income-count"
    );

const expenseCount =
    document.getElementById(
        "expense-count"
    );

const category =
    document.getElementById(
        "category"
    );
const searchInput =
    document.getElementById(
        "search-input"
    );
const themeToggle =
    document.getElementById(
        "theme-toggle"
    );
let transactions = [];
let chart;

addBtn.addEventListener(
    "click",
    addTransaction
);
searchInput.addEventListener(
    "input",
    renderTransactions
);
themeToggle.addEventListener(
    "click",
    () => {

        document.body.classList.toggle(
            "dark-mode"
        );

        if(
            document.body.classList.contains(
                "dark-mode"
            )
        ) {

            localStorage.setItem(
                "theme",
                "dark"
            );

            themeToggle.textContent =
                "☀️ Light Mode";
        }

        else {

            localStorage.setItem(
                "theme",
                "light"
            );

            themeToggle.textContent =
                "🌙 Dark Mode";
        }
    }
);

function addTransaction() {

    const desc =
        description.value.trim();

    const amt =
        Number(amount.value);

    if(
        desc === "" ||
        amt <= 0
    ) {

        return;
    }

    transactions.push({

    description: desc,

    amount: amt,

    type: type.value,

    category:
        category.value
    });

    renderTransactions();
    saveTransactions();

    description.value = "";

    amount.value = "";
}

function renderTransactions() {

    transactionList.innerHTML = "";

    let total = 0;

    let income = 0;

    let expense = 0;

    transactions.filter(transaction =>
    transaction.description
        .toLowerCase()
        .includes(
            searchInput.value
                .toLowerCase()))
        .forEach(
        (transaction,index) => 
        {

            const li =
                document.createElement(
                    "li"
                );

            li.innerHTML = `
            <span>
                ${transaction.description}
                <br>
                <small>
                ${transaction.category}
                </small>
            </span>

            <span>
                ₹${transaction.amount}
            </span>

            <button class="delete-btn">
                ❌
            </button>
            `;

            transactionList.appendChild(
                li
            );
            li.querySelector(".delete-btn")
            .addEventListener("click",() => {
                transactions.splice(
                index,
                1);

            renderTransactions();
            saveTransactions();
            }
            );

            if(
            transaction.type=== "income"
            ) {

            total +=transaction.amount;
            income +=transaction.amount;
            }

            else {

            total -=transaction.amount;

            expense +=transaction.amount;
            }
        }
    );

    balance.textContent =
        `Balance: ₹${total}`;
    incomeElement.textContent =
    `₹${income}`;

    expenseElement.textContent =
    `₹${expense}`;
    updateStats();
    updateChart();
}
function saveTransactions() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(
            transactions
        )
    );
}
function loadTransactions() {

    const savedTransactions =

        JSON.parse(

            localStorage.getItem(
                "transactions"
            )

        ) || [];

    transactions =
        savedTransactions;

    renderTransactions();
}
loadTransactions();
function updateStats() {

    totalTransactions.textContent =
        transactions.length;

    const incomeEntries =

        transactions.filter(
            transaction =>
                transaction.type
                === "income"
        ).length;

    const expenseEntries =

        transactions.filter(
            transaction =>
                transaction.type
                === "expense"
        ).length;

    incomeCount.textContent =
        incomeEntries;

    expenseCount.textContent =
        expenseEntries;
}
function updateChart() {

    const categories = {};

    transactions.forEach(
        transaction => {

            if(
                transaction.type ===
                "expense"
            ) {

                categories[
                    transaction.category
                ] =

                    (
                        categories[
                            transaction.category
                        ] || 0
                    )

                    +

                    transaction.amount;
            }
        }
    );

    const labels =
        Object.keys(
            categories
        );

    const data =
        Object.values(
            categories
        );

    const ctx =
        document
            .getElementById(
                "expenseChart"
            );

    if(chart) {

        chart.destroy();
    }

    chart =
        new Chart(
            ctx,
            {

                type: "pie",

                data: {

                    labels,

                    datasets: [

                        {

                            data

                        }

                    ]
                }
            }
        );
}
const savedTheme =

    localStorage.getItem(
        "theme"
    );

if(
    savedTheme === "dark"
) {

    document.body.classList.add(
        "dark-mode"
    );

    themeToggle.textContent =
        "☀️ Light Mode";
}