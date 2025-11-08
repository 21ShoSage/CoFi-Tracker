'use client';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { useState, useEffect } from 'react';

interface Transaction {
  id: string;
  date: string;
  type: 'Income' | 'Expense';
  category: string;
  amount: number;
  method: string;
  notes: string;
}

export default function Dashboard() {
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    type: 'All Types',
    category: 'All Categories',
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTransaction, setNewTransaction] = useState({
    date: '',
    type: 'Income' as 'Income' | 'Expense',
    category: '',
    amount: '',
    method: '',
    notes: '',
  });

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('transactions');
    if (stored) setTransactions(JSON.parse(stored));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  // Apply filters
  useEffect(() => {
    let filtered = transactions;
    if (filters.startDate)
      filtered = filtered.filter((t) => new Date(t.date) >= new Date(filters.startDate));
    if (filters.endDate)
      filtered = filtered.filter((t) => new Date(t.date) <= new Date(filters.endDate));
    if (filters.type !== 'All Types')
      filtered = filtered.filter((t) => t.type === filters.type);
    if (filters.category !== 'All Categories')
      filtered = filtered.filter((t) => t.category === filters.category);
    setFilteredTransactions(filtered);
  }, [transactions, filters]);

  const totalIncome = filteredTransactions
    .filter((t) => t.type === 'Income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = filteredTransactions
    .filter((t) => t.type === 'Expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const currentBalance = totalIncome - totalExpenses;
  const pieData = [
  { name: 'Income', value: totalIncome },
  { name: 'Expenses', value: totalExpenses },
];

const COLORS = ['#16A34A', '#EF4444']; // green for income, red for expenses

  // Add new transaction
  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTransaction.date || !newTransaction.amount || parseFloat(newTransaction.amount) <= 0) {
      alert('Please fill in all required fields.');
      return;
    }
    const transaction: Transaction = {
      id: Date.now().toString(),
      date: newTransaction.date,
      type: newTransaction.type,
      category: newTransaction.category,
      amount: parseFloat(newTransaction.amount),
      method: newTransaction.method,
      notes: newTransaction.notes,
    };
    setTransactions((prev) => [transaction, ...prev]);
    setNewTransaction({ date: '', type: 'Income', category: '', amount: '', method: '', notes: '' });
    setShowAddModal(false);
  };

  // Delete transaction
  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const categories = ['All Categories', ...new Set(transactions.map((t) => t.category))];

  return (
    
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat p-6 text-gray-900"
      style={{
        backgroundImage: "url('/BSUWall.jpg')",
      }}
    >
      {/* Overlay */}
      <div className="min-h-screen bg-[#faf0e6]/60 backdrop-blur-sm rounded-2xl p-6">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-[#671E1E]/30 pb-3 mb-6">
          <h1 className="text-2xl font-bold text-[#671E1E]">CoFi Dashboard</h1>
          <span className="text-[#671E1E] font-medium">ShoSage</span>
        </div>

        {/* Summary Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
          <div className="p-4 bg-white/70 backdrop-blur-md rounded-xl shadow text-center">
            <p className="text-gray-600 text-sm">Current Balance</p>
            <h2 className={`text-xl font-semibold ${currentBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₱{currentBalance.toLocaleString()}
            </h2>
          </div>
          <div className="p-4 bg-white/70 backdrop-blur-md rounded-xl shadow text-center">
            <p className="text-gray-600 text-sm">Total Income</p>
            <h2 className="text-xl font-semibold text-green-600">₱{totalIncome.toLocaleString()}</h2>
          </div>
          <div className="p-4 bg-white/70 backdrop-blur-md rounded-xl shadow text-center">
            <p className="text-gray-600 text-sm">Total Expenses</p>
            <h2 className="text-xl font-semibold text-red-500">₱{totalExpenses.toLocaleString()}</h2>
          </div>
          <div className="p-4 bg-white/70 backdrop-blur-md rounded-xl shadow text-center">
            <p className="text-gray-600 text-sm">Change</p>
            <h2 className={`text-xl font-semibold ${currentBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₱{currentBalance.toLocaleString()}
            </h2>
          </div>
        </div>

        

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            className="border border-[#671E1E]/30 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#671E1E]/40"
          />
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            className="border border-[#671E1E]/30 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#671E1E]/40"
          />
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="border border-[#671E1E]/30 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#671E1E]/40"
          >
            <option>All Types</option>
            <option>Income</option>
            <option>Expense</option>
          </select>
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="border border-[#671E1E]/30 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#671E1E]/40"
          >
            {categories.map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Transaction Table */}
        <div className="bg-white/80 backdrop-blur-md rounded-xl shadow p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-[#671E1E]">Transaction History</h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-[#671E1E] text-white px-4 py-2 rounded-md hover:bg-[#8B0000] transition"
            >
              + Add Transaction
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-t border-[#671E1E]/20">
              <thead>
                <tr className="text-left text-[#671E1E] border-b border-[#671E1E]/30">
                  <th className="py-2">Date</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Notes</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((t) => (
                  <tr key={t.id} className="border-b border-[#671E1E]/10 hover:bg-[#faf0e6]/40 transition">
                    <td className="py-2">{new Date(t.date).toLocaleDateString()}</td>
                    <td className={t.type === 'Expense' ? 'text-red-500' : 'text-green-600'}>{t.type}</td>
                    <td>{t.category}</td>
                    <td className={t.type === 'Expense' ? 'text-red-500' : 'text-green-600'}>
                      ₱{t.amount.toLocaleString()}
                    </td>
                    <td>{t.method}</td>
                    <td>{t.notes}</td>
                    <td>
                      <button
                        onClick={() => handleDeleteTransaction(t.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        🗑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredTransactions.length === 0 && (
            <p className="text-center text-gray-500 mt-4">No transactions found.</p>
          )}
        </div>

        {/* Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold text-[#671E1E] mb-4">Add Transaction</h3>
              <form onSubmit={handleAddTransaction}>
                {['Date', 'Type', 'Category', 'Amount', 'Method', 'Notes'].map((label, idx) => (
                  <div key={idx} className="mb-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                    {label === 'Type' ? (
                      <select
                        value={newTransaction.type}
                        onChange={(e) =>
                          setNewTransaction({ ...newTransaction, type: e.target.value as 'Income' | 'Expense' })
                        }
                        className="w-full border border-[#671E1E]/30 rounded px-3 py-2"
                      >
                        <option>Income</option>
                        <option>Expense</option>
                      </select>
                    ) : (
                      <input
                        type={label === 'Date' ? 'date' : label === 'Amount' ? 'number' : 'text'}
                        value={(newTransaction as any)[label.toLowerCase()]}
                        onChange={(e) =>
                          setNewTransaction({ ...newTransaction, [label.toLowerCase()]: e.target.value })
                        }
                        className="w-full border border-[#671E1E]/30 rounded px-3 py-2"
                        required={label !== 'Notes'}
                      />
                    )}
                  </div>
                ))}

                <div className="flex justify-end gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 text-gray-600 hover:underline"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#671E1E] text-white rounded hover:bg-[#8B0000] transition"
                  >
                    Add
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
