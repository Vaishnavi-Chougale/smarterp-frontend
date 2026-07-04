'use client';
import { useState, useEffect } from 'react';
import { api, getActiveCompanyId, setActiveCompanyId } from '../utils/api';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

// Component Imports
import LoginRegister from '../components/LoginRegister';
import CompanySelect from '../components/CompanySelect';
import TallySidebar from '../components/TallySidebar';
import LedgerMaster from '../components/LedgerMaster';
import StockItemMaster from '../components/StockItemMaster';
import SalesVoucherForm from '../components/SalesVoucherForm';
import PurchaseVoucherForm from '../components/PurchaseVoucherForm';
import VoucherList from '../components/VoucherList';
import SimpleVoucherForm from '../components/SimpleVoucherForm';
import ReportsView from '../components/ReportsView';

// Lucide Icons
import { AlertCircle, CheckCircle, Info, Keyboard } from 'lucide-react';

export default function Home() {
  const [user, setUser] = useState(null);
  const [activeCompany, setActiveCompany] = useState(null);
  const [activeTab, setActiveTab] = useState('vouchers-list');
  const [loading, setLoading] = useState(true);

  // Keyboard shortcut triggers
  const [ledgerTriggerCreate, setLedgerTriggerCreate] = useState(false);
  const [stockTriggerCreate, setStockTriggerCreate] = useState(false);
  const [showSalesModal, setShowSalesModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [simpleVoucherType, setSimpleVoucherType] = useState(null); // 'PAYMENT' | 'RECEIPT' | 'CONTRA' | 'JOURNAL' | 'CREDIT_NOTE' | 'DEBIT_NOTE' | null

  // Toast Notification State
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Auto-dismiss toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Auth & Company check on startup
  useEffect(() => {
    const initApp = async () => {
      try {
        const uRes = await api.me();
        setUser(uRes.user);

        // Check if there is an active company in local storage
        const savedCoId = getActiveCompanyId();
        if (savedCoId) {
          const companies = await api.getCompanies();
          const matches = companies.find(c => String(c.id) === String(savedCoId));
          if (matches) {
            setActiveCompany(matches);
          } else {
            setActiveCompanyId('');
          }
        }
      } catch (err) {
        console.log('User not authenticated on load:', err.message);
      } finally {
        setLoading(false);
      }
    };
    initApp();
  }, []);

  // Hotkey handlers list
  const hotkeyHandlers = {
    onF1: () => {
      if (user) {
        setActiveCompany(null);
        setActiveCompanyId('');
        showToast('Returned to Company Selection', 'info');
      }
    },
    onF8: () => {
      if (activeCompany) {
        setShowSalesModal(true);
        setShowPurchaseModal(false);
        showToast('Sales Voucher billing active', 'info');
      }
    },
    onF9: () => {
      if (activeCompany) {
        setShowPurchaseModal(true);
        setShowSalesModal(false);
        showToast('Purchase Voucher entry active', 'info');
      }
    },
    onF6: () => {
      if (activeCompany) {
        setSimpleVoucherType('RECEIPT');
        showToast('Receipt Voucher entry active', 'info');
      }
    },
    onF7: () => {
      if (activeCompany) {
        setSimpleVoucherType('JOURNAL');
        showToast('Journal Voucher entry active', 'info');
      }
    },
    onAltL: () => {
      if (activeCompany) {
        setActiveTab('ledgers');
        setLedgerTriggerCreate(true);
      }
    },
    onAltS: () => {
      if (activeCompany) {
        setActiveTab('stock');
        setStockTriggerCreate(true);
      }
    },
    onAltR: () => {
      if (activeCompany) {
        setActiveTab('reports');
        showToast('Reports panel active', 'info');
      }
    },
    onEscape: () => {
      setShowSalesModal(false);
      setShowPurchaseModal(false);
      setSimpleVoucherType(null);
    }
  };

  // Register keyboard listener
  useKeyboardShortcuts(hotkeyHandlers);

  const handleLogout = async () => {
    try {
      await api.logout();
      setUser(null);
      setActiveCompany(null);
      setActiveCompanyId('');
      showToast('Logged out successfully', 'success');
    } catch (err) {
      showToast(err.message || 'Logout failed', 'error');
    }
  };

  const handleCompanySelected = (co) => {
    setActiveCompany(co);
    setActiveTab('vouchers-list');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19] text-white flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
        <h2 className="text-lg font-bold tracking-wide">Loading SmartERP Environment...</h2>
      </div>
    );
  }

  // Shared toast markup, rendered on every screen (auth, company select, main gateway)
  const ToastUI = toast && (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4.5 py-3 rounded-xl shadow-2xl animate-slideIn select-none max-w-sm border border-white/10 text-white bg-slate-950/90 backdrop-blur-md">
      {toast.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-400" />}
      {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-400" />}
      {toast.type === 'info' && <Info className="w-5 h-5 text-blue-400" />}
      <div className="text-xs font-semibold tracking-wide pr-1">{toast.message}</div>
    </div>
  );

  // Step 1: Authentication Screen
  if (!user) {
    return (
      <>
        <LoginRegister onAuthSuccess={setUser} showToast={showToast} />
        {ToastUI}
      </>
    );
  }

  // Step 2: Company Selection Screen
  if (!activeCompany) {
    return (
      <>
        <CompanySelect onCompanySelected={handleCompanySelected} showToast={showToast} />
        {ToastUI}
      </>
    );
  }

  // Step 3: Main ERP Gateway
  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 text-slate-800">

      {/* Sidebar Layout */}
      <TallySidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        company={activeCompany}
        onLogout={handleLogout}
        onSelectCompany={() => {
          setActiveCompany(null);
          setActiveCompanyId('');
        }}
        onOpenSimpleVoucher={(type) => setSimpleVoucherType(type)}
        onOpenSales={() => { setShowSalesModal(true); setShowPurchaseModal(false); }}
        onOpenPurchase={() => { setShowPurchaseModal(true); setShowSalesModal(false); }}
      />

      {/* Main Screen Panels */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {activeTab === 'ledgers' && (
          <LedgerMaster
            triggerCreate={ledgerTriggerCreate}
            clearTriggerCreate={() => setLedgerTriggerCreate(false)}
            showToast={showToast}
          />
        )}
        {activeTab === 'stock' && (
          <StockItemMaster
            triggerCreate={stockTriggerCreate}
            clearTriggerCreate={() => setStockTriggerCreate(false)}
            showToast={showToast}
          />
        )}
        {activeTab === 'vouchers-list' && (
          <VoucherList showToast={showToast} />
        )}
        {activeTab === 'reports' && (
          <ReportsView showToast={showToast} />
        )}

        {/* Floating Shortcuts Bar Helper */}
        <footer className="absolute bottom-4 left-4 right-4 bg-slate-900/90 text-slate-300 px-4 py-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs backdrop-blur-sm pointer-events-none select-none z-30">
          <div className="flex items-center gap-1">
            <Keyboard className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-white uppercase tracking-wider text-[10px]">Active Hotkeys:</span>
          </div>
          <div className="flex gap-4">
            <span><kbd className="tally-hotkey">F1</kbd> Select Company</span>
            <span><kbd className="tally-hotkey">F8</kbd> Sales Bill</span>
            <span><kbd className="tally-hotkey">F9</kbd> Purchase Log</span>
            <span><kbd className="tally-hotkey">ALT+L</kbd> New Ledger</span>
            <span><kbd className="tally-hotkey">ALT+S</kbd> New Stock</span>
            <span><kbd className="tally-hotkey">ESC</kbd> Close Overlay</span>
          </div>
        </footer>
      </main>

      {/* VOUCHER OVERLAYS */}
      {showSalesModal && (
        <SalesVoucherForm
          company={activeCompany}
          onClose={() => setShowSalesModal(false)}
          showToast={showToast}
        />
      )}

      {showPurchaseModal && (
        <PurchaseVoucherForm
          company={activeCompany}
          onClose={() => setShowPurchaseModal(false)}
          showToast={showToast}
        />
      )}

      {simpleVoucherType && (
        <SimpleVoucherForm
          initialType={simpleVoucherType}
          onClose={() => setSimpleVoucherType(null)}
          showToast={showToast}
        />
      )}

      {/* CUSTOM MICRO-TOAST SYSTEM */}
      {ToastUI}
    </div>
  );
}