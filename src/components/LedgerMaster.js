'use client';
import { useState, useEffect, useRef } from 'react';
import { api } from '../utils/api';
import { Plus, Search, Edit2, Trash2, FolderTree, Info } from 'lucide-react';

const INDIAN_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
  'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
  'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim',
  'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
];

// Master Groups (per spec section 6: Assets, Liabilities, Income, Expenses)
const GROUPS = ['Assets', 'Liabilities', 'Income', 'Expenses'];

// Default group mapping for each ledger type, shown as a sensible starting point
const DEFAULT_GROUP_FOR_TYPE = {
  Customer: 'Assets',     // Sundry Debtors fall under Assets
  Supplier: 'Liabilities', // Sundry Creditors fall under Liabilities
  Expense: 'Expenses',
  Income: 'Income',
  Bank: 'Assets',
  Cash: 'Assets'
};

export default function LedgerMaster({ triggerCreate, clearTriggerCreate, showToast }) {
  const [ledgers, setLedgers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [editLedger, setEditLedger] = useState(null);

  // Fields
  const [name, setName] = useState('');
  const [type, setType] = useState('Customer'); // Customer, Supplier, Expense, Income, Bank, Cash
  const [groupId, setGroupId] = useState('Assets'); // Assets, Liabilities, Income, Expenses
  const [openingBalance, setOpeningBalance] = useState('0');
  const [gstin, setGstin] = useState('');
  const [state, setState] = useState('Delhi');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Focus ref for first input
  const firstInputRef = useRef(null);

  const fetchLedgers = async () => {
    setLoading(true);
    try {
      const data = await api.getLedgers(search, typeFilter);
      setLedgers(data);
    } catch (err) {
      showToast(err.message || 'Failed to fetch ledgers', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedgers();
  }, [search, typeFilter]);

  // Sync ALT+L key trigger from parent
  useEffect(() => {
    if (triggerCreate) {
      openCreateModal();
      clearTriggerCreate();
    }
  }, [triggerCreate]);

  // Focus first input when modal opens
  useEffect(() => {
    if (showModal && firstInputRef.current) {
      setTimeout(() => {
        firstInputRef.current.focus();
        firstInputRef.current.select();
      }, 50);
    }
  }, [showModal]);

  const openCreateModal = () => {
    setEditLedger(null);
    setName('');
    setType('Customer');
    setGroupId('Assets');
    setOpeningBalance('0');
    setGstin('');
    setState('Delhi');
    setMobile('');
    setAddress('');
    setShowModal(true);
  };

  const openEditModal = (ledger) => {
    setEditLedger(ledger);
    setName(ledger.name);
    setType(ledger.type);
    setGroupId(ledger.group_id || DEFAULT_GROUP_FOR_TYPE[ledger.type] || 'Assets');
    setOpeningBalance(String(ledger.opening_balance));
    setGstin(ledger.gstin || '');
    setState(ledger.state || 'Delhi');
    setMobile(ledger.mobile || '');
    setAddress(ledger.address || '');
    setShowModal(true);
  };

  const handleTypeChange = (newType) => {
    setType(newType);
    setGroupId(DEFAULT_GROUP_FOR_TYPE[newType] || 'Assets');
  };

  const handleDelete = async (id, ledgerName) => {
    if (!confirm(`Are you sure you want to delete ledger: ${ledgerName}?`)) return;

    try {
      await api.deleteLedger(id);
      showToast('Ledger deleted successfully', 'success');
      fetchLedgers();
    } catch (err) {
      showToast(err.message || 'Failed to delete ledger', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !type) {
      showToast('Name and Type are required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name,
        type,
        group_id: groupId,
        opening_balance: parseFloat(openingBalance) || 0,
        gstin,
        state,
        mobile,
        address
      };

      if (editLedger) {
        await api.updateLedger(editLedger.id, payload);
        showToast('Ledger altered successfully', 'success');
      } else {
        await api.createLedger(payload);
        showToast('Ledger created successfully', 'success');
      }
      setShowModal(false);
      fetchLedgers();
    } catch (err) {
      showToast(err.message || 'Operation failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto">

        {/* Header Block */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <FolderTree className="w-6 h-6 text-emerald-500" />
              Ledger Masters
            </h1>
            <p className="text-slate-500 text-xs mt-1">
              Add and alter Customer or Supplier ledger items. Press <kbd className="tally-hotkey">ALT + L</kbd> to add.
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-all shadow-md shadow-emerald-500/10"
          >
            <Plus className="w-4 h-4" />
            Add Ledger
          </button>
        </div>

        {/* Filter controls */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="w-4.5 h-4.5 text-slate-400 absolute left-4 top-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ledger by name..."
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-sm shadow-sm transition-all"
            />
          </div>
          <div className="w-full md:w-48">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-sm shadow-sm"
            >
              <option value="">All Account Types</option>
              <option value="Customer">Customers</option>
              <option value="Supplier">Suppliers</option>
              <option value="Expense">Expense Ledgers</option>
              <option value="Income">Income Ledgers</option>
              <option value="Bank">Bank Ledgers</option>
              <option value="Cash">Cash Ledgers</option>
            </select>
          </div>
        </div>

        {/* Listings table */}
        {loading ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400 text-sm">Querying ledgers...</p>
          </div>
        ) : ledgers.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <FolderTree className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-800">No Ledgers Registered</h3>
            <p className="text-slate-500 text-sm mt-1">
              Add customers and suppliers to make accounting sales or purchase invoices.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="p-4 pl-6">Ledger Name</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Group Name</th>
                    <th className="p-4">Opening Balance</th>
                    <th className="p-4">Mobile</th>
                    <th className="p-4">GSTIN</th>
                    <th className="p-4">State</th>
                    <th className="p-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {ledgers.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 pl-6 font-bold text-slate-900">{l.name}</td>
                      <td className="p-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${l.type === 'Customer'
                              ? 'bg-blue-50 text-blue-600 border border-blue-100'
                              : 'bg-orange-50 text-orange-600 border border-orange-100'
                            }`}
                        >
                          {l.type}
                        </span>
                      </td>
                      <td className="p-4 text-xs font-medium text-slate-500">{l.group_id || 'N/A'}</td>
                      <td className="p-4 font-semibold text-slate-800">INR {Number(l.opening_balance).toFixed(2)}</td>
                      <td className="p-4 text-xs text-slate-600">{l.mobile || <span className="text-slate-400">N/A</span>}</td>
                      <td className="p-4 font-mono text-xs">{l.gstin || <span className="text-slate-400">N/A</span>}</td>
                      <td className="p-4 text-xs text-slate-600">{l.state || 'N/A'}</td>
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(l)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
                            title="Edit Ledger"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(l.id, l.name)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Delete Ledger"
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

      {/* CREATE/EDIT LEDGER DIALOG */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-scaleUp">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-[#1a1f2e] text-white">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <FolderTree className="w-5 h-5 text-emerald-400" />
                {editLedger ? 'Alter Ledger Master' : 'Create Ledger Master'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                  Ledger Name <span className="text-red-500">*</span>
                </label>
                <input
                  ref={firstInputRef}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Ramesh & Co. / S.K. Distributors"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    Ledger Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={type}
                    onChange={(e) => handleTypeChange(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="Customer">Customer</option>
                    <option value="Supplier">Supplier</option>
                    <option value="Expense">Expense</option>
                    <option value="Income">Income</option>
                    <option value="Bank">Bank</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    Group
                  </label>
                  <select
                    value={groupId}
                    onChange={(e) => setGroupId(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    {GROUPS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    GSTIN (Optional)
                  </label>
                  <input
                    type="text"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    placeholder="15-digit GSTIN"
                    maxLength={15}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    State <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="e.g., 9876543210"
                    maxLength={15}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    Opening Balance (INR)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                  Address
                </label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g., Shop No. 4, Station Road, Kolhapur"
                  rows={2}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none resize-none"
                />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-100 text-amber-800 text-xs rounded-xl flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  The <strong>State</strong> field is critical for invoices. If the buyer's state matches your company's state, CGST + SGST are applied. Otherwise, IGST is used.
                </span>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-all shadow-md shadow-emerald-500/10 disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editLedger ? 'Alter (Save)' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}