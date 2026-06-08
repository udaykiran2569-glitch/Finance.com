// Main Application Controller

// Initialize app on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;

    // Load all data
    loadAllData();

    // Setup event listeners
    setupEventListeners();

    // Update dashboard
    updateDashboard();
}

function setupEventListeners() {
    // Tab navigation
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            switchTab(this.getAttribute('data-tab'));
        });
    });

    // Transaction form
    document.getElementById('transactionForm').addEventListener('submit', addTransaction);

    // Budget form
    document.getElementById('budgetForm').addEventListener('submit', addBudget);

    // Search and filter
    document.getElementById('searchInput').addEventListener('input', filterTransactions);
    document.getElementById('filterType').addEventListener('change', filterTransactions);
}

function switchTab(tabName) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => tab.classList.remove('active'));

    // Remove active class from nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));

    // Show selected tab
    document.getElementById(tabName).classList.add('active');

    // Add active class to clicked nav link
    event.target.classList.add('active');

    // Update content based on tab
    if (tabName === 'dashboard') {
        updateDashboard();
    } else if (tabName === 'transactions') {
        displayAllTransactions();
    } else if (tabName === 'budget') {
        displayBudgets();
    } else if (tabName === 'reports') {
        generateReports();
    }
}

function loadAllData() {
    // Data is loaded from localStorage in respective modules
    loadTransactions();
    loadBudgets();
}

function updateDashboard() {
    const transactions = getTransactions();
    const budgets = getBudgets();

    // Calculate totals
    let totalIncome = 0;
    let totalExpenses = 0;
    let thisMonthAmount = 0;

    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    transactions.forEach(transaction => {
        const transDate = new Date(transaction.date);
        const amount = parseFloat(transaction.amount);

        if (transaction.type === 'income') {
            totalIncome += amount;
        } else {
            totalExpenses += amount;
        }

        // Check if transaction is from current month
        if (transDate.getFullYear() === currentYear && transDate.getMonth() === currentMonth) {
            if (transaction.type === 'income') {
                thisMonthAmount += amount;
            } else {
                thisMonthAmount -= amount;
            }
        }
    });

    const totalBalance = totalIncome - totalExpenses;

    // Update dashboard cards
    document.getElementById('totalBalance').textContent = '$' + totalBalance.toFixed(2);
    document.getElementById('totalIncome').textContent = '$' + totalIncome.toFixed(2);
    document.getElementById('totalExpenses').textContent = '$' + totalExpenses.toFixed(2);
    document.getElementById('thisMonth').textContent = '$' + thisMonthAmount.toFixed(2);

    // Display recent transactions
    displayRecentTransactions(transactions);
}

function displayRecentTransactions(transactions) {
    const recentList = document.getElementById('recentList');
    recentList.innerHTML = '';

    if (transactions.length === 0) {
        recentList.innerHTML = '<p class="empty-state">No transactions yet. Add one to get started!</p>';
        return;
    }

    // Get last 5 transactions
    const recent = transactions.slice(-5).reverse();

    recent.forEach(transaction => {
        const item = createTransactionElement(transaction);
        recentList.appendChild(item);
    });
}

function createTransactionElement(transaction) {
    const item = document.createElement('div');
    item.className = 'transaction-item';

    const date = new Date(transaction.date);
    const formattedDate = date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
    });

    const categoryEmoji = getCategoryEmoji(transaction.category);
    const amountClass = transaction.type === 'income' ? 'income' : 'expense';
    const sign = transaction.type === 'income' ? '+' : '-';

    item.innerHTML = `
        <div class="transaction-info">
            <div class="transaction-description">${categoryEmoji} ${transaction.description}</div>
            <div class="transaction-meta">${formattedDate}</div>
        </div>
        <div class="transaction-amount ${amountClass}">${sign}$${parseFloat(transaction.amount).toFixed(2)}</div>
    `;

    return item;
}

function getCategoryEmoji(category) {
    const emojis = {
        'food': '🍔',
        'transport': '🚗',
        'utilities': '⚡',
        'entertainment': '🎮',
        'shopping': '🛍️',
        'health': '🏥',
        'education': '📚',
        'salary': '💼',
        'freelance': '👨‍💻',
        'investment': '📊',
        'other': '📌'
    };
    return emojis[category] || '📌';
}

// Currency formatter
function formatCurrency(amount) {
    return '$' + parseFloat(amount).toFixed(2);
}

// Date formatter
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
    });
}
