import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, CreditCard, ChevronLeft, ChevronRight, Calendar, FileText, Download, CheckCircle2 } from 'lucide-react';

const categoryColors = {
  'Food & Dining': '#f97316',
  'Transportation': '#3b82f6',
  'Shopping': '#ec4899',
  'Entertainment': '#a855f7',
  'Bills & Utilities': '#eab308',
  'Other': '#64748b',
};

export default function AnalyticsView({ expenses = [], viewDate = new Date(), onViewDateChange = () => {} }) {
  const [filterScope, setFilterScope] = useState('month');
  const [activeDate, setActiveDate] = useState(viewDate instanceof Date && !isNaN(viewDate) ? viewDate : new Date());
  const [activeCategory, setActiveCategory] = useState(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const year = activeDate.getFullYear();
  const month = activeDate.getMonth();
  const monthName = activeDate.toLocaleString('default', { month: 'long' });

  const handlePrev = () => {
    const prev = new Date(year, month - 1, 1);
    setActiveDate(prev);
    onViewDateChange(prev);
    setActiveCategory(null);
  };

  const handleNext = () => {
    const next = new Date(year, month + 1, 1);
    setActiveDate(next);
    onViewDateChange(next);
    setActiveCategory(null);
  };

  const safeExpenses = Array.isArray(expenses) ? expenses : [];

  const filteredExpenses = safeExpenses.filter((item) => {
    if (!item || !item.date) return false;
    const d = new Date(item.date);
    if (filterScope === 'year') {
      return d.getFullYear() === year;
    }
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const totalDebits = filteredExpenses
    .filter(e => e.type !== 'credit')
    .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  const totalCredits = filteredExpenses
    .filter(e => e.type === 'credit')
    .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  const totalPeriodAmount = totalDebits;

  // Group by Category
  const categoryTotals = filteredExpenses
    .filter(e => e.type !== 'credit')
    .reduce((acc, curr) => {
      const cat = curr.category || 'Other';
      acc[cat] = (acc[cat] || 0) + (Number(curr.amount) || 0);
      return acc;
    }, {});

  const categoryList = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalPeriodAmount > 0 ? Math.round((amount / totalPeriodAmount) * 100) : 0,
      color: categoryColors[category] || '#64748b'
    }))
    .sort((a, b) => b.amount - a.amount);

  // Group by Payment Mode
  const paymentTotals = filteredExpenses.reduce((acc, curr) => {
    const mode = curr.paymentMethod || 'UPI';
    acc[mode] = (acc[mode] || 0) + (Number(curr.amount) || 0);
    return acc;
  }, {});

  const paymentModes = [
    { name: 'UPI / GPay', key: 'UPI', icon: '📱', color: 'from-cyan-500 to-blue-500' },
    { name: 'Cash', key: 'CASH', icon: '💵', color: 'from-emerald-500 to-green-500' },
    { name: 'Card', key: 'CARD', icon: '💳', color: 'from-purple-500 to-pink-500' },
  ];

  // Calculate Past 6 Months
  const pastMonths = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(year, month - i, 1);
    const m = d.getMonth();
    const y = d.getFullYear();
    const mName = d.toLocaleString('default', { month: 'short' });
    const total = safeExpenses.reduce((acc, curr) => {
      if (!curr || !curr.date || curr.type === 'credit') return acc;
      const cDate = new Date(curr.date);
      if (cDate.getMonth() === m && cDate.getFullYear() === y) {
        return acc + (Number(curr.amount) || 0);
      }
      return acc;
    }, 0);
    pastMonths.push({ date: d, label: `${mName} '${y.toString().slice(-2)}`, total, isCurrent: i === 0 });
  }

  const maxMonthSpend = Math.max(...pastMonths.map((m) => m.total), 1);

  // SVG Donut calculation
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  // ================= 📄 1-CLICK PDF STATEMENT GENERATOR =================
  const handleDownloadPDF = () => {
    setIsGeneratingPDF(true);

    // Create printable statement HTML
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to download your PDF statement.');
      setIsGeneratingPDF(false);
      return;
    }

    const rowsHtml = filteredExpenses.map(e => `
      <tr style="border-bottom: 1px solid #e2e8f0; font-size: 12px;">
        <td style="padding: 10px 8px; color: #475569;">${e.date}</td>
        <td style="padding: 10px 8px; font-weight: 600; color: #0f172a;">${e.title}</td>
        <td style="padding: 10px 8px; color: #64748b;">${e.category}</td>
        <td style="padding: 10px 8px; color: #64748b;">${e.paymentMethod || 'UPI'}</td>
        <td style="padding: 10px 8px; text-align: right; font-weight: 700; color: ${e.type === 'credit' ? '#10b981' : '#e11d48'};">
          ${e.type === 'credit' ? '+' : '-'}₹${Math.round(e.amount).toLocaleString('en-IN')}
        </td>
      </tr>
    `).join('');

    const statementHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>SmartSpends_${monthName}_${year}_Statement</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 30px; color: #0f172a; background: #fff; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #8b5cf6; padding-bottom: 16px; margin-bottom: 24px; }
          .title { font-size: 24px; font-weight: 800; color: #7c3aed; margin: 0; }
          .subtitle { font-size: 13px; color: #64748b; margin-top: 4px; }
          .meta { text-align: right; font-size: 12px; color: #64748b; }
          .summary-grid { display: flex; gap: 16px; margin-bottom: 28px; }
          .summary-card { flex: 1; padding: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; }
          .summary-label { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 600; }
          .summary-val { font-size: 20px; font-weight: 800; margin-top: 4px; }
          .table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          .table th { background: #f1f5f9; text-align: left; padding: 10px 8px; font-size: 11px; text-transform: uppercase; color: #475569; border-bottom: 2px solid #cbd5e1; }
          .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 class="title">SmartSpends</h1>
            <p class="subtitle">Personal Account Statement • ${monthName} ${year}</p>
          </div>
          <div class="meta">
            <p><strong>Status:</strong> Official Statement</p>
            <p><strong>Generated on:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
          </div>
        </div>

        <div class="summary-grid">
          <div class="summary-card">
            <div class="summary-label">Total Spent (Debits)</div>
            <div class="summary-val" style="color: #e11d48;">-₹${Math.round(totalDebits).toLocaleString('en-IN')}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">Total Received (Credits)</div>
            <div class="summary-val" style="color: #10b981;">+₹${Math.round(totalCredits).toLocaleString('en-IN')}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">Net Monthly Flow</div>
            <div class="summary-val" style="color: #7c3aed;">₹${Math.round(totalCredits - totalDebits).toLocaleString('en-IN')}</div>
          </div>
        </div>

        <h3 style="font-size: 14px; text-transform: uppercase; margin-bottom: 8px;">Itemized Transactions (${filteredExpenses.length})</h3>
        <table class="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description / Source</th>
              <th>Category</th>
              <th>Method</th>
              <th style="text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml || '<tr><td colspan="5" style="text-align: center; padding: 20px; color: #94a3b8;">No transactions found for this period.</td></tr>'}
          </tbody>
        </table>

        <div class="footer">
          Generated automatically by SmartSpends Financial Tracker • Keep for personal records
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(statementHtml);
    printWindow.document.close();
    setIsGeneratingPDF(false);
  };

  return (
    <div className="space-y-6 select-none" onClick={() => setActiveCategory(null)}>
      {/* ================= TOP MONTH SWITCHER & PDF EXPORT BUTTON ================= */}
      <div className="glass-panel p-4 rounded-3xl border border-white/10 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Month Navigation */}
        <div className="flex items-center gap-3">
          <button
            onClick={(e) => { e.stopPropagation(); handlePrev(); }}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 transition"
            title="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-bold text-white tracking-wide">
              {filterScope === 'year' ? `Full Year ${year}` : `${monthName} ${year}`}
            </h3>
            <p className="text-[11px] text-gray-400">
              Total Spent: <b className="text-cyan-300">₹{Math.round(totalPeriodAmount).toLocaleString('en-IN')}</b>
            </p>
          </div>

          <button
            onClick={(e) => { e.stopPropagation(); handleNext(); }}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 transition"
            title="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Right Actions: Scope Toggle + 1-CLICK PDF STATEMENT GENERATOR BUTTON */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Month vs Full Year Toggle */}
          <div className="flex items-center gap-1.5 p-1 bg-white/5 rounded-xl border border-white/10 text-xs">
            <button
              onClick={(e) => { e.stopPropagation(); setFilterScope('month'); setActiveCategory(null); }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                filterScope === 'month' ? 'bg-cyan-500 text-white shadow' : 'text-gray-400 hover:text-white'
              }`}
            >
              {monthName} Only
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setFilterScope('year'); setActiveCategory(null); }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                filterScope === 'year' ? 'bg-purple-500 text-white shadow' : 'text-gray-400 hover:text-white'
              }`}
            >
              Full Year {year}
            </button>
          </div>

          {/* 📄 PDF STATEMENT DOWNLOAD BUTTON (ONLY VISIBLE HERE) */}
          <button
            onClick={(e) => { e.stopPropagation(); handleDownloadPDF(); }}
            disabled={isGeneratingPDF || filteredExpenses.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-500/20 to-cyan-500/20 hover:from-purple-500/30 hover:to-cyan-500/30 border border-cyan-500/30 text-cyan-300 text-xs font-bold transition shadow-sm disabled:opacity-50"
            title="Download PDF Statement for this month"
          >
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isGeneratingPDF ? 'Generating...' : 'Download PDF Statement'}</span>
          </button>
        </div>
      </div>

      {/* ================= DONUT CHART & PAYMENT MODES ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* INTERACTIVE DONUT CHART */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-3xl border border-white/10 shadow-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">
                Category Breakdown ({filterScope === 'year' ? `${year}` : `${monthName}`})
              </h3>
              <p className="text-[11px] text-cyan-400">Hover or tap on any slice to see details</p>
            </div>
            <span className="text-xs text-gray-400 font-semibold">{categoryList.length} Categories</span>
          </div>

          {totalPeriodAmount === 0 ? (
            <div className="py-20 text-center text-gray-500 text-sm">
              No spendings logged for {filterScope === 'year' ? year : `${monthName} ${year}`}.
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
              {/* Interactive SVG Donut Chart */}
              <div className="relative w-56 h-56 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90 overflow-visible" viewBox="0 0 160 160">
                  <circle
                    cx="80"
                    cy="80"
                    r={radius}
                    stroke="rgba(255, 255, 255, 0.05)"
                    strokeWidth="18"
                    fill="transparent"
                  />

                  {categoryList.map((cat, i) => {
                    const strokeDashoffset = circumference - (cat.percentage / 100) * circumference;
                    const rotation = (accumulatedPercent / 100) * 360;
                    accumulatedPercent += cat.percentage;
                    const isSelected = activeCategory?.category === cat.category;

                    return (
                      <circle
                        key={i}
                        cx="80"
                        cy="80"
                        r={radius}
                        stroke={cat.color}
                        strokeWidth={isSelected ? 26 : 18}
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        fill="transparent"
                        className="cursor-pointer transition-all duration-200"
                        style={{
                          transformOrigin: 'center',
                          transform: `rotate(${rotation}deg)`,
                          opacity: activeCategory ? (isSelected ? 1 : 0.25) : 1,
                          filter: isSelected ? `drop-shadow(0 0 8px ${cat.color})` : 'none'
                        }}
                        onMouseEnter={() => setActiveCategory(cat)}
                        onMouseLeave={() => setActiveCategory(null)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveCategory(isSelected ? null : cat);
                        }}
                      />
                    );
                  })}
                </svg>

                {/* Center Details */}
                <div className="absolute flex flex-col items-center justify-center text-center px-3 pointer-events-none transition-all duration-200">
                  {activeCategory ? (
                    <>
                      <span className="text-xs font-bold text-cyan-300 max-w-[110px] truncate leading-tight">
                        {activeCategory.category}
                      </span>
                      <span className="text-lg font-extrabold text-white my-0.5">
                        ₹{Math.round(activeCategory.amount).toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
                        {activeCategory.percentage}% of total
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-xs text-gray-400">Total Spent</span>
                      <span className="text-lg font-extrabold text-white my-0.5">
                        ₹{totalPeriodAmount >= 1000 ? `${(totalPeriodAmount / 1000).toFixed(1)}k` : Math.round(totalPeriodAmount)}
                      </span>
                      <span className="text-[10px] text-gray-500 font-medium">
                        Touch any color
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Legend List */}
              <div className="flex-1 w-full space-y-2 max-h-60 overflow-y-auto pr-1">
                {categoryList.map((cat, idx) => {
                  const isSelected = activeCategory?.category === cat.category;
                  return (
                    <div
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveCategory(isSelected ? null : cat);
                      }}
                      onMouseEnter={() => setActiveCategory(cat)}
                      onMouseLeave={() => setActiveCategory(null)}
                      className={`flex items-center justify-between text-xs p-2.5 rounded-xl cursor-pointer transition-all duration-150 ${
                        isSelected
                          ? 'bg-white/10 border border-cyan-400/50 shadow-md scale-102'
                          : 'bg-white/[0.02] border border-white/5 hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full transition-transform"
                          style={{
                            backgroundColor: cat.color,
                            transform: isSelected ? 'scale(1.3)' : 'scale(1)'
                          }}
                        />
                        <span className={`font-medium ${isSelected ? 'text-white font-bold' : 'text-gray-300'}`}>
                          {cat.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 font-bold">
                        <span className={isSelected ? 'text-cyan-300' : 'text-white'}>
                          ₹{Math.round(cat.amount).toLocaleString('en-IN')}
                        </span>
                        <span className="text-gray-400 text-[11px] font-normal w-9 text-right">
                          ({cat.percentage}%)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* PAYMENT MODES */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-3xl border border-white/10 shadow-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-cyan-400" /> Payment Modes
            </h3>
            <span className="text-[11px] text-gray-400">UPI vs Cash vs Cards</span>
          </div>

          <div className="space-y-4">
            {paymentModes.map((pm) => {
              const amount = paymentTotals[pm.key] || 0;
              const percent = totalPeriodAmount > 0 ? Math.round((amount / totalPeriodAmount) * 100) : 0;

              return (
                <div key={pm.key} className="p-3 bg-white/[0.03] border border-white/5 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-semibold text-white">
                      <span>{pm.icon}</span>
                      <span>{pm.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">₹{Math.round(amount).toLocaleString('en-IN')}</span>
                      <span className="text-gray-400 text-[10px]">({percent}%)</span>
                    </div>
                  </div>

                  <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className={`h-full rounded-full bg-gradient-to-r ${pm.color}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-[11px] text-cyan-300">
            💡 Download your complete statement as a PDF using the button at the top!
          </div>
        </div>
      </div>

      {/* ================= PREVIOUS MONTHS HISTORY ================= */}
      <div className="glass-panel p-6 rounded-3xl border border-white/10 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-400" /> Previous Months History & Comparison
            </h3>
            <p className="text-xs text-gray-400">Click any month to inspect its category chart and payment modes</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
          {pastMonths.map((pm, idx) => {
            const barHeight = Math.max(10, Math.round((pm.total / maxMonthSpend) * 100));
            const isSelected = filterScope === 'month' && pm.date.getMonth() === month && pm.date.getFullYear() === year;

            return (
              <div
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setFilterScope('month');
                  setActiveDate(pm.date);
                  onViewDateChange(pm.date);
                  setActiveCategory(null);
                }}
                className={`p-3 rounded-2xl border flex flex-col justify-between cursor-pointer transition-all duration-200 active:scale-95 ${
                  isSelected
                    ? 'bg-cyan-500/15 border-cyan-400 shadow-lg shadow-cyan-500/20'
                    : 'bg-white/[0.02] border-white/5 hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-bold ${isSelected ? 'text-cyan-300' : 'text-gray-300'}`}>
                    {pm.label}
                  </span>
                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />}
                </div>

                <div className="h-20 w-full flex items-end justify-center py-2">
                  <div className="w-8 rounded-lg bg-white/5 overflow-hidden flex items-end p-0.5">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${barHeight}%` }}
                      transition={{ duration: 0.6 }}
                      className={`w-full rounded-md ${
                        isSelected
                          ? 'bg-gradient-to-t from-cyan-500 to-purple-500'
                          : pm.total > 0
                          ? 'bg-purple-500/40'
                          : 'bg-white/10'
                      }`}
                    />
                  </div>
                </div>

                <div className="text-center">
                  <span className={`text-xs font-extrabold ${isSelected ? 'text-pink-400' : 'text-gray-300'}`}>
                    ₹{pm.total >= 1000 ? `${(pm.total / 1000).toFixed(1)}k` : Math.round(pm.total)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}