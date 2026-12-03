import React, { useState } from 'react';
import { Landmark, Smartphone, Edit3, Save, X, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

export default function BalanceView({ expenses = [] }) {
  const [bankBalance, setBankBalance] = useState(() => {
    return Number(localStorage.getItem('smartspends_live_bank_balance')) || 50000;
  });

  const [balanceSetTimestamp, setBalanceSetTimestamp] = useState(() => {
    return Number(localStorage.getItem('smartspends_balance_set_time')) || Date.now();
  });

  const [isEditing, setIsEditing] = useState(false);
  const [newBalanceInput, setNewBalanceInput] = useState(bankBalance.toString());

  const safeExpenses = Array.isArray(expenses) ? expenses : [];

  // Filter UPI transactions
  const upiTransactions = safeExpenses.filter(e => (e.paymentMethod || 'UPI').toUpperCase() === 'UPI');

  // Sum UPI debits and credits created after balance was set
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

  // Current Bank Balance: Starting Balance MINUS Debits PLUS Credits!
  const currentAvailable = bankBalance - upiDeductions + upiAdditions;

  const handleSaveBalance = (e) => {
    e.preventDefault();
    const val = Number(newBalanceInput);
    if (!isNaN(val) && val >= 0) {
      setBankBalance(val);
      const nowTime = Date.now();
      setBalanceSetTimestamp(nowTime);
      localStorage.setItem('smartspends_live_bank_balance', val.toString());
      localStorage.setItem('smartspends_balance_set_time', nowTime.toString());
      setIsEditing(false);
    }
  };

  return (
    <div className="space-y-6 select-none max-w-4xl mx-auto">
      {/* ================= CLEAN BANK BALANCE CARD ================= */}
      <div className="glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-tr from-cyan-500 to-blue-500 rounded-2xl shadow-lg shadow-cyan-500/20 text-white">
              <Landmark className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-400 font-bold">Your Bank Account</p>
              <h2 className="text-xl font-extrabold text-white">Bank Balance</h2>
            </div>
          </div>

          {!isEditing && (
            <button
              onClick={() => {
                setNewBalanceInput(currentAvailable.toString());
                setIsEditing(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-bold transition shadow-sm"
            >
              <Edit3 className="w-3.5 h-3.5" /> Update Balance
            </button>
          )}
        </div>

        {/* Edit Balance Form */}
        {isEditing ? (
          <form onSubmit={handleSaveBalance} className="p-5 bg-white/[0.04] border border-cyan-400/30 rounded-2xl flex flex-wrap items-center gap-3">
            <span className="text-sm font-bold text-gray-300">Enter Current Bank Balance: ₹</span>
            <input
              type="number"
              step="1"
              required
              autoFocus
              placeholder="e.g. 25000"
              value={newBalanceInput}
              onChange={(e) => setNewBalanceInput(e.target.value)}
              className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white font-extrabold text-base focus:outline-none focus:border-cyan-400 w-48"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-500/25"
            >
              <Save className="w-3.5 h-3.5" /> Save Balance
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 text-xs font-semibold"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <div className="py-2">
            <p className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-400">
              ₹{Math.round(currentAvailable).toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-gray-400 mt-2">
              UPI spendings are <b className="text-rose-400">deducted</b> • UPI money received is <b className="text-emerald-400">added</b> automatically!
            </p>
          </div>
        )}
      </div>

      {/* ================= RECENT UPI ACTIVITY LIST ================= */}
      <div className="glass-panel p-6 rounded-3xl border border-white/10 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-cyan-400" /> Recent UPI Activity (Debits & Credits)
          </h3>
          <span className="text-xs text-gray-400 font-semibold">{upiTransactions.length} Transactions</span>
        </div>

        <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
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