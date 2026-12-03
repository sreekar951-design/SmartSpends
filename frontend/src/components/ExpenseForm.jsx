import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PlusCircle, Tag, Calendar, X, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

export default function ExpenseForm({ onAddExpense, isOpen, onClose }) {
  const now = new Date();
  const currentDateStr = now.toISOString().split('T')[0];

  // 'debit' (Expense) | 'credit' (Income)
  const [type, setType] = useState('debit');

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food & Dining');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [date, setDate] = useState(currentDateStr);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !amount) return;

    const wholeAmount = parseInt(amount, 10);
    if (isNaN(wholeAmount) || wholeAmount <= 0) return;

    const currentTimeStr = new Date().toTimeString().slice(0, 5);

    onAddExpense({
      type,
      title,
      amount: wholeAmount,
      category,
      paymentMethod,
      date,
      time: currentTimeStr
    });

    setTitle('');
    setAmount('');
    setCategory(type === 'credit' ? 'Friends & Family' : 'Food & Dining');
    setPaymentMethod('UPI');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 select-none">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-lg glass-panel p-6 rounded-3xl border border-white/10 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-cyan-400" />
            <h3 className="text-lg font-bold text-white">Record Transaction</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Purpose / Title */}
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">
              {type === 'credit' ? 'Received From / Source' : 'Purpose / Title'}
            </label>
            <input
              type="text"
              required
              placeholder={type === 'credit' ? 'e.g. From Rahul, Mom, Salary, Freelancing' : 'e.g. Grocery Shopping, Gas, Netflix'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 text-sm"
            />
          </div>

          {/* 2. Amount (₹) & Category */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">
                Amount (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-bold">₹</span>
                <input
                  type="number"
                  step="1"
                  min="1"
                  required
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={`w-full pl-9 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-bold text-sm focus:outline-none ${
                    type === 'credit' ? 'focus:border-emerald-400' : 'focus:border-rose-400'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Category</label>
              <div className="relative">
                <Tag className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 bg-[#131926] border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400 text-sm"
                >
                  {type === 'credit' ? (
                    <>
                      <option value="Friends & Family">Friends & Family</option>
                      <option value="Salary">Salary</option>
                      <option value="Refund & Cashback">Refund & Cashback</option>
                      <option value="Investments">Investments</option>
                      <option value="Other">Other</option>
                    </>
                  ) : (
                    <>
                      <option value="Food & Dining">Food & Dining</option>
                      <option value="Transportation">Transportation</option>
                      <option value="Shopping">Shopping</option>
                      <option value="Bills & Utilities">Bills & Utilities</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Other">Other</option>
                    </>
                  )}
                </select>
              </div>
            </div>
          </div>

          {/* 3. Date & Payment Method */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Date</label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">
                {type === 'credit' ? 'Received Via' : 'Paid Via'}
              </label>
              <div className="relative">
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-4 py-3 bg-[#131926] border border-white/10 rounded-xl text-white font-medium focus:outline-none focus:border-cyan-400 text-sm"
                >
                  <option value="UPI">📱 UPI</option>
                  <option value="CASH">💵 CASH</option>
                  <option value="CARD">💳 CARD</option>
                </select>
              </div>
            </div>
          </div>

          {/* ─── 4. PROFESSIONAL TOGGLE (NOW PLACED RIGHT ABOVE THE SAVE BUTTON) ─── */}
          <div className="pt-2">
            <div className="relative p-1 bg-[#0A0E17] rounded-2xl border border-white/10 shadow-inner flex select-none">
              {/* Debit Tab */}
              <button
                type="button"
                onClick={() => {
                  setType('debit');
                  setCategory('Food & Dining');
                }}
                className={`relative z-10 flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors duration-200 ${
                  type === 'debit' ? 'text-rose-300' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-lg flex items-center justify-center transition-colors ${
                    type === 'debit' ? 'bg-rose-500/25 text-rose-400' : 'bg-white/5 text-gray-500'
                  }`}
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
                <span>Expense (Debit)</span>

                {type === 'debit' && (
                  <motion.div
                    layoutId="activeTabPill"
                    className="absolute inset-0 bg-gradient-to-r from-rose-500/20 to-red-500/15 border border-rose-500/40 rounded-xl -z-10 shadow-lg shadow-rose-500/10"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.35 }}
                  />
                )}
              </button>

              {/* Credit Tab */}
              <button
                type="button"
                onClick={() => {
                  setType('credit');
                  setCategory('Friends & Family');
                }}
                className={`relative z-10 flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors duration-200 ${
                  type === 'credit' ? 'text-emerald-300' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-lg flex items-center justify-center transition-colors ${
                    type === 'credit' ? 'bg-emerald-500/25 text-emerald-400' : 'bg-white/5 text-gray-500'
                  }`}
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                </span>
                <span>Income (Credit)</span>

                {type === 'credit' && (
                  <motion.div
                    layoutId="activeTabPill"
                    className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-teal-500/15 border border-emerald-500/40 rounded-xl -z-10 shadow-lg shadow-emerald-500/10"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.35 }}
                  />
                )}
              </button>
            </div>
          </div>

          {/* 5. Save Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className={`w-full mt-2 py-3.5 font-bold text-white rounded-xl shadow-lg text-sm transition-all ${
              type === 'credit'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-emerald-500/20'
                : 'bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 shadow-cyan-500/20'
            }`}
          >
            {type === 'credit' ? 'Save Income (Credit)' : 'Save Expense (Debit)'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}