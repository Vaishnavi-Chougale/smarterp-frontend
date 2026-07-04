'use client';
import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { FileDown, Trash2, Calendar, ClipboardList, Printer } from 'lucide-react';

export default function VoucherList({ showToast }) {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVouchers = async () => {
    setLoading(true);
    try {
      const data = await api.getVouchers();
      setVouchers(data);
    } catch (err) {
      showToast(err.message || 'Failed to fetch vouchers', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVouchers();
  }, []);

  const handleDownloadPdf = async (id, no) => {
    try {
      showToast(`Generating Invoice PDF for ${no}...`, 'info');
      await api.downloadVoucherPdf(id, no);
      showToast('PDF downloaded successfully', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to download PDF', 'error');
    }
  };

  const handlePrint = async (id, no) => {
    try {
      showToast(`Preparing Invoice ${no} for print...`, 'info');
      await api.printVoucherPdf(id);
    } catch (err) {
      showToast(err.message || 'Failed to print invoice', 'error');
    }
  };

  const handleDelete = async (id, no) => {
    if (!confirm(`Are you sure you want to delete Voucher ${no}? This will reverse the stock updates associated with it.`)) return;

    try {
      await api.deleteVoucher(id);
      showToast('Voucher deleted and stock reversed successfully', 'success');
      fetchVouchers();
    } catch (err) {
      showToast(err.message || 'Failed to delete voucher', 'error');
    }
  };

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Block */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <ClipboardList className="w-6 h-6 text-emerald-500" />
              Voucher Book (Daybook)
            </h1>
            <p className="text-slate-500 text-xs mt-1">
              List of all sales invoice bills and purchase indirect stock entries.
            </p>
          </div>
        </div>

        {/* Listings */}
        {loading ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400 text-sm">Querying Daybook...</p>
          </div>
        ) : vouchers.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-800">No Vouchers Recorded</h3>
            <p className="text-slate-500 text-sm mt-1">
              Enter sales (F8) or purchases (F9) to start tracking transactions.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="p-4 pl-6">Date</th>
                    <th className="p-4">Voucher No</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Party Account</th>
                    <th className="p-4 text-right">Tax (INR)</th>
                    <th className="p-4 text-right">Net Amount</th>
                    <th className="p-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {vouchers.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 pl-6 text-slate-500 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {new Date(v.date).toLocaleDateString('en-IN')}
                      </td>
                      <td className="p-4 font-bold text-slate-900">{v.voucher_no}</td>
                      <td className="p-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            v.type === 'SALES'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                              : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                          }`}
                        >
                          {v.type}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-slate-800">{v.party_name || 'N/A'}</td>
                      <td className="p-4 text-right font-medium text-slate-500">INR {Number(v.gst_total).toFixed(2)}</td>
                      <td className="p-4 text-right font-bold text-slate-950">INR {Number(v.net_amount).toFixed(2)}</td>
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {(v.type === 'SALES' || v.type === 'PURCHASE') && (
                            <>
                              <button
                                onClick={() => handlePrint(v.id, v.voucher_no)}
                                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
                                title="Print Invoice"
                              >
                                <Printer className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDownloadPdf(v.id, v.voucher_no)}
                                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
                                title="Download Tax Invoice PDF"
                              >
                                <FileDown className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleDelete(v.id, v.voucher_no)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Delete and reverse stock"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
