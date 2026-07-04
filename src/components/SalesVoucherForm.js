'use client';
import { useState, useEffect, useRef } from 'react';
import { api } from '../utils/api';
import { Plus, Trash2, Save, FileDown, FileText, X, Printer } from 'lucide-react';

export default function SalesVoucherForm({ company, onClose, showToast }) {
  const [customers, setCustomers] = useState([]);
  const [stockItems, setStockItems] = useState([]);
  
  // Selected fields
  const [partyId, setPartyId] = useState('');
  const [selectedParty, setSelectedParty] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [voucherNo, setVoucherNo] = useState('AUTO'); // Sales number auto-generates on save
  const [items, setItems] = useState([{ stock_item_id: '', qty: 1, rate: 0, gst_percent: 0, amount: 0, name: '', sku: '' }]);
  
  const [saving, setSaving] = useState(false);
  const [savedVoucher, setSavedVoucher] = useState(null);

  // Search filter for Customer dropdown
  const [customerSearch, setCustomerSearch] = useState('');
  const [showPartyDropdown, setShowPartyDropdown] = useState(false);

  useEffect(() => {
    // Fetch customers
    api.getLedgers('', 'Customer').then(setCustomers).catch(console.error);
    // Fetch stock items
    api.getStockItems().then(setStockItems).catch(console.error);
  }, []);

  const handlePartySelect = (party) => {
    setSelectedParty(party);
    setPartyId(party.id);
    setCustomerSearch(party.name);
    setShowPartyDropdown(false);
    showToast(`Party selected: ${party.name} (${party.state || 'No State'})`, 'info');
  };

  const handleItemSelect = (index, itemId) => {
    const selected = stockItems.find(i => String(i.id) === String(itemId));
    if (!selected) return;

    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      stock_item_id: selected.id,
      name: selected.name,
      sku: selected.sku || '',
      rate: parseFloat(selected.selling_price) || 0,
      gst_percent: parseFloat(selected.gst_percent) || 0,
      amount: (newItems[index].qty || 0) * (parseFloat(selected.selling_price) || 0)
    };
    setItems(newItems);
  };

  const handleQtyChange = (index, qty) => {
    const quantity = parseFloat(qty) || 0;
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      qty: quantity,
      amount: quantity * (newItems[index].rate || 0)
    };
    setItems(newItems);
  };

  const handleRateChange = (index, rate) => {
    const price = parseFloat(rate) || 0;
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      rate: price,
      amount: (newItems[index].qty || 0) * price
    };
    setItems(newItems);
  };

  const addRow = () => {
    setItems([...items, { stock_item_id: '', qty: 1, rate: 0, gst_percent: 0, amount: 0, name: '', sku: '' }]);
  };

  const deleteRow = (index) => {
    if (items.length === 1) return;
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
  };

  // On-the-fly GST Calculations
  const calculateTotals = () => {
    let subtotal = 0;
    let gstTotal = 0;

    items.forEach((it) => {
      const amt = parseFloat(it.amount) || 0;
      const gstRate = parseFloat(it.gst_percent) || 0;
      subtotal += amt;
      gstTotal += amt * (gstRate / 100);
    });

    const isIntrastate = selectedParty ? (company.state || '').toLowerCase() === (selectedParty.state || '').toLowerCase() : true;
    const cgst = isIntrastate ? gstTotal / 2 : 0;
    const sgst = isIntrastate ? gstTotal / 2 : 0;
    const igst = !isIntrastate ? gstTotal : 0;
    const netAmount = subtotal + gstTotal;

    return {
      subtotal,
      gstTotal,
      cgst,
      sgst,
      igst,
      netAmount,
      isIntrastate
    };
  };

  const totals = calculateTotals();

  const handleSave = async (e) => {
    e.preventDefault();
    if (!partyId) {
      showToast('Please select a customer ledger', 'error');
      return;
    }

    const invalidItems = items.some(i => !i.stock_item_id || i.qty <= 0);
    if (invalidItems) {
      showToast('Please verify all stock items have a selected name and valid quantity', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        type: 'SALES',
        date,
        party_ledger_id: partyId,
        items: items.map(i => ({
          stock_item_id: i.stock_item_id,
          qty: i.qty,
          rate: i.rate
        }))
      };

      const res = await api.createVoucher(payload);
      showToast(`Sales Invoice ${res.voucher.voucher_no} saved successfully`, 'success');
      setSavedVoucher(res.voucher);
    } catch (err) {
      showToast(err.message || 'Failed to save sales voucher', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!savedVoucher) return;
    try {
      showToast('Generating PDF Invoice...', 'info');
      await api.downloadVoucherPdf(savedVoucher.id, savedVoucher.voucher_no);
      showToast('PDF downloaded successfully', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to download PDF', 'error');
    }
  };

  const handlePrint = async () => {
    if (!savedVoucher) return;
    try {
      showToast('Preparing invoice for print...', 'info');
      await api.printVoucherPdf(savedVoucher.id);
    } catch (err) {
      showToast(err.message || 'Failed to print invoice', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200 animate-scaleUp">
        
        {/* Header */}
        <div className="bg-[#1a1f2e] text-white p-5 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">SALES VOUCHER</h2>
              <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-widest">
                Create customer bill (Intra-state CGST/SGST or Inter-state IGST calculation)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Voucher Form Container */}
        {savedVoucher ? (
          <div className="flex-1 p-8 flex flex-col items-center justify-center text-center">
            <div className="p-4 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100 mb-4 animate-bounce">
              <FileText className="w-12 h-12" />
            </div>
            <h3 className="text-xl font-bold text-slate-950">Invoice Saved Successfully!</h3>
            <p className="text-slate-500 text-sm mt-1 max-w-md">
              Sales voucher has been logged under invoice number <strong>{savedVoucher.voucher_no}</strong>. Stock levels have been adjusted automatically.
            </p>

            <div className="flex items-center gap-4 mt-8">
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-5 py-3 bg-slate-700 hover:bg-slate-800 text-white font-semibold rounded-xl transition-all shadow-md"
              >
                <Printer className="w-5 h-5" />
                Print Invoice
              </button>
              <button
                onClick={handleDownloadPdf}
                className="flex items-center gap-2 px-5 py-3 bg-slate-900 hover:bg-slate-850 text-white font-semibold rounded-xl transition-all shadow-md"
              >
                <FileDown className="w-5 h-5" />
                Download PDF Invoice
              </button>
              <button
                onClick={onClose}
                className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-all"
              >
                Close Window
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="flex-1 flex flex-col min-h-0 bg-slate-50">
            {/* Metadata inputs */}
            <div className="p-5 border-b border-slate-200 bg-white grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
              <div className="relative">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">
                  Customer Party Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => {
                    setCustomerSearch(e.target.value);
                    setShowPartyDropdown(true);
                  }}
                  onFocus={() => setShowPartyDropdown(true)}
                  placeholder="Search customer by name..."
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-sm"
                  required
                />
                
                {/* Autocomplete list */}
                {showPartyDropdown && (
                  <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-50 max-h-48 overflow-y-auto divide-y divide-slate-100">
                    {customers
                      .filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase()))
                      .map(c => (
                        <div
                          key={c.id}
                          onClick={() => handlePartySelect(c)}
                          className="px-4 py-2.5 text-sm hover:bg-slate-50 cursor-pointer flex justify-between items-center"
                        >
                          <span className="font-bold text-slate-800">{c.name}</span>
                          <span className="text-xs text-slate-400 font-medium">State: {c.state}</span>
                        </div>
                      ))}
                    {customers.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase())).length === 0 && (
                      <div className="px-4 py-3 text-xs text-slate-400 text-center">
                        No customer matching "{customerSearch}"
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">
                  Voucher Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">
                  Invoice Number
                </label>
                <input
                  type="text"
                  value={voucherNo}
                  disabled
                  className="w-full px-3.5 py-2 border border-slate-200 bg-slate-50 text-slate-400 rounded-xl focus:outline-none text-sm font-semibold tracking-wide"
                />
              </div>
            </div>

            {/* Line items details table */}
            <div className="flex-1 p-5 overflow-y-auto min-h-0">
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-left">
                      <th className="p-3 pl-4">Stock Item Name</th>
                      <th className="p-3">SKU</th>
                      <th className="p-3 w-28 text-right">Quantity</th>
                      <th className="p-3 w-32 text-right">Rate (INR)</th>
                      <th className="p-3 w-20 text-center">GST %</th>
                      <th className="p-3 w-36 text-right">Amount (INR)</th>
                      <th className="p-3 w-12 pr-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                    {items.map((item, index) => (
                      <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-2 pl-4">
                          <select
                            value={item.stock_item_id}
                            onChange={(e) => handleItemSelect(index, e.target.value)}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none text-sm"
                            required
                          >
                            <option value="">-- Choose Stock Item --</option>
                            {stockItems.map(si => (
                              <option key={si.id} value={si.id}>
                                {si.name} (Stock: {Number(si.quantity).toFixed(2)})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-2 font-mono text-xs text-slate-400">
                          {item.sku || '—'}
                        </td>
                        <td className="p-2 text-right">
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={item.qty}
                            onChange={(e) => handleQtyChange(index, e.target.value)}
                            className="w-24 p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none text-right text-sm"
                            required
                          />
                        </td>
                        <td className="p-2 text-right">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.rate}
                            onChange={(e) => handleRateChange(index, e.target.value)}
                            className="w-28 p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none text-right text-sm"
                            required
                          />
                        </td>
                        <td className="p-2 text-center text-xs font-semibold text-slate-500">
                          {item.gst_percent}%
                        </td>
                        <td className="p-2 text-right font-bold text-slate-800">
                          {Number(item.amount).toFixed(2)}
                        </td>
                        <td className="p-2 text-center pr-4">
                          <button
                            type="button"
                            onClick={() => deleteRow(index)}
                            disabled={items.length === 1}
                            className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg transition-colors disabled:opacity-30"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button
                type="button"
                onClick={addRow}
                className="mt-4 flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Item Line
              </button>
            </div>

            {/* Invoicing summary and details */}
            <div className="p-5 border-t border-slate-200 bg-white grid grid-cols-1 md:grid-cols-2 gap-6 shrink-0">
              <div className="text-xs text-slate-500 flex flex-col justify-end space-y-1 p-2 bg-slate-50/80 rounded-xl border border-slate-200/50">
                <div className="font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                  Tax Analysis Overview
                </div>
                <div>Company State Location: <span className="font-bold text-slate-700">{company.state}</span></div>
                <div>Selected Buyer State Location: <span className="font-bold text-slate-700">{selectedParty?.state || 'Not selected'}</span></div>
                <div>Tax Invoice Application Type: <span className="font-bold text-emerald-600 uppercase">{totals.isIntrastate ? 'Intra-state (CGST + SGST)' : 'Inter-state (IGST)'}</span></div>
              </div>

              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal (Before Tax):</span>
                  <span className="font-semibold text-slate-900">INR {totals.subtotal.toFixed(2)}</span>
                </div>
                {totals.isIntrastate ? (
                  <>
                    <div className="flex justify-between">
                      <span>CGST (Central Tax):</span>
                      <span className="font-semibold text-slate-900">INR {totals.cgst.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>SGST (State Tax):</span>
                      <span className="font-semibold text-slate-900">INR {totals.sgst.toFixed(2)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between">
                    <span>IGST (Integrated Tax):</span>
                    <span className="font-semibold text-slate-900">INR {totals.igst.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t border-slate-100 my-2 pt-2 flex justify-between text-base font-black text-[#1a1f2e] bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-500/10">
                  <span>Grand Total (Tax Inc):</span>
                  <span className="text-emerald-600">INR {totals.netAmount.toFixed(2)}</span>
                </div>

                <div className="flex justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-all shadow-md shadow-emerald-500/10 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Sales Voucher'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
