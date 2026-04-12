import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  DollarSign,
  Gift,
  ShoppingCart,
  Tag,
  TrendingUp,
  Utensils,
  X,
} from 'lucide-react';
import { supabase } from '../supabase';
import { postJson } from '../api';

const dailyData = [
  { date: 'Sep 01', income: 2000, expense: 500 },
  { date: 'Sep 02', income: 1000, expense: 1200 },
  { date: 'Sep 03', income: 2500, expense: 800 },
  { date: 'Sep 04', income: 1800, expense: 2100 },
  { date: 'Sep 05', income: 3000, expense: 1500 },
  { date: 'Sep 06', income: 2200, expense: 1900 },
  { date: 'Sep 07', income: 2700, expense: 1700 },
];

const monthlyData = [
  { date: 'Jul', income: 35000, expense: 24000 },
  { date: 'Aug', income: 33000, expense: 22000 },
  { date: 'Sep', income: 36000, expense: 25000 },
];

const sixMonthData = [
  { date: 'Apr', income: 27000, expense: 16800 },
  { date: 'May', income: 30000, expense: 20000 },
  { date: 'Jun', income: 32000, expense: 21000 },
  { date: 'Jul', income: 35000, expense: 24000 },
  { date: 'Aug', income: 33000, expense: 22000 },
  { date: 'Sep', income: 36000, expense: 25000 },
];

const categoryOptions = [
  { value: 'food', label: 'Food & Dining', emoji: 'Food' },
  { value: 'shopping', label: 'Shopping', emoji: 'Shopping' },
  { value: 'transport', label: 'Transportation', emoji: 'Transport' },
  { value: 'entertainment', label: 'Entertainment', emoji: 'Fun' },
  { value: 'bills', label: 'Bills & Utilities', emoji: 'Bills' },
  { value: 'health', label: 'Healthcare', emoji: 'Health' },
  { value: 'other', label: 'Other', emoji: 'Other' },
];

function getOwnerKey(user) {
  return user?.uid || user?.email || null;
}

function formatDisplayDate(value) {
  return new Date(value).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function iconForTransaction(transaction) {
  if (transaction.type === 'inflow') {
    if ((transaction.name || '').toLowerCase().includes('gift')) {
      return <Gift className="w-5 h-5 text-purple-400" />;
    }
    return <TrendingUp className="w-5 h-5 text-green-400" />;
  }

  if (transaction.category === 'food') {
    return <Utensils className="w-5 h-5 text-orange-400" />;
  }

  if (transaction.category === 'shopping') {
    return <ShoppingCart className="w-5 h-5 text-blue-400" />;
  }

  return <ArrowDownLeft className="w-5 h-5 text-red-400" />;
}

function normalizeTransaction(row) {
  const amount = Number(row.amount);
  return {
    id: row.id,
    name: row.description || (row.type === 'inflow' ? 'New Inflow' : 'New Outflow'),
    date: formatDisplayDate(row.transaction_date),
    amount: row.type === 'inflow' ? amount : -Math.abs(amount),
    category: row.category,
    type: row.type,
    createdAt: row.created_at,
    icon: iconForTransaction({
      type: row.type,
      category: row.category,
      name: row.description,
    }),
  };
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Could not read the selected image.'));
        return;
      }
      resolve(result.split(',')[1]);
    };
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

async function extractReceiptData(file) {
  const base64Image = await fileToBase64(file);
  return postJson('/scan-receipt', {
    imageBase64: base64Image,
    mimeType: file.type || 'image/jpeg',
  });
}

function AddExpense({ isSaving, onClose, onSubmit }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16));
  const [description, setDescription] = useState('');
  const [transactionType, setTransactionType] = useState('outflow');
  const [scanMessage, setScanMessage] = useState('');
  const [isScanningReceipt, setIsScanningReceipt] = useState(false);

  const handleReceiptUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setIsScanningReceipt(true);
    setScanMessage('');

    try {
      const receiptData = await extractReceiptData(file);

      if (receiptData.amount) {
        setAmount(String(receiptData.amount));
      }
      if (receiptData.category) {
        setCategory(receiptData.category);
      }
      if (receiptData.description) {
        setDescription(receiptData.description);
      }
      if (receiptData.transaction_date) {
        setDate(receiptData.transaction_date);
      }
      if (receiptData.type) {
        setTransactionType(receiptData.type);
      }

      setScanMessage('Receipt scanned. Review the fields and save the transaction.');
    } catch (error) {
      setScanMessage(error.message || 'Could not scan the receipt.');
    } finally {
      setIsScanningReceipt(false);
      event.target.value = '';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || !category || isSaving) {
      return;
    }

    onSubmit({
      amount: parseFloat(amount),
      category,
      date,
      description,
      type: transactionType,
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[100] p-4">
      <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-white">Add Transaction</h2>
            <button
              id="dashboard-modal-close-button"
              onClick={onClose}
              className="p-2 rounded-full text-gray-400 hover:bg-gray-800 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex justify-between items-center mb-6">
            <button
              id="dashboard-transaction-type-inflow"
              type="button"
              onClick={() => setTransactionType('inflow')}
              className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-colors flex items-center justify-center space-x-2 ${
                transactionType === 'inflow' ? 'bg-green-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              <ArrowUpRight className="w-5 h-5" />
              <span>Inflow</span>
            </button>
            <div className="w-4"></div>
            <button
              id="dashboard-transaction-type-outflow"
              type="button"
              onClick={() => setTransactionType('outflow')}
              className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-colors flex items-center justify-center space-x-2 ${
                transactionType === 'outflow' ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              <ArrowDownLeft className="w-5 h-5" />
              <span>Outflow</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="rounded-2xl border border-dashed border-blue-500/40 bg-blue-500/5 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-white">Upload receipt photo</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Gemini will extract amount, date, category, and description for you.
                  </p>
                </div>
                <label htmlFor="dashboard-receipt-upload" className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
                  {isScanningReceipt ? 'Scanning...' : 'Upload Photo'}
                  <input
                    id="dashboard-receipt-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptUpload}
                    className="hidden"
                    disabled={isScanningReceipt}
                  />
                </label>
              </div>
              {scanMessage && (
                <p className="mt-3 text-sm text-blue-200">{scanMessage}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                <DollarSign className="w-4 h-4 inline mr-1 text-green-400" />
                Amount
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-gray-500">Rs</span>
                <input
                  id="dashboard-transaction-amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-gray-800 text-white rounded-xl border border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="0.00"
                  required
                  step="0.01"
                  min="0"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                <Tag className="w-4 h-4 inline mr-1 text-blue-400" />
                Category
              </label>
              <select
                id="dashboard-transaction-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 text-white rounded-xl border border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                required
              >
                {categoryOptions.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                <Calendar className="w-4 h-4 inline mr-1 text-purple-400" />
                Date & Time
              </label>
              <input
                id="dashboard-transaction-date"
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 text-white rounded-xl border border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Description (Optional)
              </label>
              <textarea
                id="dashboard-transaction-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 text-white rounded-xl border border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="Add a note about this transaction..."
                rows="3"
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                id="dashboard-cancel-transaction-button"
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 text-gray-300 bg-gray-800 rounded-xl hover:bg-gray-700 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                id="dashboard-submit-transaction-button"
                type="submit"
                disabled={isSaving}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium disabled:opacity-60"
              >
                {isSaving ? 'Saving...' : 'Add Transaction'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPersisted({ user }) {
  const [data, setData] = useState(monthlyData);
  const [activeTimeframe, setActiveTimeframe] = useState('3M');
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(true);
  const [isSavingTransaction, setIsSavingTransaction] = useState(false);
  const [isQuickScanningReceipt, setIsQuickScanningReceipt] = useState(false);
  const [dbMessage, setDbMessage] = useState('');
  const [dbMessageType, setDbMessageType] = useState('info');
  const [transactions, setTransactions] = useState([]);
  const quickReceiptInputRef = useRef(null);

  const ownerKey = useMemo(() => getOwnerKey(user), [user]);
  const displayName = user?.displayName || user?.email?.split('@')[0] || 'there';

  useEffect(() => {
    async function loadTransactions() {
      if (!ownerKey) {
      setTransactions([]);
      setIsLoadingTransactions(false);
      return;
      }

      setIsLoadingTransactions(true);
      setDbMessage('');

      const { data: rows, error } = await supabase
        .from('transactions')
        .select('id, amount, category, description, type, transaction_date, created_at')
        .eq('owner_key', ownerKey)
        .order('transaction_date', { ascending: false })
        .limit(50);

      if (error) {
        setDbMessage(`Could not load transactions: ${error.message}`);
        setDbMessageType('error');
        setTransactions([]);
      } else {
        setTransactions((rows || []).map(normalizeTransaction));
      }

      setIsLoadingTransactions(false);
    }

    loadTransactions();
  }, [ownerKey]);

  const inflowData = transactions.filter((item) => item.type === 'inflow');
  const outflowData = transactions.filter((item) => item.type === 'outflow');

  const saveTransaction = async (transactionData) => {
    if (!ownerKey) {
      setDbMessage('Please log in before saving transactions.');
      setDbMessageType('error');
      return false;
    }

    setIsSavingTransaction(true);
    setDbMessage('');

    const payload = {
      owner_key: ownerKey,
      owner_email: user?.email || null,
      amount: Math.abs(transactionData.amount),
      category: transactionData.category,
      description: transactionData.description || null,
      type: transactionData.type,
      transaction_date: new Date(transactionData.date).toISOString(),
    };

    const { data: insertedRow, error } = await supabase
      .from('transactions')
      .insert(payload)
      .select('id, amount, category, description, type, transaction_date, created_at')
      .single();

    if (error) {
      setDbMessage(`Could not save transaction: ${error.message}`);
      setDbMessageType('error');
      setIsSavingTransaction(false);
      return false;
    }

    setTransactions((prev) => [normalizeTransaction(insertedRow), ...prev]);
    setIsSavingTransaction(false);
    return true;
  };

  const handleAddTransaction = async (transactionData) => {
    const saved = await saveTransaction(transactionData);
    if (saved) {
      setShowAddExpense(false);
      setDbMessage('Transaction saved successfully.');
      setDbMessageType('success');
    }
  };

  const handleQuickReceiptUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setIsQuickScanningReceipt(true);
    setDbMessage('');

    try {
      const receiptData = await extractReceiptData(file);
      const amount = Number(receiptData.amount);

      if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error('Receipt was scanned, but no valid amount was found.');
      }

      const saved = await saveTransaction({
        amount,
        category: receiptData.category || 'other',
        date: receiptData.transaction_date || new Date().toISOString().slice(0, 16),
        description: receiptData.description || 'Scanned receipt',
        type: receiptData.type || 'outflow',
      });

      if (saved) {
        setDbMessage('Receipt scanned and added to your transactions.');
        setDbMessageType('success');
      }
    } catch (error) {
      setDbMessage(error.message || 'Could not scan and save the receipt.');
      setDbMessageType('error');
    } finally {
      setIsQuickScanningReceipt(false);
      event.target.value = '';
      setIsSavingTransaction(false);
    }
  };

  const totalBalance = useMemo(() => {
    return transactions.reduce((sum, item) => sum + item.amount, 0);
  }, [transactions]);

  const handleTimeframeChange = (timeframe, dataset) => {
    setActiveTimeframe(timeframe);
    setData(dataset);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-300 font-sans">
      {showAddExpense && (
        <AddExpense
          isSaving={isSavingTransaction}
          onClose={() => setShowAddExpense(false)}
          onSubmit={handleAddTransaction}
        />
      )}

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Good Morning, {displayName}</h1>
          <p className="text-gray-400">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
          {dbMessage && (
            <p className={`text-sm mt-3 ${dbMessageType === 'error' ? 'text-red-300' : dbMessageType === 'success' ? 'text-emerald-300' : 'text-amber-300'}`}>
              {dbMessage}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-sm text-gray-400 mb-1">TOTAL BALANCE</p>
                  <h2 className="text-4xl font-bold text-white">
                    Rs {Math.abs(totalBalance).toLocaleString()}
                  </h2>
                </div>
                <div className="flex space-x-2 bg-gray-800 p-1 rounded-lg">
                  <button
                    id="dashboard-timeframe-1m-button"
                    onClick={() => handleTimeframeChange('1M', dailyData)}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      activeTimeframe === '1M' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    1M
                  </button>
                  <button
                    id="dashboard-timeframe-3m-button"
                    onClick={() => handleTimeframeChange('3M', monthlyData)}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      activeTimeframe === '3M' ? 'bg-blue-500/20 text-blue-300' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    3M
                  </button>
                  <button
                    id="dashboard-timeframe-6m-button"
                    onClick={() => handleTimeframeChange('6M', sixMonthData)}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      activeTimeframe === '6M' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    6M
                  </button>
                </div>
              </div>
              <div className="h-96 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.05} />
                      </linearGradient>
                      <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#EF4444" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#9CA3AF' }}
                      tickFormatter={(value) => `Rs ${value / 1000}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1F2937',
                        border: '1px solid #374151',
                        borderRadius: '8px',
                      }}
                      itemStyle={{ color: '#E5E7EB' }}
                      formatter={(value) => `Rs ${value.toLocaleString()}`}
                    />
                    <Area type="monotone" dataKey="income" stroke="#10B981" fill="url(#incomeGradient)" strokeWidth={2} />
                    <Area type="monotone" dataKey="expense" stroke="#EF4444" fill="url(#expenseGradient)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Latest Inflow</h3>
                  <button id="dashboard-view-more-inflow-button" className="text-blue-400 text-sm font-medium hover:text-blue-300">View More</button>
                </div>
                <div className="space-y-4">
                  {isLoadingTransactions && <p className="text-gray-500">Loading transactions...</p>}
                  {!isLoadingTransactions && inflowData.length === 0 && (
                    <p className="text-gray-500">No inflow transactions saved for this account yet.</p>
                  )}
                  {inflowData.map((item) => (
                    <div key={item.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                          {item.icon}
                        </div>
                        <div>
                          <p className="font-medium text-white">{item.name}</p>
                          <p className="text-sm text-gray-400">{item.date}</p>
                        </div>
                      </div>
                      <span className="text-green-400 font-semibold">+Rs {item.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Latest Outflow</h3>
                  <button id="dashboard-view-more-outflow-button" className="text-blue-400 text-sm font-medium hover:text-blue-300">View More</button>
                </div>
                <div className="space-y-4">
                  {isLoadingTransactions && <p className="text-gray-500">Loading transactions...</p>}
                  {!isLoadingTransactions && outflowData.length === 0 && (
                    <p className="text-gray-500">No outflow transactions saved for this account yet.</p>
                  )}
                  {outflowData.map((item) => (
                    <div key={item.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center">
                          {item.icon}
                        </div>
                        <div>
                          <p className="font-medium text-white">{item.name}</p>
                          <p className="text-sm text-gray-400">{item.date}</p>
                        </div>
                      </div>
                      <span className="text-red-400 font-semibold">-Rs {Math.abs(item.amount).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-2 space-y-6">
            <div
              id="dashboard-open-add-transaction"
              onClick={() => setShowAddExpense(true)}
              className="bg-gray-900 rounded-lg p-6 border-2 border-dashed border-gray-700 hover:border-blue-500 transition-colors cursor-pointer group flex flex-col items-center justify-center text-center h-[525px]"
            >
              <div className="w-16 h-16 bg-blue-500/10 group-hover:bg-blue-500/20 rounded-full flex items-center justify-center mb-3 transition-colors">
                <span className="text-3xl text-blue-400 font-light">+</span>
              </div>
              <h3 className="text-xl font-medium text-gray-300 group-hover:text-blue-400 transition-colors">Add Transaction</h3>
              <p className="text-sm text-gray-500 mt-1">Track your spending</p>
            </div>

            <div className="bg-gray-900 rounded-lg p-6 border border-gray-800 flex flex-col items-center justify-center text-center min-h-[190px]">
              <input
                id="dashboard-quick-receipt-upload"
                ref={quickReceiptInputRef}
                type="file"
                accept="image/*"
                onChange={handleQuickReceiptUpload}
                className="hidden"
                disabled={isQuickScanningReceipt}
              />
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 flex items-center justify-center mb-3">
                <span className="text-xl text-emerald-400">+</span>
              </div>
              <h3 className="text-lg font-medium text-gray-200">Scan Receipt</h3>
              <p className="text-sm text-gray-500 mt-2 max-w-[220px]">
                Upload a receipt image and add the transaction directly below.
              </p>
              <button
                id="dashboard-upload-receipt-button"
                type="button"
                onClick={() => quickReceiptInputRef.current?.click()}
                disabled={isQuickScanningReceipt}
                className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition-colors disabled:opacity-60"
              >
                {isQuickScanningReceipt ? 'Scanning Receipt...' : 'Upload Receipt'}
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
