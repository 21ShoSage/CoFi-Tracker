'use client';
import { useState, useEffect } from 'react';
import { Trash2, TrendingUp, TrendingDown, Wallet, Calendar, DollarSign, PieChart } from 'lucide-react';

interface Transaction {
  id: number;
  date: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  method?: string;
  notes?: string;
  status?: 'completed' | 'pending';
}

interface CategoryBudget {
  name: string;
  budget: number;
  spent: number;
}

interface Category {
  id: number;
  name: string;
  color: string;
}

export default function BudgetTracker() {
  const today = new Date().toISOString().split('T')[0];
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budget, setBudget] = useState<number>(0);
  const [editingBudget, setEditingBudget] = useState(false);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState('');
  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]); // ✅ new state for synced categories
  const [receivables, setReceivables] = useState<number>(0);
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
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

  //Load categories from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('categories');
    if (stored) setCategories(JSON.parse(stored));
  }, []);

  //Sync categories across tabs
  useEffect(() => {
    const syncCategories = () => {
      const updated = localStorage.getItem('categories');
      if (updated) setCategories(JSON.parse(updated));
    };
    window.addEventListener('storage', syncCategories);
    return () => window.removeEventListener('storage', syncCategories);
  }, []);

  // METRICS
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const balance = budget + totalIncome - totalExpense;
  const projectedBalance = balance - receivables;
  const totalBudgeted = categoryBudgets.reduce((sum, cat) => sum + cat.budget, 0);

  const updatedCategoryBudgets = categoryBudgets.map(cat => ({
    ...cat,
    spent: transactions
      .filter(t => t.type === 'expense' && t.category === cat.name)
      .reduce((sum, t) => sum + t.amount, 0)
  }));

  const remainingDays = (startDate && endDate) ? 
    Math.max(
      0,
      Math.ceil((new Date(endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    ) : 0;

  const handleAddTransaction = () => {
    if (!newTransaction.date || !newTransaction.amount || !newTransaction.category) return;
    const newEntry: Transaction = {
      id: Date.now(),
      date: newTransaction.date,
      type: newTransaction.type as 'income' | 'expense',
      category: newTransaction.category,
      amount: parseFloat(newTransaction.amount),
      method: newTransaction.method,
      notes: newTransaction.notes,
      status: newTransaction.status as 'completed' | 'pending'
    };
    setTransactions([...transactions, newEntry]);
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
  };

  const handleAddCategory = () => {
    if (!newCategory.name || !newCategory.budget) return;
    setCategoryBudgets([
      ...categoryBudgets,
      { name: newCategory.name, budget: parseFloat(newCategory.budget), spent: 0 }
    ]);
    setNewCategory({ name: '', budget: '' });
    setShowAddCategory(false);
  };

  const deleteTransaction = (id: number) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const unbudgetedExpenses = totalExpense - updatedCategoryBudgets.reduce((sum, cat) => sum + cat.spent, 0);

  return (
    <div className="min-h-screen bg-[#fbf3ec] text-[#492520] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-4">
          <h1 className="text-4xl font-bold text-[#522a1f] mb-1">
            Budget Tracker
          </h1>
          <p className="text-[#7a4e41] text-sm">Bulacan State University</p>
        </div>

        {/* Budget Details Header */}
        <div className="bg-white/90 rounded-2xl border border-[#be9e82] p-6 shadow-lg">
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
                  onBlur={() => setEditingBudget(false)}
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
                  />
                </div>
                <div>
                  <p className="text-[#7d523c] text-xs mb-1">End Date</p>
                  <input
                    type="date"
                    className="bg-[#f7ece2] border border-[#be9e82] rounded px-2 py-1 text-[#7a4e41] text-sm"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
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
          <div className="bg-white/90 rounded-xl border border-[#be9e82] p-4 shadow">
            <div className="flex justify-between items-start mb-1">
              <p className="text-[#7d523c] text-sm">Balance</p>
              <Wallet className="w-4 h-4 text-[#a46a5b]" />
            </div>
            <p className="text-2xl font-bold text-[#8b5740]">₱{balance.toFixed(2)}</p>
          </div>
          <div className="bg-white/90 rounded-xl border border-[#be9e82] p-4 shadow">
            <div className="flex justify-between items-start mb-1">
              <p className="text-[#7d523c] text-sm">Income</p>
              <TrendingUp className="w-4 h-4 text-[#459745]" />
            </div>
            <p className="text-2xl font-bold text-[#459745]">₱{totalIncome.toFixed(2)}</p>
          </div>
          <div className="bg-white/90 rounded-xl border border-[#be9e82] p-4 shadow">
            <div className="flex justify-between items-start mb-1">
              <p className="text-[#7d523c] text-sm">Receivables</p>
              <DollarSign className="w-4 h-4 text-[#a46a5b]" />
            </div>
            <input
              type="number"
              className="text-2xl font-bold bg-transparent border-none text-[#904a29] w-full focus:outline-none"
              value={receivables}
              onChange={(e) => setReceivables(parseFloat(e.target.value) || 0)}
              placeholder="0.00"
            />
          </div>
          <div className="bg-white/90 rounded-xl border border-[#be9e82] p-4 shadow">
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
            <p className="text-xs text-[#7d523c] mt-1">Unbudgeted ₱{unbudgetedExpenses.toFixed(2)}</p>
          </div>
          <div className="bg-white/90 rounded-xl border border-[#be9e82] p-4 shadow">
            <div className="flex justify-between items-start mb-1">
              <p className="text-[#7d523c] text-sm">Change</p>
              <PieChart className="w-4 h-4 text-[#a46a5b]" />
            </div>
            <p className={`text-2xl font-bold ${(totalIncome - totalExpense) >= 0 ? 'text-[#277727]' : 'text-[#ec786f]'}`}>
              ₱{(totalIncome - totalExpense).toFixed(2)}
            </p>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white/90 rounded-2xl border border-[#be9e82] p-6 shadow-lg">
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
                  onClick={() => setShowAddCategory(false)}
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
                  <th className="pb-3 font-semibold">Total Budget</th>
                  <th className="pb-3 font-semibold">Spent</th>
                  <th className="pb-3 font-semibold">Remaining</th>
                </tr>
              </thead>
              <tbody>
                {updatedCategoryBudgets.map((cat, idx) => (
                  <tr key={idx} className="border-b border-[#f3ebe4]">
                    <td className="py-3 text-[#522a1f]">{cat.name}</td>
                    <td className="py-3 text-[#522a1f]">₱{cat.budget.toFixed(2)}</td>
                    <td className="py-3 text-[#522a1f]">₱{cat.budget.toFixed(2)}</td>
                    <td className="py-3 text-[#ec786f]">₱{cat.spent.toFixed(2)}</td>
                    <td className="py-3 text-[#277727]">₱{(cat.budget - cat.spent).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Budget Transactions */}
        <div className="bg-white/90 rounded-2xl border border-[#be9e82] p-6 shadow-lg">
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
                <select
                  className="bg-white border border-[#be9e82] rounded px-3 py-2 text-[#522a1f]"
                  value={newTransaction.category}
                  onChange={(e) => setNewTransaction({ ...newTransaction, category: e.target.value })}
                >
                  <option value="">Select Category</option>
                  {categoryBudgets.map((cat, idx) => (
                    <option key={idx} value={cat.name}>{cat.name}</option>
                  ))}
                  <option value="Other">Other</option>
                </select>
                <input
                  type="number"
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
                  onClick={() => setShowAddTransaction(false)}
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
                    <tr key={t.id} className="border-b border-[#f3ebe4] hover:bg-[#f7ece2]">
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
                          ✓ {t.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <button
                          onClick={() => deleteTransaction(t.id)}
                          className="text-[#ec786f] hover:text-[#ac5e2c] transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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
