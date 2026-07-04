// ==========================================================================
// DOM REFERENCES
// ==========================================================================
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeSelect = document.getElementById('type');
const categorySelect = document.getElementById('category');
const dateInput = document.getElementById('date');
const transactionForm = document.getElementById('transaction-form');
const transactionList = document.getElementById('transaction-list');
const searchInput = document.getElementById('search-input');
const themeToggle = document.getElementById('theme-toggle');

// Display elements
const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('income');
const expenseEl = document.getElementById('expense');
const totalTransactionsEl = document.getElementById('total-transactions');
const incomeCountEl = document.getElementById('income-count');
const expenseCountEl = document.getElementById('expense-count');
const emptyMsg = document.getElementById('empty-msg');
const chartEmptyMsg = document.getElementById('chart-empty-msg');
const toastContainer = document.getElementById('toast-container');

// ==========================================================================
// STATE
// ==========================================================================
let transactions = [];
let chart = null;

// Chart theme colors
const CHART_COLORS = [
    '#6366f1', // indigo
    '#8b5cf6', // violet
    '#a78bfa', // light purple
    '#22c55e', // green
    '#f59e0b', // amber
    '#ef4444', // red
    '#ec4899', // pink
    '#06b6d4', // cyan
];

// ==========================================================================
// INITIALIZATION
// ==========================================================================

// Set default date to today
dateInput.valueAsDate = new Date();

// Load saved theme
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggle.querySelector('.theme-icon').textContent = '☀️';
    themeToggle.querySelector('.theme-label').textContent = 'Light Mode';
}

// Load saved transactions
loadTransactions();

// ==========================================================================
// EVENT LISTENERS
// ==========================================================================

// Form submission
transactionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addTransaction();
});

// Enter key support on inputs
descriptionInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        addTransaction();
    }
});

amountInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        addTransaction();
    }
});

// Search
searchInput.addEventListener('input', renderTransactions);

// Theme Toggle
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');

    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeToggle.querySelector('.theme-icon').textContent = isDark ? '☀️' : '🌙';
    themeToggle.querySelector('.theme-label').textContent = isDark ? 'Light Mode' : 'Dark Mode';

    // Refresh chart for theme
    updateChart();
});

// ==========================================================================
// TOAST NOTIFICATIONS
// ==========================================================================
function showToast(message, type = 'error') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icon = type === 'success' ? '✅' : '⚠️';
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;

    toastContainer.appendChild(toast);

    // Auto-dismiss after 3 seconds
    setTimeout(() => {
        toast.classList.add('toast-out');
        toast.addEventListener('animationend', () => toast.remove());
    }, 3000);
}

// ==========================================================================
// ADD TRANSACTION
// ==========================================================================
function addTransaction() {
    const desc = descriptionInput.value.trim();
    const amt = Number(amountInput.value);
    const dateVal = dateInput.value;

    // Validation with toast feedback
    if (!desc) {
        showToast('Please enter a description');
        descriptionInput.focus();
        return;
    }

    if (!amt || amt <= 0) {
        showToast('Please enter a valid positive amount');
        amountInput.focus();
        return;
    }

    if (!dateVal) {
        showToast('Please select a date');
        dateInput.focus();
        return;
    }

    // Create transaction object
    const transaction = {
        id: Date.now(),
        description: desc,
        amount: amt,
        type: typeSelect.value,
        category: categorySelect.value,
        date: dateVal
    };

    transactions.push(transaction);
    saveTransactions();
    renderTransactions();

    // Reset form
    descriptionInput.value = '';
    amountInput.value = '';
    dateInput.valueAsDate = new Date();
    descriptionInput.focus();

    // Success feedback
    showToast(`${typeSelect.value === 'income' ? 'Income' : 'Expense'} of ₹${amt} added!`, 'success');
}

// ==========================================================================
// RENDER TRANSACTIONS
// ==========================================================================
function renderTransactions() {
    transactionList.innerHTML = '';

    let totalBalance = 0;
    let totalIncome = 0;
    let totalExpense = 0;

    const searchQuery = searchInput.value.toLowerCase();

    // Filter by search
    const filtered = transactions.filter(tx =>
        tx.description.toLowerCase().includes(searchQuery) ||
        tx.category.toLowerCase().includes(searchQuery)
    );

    // Show/hide empty state
    emptyMsg.classList.toggle('visible', filtered.length === 0);

    // Render each transaction with staggered animation
    filtered.forEach((tx, index) => {
        const li = document.createElement('li');
        li.style.animationDelay = `${index * 0.05}s`;

        const formattedDate = tx.date
            ? new Date(tx.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
            : '';

        const amountClass = tx.type === 'income' ? 'income-amount' : 'expense-amount';
        const amountPrefix = tx.type === 'income' ? '+' : '-';

        li.innerHTML = `
            <div class="tx-info">
                <span class="tx-desc">${escapeHTML(tx.description)}</span>
                <div class="tx-meta">
                    <span class="tx-category">${escapeHTML(tx.category)}</span>
                    ${formattedDate ? `<span>${formattedDate}</span>` : ''}
                </div>
            </div>
            <span class="tx-amount ${amountClass}">${amountPrefix}₹${tx.amount.toLocaleString('en-IN')}</span>
            <button class="delete-btn" aria-label="Delete transaction" title="Delete">✕</button>
        `;

        // Delete handler with animation
        li.querySelector('.delete-btn').addEventListener('click', () => {
            li.classList.add('removing');
            li.addEventListener('animationend', () => {
                transactions = transactions.filter(t => t.id !== tx.id);
                saveTransactions();
                renderTransactions();
            });
        });

        transactionList.appendChild(li);

        // Update totals
        if (tx.type === 'income') {
            totalBalance += tx.amount;
            totalIncome += tx.amount;
        } else {
            totalBalance -= tx.amount;
            totalExpense += tx.amount;
        }
    });

    // Update summary display
    balanceEl.textContent = `₹${totalBalance.toLocaleString('en-IN')}`;
    incomeEl.textContent = `₹${totalIncome.toLocaleString('en-IN')}`;
    expenseEl.textContent = `₹${totalExpense.toLocaleString('en-IN')}`;

    updateStats();
    updateChart();
}

// ==========================================================================
// STATS UPDATE
// ==========================================================================
function updateStats() {
    totalTransactionsEl.textContent = transactions.length;
    incomeCountEl.textContent = transactions.filter(tx => tx.type === 'income').length;
    expenseCountEl.textContent = transactions.filter(tx => tx.type === 'expense').length;
}

// ==========================================================================
// CHART UPDATE
// ==========================================================================
function updateChart() {
    const categories = {};

    transactions.forEach(tx => {
        if (tx.type === 'expense') {
            categories[tx.category] = (categories[tx.category] || 0) + tx.amount;
        }
    });

    const labels = Object.keys(categories);
    const data = Object.values(categories);

    // Show/hide empty chart message
    const hasExpenses = labels.length > 0;
    chartEmptyMsg.classList.toggle('visible', !hasExpenses);

    const ctx = document.getElementById('expenseChart');

    if (chart) {
        chart.destroy();
    }

    // Determine text color based on theme
    const isDark = document.body.classList.contains('dark-mode');
    const textColor = isDark ? '#94a3b8' : '#64748b';

    chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{
                data,
                backgroundColor: CHART_COLORS.slice(0, labels.length),
                borderColor: isDark ? '#1a1633' : '#ffffff',
                borderWidth: 3,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            cutout: '60%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: textColor,
                        font: {
                            family: "'Inter', sans-serif",
                            size: 12,
                            weight: 500
                        },
                        padding: 16,
                        usePointStyle: true,
                        pointStyleWidth: 10
                    }
                },
                tooltip: {
                    backgroundColor: isDark ? '#1e1b3a' : '#ffffff',
                    titleColor: isDark ? '#f1f5f9' : '#1e1b3a',
                    bodyColor: isDark ? '#94a3b8' : '#64748b',
                    borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                    borderWidth: 1,
                    cornerRadius: 10,
                    padding: 12,
                    titleFont: { family: "'Inter', sans-serif", weight: 600 },
                    bodyFont: { family: "'Fira Code', monospace" },
                    callbacks: {
                        label: function(context) {
                            return ` ₹${context.parsed.toLocaleString('en-IN')}`;
                        }
                    }
                }
            },
            animation: {
                animateScale: true,
                animateRotate: true,
                duration: 600,
                easing: 'easeOutQuart'
            }
        }
    });
}

// ==========================================================================
// PERSISTENCE
// ==========================================================================
function saveTransactions() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function loadTransactions() {
    const saved = localStorage.getItem('transactions');
    transactions = saved ? JSON.parse(saved) : [];

    // Migration: ensure all old transactions have an id and date
    transactions = transactions.map(tx => ({
        id: tx.id || Date.now() + Math.random(),
        description: tx.description || '',
        amount: tx.amount || 0,
        type: tx.type || 'expense',
        category: tx.category || 'Other',
        date: tx.date || new Date().toISOString().split('T')[0]
    }));

    saveTransactions();
    renderTransactions();
}

// ==========================================================================
// UTILITIES
// ==========================================================================
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}