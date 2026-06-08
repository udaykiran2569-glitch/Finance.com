// Reports and Analytics Module

function generateReports() {
    generateCategoryBreakdown();
    generateIncomeExpenseChart();
    generateTopCategories();
}

function generateCategoryBreakdown() {
    const transactions = getTransactions();
    const categoryReport = document.getElementById('categoryReport');
    categoryReport.innerHTML = '';

    // Group transactions by category and calculate totals
    const categoryTotals = {};

    // Get current month transactions
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    transactions
        .filter(t => {
            const transDate = new Date(t.date);
            return t.type === 'expense' &&
                   transDate.getFullYear() === currentYear &&
                   transDate.getMonth() === currentMonth;
        })
        .forEach(t => {
            if (!categoryTotals[t.category]) {
                categoryTotals[t.category] = 0;
            }
            categoryTotals[t.category] += parseFloat(t.amount);
        });

    if (Object.keys(categoryTotals).length === 0) {
        categoryReport.innerHTML = '<p class="empty-state">No expense data for this month</p>';
        return;
    }

    // Sort by amount (highest first)
    const sorted = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

    sorted.forEach(([category, amount]) => {
        const emoji = getCategoryEmoji(category);
        const categoryName = category.charAt(0).toUpperCase() + category.slice(1);

        const item = document.createElement('div');
        item.className = 'category-item';
        item.innerHTML = `
            <span class="category-name">${emoji} ${categoryName}</span>
            <span class="category-amount">$${amount.toFixed(2)}</span>
        `;
        categoryReport.appendChild(item);
    });
}

function generateIncomeExpenseChart() {
    const transactions = getTransactions();
    let totalIncome = 0;
    let totalExpenses = 0;

    // Get current month transactions
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    transactions
        .filter(t => {
            const transDate = new Date(t.date);
            return transDate.getFullYear() === currentYear &&
                   transDate.getMonth() === currentMonth;
        })
        .forEach(t => {
            const amount = parseFloat(t.amount);
            if (t.type === 'income') {
                totalIncome += amount;
            } else {
                totalExpenses += amount;
            }
        });

    // Calculate max for scaling
    const max = Math.max(totalIncome, totalExpenses);
    const incomePercent = max > 0 ? (totalIncome / max) * 100 : 0;
    const expensePercent = max > 0 ? (totalExpenses / max) * 100 : 0;

    // Update bars
    document.getElementById('incomeBar').style.width = incomePercent + '%';
    document.getElementById('expenseBar').style.width = expensePercent + '%';

    // Add labels
    document.querySelector('.income-bar .bar-label').innerHTML = `Income: $${totalIncome.toFixed(2)}`;
    document.querySelector('.expense-bar .bar-label').innerHTML = `Expenses: $${totalExpenses.toFixed(2)}`;
}

function generateTopCategories() {
    const transactions = getTransactions();
    const topCategoriesDiv = document.getElementById('topCategories');
    topCategoriesDiv.innerHTML = '';

    // Group transactions by category and calculate totals
    const categoryTotals = {};

    transactions
        .filter(t => t.type === 'expense')
        .forEach(t => {
            if (!categoryTotals[t.category]) {
                categoryTotals[t.category] = 0;
            }
            categoryTotals[t.category] += parseFloat(t.amount);
        });

    if (Object.keys(categoryTotals).length === 0) {
        topCategoriesDiv.innerHTML = '<p class="empty-state">No expense data yet</p>';
        return;
    }

    // Sort by amount (highest first) and get top 5
    const sorted = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    // Calculate total for percentage calculation
    const total = sorted.reduce((sum, [_, amount]) => sum + amount, 0);

    sorted.forEach(([category, amount]) => {
        const emoji = getCategoryEmoji(category);
        const categoryName = category.charAt(0).toUpperCase() + category.slice(1);
        const percentage = ((amount / total) * 100).toFixed(1);

        const item = document.createElement('div');
        item.className = 'top-category-item';
        item.innerHTML = `
            <div style="flex: 1;">
                <div class="category-name">${emoji} ${categoryName}</div>
                <div style="font-size: 0.85em; color: #999;">${percentage}% of total spending</div>
            </div>
            <div class="category-amount">$${amount.toFixed(2)}</div>
        `;
        topCategoriesDiv.appendChild(item);
    });
}
