import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, Smartphone, ArrowDownRight, Edit3, PlusCircle, CheckCircle2, AlertCircle, Banknote, CreditCard } from 'lucide-react';

export default function BalanceView({ expenses = [] }) {
  // Stored base bank balance
  const [initialBalance, setInitialBalance] = useState(() => {
    return Number(localStorage.getItem('smartspends_initial_balance')) || 50000;
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isAddingFunds, setIsAddingFunds] = useState(false);
  const [inputBalance, setInputBalance] = useState(initialBalance.toString());
  const [depositAmount, setDepositAmount] = useState('');

  const safeExpenses = Array.isArray(expenses) ? expenses : [];

  // ⚡ ONLY DEDUCT UPI TRANSACTIONS FROM BANK BALANCE
  const upiSpent = safeExpenses
    .filter(e => (e.paymentMethod || 'UPI').toUpperCase() === 'UPI')
    .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  // Cash and Card tracked separately (do not touch bank balance)
  const cashSpent = safeExpenses
    .filter(e => (e.paymentMethod || '').toUpperCase() === 'CASH')
    .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  const cardSpent = safeExpenses
    .filter(e => (e.paymentMethod || '').toUpperCase() === 'CARD')
    .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  // Current Live Bank Balance (Starting Balance MINUS UPI Spent)
  const currentBankBalance = initialBalance - upiSpent;
  const remainingPercent = initialBalance > 0 ? Math.max(0, Math.min(100, Math.round((currentBankBalance / initialBalance) * 100))) : 0;
  const isLowBalance = currentBankBalance <= (initialBalance * 0.2);

  const handleSaveBalance = (e) => {
    e.preventDefault();
    const val = Number(inputBalance);
    if (!isNaN(val) && val >= 0) {
      setInitialBalance(val);
      localStorage.setItem('smartspends_initial_balance', val.toString());
      setIsEditing(false);
    }
  };

  const handleAddFunds = (e) => {
    e.preventDefault();
    const val = Number(depositAmount);
    if (!isNaN(val) && val > 0) {
      const newBal = initialBalance + val;
      setInitialBalance(newBal);
      localStorage.setItem('smartspends_initial_balance', newBal.toString());
      setDepositAmount('');
      setIsAddingFunds(false);
    }
  };

  return (
    <div className="space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Wallet className="w-5 h-5 text-cyan-400" /> Bank Balance & UPI Tracker
          </h2>
          <p className="text-xs text-gray-400">All UPI spendings are automatically deducted from your live bank balance</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Add Funds Button */}
          <button
            onClick={() => {
              setIsAddingFunds(!isAddingFunds);
              setIsEditing(false);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-semibold transition"
          >
            <PlusCircle className="w-3.5 h-3.5" /> + Add Money / Salary
          </button>

          {/* Edit Base Balance Button */}
          <button
            onClick={() => {
              setInputBalance(initialBalance.toString());
              setIsEditing(!isEditing);
              setIsAddingFunds(false);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 text-xs font-semibold transition"
          >
            <Edit3 className="w-3.5 h-3.5" /> {isEditing ? 'Cancel' : 'Set Balance'}
          </button>
        </div>
      </div>

      {/* Edit Balance Form Popup */}
      {isEditing && (
        <form onSubmit={handleSaveBalance} className="p-4 glass-panel rounded-2xl border border-cyan-500/40 flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-gray-300">Set Starting Bank Balance: ₹</span>
          <input
            type="number"
            step="100"
            required
            placeholder="e.g. 50000"
            value={inputBalance}
            onChange={(e) => setInputBalance(e.target.value)}
            className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white font-bold focus:outline-none focus:border-cyan-400 text-sm w-44"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-bold text-xs shadow-lg shadow-cyan-500/25"
          >
            Save Balance
          </button>
        </form>
      )}

      {/* Add Funds / Salary Popup */}
      {isAddingFunds && (
        <form onSubmit={handleAddFunds} className="p-4 glass-panel rounded-2xl border border-emerald-500/40 flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-emerald-300">+ Add Money / Deposit: ₹</span>
          <input
            type="number"
            step="100"
            required
            placeholder="e.g. 25000 (Salary)"
            value={depositAmount}
            onChange={(e) => setDepositAmount(e.target.value)}
            className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white font-bold focus:outline-none focus:border-emerald-400 text-sm w-44"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-lg shadow-emerald-500/25"
          >
            Add to Account
          </button>
        </form>
      )}

      {/* ================= MAIN BANK BALANCE CARD ================= */}
      <div className="glass-panel p-6 rounded-3xl border border-white/10 shadow-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Available Bank Balance</p>
            <p className={`text-4xl font-black mt-1 ${currentBankBalance < 0 ? 'text-rose-400' : 'text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-400'}`}>
              ₹{Math.round(currentBankBalance).toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Initial Balance: <b className="text-gray-300">₹{initialBalance.toLocaleString('en-IN')}</b> • UPI Deductions: <b className="text-rose-400">-₹{Math.round(upiSpent).toLocaleString('en-IN')}</b>
            </p>
          </div>

          <div className={`px-4 py-2 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
            isLowBalance
              ? 'bg-rose-500/15 text-rose-400 border-rose-500/40 animate-pulse'
              : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
          }`}>
            {isLowBalance ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            {isLowBalance ? 'Low Bank Balance' : 'Healthy Balance'} ({remainingPercent}% left)
          </div>
        </div>

        {/* Bank Balance Remaining Health Bar */}
        <div className="space-y-2">
          <div className="w-full h-3 rounded-full bg-white/5 overflow-hidden p-0.5 border border-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${remainingPercent}%` }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className={`h-full rounded-full ${
                isLowBalance
                  ? 'bg-gradient-to-r from-amber-500 to-rose-500 shadow-rose-500/50 shadow-md'
                  : 'bg-gradient-to-r from-cyan-500 to-emerald-400 shadow-cyan-500/50 shadow-md'
              }`}
            />
          </div>
          <div className="flex justify-between text-[11px] text-gray-400">
            <span>₹{Math.round(currentBankBalance).toLocaleString('en-IN')} Remaining</span>
            <span>UPI Debited: -₹{Math.round(upiSpent).toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* 3 Metrics: UPI Deductions vs Cash vs Card */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          {/* UPI Spent (Deducted from Bank) */}
          <div className="p-4 rounded-2xl bg-cyan-500/[0.04] border border-cyan-500/20 space-y-1">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-semibold">
              <span className="flex items-center gap-1.5"><Smartphone className="w-4 h-4 text-cyan-400" /> UPI Debited</span>
              <span className="text-[10px] text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">Deducted</span>
            </div>
            <p className="text-xl font-bold text-rose-400">
              -₹{Math.round(upiSpent).toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-gray-400">Directly subtracted from bank balance</p>
          </div>

          {/* Cash Spent (Pocket Money) */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-1">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span className="flex items-center gap-1.5"><Banknote className="w-4 h-4 text-emerald-400" /> Cash Spent</span>
              <span className="text-[10px] text-emerald-300 bg-emerald-500/10 px-1.5 py-0.5 rounded">Pocket Cash</span>
            </div>
            <p className="text-xl font-bold text-emerald-400">
              -₹{Math.round(cashSpent).toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-gray-500">Not deducted from bank balance</p>
          </div>

          {/* Card Spent */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-1">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span className="flex items-center gap-1.5"><CreditCard className="w-4 h-4 text-purple-400" /> Card Spent</span>
              <span className="text-[10px] text-purple-300 bg-purple-500/10 px-1.5 py-0.5 rounded">Credit / Debit</span>
            </div>
            <p className="text-xl font-bold text-purple-300">
              -₹{Math.round(cardSpent).toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-gray-500">Tracked separately</p>
          </div>
        </div>
      </div>
    </div>
  );
}