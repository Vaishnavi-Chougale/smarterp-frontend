'use client';
import { LayoutDashboard, FileText, ShoppingBag, FolderTree, RefreshCw, LogOut, Info, ArrowLeftRight, Receipt, BookOpen, Banknote, RotateCcw, BarChart3 } from 'lucide-react';

export default function TallySidebar({ activeTab, setActiveTab, company, onLogout, onSelectCompany, onOpenSimpleVoucher, onOpenSales, onOpenPurchase }) {
  const menuItems = [
    {
      section: 'MASTERS',
      items: [
        { id: 'ledgers', name: 'Ledger Master', icon: FolderTree, shortcut: 'ALT + L', onClick: () => setActiveTab('ledgers') },
        { id: 'stock', name: 'Stock Item Master', icon: ShoppingBag, shortcut: 'ALT + S', onClick: () => setActiveTab('stock') }
      ]
    },
    {
      section: 'TRANSACTIONS',
      items: [
        { id: 'sales-modal', name: 'Sales Voucher (Billing)', icon: FileText, shortcut: 'F8', onClick: onOpenSales },
        { id: 'purchase-modal', name: 'Purchase Voucher', icon: FileText, shortcut: 'F9', onClick: onOpenPurchase },
        { id: 'receipt-modal', name: 'Receipt Voucher', icon: Receipt, shortcut: 'F6', onClick: () => onOpenSimpleVoucher('RECEIPT') },
        { id: 'payment-modal', name: 'Payment Voucher', icon: Banknote, shortcut: '', onClick: () => onOpenSimpleVoucher('PAYMENT') },
        { id: 'contra-modal', name: 'Contra Voucher', icon: ArrowLeftRight, shortcut: '', onClick: () => onOpenSimpleVoucher('CONTRA') },
        { id: 'journal-modal', name: 'Journal Voucher', icon: BookOpen, shortcut: 'F7', onClick: () => onOpenSimpleVoucher('JOURNAL') },
        { id: 'credit-note-modal', name: 'Credit Note', icon: RotateCcw, shortcut: '', onClick: () => onOpenSimpleVoucher('CREDIT_NOTE') },
        { id: 'debit-note-modal', name: 'Debit Note', icon: RotateCcw, shortcut: '', onClick: () => onOpenSimpleVoucher('DEBIT_NOTE') },
        { id: 'vouchers-list', name: 'Voucher Book', icon: LayoutDashboard, shortcut: 'CTRL + H', onClick: () => setActiveTab('vouchers-list') }
      ]
    },
    {
      section: 'REPORTS',
      items: [
        { id: 'reports', name: 'All Reports', icon: BarChart3, shortcut: 'ALT + R', onClick: () => setActiveTab('reports') }
      ]
    }
  ];

  return (
    <aside className="w-72 bg-[#1a1f2e] text-slate-300 flex flex-col justify-between border-r border-slate-800 shrink-0 select-none overflow-y-auto">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800 bg-[#121622]">
          <h2 className="text-xl font-extrabold text-white tracking-wider flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            SmartERP
          </h2>
          <div className="mt-4 p-3 bg-slate-900/60 border border-slate-800/80 rounded-xl">
            <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest truncate">{company.name}</div>
            <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
              State: {company.state}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
              FY: {new Date(company.financial_year_start).getFullYear()}
            </div>
          </div>
        </div>

        {/* Menu Sections */}
        <nav className="p-4 space-y-6">
          {menuItems.map((section, sIdx) => (
            <div key={sIdx}>
              <h3 className="px-3 text-[10px] font-bold text-slate-500 tracking-widest uppercase mb-2">
                {section.section}
              </h3>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={item.onClick}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all group ${isActive
                          ? 'bg-emerald-500 text-white font-semibold shadow-md shadow-emerald-500/10'
                          : 'hover:bg-slate-800 hover:text-white'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-emerald-400'}`} />
                        <span>{item.name}</span>
                      </div>
                      {item.shortcut && (
                        <span
                          className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${isActive
                              ? 'bg-emerald-600/50 text-emerald-200 border-emerald-400/30'
                              : 'bg-[#0f121a] text-slate-500 border-slate-800'
                            }`}
                        >
                          {item.shortcut}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Admin actions bottom */}
      <div className="p-4 border-t border-slate-800 bg-[#121622]/40 space-y-1">
        <button
          onClick={onSelectCompany}
          className="w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg hover:bg-slate-800 transition-colors"
        >
          <span className="flex items-center gap-2">
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            Change Company
          </span>
          <span className="tally-hotkey text-[9px]">F1</span>
        </button>

        <button
          onClick={onLogout}
          className="w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg hover:bg-red-950/20 text-slate-400 hover:text-red-400 transition-colors"
        >
          <span className="flex items-center gap-2">
            <LogOut className="w-3.5 h-3.5" />
            Logout Session
          </span>
          <span className="text-[9px] text-slate-500">CTRL+Q</span>
        </button>

        <div className="pt-2 px-3 text-[9px] text-slate-600 flex items-center gap-1">
          <Info className="w-3 h-3" />
          SmartERP MVP v1.0.0
        </div>
      </div>
    </aside>
  );
}