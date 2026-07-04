'use client';
import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Save, X, ArrowLeftRight } from 'lucide-react';

const VOUCHER_TYPES = [
    { value: 'PAYMENT', label: 'Payment Voucher', hint: 'Record payments (rent, electricity, salaries, etc.)' },
    { value: 'RECEIPT', label: 'Receipt Voucher', hint: 'Record money received' },
    { value: 'CONTRA', label: 'Contra Voucher', hint: 'Cash <-> Bank transfers' },
    { value: 'JOURNAL', label: 'Journal Voucher', hint: 'Accounting adjustments' },
    { value: 'CREDIT_NOTE', label: 'Credit Note', hint: 'Sales return management' },
    { value: 'DEBIT_NOTE', label: 'Debit Note', hint: 'Purchase return management' }
];

export default function SimpleVoucherForm({ initialType = 'PAYMENT', onClose, showToast }) {
    const [type, setType] = useState(initialType);
    const [ledgers, setLedgers] = useState([]);
    const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
    const [debitLedgerId, setDebitLedgerId] = useState('');
    const [creditLedgerId, setCreditLedgerId] = useState('');
    const [amount, setAmount] = useState('');
    const [narration, setNarration] = useState('');
    const [saving, setSaving] = useState(false);
    const [savedVoucher, setSavedVoucher] = useState(null);

    useEffect(() => {
        // All ledger types are valid debit/credit accounts for these voucher types
        api.getLedgers('', '').then(setLedgers).catch(() => { });
    }, []);

    const resetForm = () => {
        setDebitLedgerId('');
        setCreditLedgerId('');
        setAmount('');
        setNarration('');
        setSavedVoucher(null);
    };

    const handleTypeChange = (newType) => {
        setType(newType);
        resetForm();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!debitLedgerId || !creditLedgerId || !amount) {
            showToast('Debit Ledger, Credit Ledger, and Amount are required', 'error');
            return;
        }
        if (debitLedgerId === creditLedgerId) {
            showToast('Debit and Credit ledgers must be different', 'error');
            return;
        }
        if (parseFloat(amount) <= 0) {
            showToast('Amount must be greater than zero', 'error');
            return;
        }

        setSaving(true);
        try {
            const voucher = await api.createSimpleVoucher({
                type,
                date,
                debit_ledger_id: debitLedgerId,
                credit_ledger_id: creditLedgerId,
                amount: parseFloat(amount),
                narration
            });
            setSavedVoucher(voucher);
            showToast(`${VOUCHER_TYPES.find(t => t.value === type)?.label || 'Voucher'} ${voucher.voucher_no} saved`, 'success');
        } catch (err) {
            showToast(err.message || 'Failed to save voucher', 'error');
        } finally {
            setSaving(false);
        }
    };

    const activeMeta = VOUCHER_TYPES.find(t => t.value === type);

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
                    <div className="flex items-center gap-2.5">
                        <ArrowLeftRight className="w-5 h-5 text-emerald-600" />
                        <h2 className="text-lg font-bold text-slate-900">{activeMeta?.label || 'Voucher Entry'}</h2>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {savedVoucher ? (
                    // Success confirmation screen
                    <div className="p-8 text-center space-y-4">
                        <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 flex items-center justify-center">
                            <Save className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Voucher saved successfully</p>
                            <p className="text-xl font-bold text-slate-900 mt-1">{savedVoucher.voucher_no}</p>
                        </div>
                        <div className="flex gap-3 justify-center pt-2">
                            <button
                                onClick={resetForm}
                                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
                            >
                                Create Another
                            </button>
                            <button
                                onClick={onClose}
                                className="px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-semibold hover:bg-emerald-600 transition-colors"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Voucher Type</label>
                            <select
                                value={type}
                                onChange={(e) => handleTypeChange(e.target.value)}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                            >
                                {VOUCHER_TYPES.map((t) => (
                                    <option key={t.value} value={t.value}>{t.label}</option>
                                ))}
                            </select>
                            <p className="text-[11px] text-slate-400 mt-1">{activeMeta?.hint}</p>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Date</label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                                    Debit Ledger <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={debitLedgerId}
                                    onChange={(e) => setDebitLedgerId(e.target.value)}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                                    required
                                >
                                    <option value="">Select ledger</option>
                                    {ledgers.map((l) => (
                                        <option key={l.id} value={l.id}>{l.name} ({l.type})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                                    Credit Ledger <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={creditLedgerId}
                                    onChange={(e) => setCreditLedgerId(e.target.value)}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                                    required
                                >
                                    <option value="">Select ledger</option>
                                    {ledgers.map((l) => (
                                        <option key={l.id} value={l.id}>{l.name} ({l.type})</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                                Amount (INR) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="0.00"
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Narration (Optional)</label>
                            <textarea
                                value={narration}
                                onChange={(e) => setNarration(e.target.value)}
                                rows={2}
                                placeholder="e.g., Office rent for June 2026"
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none resize-none"
                            />
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-semibold hover:bg-emerald-600 disabled:opacity-50 transition-colors"
                            >
                                <Save className="w-4 h-4" />
                                {saving ? 'Saving...' : 'Save Voucher'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}