import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Landmark, Smartphone, Edit3, Save, X, Target, ArrowDownLeft } from 'lucide-react';

export default function BalanceView({ expenses = [], viewDate = new Date() }) {
  // 1. Bank Balance State
  const [bankBalance, setBankBalance] = useState(() => {
    return Number(localStorage.getItem('smartspends_live_bank_balance')) || 50000;
  });

  const [balanceSetTimestamp, setBalanceSetTimestamp] = useState(() => {
    return Number(localStorage.getItem('smartspends_balance_set_time')) || Date.now();
  });

  const [isEditingBalance, setIsEditingBalance] = useState(false);
  const [newBalanceInput, setNewBalanceInput] = useState(bankBalance.toString());

  // 2. Monthly Budget State (Defaults to ₹15,000 as requested)
  const safeDate = viewDate instanceof Date && !isNaN(viewDate) ? viewDate : new Date();
  const currentMonth = safeDate.getMonth();
  const currentYear = safeDate.getFullYear();
  const monthName = safeDate.toLocaleString('default', { month: 'long' });

  const budgetKey = `smartspends_budget_${currentYear}_${currentMonth}`;
  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    return Number(localStorage.getItem(budgetKey)) || 15000;
  });
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState(monthlyBudget.toString());

  const safeExpenses = Array.isArray(expenses) ? expenses : [];

  // --- BANK BALANCE CALCULATIONS (UPI Debits & Credits) ---
  const upiTransactions = safeExpenses.filter(e => (e.paymentMethod || 'UPI').toUpperCase() === 'UPI');

  let upiDeductions = 0;
  let upiAdditions = 0;

  upiTransactions.forEach(item => {
    const itemTime = item.createdAt ? new Date(item.createdAt).getTime() : 0;
    if (itemTime > balanceSetTimestamp) {
      if (item.type === 'credit') {
        upiAdditions += Number(item.amount) || 0;
      } else {
        upiDeductions += Number(item.amount) || 0;
      }
    }
  });

  const currentAvailableBank = bankBalance - upiDeductions + upiAdditions;

  // --- MONTHLY BUDGET CARD CALCULATIONS ---
  // Calculates all money spent (debits) in the currently viewed month
  const monthDebits = safeExpenses.filter(e => {
    if (!e || !e.date || e.type === 'credit') return false;
    const d = new Date(e.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const spentAmount = monthDebits.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const remainingBudget = Math.max(0, monthlyBudget - spentAmount);
  const percentUsed = monthlyBudget > 0 ? Math.round((spentAmount / monthlyBudget) * 100) : 0;

  // 🎨 COLOR CODING THRESHOLDS:
  // • Green: below 70%
  // • Amber: 70% to 90%
  // • Red: above 90%
  let progressColor = 'bg-emerald-500';
  let badgeColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
  if (percentUsed > 90) {
    progressColor = 'bg-rose-500 shadow-lg shadow-rose-500/50';
    badgeColor = 'text-rose-400 bg-rose-500/15 border-rose-500/40 animate-pulse';
  } else if (percentUsed >= 70) {
    progressColor = 'bg-amber-500 shadow-md shadow-amber-500/30';
    badgeColor = 'text-amber-400 bg-amber-500/10 border-amber-500/30';
  }

  // Save Handlers
  const handleSaveBankBalance = (e) => {
    e.preventDefault();
    const val = Number(newBalanceInput);
    if (!isNaN(val) && val >= 0) {
      setBankBalance(val);
      const nowTime = Date.now();
      setBalanceSetTimestamp(nowTime);
      localStorage.setItem('smartspends_live_bank_balance', val.toString());
      localStorage.setItem('smartspends_balance_set_time', nowTime.toString());
      setIsEditingBalance(false);
    }
  };

  const handleSaveBudget = (e) => {
    e.preventDefault();
    const val = Number(budgetInput);
    if (!isNaN(val) && val > 0) {
      setMonthlyBudget(val);
      localStorage.setItem(budgetKey, val.toString());
      setIsEditingBudget(false);
    }
  };

  return (
    <div className="space-y-6 select-none max-w-4xl mx-auto">
      {/* ================= 1. CLEAN BANK BALANCE CARD ================= */}
      <div className="glass-panel p-7 rounded-3xl border border-white/10 shadow-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-tr from-cyan-500 to-blue-500 rounded-2xl shadow-lg shadow-cyan-500/20 text-white">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-400 font-bold">Your Bank Account</p>
              <h2 className="text-lg font-extrabold text-white">Bank Balance</h2>
            </div>
          </div>

          {!isEditingBalance && (
            <button
              onClick={() => {
                setNewBalanceInput(currentAvailableBank.toString());
                setIsEditingBalance(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-bold transition shadow-sm"
            >
              <Edit3 className="w-3.5 h-3.5" /> Update Balance
            </button>
          )}
        </div>

        {isEditingBalance ? (
          <form onSubmit={handleSaveBankBalance} className="p-4 bg-white/[0.04] border border-cyan-400/30 rounded-2xl flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-gray-300">Enter Current Bank Balance: ₹</span>
            <input
              type="number"
              step="1"
              required
              autoFocus
              placeholder="e.g. 50000"
              value={newBalanceInput}
              onChange={(e) => setNewBalanceInput(e.target.value)}
              className="px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-white font-extrabold text-sm focus:outline-none focus:border-cyan-400 w-44"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/25"
            >
              <Save className="w-3.5 h-3.5" /> Save
            </button>
            <button
              type="button"
              onClick={() => setIsEditingBalance(false)}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 text-xs font-semibold"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <div className="py-1">
            <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-400">
              ₹{Math.round(currentAvailableBank).toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-gray-400 mt-1.5">
              UPI spendings are <b className="text-rose-400">deducted</b> • UPI money received is <b className="text-emerald-400">added</b> automatically.
            </p>
          </div>
        )}
      </div>

      {/* ================= 2. 🎯 MONTHLY BUDGET CARD ================= */}
      <div className="glass-panel p-7 rounded-3xl border border-white/10 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-400" />
            <h3 className="text-base font-bold text-white capitalize">{monthName} budget</h3>
          </div>

          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded-lg border text-xs font-extrabold ${badgeColor}`}>
              {percentUsed}% used
            </span>

            <button
              onClick={() => {
                setBudgetInput(monthlyBudget.toString());
                setIsEditingBudget(!isEditingBudget);
              }}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
              title="Edit Budget Target"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Edit Budget Form */}
        {isEditingBudget && (
          <form onSubmit={handleSaveBudget} className="p-3 bg-white/[0.04] border border-purple-400/30 rounded-2xl flex items-center gap-2">
            <span className="text-xs text-gray-300 font-semibold">Budget Limit: ₹</span>
            <input
              type="number"
              step="500"
              required
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-xl text-white font-bold text-xs focus:outline-none focus:border-purple-400 w-32"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-bold text-xs"
            >
              Save
            </button>
          </form>
        )}

        {/* Text Breakdown */}
        <div className="space-y-1">
          <p className="text-2xl font-black text-white">
            ₹{Math.round(spentAmount).toLocaleString('en-IN')} <span className="text-sm font-normal text-gray-400">spent of</span> ₹{monthlyBudget.toLocaleString('en-IN')}
          </p>
          <p className="text-sm font-semibold text-gray-300">
            ₹{Math.round(remainingBudget).toLocaleString('en-IN')} <span className="text-xs font-normal text-gray-400">remaining</span>
          </p>
        </div>

        {/* Simple Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="w-full h-3 rounded-full bg-white/5 overflow-hidden p-0.5 border border-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, percentUsed)}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className={`h-full rounded-full ${progressColor}`}
            />
          </div>

          {/* Threshold Legend */}
          <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> &lt;70% Green
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> 70%-90% Amber
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" /> &gt;90% Red
            </span>
          </div>
        </div>
      </div>

      {/* ================= 3. RECENT UPI ACTIVITY ================= */}
      <div className="glass-panel p-6 rounded-3xl border border-white/10 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-cyan-400" /> Recent UPI Activity
          </h3>
          <span className="text-xs text-gray-400 font-semibold">{upiTransactions.length} Transactions</span>
        </div>

        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {upiTransactions.length === 0 ? (
            <div className="py-12 text-center text-gray-500 text-xs">
              No UPI activity recorded yet.
            </div>
          ) : (
            upiTransactions.slice(0, 10).map((exp) => {
              const isCredit = exp.type === 'credit';

              return (
                <div
                  key={exp.id}
                  className={`p-3.5 border rounded-2xl flex items-center justify-between ${
                    isCredit
                      ? 'bg-emerald-500/[0.04] border-emerald-500/20'
                      : 'bg-white/[0.02] border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${isCredit ? 'bg-emerald-500/15 text-emerald-400' : 'bg-cyan-500/10 text-cyan-400'}`}>
                      {isCredit ? <ArrowDownLeft className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                    </div>
                    <div>
                      <h4 className="text-white font-semibold text-xs flex items-center gap-1.5">
                        {exp.title}
                        {isCredit && <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/20 px-1 rounded">RECEIVED</span>}
                      </h4>
                      <p className="text-[10px] text-gray-400">{exp.date}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`font-black text-sm ${isCredit ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {isCredit ? '+' : '-'}₹{Math.round(exp.amount).toLocaleString('en-IN')}
                    </span>
                    <p className="text-[9px] text-gray-500">{isCredit ? 'Added to Bank' : 'Deducted from Bank'}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}