'use client';
import { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';
import { BarChart3, Package, TrendingUp, TrendingDown, RefreshCw, AlertTriangle } from 'lucide-react';

const TABS = [
  { id: 'trial-balance', name: 'Trial Balance', icon: BarChart3 },
  { id: 'stock-summary', name: 'Stock Summary', icon: Package },
  { id: 'sales-register', name: 'Sales Register', icon: TrendingUp },
  { id: 'purchase-register', name: 'Purchase Register', icon: TrendingDown }
];

function formatMoney(n) {
  const num = Number(n || 0);
  return num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function ReportsView({ showToast }) {
  const [activeReport, setActiveReport] = useState('trial-balance');
  const [loading, setLoading] = useState(true);
  const [trialBalance, setTrialBalance] = useState(null);
  const [stockSummary, setStockSummary] = useState(null);
  const [salesRegister, setSalesRegister] = useState(null);
  const [purchaseRegister, setPurchaseRegister] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [tb, ss, sr, pr] = await Promise.all([
        api.getTrialBalance(),
        api.getStockSummary(),
        api.getRegister('SALES'),
        api.getRegister('PURCHASE')
      ]);
      setTrialBalance(tb);
      setStockSummary(ss);
      setSalesRegister(sr);
      setPurchaseRegister(pr);
    } catch (err) {
      showToast(err.message || 'Failed to load reports', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-50">
      {/* Header */}
      <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Reports</h1>
          <p className="text-xs text-slate-500 mt-0.5">Financial, inventory, and register reports</p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="px-6 pt-3 bg-white border-b border-slate-200 flex gap-1 shrink-0">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeReport === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveReport(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-t-lg border-b-2 transition-colors ${
                isActive
                  ? 'border-emerald-500 text-emerald-600 bg-emerald-50/50'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6">
        {loading && (
          <div className="flex items-center justify-center h-40 text-slate-400 text-sm">Loading report data...</div>
        )}

        {!loading && activeReport === 'trial-balance' && trialBalance && (
          <TrialBalanceTable data={trialBalance} />
        )}
        {!loading && activeReport === 'stock-summary' && stockSummary && (
          <StockSummaryTable data={stockSummary} />
        )}
        {!loading && activeReport === 'sales-register' && salesRegister && (
          <RegisterTable data={salesRegister} title="Sales Register" />
        )}
        {!loading && activeReport === 'purchase-register' && purchaseRegister && (
          <RegisterTable data={purchaseRegister} title="Purchase Register" />
        )}
      </div>
    </div>
  );
}

function TrialBalanceTable({ data }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-slate-100 text-slate-600 text-xs uppercase tracking-wide">
          <tr>
            <th className="text-left px-4 py-3">Ledger Name</th>
            <th className="text-left px-4 py-3">Type</th>
            <th className="text-right px-4 py-3">Opening Bal.</th>
            <th className="text-right px-4 py-3">Debit Mvmt.</th>
            <th className="text-right px-4 py-3">Credit Mvmt.</th>
            <th className="text-right px-4 py-3">Debit Bal.</th>
            <th className="text-right px-4 py-3">Credit Bal.</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.rows.length === 0 && (
            <tr><td colSpan={7} className="text-center py-8 text-slate-400">No ledgers found</td></tr>
          )}
          {data.rows.map((r) => (
            <tr key={r.ledger_id} className="hover:bg-slate-50">
              <td className="px-4 py-2.5 font-medium text-slate-800">{r.name}</td>
              <td className="px-4 py-2.5 text-slate-500">{r.type}</td>
              <td className="px-4 py-2.5 text-right text-slate-600">{formatMoney(r.opening_balance)}</td>
              <td className="px-4 py-2.5 text-right text-slate-600">{formatMoney(r.debit_movement)}</td>
              <td className="px-4 py-2.5 text-right text-slate-600">{formatMoney(r.credit_movement)}</td>
              <td className="px-4 py-2.5 text-right font-semibold text-emerald-700">{r.debit_balance > 0 ? formatMoney(r.debit_balance) : '-'}</td>
              <td className="px-4 py-2.5 text-right font-semibold text-rose-700">{r.credit_balance > 0 ? formatMoney(r.credit_balance) : '-'}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-100 font-bold text-slate-800">
          <tr>
            <td colSpan={5} className="px-4 py-3 text-right">Total</td>
            <td className="px-4 py-3 text-right text-emerald-700">{formatMoney(data.totalDebit)}</td>
            <td className="px-4 py-3 text-right text-rose-700">{formatMoney(data.totalCredit)}</td>
          </tr>
        </tfoot>
      </table>
      {Math.abs(data.totalDebit - data.totalCredit) > 0.01 && (
        <div className="px-4 py-2 bg-amber-50 text-amber-700 text-xs flex items-center gap-1.5 border-t border-amber-200">
          <AlertTriangle className="w-3.5 h-3.5" />
          Trial balance is not tallying — difference of {formatMoney(Math.abs(data.totalDebit - data.totalCredit))}
        </div>
      )}
    </div>
  );
}

function StockSummaryTable({ data }) {
  return (
    <div>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500 uppercase font-semibold">Total Stock Value</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">₹ {formatMoney(data.totalStockValue)}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500 uppercase font-semibold">Low Stock Items</div>
          <div className="text-2xl font-bold text-rose-600 mt-1">{data.lowStockCount}</div>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-slate-600 text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left px-4 py-3">Item</th>
              <th className="text-left px-4 py-3">SKU</th>
              <th className="text-left px-4 py-3">Group</th>
              <th className="text-right px-4 py-3">Qty</th>
              <th className="text-left px-4 py-3">Unit</th>
              <th className="text-right px-4 py-3">Purchase Rate</th>
              <th className="text-right px-4 py-3">Stock Value</th>
              <th className="text-center px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.rows.length === 0 && (
              <tr><td colSpan={8} className="text-center py-8 text-slate-400">No stock items found</td></tr>
            )}
            {data.rows.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="px-4 py-2.5 font-medium text-slate-800">{r.name}</td>
                <td className="px-4 py-2.5 text-slate-500">{r.sku || '-'}</td>
                <td className="px-4 py-2.5 text-slate-500">{r.stock_group || '-'}</td>
                <td className="px-4 py-2.5 text-right text-slate-600">{r.quantity}</td>
                <td className="px-4 py-2.5 text-slate-500">{r.unit}</td>
                <td className="px-4 py-2.5 text-right text-slate-600">{formatMoney(r.purchase_price)}</td>
                <td className="px-4 py-2.5 text-right font-semibold text-slate-800">{formatMoney(r.stock_value)}</td>
                <td className="px-4 py-2.5 text-center">
                  {r.is_low_stock ? (
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">LOW STOCK</span>
                  ) : (
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">OK</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RegisterTable({ data, title }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-slate-100 text-slate-600 text-xs uppercase tracking-wide">
          <tr>
            <th className="text-left px-4 py-3">Voucher No.</th>
            <th className="text-left px-4 py-3">Date</th>
            <th className="text-left px-4 py-3">Party</th>
            <th className="text-right px-4 py-3">Taxable Amt.</th>
            <th className="text-right px-4 py-3">GST</th>
            <th className="text-right px-4 py-3">Net Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.rows.length === 0 && (
            <tr><td colSpan={6} className="text-center py-8 text-slate-400">No {title.toLowerCase()} entries found</td></tr>
          )}
          {data.rows.map((r) => (
            <tr key={r.id} className="hover:bg-slate-50">
              <td className="px-4 py-2.5 font-mono text-xs font-semibold text-slate-800">{r.voucher_no}</td>
              <td className="px-4 py-2.5 text-slate-500">{new Date(r.date).toLocaleDateString('en-IN')}</td>
              <td className="px-4 py-2.5 text-slate-700">{r.party_name}</td>
              <td className="px-4 py-2.5 text-right text-slate-600">{formatMoney(r.total)}</td>
              <td className="px-4 py-2.5 text-right text-slate-600">{formatMoney(r.gst_total)}</td>
              <td className="px-4 py-2.5 text-right font-semibold text-slate-800">{formatMoney(r.net_amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-100 font-bold text-slate-800">
          <tr>
            <td colSpan={5} className="px-4 py-3 text-right">Total</td>
            <td className="px-4 py-3 text-right">{formatMoney(data.totalAmount)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
