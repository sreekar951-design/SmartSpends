import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Calendar, ShoppingBag, Utensils, Car, Film, Receipt, HelpCircle, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

const categoryIcons = {
  'Food & Dining': <Utensils className="w-4 h-4 text-orange-400" />,
  'Transportation': <Car className="w-4 h-4 text-blue-400" />,
  'Shopping': <ShoppingBag className="w-4 h-4 text-pink-400" />,
  'Entertainment': <Film className="w-4 h-4 text-purple-400" />,
  'Bills & Utilities': <Receipt className="w-4 h-4 text-yellow-400" />,
  'Friends & Family': <ArrowDownLeft className="w-4 h-4 text-emerald-400" />,
  'Salary': <ArrowDownLeft className="w-4 h-4 text-teal-400" />,
  'Refund & Cashback': <ArrowDownLeft className="w-4 h-4 text-cyan-400" />,
  'Investments': <ArrowDownLeft className="w-4 h-4 text-purple-400" />,
  'Other': <HelpCircle className="w-4 h-4 text-gray-400" />,
};

export default function ExpenseList({ expenses = [], onDelete, filterDate, onClearFilter, viewDate = new Date() }) {
  const safeDate = viewDate instanceof Date && !isNaN(viewDate) ? viewDate : new Date();
  const currentMonth = safeDate.getMonth();
  const currentYear = safeDate.getFullYear();
  const monthName = safeDate.toLocaleString('default', { month: 'long' });

  const monthExpenses = (Array.isArray(expenses) ? expenses : []).filter((item) => {
    if (!item || !item.date) return false;
    const d = new Date(item.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const displayExpenses = filterDate
    ? monthExpenses.filter((item) => item.date === filterDate)
    : monthExpenses;

  return (
    <div className="glass-panel p-6 rounded-3xl border border-white/10 shadow-2xl flex flex-col h-full select-none">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white">Day-to-Day Activity</h3>
          <p className="text-xs text-gray-400">
            {filterDate ? `Filtered by ${filterDate}` : `${monthName} ${currentYear} activities`}
          </p>
        </div>
        {filterDate && (
          <button
            onClick={onClearFilter}
            className="text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-cyan-400 transition"
          >
            Clear Filter
          </button>
        )}
      </div>

      <div className="space-y-3 overflow-y-auto max-h-[480px] pr-1">
        <AnimatePresence>
          {displayExpenses.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 text-center text-gray-500 text-sm"
            >
              No activity logged for {filterDate ? filterDate : `${monthName} ${currentYear}`}.
            </motion.div>
          ) : (
            displayExpenses.map((exp) => {
              const isCredit = exp.type === 'credit';

              return (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  layout
                  className={`p-3.5 border rounded-2xl flex items-center justify-between group transition-all ${
                    isCredit
                      ? 'bg-emerald-500/[0.04] hover:bg-emerald-500/[0.08] border-emerald-500/20'
                      : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                      {categoryIcons[exp.category] || (isCredit ? <ArrowDownLeft className="w-4 h-4 text-emerald-400" /> : <HelpCircle className="w-4 h-4 text-gray-400" />)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-white text-sm flex items-center gap-1.5">
                        {exp.title}
                        {isCredit && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            CREDIT
                          </span>
                        )}
                      </h4>
                      <div className="flex items-center gap-2 text-[11px] text-gray-400 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-gray-500" /> {exp.date}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 text-[10px]">
                          {exp.paymentMethod || 'UPI'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`font-black text-base stealth-target ${isCredit ? 'text-emerald-400' : 'text-pink-400'}`}>
                      {isCredit ? '+' : '-'}₹{Math.round(exp.amount).toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={() => onDelete(exp.id)}
                      className="opacity-0 group-hover:opacity-100 p-2 text-gray-500 hover:text-red-400 transition-opacity"
                      title="Delete item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}