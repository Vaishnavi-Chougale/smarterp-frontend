'use client';
import { useState, useEffect } from 'react';
import { api, setActiveCompanyId } from '../utils/api';
import { Plus, Edit2, Trash2, Building, Calendar, MapPin, Key } from 'lucide-react';

const INDIAN_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
  'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
  'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim',
  'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
];

export default function CompanySelect({ onCompanySelected, showToast }) {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  // Form modal controls
  const [showModal, setShowModal] = useState(false);
  const [editCompany, setEditCompany] = useState(null);
  
  // Form fields
  const [name, setName] = useState('');
  const [gstin, setGstin] = useState('');
  const [state, setState] = useState('Delhi');
  const [financialYearStart, setFinancialYearStart] = useState('2026-04-01');
  const [submitting, setSubmitting] = useState(false);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const data = await api.getCompanies();
      setCompanies(data);
      if (data.length > 0) setSelectedIndex(0);
    } catch (err) {
      showToast(err.message || 'Failed to fetch companies', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  // Handle keyboard navigation for selecting companies
  useEffect(() => {
    if (showModal || companies.length === 0) return;

    const handleKeys = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % companies.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + companies.length) % companies.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        // Select active company
        handleSelect(companies[selectedIndex]);
      }
    };

    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [companies, selectedIndex, showModal]);

  const handleSelect = (company) => {
    setActiveCompanyId(String(company.id));
    onCompanySelected(company);
    showToast(`Loaded Company: ${company.name}`, 'success');
  };

  const openCreateModal = () => {
    if (companies.length >= 5) {
      showToast('Maximum limit of 5 companies reached.', 'error');
      return;
    }
    setEditCompany(null);
    setName('');
    setGstin('');
    setState('Delhi');
    setFinancialYearStart('2026-04-01');
    setShowModal(true);
  };

  const openEditModal = (company, e) => {
    e.stopPropagation();
    setEditCompany(company);
    setName(company.name);
    setGstin(company.gstin || '');
    setState(company.state);
    setFinancialYearStart(company.financial_year_start ? company.financial_year_start.substring(0, 10) : '2026-04-01');
    setShowModal(true);
  };

  const handleDelete = async (company, e) => {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to delete ${company.name}? This will remove all associated ledgers, stocks, and vouchers.`)) return;

    try {
      await api.deleteCompany(company.id);
      showToast('Company deleted successfully', 'success');
      fetchCompanies();
    } catch (err) {
      showToast(err.message || 'Failed to delete company', 'error');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!name || !state || !financialYearStart) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = { name, gstin, state, financial_year_start: financialYearStart };
      if (editCompany) {
        await api.updateCompany(editCompany.id, payload);
        showToast('Company updated successfully', 'success');
      } else {
        await api.createCompany(payload);
        showToast('Company created successfully', 'success');
      }
      setShowModal(false);
      fetchCompanies();
    } catch (err) {
      showToast(err.message || 'Operation failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white p-8 relative overflow-hidden flex flex-col items-center justify-center">
      {/* Background blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl" />

      <div className="max-w-3xl w-full relative z-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Select Company</h1>
            <p className="text-slate-400 text-sm mt-1">
              Select a company to open the gateway, or create a new one. Use <kbd className="tally-hotkey">↑</kbd> <kbd className="tally-hotkey">↓</kbd> and <kbd className="tally-hotkey">Enter</kbd> to select.
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-all shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-4.5 h-4.5" />
            Create Company
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20 bg-[#161b26] border border-slate-800 rounded-2xl">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400 text-sm">Loading company catalog...</p>
          </div>
        ) : companies.length === 0 ? (
          <div className="text-center py-20 bg-[#161b26] border border-slate-800 rounded-2xl flex flex-col items-center justify-center">
            <Building className="w-16 h-16 text-slate-600 mb-4" />
            <h3 className="text-lg font-bold text-slate-300">No Companies Found</h3>
            <p className="text-slate-500 text-sm mt-1 max-w-md">
              You haven't added any companies to this operator profile yet. Please create your first company to begin billing.
            </p>
            <button
              onClick={openCreateModal}
              className="mt-6 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-all shadow-md shadow-emerald-500/10"
            >
              Add First Company
            </button>
          </div>
        ) : (
          <div className="bg-[#161b26] border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
            <div className="divide-y divide-slate-800/80">
              {companies.map((co, index) => {
                const isActive = index === selectedIndex;
                return (
                  <div
                    key={co.id}
                    onClick={() => handleSelect(co)}
                    className={`flex items-center justify-between p-5 cursor-pointer transition-all ${
                      isActive ? 'bg-[#1a2333] border-l-4 border-emerald-500' : 'hover:bg-slate-800/40 border-l-4 border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl ${isActive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                        <Building className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h4 className="font-bold text-white text-lg">{co.name}</h4>
                          {isActive && (
                            <span className="text-[10px] uppercase font-bold tracking-widest bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">
                              Active Selection
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-400 mt-1">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" /> {co.state}
                          </span>
                          {co.gstin && (
                            <span className="flex items-center gap-1">
                              <Key className="w-3.5 h-3.5" /> GSTIN: {co.gstin}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" /> FY: {new Date(co.financial_year_start).getFullYear()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => openEditModal(co, e)}
                        className="p-2 text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-700/80 rounded-lg transition-colors"
                        title="Edit Company"
                      >
                        <Edit2 className="w-4.5 h-4.5" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(co, e)}
                        className="p-2 text-slate-400 hover:text-red-400 bg-slate-800/60 hover:bg-red-950/40 rounded-lg transition-colors"
                        title="Delete Company"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="bg-slate-900/60 p-4 border-t border-slate-800 text-center text-xs text-slate-500">
              Company Capacity: {companies.length} of 5.
            </div>
          </div>
        )}
      </div>

      {/* CREATE/EDIT COMPANY DIALOG */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-[#161b26] border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-[#1a1f2e]">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Building className="w-5.5 h-5.5 text-emerald-400" />
                {editCompany ? 'Alter Company Details' : 'Create New Company'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white font-semibold text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Innovexis Tech Solutions Private Limited"
                  className="w-full px-4 py-2.5 bg-[#0d111a] border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    GSTIN (Optional)
                  </label>
                  <input
                    type="text"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    placeholder="e.g., 07AAAAA1111A1Z1"
                    maxLength={15}
                    className="w-full px-4 py-2.5 bg-[#0d111a] border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    State <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#0d111a] border border-slate-800 rounded-xl text-white focus:outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                  Financial Year Begin Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={financialYearStart}
                  onChange={(e) => setFinancialYearStart(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#0d111a] border border-slate-800 rounded-xl text-white focus:outline-none"
                  required
                />
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-all shadow-md shadow-emerald-500/10 disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editCompany ? 'Alter (Save)' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
