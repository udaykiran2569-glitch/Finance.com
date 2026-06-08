// Transaction Management Module

const TRANSACTIONS_KEY = 'finance_transactions';
let transactions = [];

// Initialize transactions from localStorage
function loadTransactions() {
    const stored = localStorage.getItem(TRANSACTIONS_KEY);
    transactions = stored ? JSON.parse(stored) : [];
}

// Save transactions to localStorage
function saveTransactions() {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
}

// Get all transactions
function getTransactions() {
    return transactions;
}

// Add new transaction
function addTransaction(e) {
    e.preventDefault();

    const description = document.getElementById('description').value.trim();
    const amount = parseFloat(document.getElementById('amount').value);
    const type = document.getElementById('type').value;
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;

    // Validation
    if (!description || !amount || !category) {
        alert('Please fill in all fields');
        return;
    }

    if (amount <= 0) {
        alert('Amount must be greater than 0');
        return;
    }

    // Create transaction object
    const transaction = {
        id: Date.now(),
        description,
        amount: amount.toFixed(2),
        type,
        category,
        date,
        createdAt: new Date().toISOString()
    };

    // Add to array
    transactions.push(transaction);

    // Save to localStorage
    saveTransactions();

    // Reset form
    document.getElementById('transactionForm').reset();
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;

    // Show success message
    alert('Transaction added successfully!');

    // Update display
    displayAllTransactions();
    updateDashboard();
    generateReports();
}

// Delete transaction
function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveTransactions();
        displayAllTransactions();
        updateDashboard();
        generateReports();
    }
}

// Display all transactions
function displayAllTransactions() {
    const list = document.getElementById('transactionsList');
    list.innerHTML = '';

    if (transactions.length === 0) {
        list.innerHTML = '<p class="empty-state">No transactions yet. Add one above!</p>';
        return;
    }

    // Sort by date (newest first)
    const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));

    sorted.forEach(transaction => {
        const item = createTransactionElement(transaction, true);
        list.appendChild(item);
    });
}

// Create transaction element with delete button
function createTransactionElement(transaction, includeDelete = false) {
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

    let html = `
        <div class="transaction-info">
            <div class="transaction-description">${categoryEmoji} ${transaction.description}</div>
            <div class="transaction-meta">${formattedDate} • ${transaction.category.charAt(0).toUpperCase() + transaction.category.slice(1)}</div>
        </div>
        <div class="transaction-amount ${amountClass}">${sign}$${parseFloat(transaction.amount).toFixed(2)}</div>
    `;

    if (includeDelete) {
        html += `<button class="btn btn-danger" onclick="deleteTransaction(${transaction.id})">Delete</button>`;
    }

    item.innerHTML = html;
    return item;
}

// Filter transactions
function filterTransactions() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filterType = document.getElementById('filterType').value;

    const list = document.getElementById('transactionsList');
    list.innerHTML = '';

    let filtered = transactions.filter(t => {
        const matchesSearch = t.description.toLowerCase().includes(searchTerm) ||
                             t.category.toLowerCase().includes(searchTerm);
        const matchesType = filterType === 'all' || t.type === filterType;
        return matchesSearch && matchesType;
    });

    if (filtered.length === 0) {
        list.innerHTML = '<p class="empty-state">No transactions match your criteria.</p>';
        return;
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    filtered.forEach(transaction => {
        const item = createTransactionElement(transaction, true);
        list.appendChild(item);
    });
}
