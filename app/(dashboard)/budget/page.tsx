
'use client';
import { useState, useEffect } from 'react';
import { Trash2, TrendingUp, TrendingDown, Wallet, Calendar, DollarSign, PieChart } from 'lucide-react';


interface Transaction {
  transaction_id: number;
  date: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  method?: string;
  notes?: string;
  status?: 'completed' | 'pending';
}

interface CategoryBudget {
  category_id?: number;
  name: string;
  budget: number;
  spent: number;
}

export default function BudgetTracker() {
  const today = new Date().toISOString().split('T')[0];
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budget, setBudget] = useState<number>(0);
  const [editingBudget, setEditingBudget] = useState(false);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState('');
  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudget[]>([]);
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategory, setNewCategory] = useState({ name: '', budget: '' });
  const [newTransaction, setNewTransaction] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'expense',
    category: '',
    amount: '',
    method: 'Gcash',
    notes: '',
    status: 'completed'
  });
  const [loading, setLoading] = useState(true);

  // Load data from database
  useEffect(() => {
    const run = async () => {
      try {
        await loadData();
      } catch (error) {
        console.error('Error during data loading:', error);
        alert('Failed to load data. Please try again later.');
      }
    };
    run();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
  const [budgetRes, categoriesRes, transactionsRes] = await Promise.all([
  fetch('/api/budget', { credentials: 'include' }),
  fetch('/api/budget-categories', { credentials: 'include' }),
  fetch('/api/budget-transactions', { credentials: 'include' }),
  ]);


      if (budgetRes.ok) {
        const budgetData = await budgetRes.json();
        setBudget(budgetData.starting_balance || 0);
        setStartDate(budgetData.start_date || today);
        setEndDate(budgetData.end_date || '');
      }

      if (categoriesRes.ok) {
        const categoriesData = await categoriesRes.json();
        setCategoryBudgets(categoriesData);
      }

      if (transactionsRes.ok) {
        const transactionsData = await transactionsRes.json();
        setTransactions(transactionsData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const markTransactionComplete = async (transaction_id: number) => {
    try {
      const res = await fetch('/api/budget-transactions', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transaction_id, status: 'completed' })
      });
      if (res.ok) await loadData();
      else console.warn('Failed to mark complete', await res.text());
    } catch (err) {
      console.error('Error marking transaction complete:', err);
    }
  }

  // Save budget when it changes
  const handleBudgetUpdate = async () => {
    try {
      const response = await fetch('/api/budget', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          starting_balance: budget,
          start_date: startDate,
          end_date: endDate
        })
      });
      
      if (response.ok) {
        setEditingBudget(false);
      }
    } catch (error) {
      console.error('Error updating budget:', error);
      alert('Failed to update budget');
    }
  };

  // METRICS - Fixed receivables logic
  const totalIncome = transactions
    .filter((t) => t.type === 'income' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const pendingIncome = transactions
    .filter((t) => t.type === 'income' && t.status === 'pending')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const receivables = pendingIncome;
  
  const totalExpense = transactions
    .filter((t) => t.type === 'expense' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const balance = budget + totalIncome - totalExpense;
  // subtract pending expenses from projected balance and add pending income (receivables)
  const pendingExpenses = transactions
    .filter((t) => t.type === 'expense' && t.status === 'pending')
    .reduce((sum, t) => sum + t.amount, 0);

  const projectedBalance = balance + receivables - pendingExpenses;
  const totalBudgeted = categoryBudgets.reduce((sum, cat) => sum + cat.budget, 0);

  const updatedCategoryBudgets = categoryBudgets.map(cat => ({
    ...cat,
    spent: transactions
      .filter(t => t.type === 'expense' && t.category === cat.name && t.status === 'completed')
      .reduce((sum, t) => sum + t.amount, 0)
  }));

  const remainingDays = (startDate && endDate) ? 
    Math.max(
      0,
      Math.ceil((new Date(endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    ) : 0;

  const handleAddTransaction = async () => {
    if (!newTransaction.date || !newTransaction.amount || !newTransaction.category) {
      alert('Please fill in all required fields (date, category, amount)');
      return;
    }
    // If category doesn't exist yet, create it automatically with budget 0
    const categoryName = newTransaction.category.trim();
    try {
      const exists = categoryBudgets.some(cat => cat.name.toLowerCase() === categoryName.toLowerCase());
      if (!exists) {
        const catRes = await fetch('/api/budget-categories', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: categoryName, budget: 0 })
        });
        if (catRes.ok) {
          const created = await catRes.json();
          setCategoryBudgets(prev => [...prev, created]);
        } else {
          // continue anyway; backend might reject duplicates
          console.warn('Failed to auto-create category', await catRes.text());
        }
      }
    } catch (err) {
      console.error('Error auto-creating category:', err);
    }
    try {
      const response = await fetch('/api/budget-transactions', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: newTransaction.date,
          type: newTransaction.type,
          category: newTransaction.category,
          amount: parseFloat(newTransaction.amount),
          method: newTransaction.method,
          notes: newTransaction.notes,
          status: newTransaction.status
        })
      });

      if (response.ok) {
        await loadData();
        setNewTransaction({ 
          date: new Date().toISOString().split('T')[0], 
          type: 'expense', 
          category: '', 
          amount: '', 
          method: 'Gcash', 
          notes: '',
          status: 'completed'
        });
        setShowAddTransaction(false);
      } else {
        const error = await response.json();
        alert(`Failed to add transaction: ${error.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error adding transaction:', error);
      alert('Failed to add transaction. Please try again.');
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.name || !newCategory.budget) {
      alert('Please enter category name and budget');
      return;
    }
    
    try {
      const response = await fetch('/api/budget-categories', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCategory.name,
          budget: parseFloat(newCategory.budget)
        })
      });

      if (response.ok) {
        await loadData();
        setNewCategory({ name: '', budget: '' });
        setShowAddCategory(false);
      } else {
        const error = await response.json();
        alert(`Failed to add category: ${error.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error adding category:', error);
      alert('Failed to add category. Please try again.');
    }
  };

  const handleQuickAddCategory = async () => {
    if (!newCategoryName.trim()) {
      alert('Please enter a category name');
      return;
    }
    
    try {
      const response = await fetch('/api/budget-categories', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCategoryName,
          budget: 0
        })
      });

      if (response.ok) {
        await loadData();
        setNewTransaction({ ...newTransaction, category: newCategoryName });
        setNewCategoryName('');
        setIsAddingNewCategory(false);
      } else {
        const error = await response.json();
        alert(`Failed to add category: ${error.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error adding category:', error);
      alert('Failed to add category. Please try again.');
    }
  };

  const deleteTransaction = async (id: number) => {
    if (!confirm('Are you sure you want to delete this transaction?')) {
      return;
    }

    try {
      const response = await fetch(`/api/budget-transactions?id=${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        await loadData();
      } else {
        alert('Failed to delete transaction');
      }
    } catch (error) {
      console.error('Error deleting transaction:', error);
      alert('Failed to delete transaction. Please try again.');
    }
  };

  const unbudgetedExpenses = totalExpense - updatedCategoryBudgets.reduce((sum, cat) => sum + cat.spent, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-[color:var(--background)] flex items-center justify-center">
        <p className="text-[color:var(--foreground)] text-xl">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[color:var(--background)] text-[color:var(--foreground)] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-4">
          <h1 className="text-4xl font-bold text-[#522a1f] mb-1">
            Budget Tracker
          </h1>
          <p className="text-[#7a4e41] text-sm">Bulacan State University</p>
        </div>

        {/* Budget Details Header */}
  <div className="bg-[color:var(--card)]/90 rounded-2xl border p-6 shadow-lg" style={{ borderColor: 'var(--border)' }}>
          <h2 className="text-[#844e30] text-sm mb-4 font-semibold">Budget Details</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="md:col-span-2">
              <p className="text-[#7d523c] text-sm mb-2">Starting Balance</p>
              {editingBudget ? (
                <input
                  type="number"
                  className="bg-[#f7ece2] border border-[#be9e82] rounded px-3 py-2 text-xl font-bold text-[#522a1f] w-full"
                  value={budget}
                  onChange={(e) => setBudget(parseFloat(e.target.value) || 0)}
                  onBlur={handleBudgetUpdate}
                  autoFocus
                />
              ) : (
                <p 
                  onClick={() => setEditingBudget(true)}
                  className="text-2xl font-bold text-[#522a1f] cursor-pointer hover:text-[#ac5e2c]"
                >
                  ₱{budget.toFixed(2)}
                </p>
              )}
              <div className="flex gap-4 mt-3">
                <div>
                  <p className="text-[#7d523c] text-xs mb-1">Start Date</p>
                  <input
                    type="date"
                    className="bg-[#f7ece2] border border-[#be9e82] rounded px-2 py-1 text-[#7a4e41] text-sm"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    onBlur={handleBudgetUpdate}
                  />
                </div>
                <div>
                  <p className="text-[#7d523c] text-xs mb-1">End Date</p>
                  <input
                    type="date"
                    className="bg-[#f7ece2] border border-[#be9e82] rounded px-2 py-1 text-[#7a4e41] text-sm"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    onBlur={handleBudgetUpdate}
                  />
                </div>
              </div>
            </div>
            <div>
              <p className="text-[#7d523c] text-sm mb-1">Duration</p>
              <p className="text-2xl font-bold text-[#522a1f]">{remainingDays} days</p>
            </div>
            <div>
              <p className="text-[#7d523c] text-sm mb-1">Categories</p>
              <p className="text-2xl font-bold text-[#522a1f] mb-2">{categoryBudgets.length}</p>
              <p className="text-[#7d523c] text-sm">Transactions</p>
              <p className="text-2xl font-bold text-[#522a1f]">{transactions.length}</p>
            </div>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[color:var(--card)]/90 rounded-xl border p-4 shadow" style={{ borderColor: 'var(--border)' }}>
            <div className="flex justify-between items-start mb-1">
              <p className="text-[#7d523c] text-sm">Balance</p>
              <Wallet className="w-4 h-4 text-[#a46a5b]" />
            </div>
            <p className="text-2xl font-bold text-[#8b5740]">₱{balance.toFixed(2)}</p>
          </div>
          <div className="bg-[color:var(--card)]/90 rounded-xl border p-4 shadow" style={{ borderColor: 'var(--border)' }}>
            <div className="flex justify-between items-start mb-1">
              <p className="text-[#7d523c] text-sm">Income</p>
              <TrendingUp className="w-4 h-4 text-[#459745]" />
            </div>
            <p className="text-2xl font-bold text-[#459745]">₱{totalIncome.toFixed(2)}</p>
          </div>
          <div className="bg-[color:var(--card)]/90 rounded-xl border p-4 shadow" style={{ borderColor: 'var(--border)' }}>
            <div className="flex justify-between items-start mb-1">
              <p className="text-[#7d523c] text-sm">Receivables</p>
              <DollarSign className="w-4 h-4 text-[#a46a5b]" />
            </div>
            <p className="text-2xl font-bold text-[#904a29]">₱{receivables.toFixed(2)}</p>
            <p className="text-xs text-[#7d523c] mt-1">Pending Income</p>
          </div>
          <div className="bg-[color:var(--card)]/90 rounded-xl border p-4 shadow" style={{ borderColor: 'var(--border)' }}>
            <div className="flex justify-between items-start mb-1">
              <p className="text-[#7d523c] text-sm">Projected Balance</p>
              <Calendar className="w-4 h-4 text-[#a46a5b]" />
            </div>
            <p className="text-2xl font-bold text-[#8b5740]">₱{projectedBalance.toFixed(2)}</p>
          </div>
        </div>

        {/* Second Row Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/90 rounded-xl border border-[#be9e82] p-4 shadow">
            <div className="flex justify-between items-start mb-1">
              <p className="text-[#7d523c] text-sm">Budgeted Expenses</p>
              <TrendingDown className="w-4 h-4 text-[#ec786f]" />
            </div>
            <p className="text-2xl font-bold text-[#e29d96]">₱{totalBudgeted.toFixed(2)}</p>
          </div>
          <div className="bg-white/90 rounded-xl border border-[#be9e82] p-4 shadow">
            <div className="flex justify-between items-start mb-1">
              <p className="text-[#7d523c] text-sm">Expenses</p>
              <TrendingDown className="w-4 h-4 text-[#ec786f]" />
            </div>
            <p className="text-2xl font-bold text-[#ec786f]">₱{totalExpense.toFixed(2)}</p>
          </div>
          <div className="bg-white/90 rounded-xl border border-[#be9e82] p-4 shadow">
            <div className="flex justify-between items-start mb-1">
              <p className="text-[#7d523c] text-sm">Change</p>
              <PieChart className="w-4 h-4 text-[#a46a5b]" />
            </div>
            <p className={`text-2xl font-bold ${(totalIncome - totalExpense) >= 0 ? 'text-[#277727]' : 'text-[#ec786f]'}`}>
              ₱{(balance - totalExpense).toFixed(2)}
            </p>
          </div>
        </div>

        {/* Category Breakdown */}
  <div className="bg-[color:var(--card)]/90 rounded-2xl border p-6 shadow-lg" style={{ borderColor: 'var(--border)' }}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-[#844e30]">Category Breakdown</h2>
            <button
              onClick={() => setShowAddCategory(true)}
              className="px-4 py-2 bg-[#a46a5b] hover:bg-[#ae6f41] text-white font-semibold rounded-lg text-sm transition shadow"
            >
              + Add to Budget
            </button>
          </div>
          {showAddCategory && (
            <div className="mb-4 p-4 bg-[#f3ebe4] rounded-lg border border-[#be9e82]">
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="Category Name"
                  className="flex-1 bg-white border border-[#be9e82] rounded px-3 py-2 text-[#522a1f] placeholder-[#844e30]"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                />
                <input
                  type="number"
                  placeholder="Budget"
                  className="w-32 bg-white border border-[#be9e82] rounded px-3 py-2 text-[#522a1f] placeholder-[#844e30]"
                  value={newCategory.budget}
                  onChange={(e) => setNewCategory({ ...newCategory, budget: e.target.value })}
                />
                <button
                  onClick={handleAddCategory}
                  className="px-4 py-2 bg-[#48a56d] hover:bg-[#88dba0] text-white font-semibold rounded-lg transition"
                >
                  Add
                </button>
                <button
                  onClick={() => {
                    setShowAddCategory(false);
                    setNewCategory({ name: '', budget: '' });
                  }}
                  className="px-4 py-2 bg-[#b4a291] hover:bg-[#b9b3ae] text-[#522a1f] rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-[#7d523c] text-sm border-b border-[#be9e82]">
                  <th className="pb-3 font-semibold">Category</th>
                  <th className="pb-3 font-semibold">Budget</th>
                  <th className="pb-3 font-semibold">Spent</th>
                  <th className="pb-3 font-semibold">Remaining</th>
                </tr>
              </thead>
              <tbody>
                {updatedCategoryBudgets.length > 0 ? (
                  updatedCategoryBudgets.map((cat, idx) => (
                    <tr key={idx} className="border-b border-[#f3ebe4]">
                      <td className="py-3 text-[#522a1f]">{cat.name}</td>
                      <td className="py-3 text-[#522a1f]">₱{cat.budget.toFixed(2)}</td>
                      <td className="py-3 text-[#ec786f]">₱{cat.spent.toFixed(2)}</td>
                      <td className="py-3 text-[#277727]">₱{(cat.budget - cat.spent).toFixed(2)}</td>
                      <td className="py-3">
                        {cat.category_id ? (
                          <button
                            onClick={async () => {
                              if (!confirm(`Delete category "${cat.name}"? This cannot be undone.`)) return;
                              try {
                                const res = await fetch(`/api/budget-categories?id=${cat.category_id}`, {
                                  method: 'DELETE',
                                  credentials: 'include'
                                });
                                if (res.ok) await loadData();
                                else alert('Failed to delete category');
                              } catch (err) {
                                console.error('Error deleting category:', err);
                                alert('Failed to delete category');
                              }
                            }}
                            className="text-[#ec786f] hover:text-[#ac5e2c] transition"
                          >
                            Delete
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-[#7d523c]">
                      No categories yet. Add one to get started!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Budget Transactions */}
  <div className="bg-[color:var(--card)]/90 rounded-2xl border p-6 shadow-lg" style={{ borderColor: 'var(--border)' }}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-[#844e30]">Budget Transactions</h2>
            <button
              onClick={() => setShowAddTransaction(true)}
              className="px-4 py-2 bg-[#a46a5b] hover:bg-[#ae6f41] text-white font-semibold rounded-lg text-sm transition shadow"
            >
              + Add
            </button>
          </div>
          {showAddTransaction && (
            <div className="mb-4 p-4 bg-[#f3ebe4] rounded-lg border border-[#be9e82] space-y-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <input
                  type="date"
                  className="bg-white border border-[#be9e82] rounded px-3 py-2 text-[#522a1f]"
                  value={newTransaction.date}
                  onChange={(e) => setNewTransaction({ ...newTransaction, date: e.target.value })}
                />
                <select
                  className="bg-white border border-[#be9e82] rounded px-3 py-2 text-[#522a1f]"
                  value={newTransaction.type}
                  onChange={(e) => setNewTransaction({ ...newTransaction, type: e.target.value })}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
                <div className="relative">
                  {isAddingNewCategory ? (
                    <input
                      type="text"
                      placeholder="New Category"
                      className="flex-1 bg-white border border-[#be9e82] rounded px-3 py-2 text-[#522a1f]"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          // set as selected category; actual creation happens when transaction is added
                          setNewTransaction({ ...newTransaction, category: newCategoryName.trim() });
                          setIsAddingNewCategory(false);
                        }
                      }}
                      onBlur={() => {
                        if (newCategoryName.trim()) {
                          setNewTransaction({ ...newTransaction, category: newCategoryName.trim() });
                        }
                        setIsAddingNewCategory(false);
                      }}
                    />
                  ) : (
                    <select
                      className="bg-white border border-[#be9e82] rounded px-3 py-2 text-[#522a1f] w-full"
                      value={newTransaction.category}
                      onChange={(e) => {
                        if (e.target.value === '__new__') {
                          setIsAddingNewCategory(true);
                          setNewCategoryName('');
                        } else {
                          setNewTransaction({ ...newTransaction, category: e.target.value });
                        }
                      }}
                    >
                      <option value="">Select Category</option>
                      {categoryBudgets.map((cat, idx) => (
                        <option key={idx} value={cat.name}>{cat.name}</option>
                      ))}
                      <option value="__new__">+ Add New Category</option>
                    </select>
                  )}
                </div>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Amount"
                  className="bg-white border border-[#be9e82] rounded px-3 py-2 text-[#522a1f] placeholder-[#844e30]"
                  value={newTransaction.amount}
                  onChange={(e) => setNewTransaction({ ...newTransaction, amount: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Payment Method"
                  className="bg-white border border-[#be9e82] rounded px-3 py-2 text-[#522a1f] placeholder-[#844e30]"
                  value={newTransaction.method}
                  onChange={(e) => setNewTransaction({ ...newTransaction, method: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Notes"
                  className="bg-white border border-[#be9e82] rounded px-3 py-2 text-[#522a1f] placeholder-[#844e30]"
                  value={newTransaction.notes}
                  onChange={(e) => setNewTransaction({ ...newTransaction, notes: e.target.value })}
                />
                <select
                  className="bg-white border border-[#be9e82] rounded px-3 py-2 text-[#522a1f]"
                  value={newTransaction.status}
                  onChange={(e) => setNewTransaction({ ...newTransaction, status: e.target.value })}
                >
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setShowAddTransaction(false);
                    setNewTransaction({
                      date: new Date().toISOString().split('T')[0],
                      type: 'expense',
                      category: '',
                      amount: '',
                      method: 'Gcash',
                      notes: '',
                      status: 'completed'
                    });
                  }}
                  className="px-4 py-2 bg-[#b4a291] hover:bg-[#b9b3ae] text-[#522a1f] rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddTransaction}
                  className="px-4 py-2 bg-[#48a56d] hover:bg-[#88dba0] text-white font-semibold rounded-lg transition"
                >
                  Add Transaction
                </button>
              </div>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-[#7d523c] text-sm border-b border-[#be9e82]">
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Type</th>
                  <th className="pb-3 font-semibold">Category</th>
                  <th className="pb-3 font-semibold">Amount</th>
                  <th className="pb-3 font-semibold">Method</th>
                  <th className="pb-3 font-semibold">Notes</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3"></th>
                </tr>
              </thead>
              <tbody>
                {transactions.length > 0 ? (
                  transactions.map((t) => (
                    <tr key={t.transaction_id} className="border-b border-[#f3ebe4] hover:bg-[#f7ece2]">
                      <td className="py-3 text-[#522a1f]">{t.date}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          t.type === 'income' ? 'bg-[#e1f3e3] text-[#277727]' : 'bg-[#f6e1e1] text-[#ec786f]'
                        }`}>
                          {t.type}
                        </span>
                      </td>
                      <td className="py-3 text-[#522a1f]">{t.category}</td>
                      <td className={`py-3 font-semibold ${t.type === 'income' ? 'text-[#277727]' : 'text-[#ec786f]'}`}>
                        {t.type === 'income' ? '+' : ''}₱{t.amount.toFixed(2)}
                      </td>
                      <td className="py-3 text-[#7a4e41]">{t.method}</td>
                      <td className="py-3 text-[#936a4a] text-sm">{t.notes}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          t.status === 'completed' ? 'bg-[#c9ebca] text-[#277727]' : 'bg-[#ffe4b2] text-[#c88827]'
                        }`}>
                          {t.status === 'completed' ? '✓' : '⏱'} {t.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => deleteTransaction(t.transaction_id)}
                            className="text-[#ec786f] hover:text-[#ac5e2c] transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          {t.status === 'pending' && (
                            <button
                              onClick={() => markTransactionComplete(t.transaction_id)}
                              className="px-2 py-1 bg-[#48a56d] text-white rounded text-xs hover:bg-[#3f8f57]"
                            >
                              Complete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-[#7d523c]">
                      No transactions yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}