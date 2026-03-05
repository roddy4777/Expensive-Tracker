class ExpenseTracker {
    constructor() {
        this.transactions = this.loadTransactions();
        this.incomeCategories = [
            { value: 'salary', label: '💰 Salary', icon: '💰' },
            { value: 'freelance', label: '💼 Freelance', icon: '💼' },
            { value: 'business', label: '🏢 Business', icon: '🏢' },
            { value: 'investment', label: '📈 Investment', icon: '📈' },
            { value: 'gift', label: '🎁 Gift', icon: '🎁' },
            { value: 'other', label: '📦 Other', icon: '📦' }
        ];
        this.expenseCategories = [
            { value: 'food', label: '🍔 Food & Dining', icon: '🍔' },
            { value: 'transport', label: '🚗 Transport', icon: '🚗' },
            { value: 'utilities', label: '💡 Utilities', icon: '💡' },
            { value: 'entertainment', label: '🎬 Entertainment', icon: '🎬' },
            { value: 'shopping', label: '🛍️ Shopping', icon: '🛍️' },
            { value: 'health', label: '🏥 Health', icon: '🏥' },
            { value: 'education', label: '📚 Education', icon: '📚' },
            { value: 'rent', label: '🏠 Rent', icon: '🏠' },
            { value: 'other', label: '📦 Other', icon: '📦' }
        ];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setDefaultDate();
        this.updateCategoryOptions('expense');
        this.renderTransactions();
        this.updateStats();
        this.updateCategoryBreakdown();
        this.updateFilterCategories();
    }

    setupEventListeners() {
        document.getElementById('transaction-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTransaction();
        });

        document.getElementById('type').addEventListener('change', (e) => {
            this.updateCategoryOptions(e.target.value);
        });

        document.getElementById('filter-type').addEventListener('change', () => {
            this.renderTransactions();
        });

        document.getElementById('filter-category').addEventListener('change', () => {
            this.renderTransactions();
        });

        document.getElementById('sort-by').addEventListener('change', () => {
            this.renderTransactions();
        });

        document.getElementById('clear-all').addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all transactions?')) {
                this.clearAll();
            }
        });

        document.getElementById('export-data').addEventListener('click', () => {
            this.exportData();
        });

        // Quick amount buttons
        document.getElementById('amount').addEventListener('focus', () => {
            this.showQuickAmounts();
        });
    }

    updateCategoryOptions(type) {
        const categorySelect = document.getElementById('category');
        const categories = type === 'income' ? this.incomeCategories : this.expenseCategories;
        
        categorySelect.innerHTML = '<option value="">Select Category</option>' + 
            categories.map(cat => `<option value="${cat.value}">${cat.label}</option>`).join('');
    }

    updateFilterCategories() {
        const filterCategory = document.getElementById('filter-category');
        const allCategories = [...this.incomeCategories, ...this.expenseCategories];
        const uniqueCategories = [...new Map(allCategories.map(cat => [cat.value, cat])).values()];
        
        filterCategory.innerHTML = '<option value="all">All Categories</option>' + 
            uniqueCategories.map(cat => `<option value="${cat.value}">${cat.label}</option>`).join('');
    }

    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('date').value = today;
    }

    addTransaction() {
        const amount = Math.round(parseFloat(document.getElementById('amount').value));
        const category = document.getElementById('category').value;
        const type = document.getElementById('type').value;
        const date = document.getElementById('date').value;

        if (!amount || !category || !date) {
            alert('Please fill in all fields');
            return;
        }

        const transaction = {
            id: Date.now(),
            amount,
            category,
            type,
            date,
            timestamp: new Date().toISOString()
        };

        this.transactions.unshift(transaction);
        this.saveTransactions();
        this.renderTransactions();
        this.updateStats();
        this.updateCategoryBreakdown();
        this.resetForm();
        this.showNotification('Transaction added successfully!');
    }

    deleteTransaction(id) {
        if (confirm('Delete this transaction?')) {
            this.transactions = this.transactions.filter(t => t.id !== id);
            this.saveTransactions();
            this.renderTransactions();
            this.updateStats();
            this.updateCategoryBreakdown();
            this.showNotification('Transaction deleted');
        }
    }

    renderTransactions() {
        const filterType = document.getElementById('filter-type').value;
        const filterCategory = document.getElementById('filter-category').value;
        const sortBy = document.getElementById('sort-by').value;
        const transactionList = document.getElementById('transaction-list');
        
        let filtered = [...this.transactions];
        
        if (filterType !== 'all') {
            filtered = filtered.filter(t => t.type === filterType);
        }
        
        if (filterCategory !== 'all') {
            filtered = filtered.filter(t => t.category === filterCategory);
        }

        // Sort transactions
        filtered.sort((a, b) => {
            switch(sortBy) {
                case 'date-desc':
                    return new Date(b.date) - new Date(a.date);
                case 'date-asc':
                    return new Date(a.date) - new Date(b.date);
                case 'amount-desc':
                    return b.amount - a.amount;
                case 'amount-asc':
                    return a.amount - b.amount;
                default:
                    return 0;
            }
        });

        if (filtered.length === 0) {
            transactionList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📊</div>
                    <p>No transactions found. Try adjusting your filters!</p>
                </div>
            `;
            return;
        }

        transactionList.innerHTML = filtered.map(transaction => `
            <div class="transaction-item ${transaction.type}">
                <div class="transaction-info">
                    <div class="transaction-description">${this.getCategoryIcon(transaction.category, transaction.type)} ${this.getCategoryLabel(transaction.category, transaction.type)}</div>
                    <div class="transaction-meta">
                        <span>📅 ${this.formatDate(transaction.date)}</span>
                    </div>
                </div>
                <span class="transaction-amount ${transaction.type}">
                    ${transaction.type === 'income' ? '+' : '-'}₹${transaction.amount.toLocaleString('en-IN')}
                </span>
                <button class="btn-delete" onclick="tracker.deleteTransaction(${transaction.id})">
                    🗑️ Delete
                </button>
            </div>
        `).join('');
    }

    updateStats() {
        const income = this.transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);

        const expenses = this.transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        const balance = income - expenses;

        document.getElementById('balance').textContent = `₹${balance.toLocaleString('en-IN')}`;
        document.getElementById('income').textContent = `₹${income.toLocaleString('en-IN')}`;
        document.getElementById('expenses').textContent = `₹${expenses.toLocaleString('en-IN')}`;
        document.getElementById('transaction-count').textContent = this.transactions.length;
    }

    getCategoryIcon(category, type) {
        const categories = type === 'income' ? this.incomeCategories : this.expenseCategories;
        const cat = categories.find(c => c.value === category);
        return cat ? cat.icon : '📦';
    }

    getCategoryLabel(category, type) {
        const categories = type === 'income' ? this.incomeCategories : this.expenseCategories;
        const cat = categories.find(c => c.value === category);
        return cat ? cat.label.split(' ').slice(1).join(' ') : category;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    resetForm() {
        document.getElementById('transaction-form').reset();
        this.setDefaultDate();
    }

    clearAll() {
        this.transactions = [];
        this.saveTransactions();
        this.renderTransactions();
        this.updateStats();
        this.updateCategoryBreakdown();
        this.showNotification('All transactions cleared');
    }

    updateCategoryBreakdown() {
        const breakdown = document.getElementById('category-breakdown');
        const expenses = this.transactions.filter(t => t.type === 'expense');
        
        if (expenses.length === 0) {
            breakdown.innerHTML = '<p class="empty-state" style="padding: 20px;">No expense data to display</p>';
            return;
        }

        const categoryTotals = {};
        let totalExpenses = 0;

        expenses.forEach(t => {
            categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
            totalExpenses += t.amount;
        });

        const sortedCategories = Object.entries(categoryTotals)
            .sort((a, b) => b[1] - a[1]);

        breakdown.innerHTML = sortedCategories.map(([category, amount]) => {
            const percentage = ((amount / totalExpenses) * 100).toFixed(1);
            return `
                <div class="category-item">
                    <div class="category-info">
                        <span class="category-name">${this.getCategoryIcon(category, 'expense')} ${this.getCategoryLabel(category, 'expense')}</span>
                        <span class="category-amount">₹${amount.toLocaleString('en-IN')}</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${percentage}%"></div>
                    </div>
                    <span class="category-percentage">${percentage}%</span>
                </div>
            `;
        }).join('');
    }

    exportData() {
        if (this.transactions.length === 0) {
            alert('No transactions to export');
            return;
        }

        const csv = [
            ['Date', 'Category', 'Type', 'Amount'],
            ...this.transactions.map(t => [
                t.date,
                t.category,
                t.type,
                t.amount
            ])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `expense-tracker-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        this.showNotification('Data exported successfully!');
    }

    showQuickAmounts() {
        // This could be enhanced with a custom UI for quick amount selection
        // For now, it's a placeholder for future enhancement
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }

    saveTransactions() {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }

    loadTransactions() {
        const data = localStorage.getItem('transactions');
        return data ? JSON.parse(data) : [];
    }
}

const tracker = new ExpenseTracker();
