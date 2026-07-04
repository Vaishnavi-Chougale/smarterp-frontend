'use client';
import { useState, useEffect, useRef } from 'react';
import { api } from '../utils/api';
import { Plus, Search, Edit2, Trash2, ShoppingBag, BarChart2 } from 'lucide-react';

const UNIT_OPTIONS = ['PCS', 'KG', 'BOX', 'LTR', 'MTR', 'SET'];
const STOCK_GROUP_OPTIONS = ['Electronics', 'Furniture', 'Groceries', 'Medical'];
const GST_OPTIONS = [0, 5, 12, 18, 28];

export default function StockItemMaster({ triggerCreate, clearTriggerCreate, showToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);

  // Fields
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('0');
  const [sellingPrice, setSellingPrice] = useState('0');
  const [quantity, setQuantity] = useState('0');
  const [gstPercent, setGstPercent] = useState('18');
  const [unit, setUnit] = useState('PCS');
  const [stockGroup, setStockGroup] = useState('Electronics');
  const [submitting, setSubmitting] = useState(false);

  // Focus ref
  const firstInputRef = useRef(null);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await api.getStockItems(search);
      setItems(data);
    } catch (err) {
      showToast(err.message || 'Failed to fetch stock items', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [search]);

  // Sync ALT+S key trigger from parent
  useEffect(() => {
    if (triggerCreate) {
      openCreateModal();
      clearTriggerCreate();
    }
  }, [triggerCreate]);

  // Focus first input
  useEffect(() => {
    if (showModal && firstInputRef.current) {
      setTimeout(() => {
        firstInputRef.current.focus();
        firstInputRef.current.select();
      }, 50);
    }
  }, [showModal]);

  const openCreateModal = () => {
    setEditItem(null);
    setName('');
    setSku('');
    setPurchasePrice('0');
    setSellingPrice('0');
    setQuantity('0');
    setGstPercent('18');
    setUnit('PCS');
    setStockGroup('Electronics');
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditItem(item);
    setName(item.name);
    setSku(item.sku || '');
    setPurchasePrice(String(item.purchase_price));
    setSellingPrice(String(item.selling_price));
    setQuantity(String(item.quantity));
    setGstPercent(String(item.gst_percent));
    setUnit(item.unit || 'PCS');
    setStockGroup(item.stock_group || 'Electronics');
    setShowModal(true);
  };

  const handleDelete = async (id, itemName) => {
    if (!confirm(`Are you sure you want to delete stock item: ${itemName}?`)) return;

    try {
      await api.deleteStockItem(id);
      showToast('Stock item deleted successfully', 'success');
      fetchItems();
    } catch (err) {
      showToast(err.message || 'Failed to delete stock item', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) {
      showToast('Item name is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name,
        sku,
        purchase_price: parseFloat(purchasePrice) || 0,
        selling_price: parseFloat(sellingPrice) || 0,
        quantity: parseFloat(quantity) || 0,
        gst_percent: parseFloat(gstPercent) || 0,
        unit,
        stock_group: stockGroup
      };

      if (editItem) {
        await api.updateStockItem(editItem.id, payload);
        showToast('Stock item altered successfully', 'success');
      } else {
        await api.createStockItem(payload);
        showToast('Stock item created successfully', 'success');
      }
      setShowModal(false);
      fetchItems();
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
              <ShoppingBag className="w-6 h-6 text-emerald-500" />
              Stock Item Masters
            </h1>
            <p className="text-slate-500 text-xs mt-1">
              Add and alter stock inventory items. Press <kbd className="tally-hotkey">ALT + S</kbd> to add.
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-all shadow-md shadow-emerald-500/10"
          >
            <Plus className="w-4 h-4" />
            Add Stock Item
          </button>
        </div>

        {/* Search */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="w-4.5 h-4.5 text-slate-400 absolute left-4 top-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search stock by item name or SKU..."
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-sm shadow-sm transition-all"
            />
          </div>
        </div>

        {/* Table list */}
        {loading ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400 text-sm">Querying stock items...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-800">No Stock Items Available</h3>
            <p className="text-slate-500 text-sm mt-1">
              Create stock items to enable inventory tracking and autofill billing billing vouchers.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="p-4 pl-6">Item Name</th>
                    <th className="p-4">SKU / Code</th>
                    <th className="p-4">Purchase Price</th>
                    <th className="p-4">Selling Price</th>
                    <th className="p-4">GST Rate</th>
                    <th className="p-4">Stock In Hand</th>
                    <th className="p-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {items.map((i) => (
                    <tr key={i.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 pl-6 font-bold text-slate-900">{i.name}</td>
                      <td className="p-4 font-mono text-xs text-slate-500">{i.sku || <span className="text-slate-300">—</span>}</td>
                      <td className="p-4 text-slate-600">INR {Number(i.purchase_price).toFixed(2)}</td>
                      <td className="p-4 font-semibold text-slate-800">INR {Number(i.selling_price).toFixed(2)}</td>
                      <td className="p-4">
                        <span className="inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
                          {Number(i.gst_percent)}% GST
                        </span>
                      </td>
                      <td className="p-4 font-bold">
                        <span className={Number(i.quantity) > 0 ? 'text-slate-800' : 'text-rose-500'}>
                          {Number(i.quantity).toFixed(2)} {i.unit}
                        </span>
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(i)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
                            title="Edit Stock Item"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(i.id, i.name)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Delete Stock Item"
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

      {/* CREATE/EDIT STOCK DIALOG */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-scaleUp">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-[#1a1f2e] text-white">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-emerald-400" />
                {editItem ? 'Alter Stock Item' : 'Create Stock Item'}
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
                  Item Name <span className="text-red-500">*</span>
                </label>
                <input
                  ref={firstInputRef}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Logitech MX Master 3S Mouse"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    SKU / Barcode
                  </label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="e.g., LOGI-MX3S"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    Unit of Measure
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    {UNIT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                  Stock Group
                </label>
                <select
                  value={stockGroup}
                  onChange={(e) => setStockGroup(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                >
                  {STOCK_GROUP_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    Purchase Price (INR)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    Selling Price (INR)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    GST Rate (%)
                  </label>
                  <select
                    value={gstPercent}
                    onChange={(e) => setGstPercent(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-semibold text-slate-800"
                  >
                    {GST_OPTIONS.map((rate) => (
                      <option key={rate} value={rate}>
                        {rate}% GST
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    Initial Stock Qty
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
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
                  {submitting ? 'Saving...' : editItem ? 'Alter (Save)' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}