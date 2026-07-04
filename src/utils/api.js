const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

// Simple helper to get selected company from local storage
export function getActiveCompanyId() {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('smarterp_company_id') || '';
  }
  return '';
}

export function setActiveCompanyId(id) {
  if (typeof window !== 'undefined') {
    if (id) {
      localStorage.setItem('smarterp_company_id', id);
    } else {
      localStorage.removeItem('smarterp_company_id');
    }
  }
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  // Set up default headers
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Inject active company header if present
  const companyId = getActiveCompanyId();
  if (companyId) {
    headers['x-company-id'] = companyId;
  }

  const config = {
    ...options,
    headers,
    credentials: 'include', // Needed for JWT HttpOnly cookie
  };

  const response = await fetch(url, config);

  if (response.status === 401) {
    // Session expired or unauthorized, redirect to login if not already on it
    if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
      // Clear company and trigger reload to prompt login
      setActiveCompanyId('');
    }
  }

  // Handle PDF or blob downloads
  if (headers['Accept'] === 'application/pdf' || options.isBlob) {
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(errText || 'Blob retrieval failed');
    }
    return response.blob();
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'API request failed');
  }

  return data;
}

export const api = {
  // Auth
  register: (name, email, password) => request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me', { method: 'GET' }),

  // Companies
  getCompanies: () => request('/companies', { method: 'GET' }),
  createCompany: (data) => request('/companies', { method: 'POST', body: JSON.stringify(data) }),
  updateCompany: (id, data) => request(`/companies/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCompany: (id) => request(`/companies/${id}`, { method: 'DELETE' }),

  // Ledgers
  getLedgers: (search = '', type = '') => {
    let query = '';
    if (search || type) {
      const q = new URLSearchParams();
      if (search) q.append('search', search);
      if (type) q.append('type', type);
      query = `?${q.toString()}`;
    }
    return request(`/ledgers${query}`, { method: 'GET' });
  },
  createLedger: (data) => request('/ledgers', { method: 'POST', body: JSON.stringify(data) }),
  updateLedger: (id, data) => request(`/ledgers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteLedger: (id) => request(`/ledgers/${id}`, { method: 'DELETE' }),

  // Stock Items
  getStockItems: (search = '') => {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return request(`/stock-items${query}`, { method: 'GET' });
  },
  createStockItem: (data) => request('/stock-items', { method: 'POST', body: JSON.stringify(data) }),
  updateStockItem: (id, data) => request(`/stock-items/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteStockItem: (id) => request(`/stock-items/${id}`, { method: 'DELETE' }),

  // Reference Lists
  getGroups: () => request('/groups', { method: 'GET' }),
  getStockGroups: () => request('/stock-groups', { method: 'GET' }),
  getUnits: () => request('/units', { method: 'GET' }),

  // Simple Vouchers (Contra, Payment, Receipt, Journal, Credit Note, Debit Note)
  getSimpleVouchers: (type = '') => {
    const query = type ? `?type=${encodeURIComponent(type)}` : '';
    return request(`/simple-vouchers${query}`, { method: 'GET' });
  },
  createSimpleVoucher: (data) => request('/simple-vouchers', { method: 'POST', body: JSON.stringify(data) }),
  deleteSimpleVoucher: (id) => request(`/simple-vouchers/${id}`, { method: 'DELETE' }),

  // Vouchers
  getVouchers: () => request('/vouchers', { method: 'GET' }),
  createVoucher: (data) => request('/vouchers', { method: 'POST', body: JSON.stringify(data) }),
  deleteVoucher: (id) => request(`/vouchers/${id}`, { method: 'DELETE' }),

  // Reports
  getTrialBalance: () => request('/reports/trial-balance', { method: 'GET' }),
  getStockSummary: () => request('/reports/stock-summary', { method: 'GET' }),
  getRegister: (type) => request(`/reports/register/${type}`, { method: 'GET' }),

  // PDF download
  downloadVoucherPdf: async (voucherId, voucherNo) => {
    const blob = await request(`/vouchers/${voucherId}/pdf`, {
      method: 'GET',
      isBlob: true,
      headers: {
        'Accept': 'application/pdf'
      }
    });

    // Create local object URL and trigger download
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${voucherNo}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  },

  // Print Invoice: opens PDF in a new tab and triggers the browser print dialog
  printVoucherPdf: async (voucherId) => {
    const blob = await request(`/vouchers/${voucherId}/pdf`, {
      method: 'GET',
      isBlob: true,
      headers: {
        'Accept': 'application/pdf'
      }
    });

    const url = window.URL.createObjectURL(blob);
    const printWindow = window.open(url, '_blank');
    if (printWindow) {
      printWindow.onload = () => {
        printWindow.focus();
        printWindow.print();
      };
    }
    // Revoke later to give the new tab time to load the PDF
    setTimeout(() => window.URL.revokeObjectURL(url), 60000);
  }
};
