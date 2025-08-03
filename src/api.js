const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

export async function register(userData) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  return response.json();
}

export async function login(credentials) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });
  return response.json();
}

export async function fetchDebts(token, filters = {}) {
  const params = new URLSearchParams(filters);
  const response = await fetch(`${API_BASE_URL}/debts?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}

export async function createDebt(token, debtData) {
  const response = await fetch(`${API_BASE_URL}/debts`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(debtData),
  });
  return response.json();
}

export async function updateDebt(token, id, debtData) {
  const response = await fetch(`${API_BASE_URL}/debts/${id}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(debtData),
  });
  return response.json();
}

export async function deleteDebt(token, id) {
  const response = await fetch(`${API_BASE_URL}/debts/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}

// Payment API functions
export async function fetchPayments(token, debtId) {
  const response = await fetch(`${API_BASE_URL}/debts/${debtId}/payments`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}

export async function createPayment(token, debtId, paymentData) {
  const response = await fetch(`${API_BASE_URL}/debts/${debtId}/payments`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(paymentData),
  });
  return response.json();
}

// Analytics API functions
export async function fetchDashboardStats(token) {
  const response = await fetch(`${API_BASE_URL}/analytics/dashboard`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}

export async function fetchReports(token) {
  const response = await fetch(`${API_BASE_URL}/analytics/reports`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}
