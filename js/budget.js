// Budget Management Module

const BUDGETS_KEY = 'finance_budgets';
let budgets = [];

// Initialize budgets from localStorage
function loadBudgets() {
    const stored = localStorage.getItem(BUDGETS_KEY);
    budgets = stored ? JSON.parse(stored) : [];
}

// Save budgets to localStorage
function saveBudgets() {
    localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
}

// Get all budgets
function getBudgets() {
    return budgets;
}

// Add new budget
function addBudget(e) {
    e.preventDefault();

    const category = document.getElementById('budgetCategory').value.trim();
    const amount = parseFloat(document.getElementById('budgetAmount').value);

    // Validation
    if (!category || !amount) {
        alert('Please select a category and enter an amount');
        return;
    }

    if (amount <= 0) {
        alert('Budget amount must be greater than 0');
        return;
    }

    // Check if budget for category already exists
    const existingBudget = budgets.find(b => b.category === category);
    if (existingBudget) {
        if (confirm(`Budget already exists for ${category}. Do you want to update it?`)) {
            existingBudget.amount = amount.toFixed(2);
        } else {
            return;
        }
    } else {
        // Create budget object
        const budget = {
            id: Date.now(),
            category,
            amount: amount.toFixed(2),
            createdAt: new Date().toISOString()
        };
        budgets.push(budget);
    }

    // Save to localStorage
    saveBudgets();

    // Reset form
    document.getElementById('budgetForm').reset();

    // Show success message
    alert('Budget saved successfully!');

    // Update display
    displayBudgets();
}

// Delete budget
function deleteBudget(id) {
    if (confirm('Are you sure you want to delete this budget?')) {
        budgets = budgets.filter(b => b.id !== id);
        saveBudgets();
        displayBudgets();
    }
}

// Display all budgets
function displayBudgets() {
    const list = document.getElementById('budgetList');
    list.innerHTML = '';

    if (budgets.length === 0) {
        list.innerHTML = '<p class="empty-state">No budgets set yet. Set one above!</p>';
        return;
    }

    budgets.forEach(budget => {
        const spent = calculateCategorySpent(budget.category);
        const percentage = (spent / parseFloat(budget.amount)) * 100;
        const budgetLimit = parseFloat(budget.amount);

        const item = document.createElement('div');
        item.className = 'budget-item';

        const categoryName = budget.category.charAt(0).toUpperCase() + budget.category.slice(1);
        const categoryEmoji = getCategoryEmoji(budget.category);
        const status = percentage > 100 ? 'Exceeded' : percentage > 80 ? 'Warning' : 'On Track';
        const statusColor = percentage > 100 ? '#ff6b6b' : percentage > 80 ? '#ff9800' : '#4caf50';

        let progressClass = '';
        if (percentage > 100) progressClass = 'danger';
        else if (percentage > 80) progressClass = 'warning';

        item.innerHTML = `
            <div class="budget-header">
                <span class="budget-name">${categoryEmoji} ${categoryName}</span>
                <span class="budget-amount">$${budgetLimit.toFixed(2)}</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill ${progressClass}" style="width: ${Math.min(percentage, 100)}%"></div>
            </div>
            <div class="progress-text">
                <span>Spent: $${spent.toFixed(2)}</span>
                <span style="color: ${statusColor}; font-weight: bold;">${status}</span>
            </div>
            <button class="btn btn-danger" onclick="deleteBudget(${budget.id})" style="margin-top: 10px;">Delete Budget</button>
        `;

        list.appendChild(item);
    });
}

// Calculate total spent for a category
function calculateCategorySpent(category) {
    const transactions = getTransactions();
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    return transactions
        .filter(t => {
            const transDate = new Date(t.date);
            return t.category === category &&
                   t.type === 'expense' &&
                   transDate.getFullYear() === currentYear &&
                   transDate.getMonth() === currentMonth;
        })
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
}
