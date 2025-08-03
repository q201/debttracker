import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, DollarSign, Users, TrendingDown, Eye, CreditCard, UserPlus } from 'lucide-react';
import { login, register, fetchDebts, createDebt, updateDebt, deleteDebt, fetchDashboardStats, fetchPayments, createPayment } from './api';

const DebtTracker = () => {
  const [debts, setDebts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingDebt, setEditingDebt] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    debtAmount: '',
    category: 'Friend',
    interestRate: '',
    amountPaid: ''
  });
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(!!token);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showRegister, setShowRegister] = useState(false);
  const [registerData, setRegisterData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    full_name: ''
  });
  const [dashboardStats, setDashboardStats] = useState(null);
  const [selectedDebt, setSelectedDebt] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentData, setPaymentData] = useState({
    amount: '',
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: 'Cash',
    notes: ''
  });

  useEffect(() => {
    if (isLoggedIn) {
      loadDebts();
      loadDashboardStats();
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (isLoggedIn) {
      loadDebts();
    }
  }, [searchTerm, filterStatus, filterCategory]);

  const loadDebts = async () => {
    setLoading(true);
    setError('');
    try {
      const filters = {};
      if (filterStatus !== 'all') filters.status = filterStatus;
      if (filterCategory !== 'all') filters.category = filterCategory;
      if (searchTerm) filters.search = searchTerm;
      const data = await fetchDebts(token, filters);
      if (data.debts) {
        setDebts(data.debts);
      } else {
        setError(data.error || 'Failed to load debts');
      }
    } catch (err) {
      setError('Error loading debts: ' + err.message);
    }
    setLoading(false);
  };

  const loadDashboardStats = async () => {
    try {
      const data = await fetchDashboardStats(token);
      if (data) {
        setDashboardStats(data);
      }
    } catch (err) {
      console.error('Error loading dashboard stats:', err);
    }
  };

  const handleLogin = async () => {
    if (!username || !password) {
      setError('Please enter both username and password');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await login({ username, password });
      if (data.token) {
        setToken(data.token);
        localStorage.setItem('token', data.token);
        setIsLoggedIn(true);
        setUsername('');
        setPassword('');
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Login error: ' + err.message);
    }
    setLoading(false);
  };

  const handleRegister = async () => {
    if (!registerData.username || !registerData.email || !registerData.password || !registerData.confirmPassword) {
      setError('Please fill in all required fields');
      return;
    }
    if (registerData.password !== registerData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (registerData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    
    setError('');
    setLoading(true);
    try {
      const data = await register({
        username: registerData.username,
        email: registerData.email,
        password: registerData.password,
        full_name: registerData.full_name
      });
      if (data.user) {
        setError('');
        setShowRegister(false);
        setRegisterData({
          username: '',
          email: '',
          password: '',
          confirmPassword: '',
          full_name: ''
        });
        // Show success message
        alert('Registration successful! Please login with your credentials.');
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (err) {
      setError('Registration error: ' + err.message);
    }
    setLoading(false);
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setDebts([]);
    setDashboardStats(null);
    setSelectedDebt(null);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.debtAmount) {
      setError('Please fill in all required fields');
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (editingDebt) {
        const data = await updateDebt(token, editingDebt.id, {
          name: formData.name,
          debt_amount: parseFloat(formData.debtAmount),
          category: formData.category,
          interest_rate: parseFloat(formData.interestRate || 0),
          amount_paid: parseFloat(formData.amountPaid || 0),
          status: editingDebt.status,
          date_created: editingDebt.date_created
        });
        if (data.debt) {
          setDebts(debts.map(d => d.id === editingDebt.id ? data.debt : d));
          setError('');
        } else {
          setError(data.error || 'Failed to update debt');
        }
      } else {
        const data = await createDebt(token, {
          name: formData.name,
          debt_amount: parseFloat(formData.debtAmount),
          category: formData.category,
          interest_rate: parseFloat(formData.interestRate || 0),
          amount_paid: parseFloat(formData.amountPaid || 0),
          status: 'active',
          date_created: new Date().toISOString().split('T')[0]
        });
        if (data.debt) {
          setDebts([...debts, data.debt]);
          setError('');
        } else {
          setError(data.error || 'Failed to add debt');
        }
      }
      resetForm();
      loadDashboardStats();
    } catch (err) {
      setError('Error saving debt: ' + err.message);
    }
    setLoading(false);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      debtAmount: '',
      category: 'Friend',
      interestRate: '',
      amountPaid: ''
    });
    setShowAddForm(false);
    setEditingDebt(null);
  };

  const handleEdit = (debt) => {
    setFormData({
      name: debt.name,
      debtAmount: debt.debt_amount.toString(),
      category: debt.category,
      interestRate: debt.interest_rate ? debt.interest_rate.toString() : '',
      amountPaid: debt.amount_paid ? debt.amount_paid.toString() : ''
    });
    setEditingDebt(debt);
    setShowAddForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this debt record?')) {
      setLoading(true);
      setError('');
      try {
        const data = await deleteDebt(token, id);
        if (data.message) {
          setDebts(debts.filter(debt => debt.id !== id));
          setError('');
        } else {
          setError(data.error || 'Failed to delete debt');
        }
        loadDashboardStats();
      } catch (err) {
        setError('Error deleting debt: ' + err.message);
      }
      setLoading(false);
    }
  };

  const handleAddPayment = async () => {
    if (!paymentData.amount) {
      setError('Please enter payment amount');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await createPayment(token, selectedDebt.id, paymentData);
      if (data.payment) {
        setShowPaymentModal(false);
        setPaymentData({
          amount: '',
          payment_date: new Date().toISOString().split('T')[0],
          payment_method: 'Cash',
          notes: ''
        });
        loadDebts();
        loadDashboardStats();
        setError('');
      } else {
        setError(data.error || 'Failed to add payment');
      }
    } catch (err) {
      setError('Error adding payment: ' + err.message);
    }
    setLoading(false);
  };

  const getStatusColor = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'paid': return 'text-blue-600 bg-blue-100';
      case 'overdue': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  // Filter debts based on search and filters
  const filteredDebts = debts.filter(debt => {
    const matchesSearch = !searchTerm || 
      debt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      debt.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || debt.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || debt.category === filterCategory;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="bg-white p-8 rounded-lg shadow-lg w-96">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-center flex-1">
              {showRegister ? 'Create Account' : 'Login to Debt Tracker'}
            </h2>
            <button
              onClick={() => {
                setShowRegister(!showRegister);
                setError('');
                setRegisterData({
                  username: '',
                  email: '',
                  password: '',
                  confirmPassword: '',
                  full_name: ''
                });
              }}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              {showRegister ? 'Login' : 'Register'}
            </button>
          </div>
          
          {error && <p className="text-red-600 mb-4">{error}</p>}
          
          {showRegister ? (
            // Registration Form
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Full Name"
                value={registerData.full_name}
                onChange={e => setRegisterData({...registerData, full_name: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                disabled={loading}
              />
              <input
                type="text"
                placeholder="Username *"
                value={registerData.username}
                onChange={e => setRegisterData({...registerData, username: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                disabled={loading}
              />
              <input
                type="email"
                placeholder="Email *"
                value={registerData.email}
                onChange={e => setRegisterData({...registerData, email: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                disabled={loading}
              />
              <input
                type="password"
                placeholder="Password *"
                value={registerData.password}
                onChange={e => setRegisterData({...registerData, password: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                disabled={loading}
              />
              <input
                type="password"
                placeholder="Confirm Password *"
                value={registerData.confirmPassword}
                onChange={e => setRegisterData({...registerData, confirmPassword: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                disabled={loading}
              />
              <button
                onClick={handleRegister}
                disabled={loading}
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:bg-green-400 transition-colors flex items-center justify-center gap-2"
              >
                <UserPlus className="h-4 w-4" />
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </div>
          ) : (
            // Login Form
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                disabled={loading}
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                disabled={loading}
              />
              <button
                onClick={handleLogin}
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Debt Tracker</h1>
            <p className="text-gray-600">Manage and monitor all debt records efficiently</p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
          >
            Logout
          </button>
        </div>

        {/* Statistics Cards */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-wrap justify-between items-center gap-8">
            <div className="flex items-center gap-4 min-w-0">
              <div className="bg-blue-100 p-3 rounded-full">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Debts</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardStats ? dashboardStats.totalDebts : debts.length}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 min-w-0">
              <div className="bg-red-100 p-3 rounded-full">
                <DollarSign className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Amount</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(dashboardStats ? dashboardStats.totalAmount : debts.reduce((sum, d) => sum + parseFloat(d.debt_amount || 0), 0))}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 min-w-0">
              <div className="bg-green-100 p-3 rounded-full">
                <TrendingDown className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Amount Paid</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(dashboardStats ? dashboardStats.totalPaid : debts.reduce((sum, d) => sum + parseFloat(d.amount_paid || 0), 0))}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 min-w-0">
              <div className="bg-orange-100 p-3 rounded-full">
                <DollarSign className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Remaining</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(dashboardStats ? dashboardStats.totalRemaining : debts.reduce((sum, d) => sum + (parseFloat(d.debt_amount || 0) - parseFloat(d.amount_paid || 0)), 0))}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col md:flex-row gap-4 flex-1 w-full lg:w-auto">
              <div className="relative flex-1 lg:flex-none">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search by name or category..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full lg:w-80"
                />
              </div>

              <div className="flex gap-3">
                <div className="flex flex-col">
                  <label className="text-xs font-medium text-gray-600 mb-1">Filter by Status</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white min-w-32"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>

                <div className="flex flex-col">
                  <label className="text-xs font-medium text-gray-600 mb-1">Filter by Category</label>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white min-w-36"
                  >
                    <option value="all">All Categories</option>
                    <option value="Friend">Friend</option>
                    <option value="Family">Family</option>
                    <option value="Business">Business</option>
                    <option value="Bank">Bank</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowAddForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              Add New Debt
            </button>
          </div>

          {/* Active Filters Display */}
          {(filterStatus !== 'all' || filterCategory !== 'all' || searchTerm) && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-sm font-medium text-gray-600">Active Filters:</span>
                {searchTerm && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                    Search: "{searchTerm}"
                    <button
                      onClick={() => setSearchTerm('')}
                      className="ml-2 hover:text-blue-600"
                    >
                      ×
                    </button>
                  </span>
                )}
                {filterStatus !== 'all' && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                    Status: {filterStatus.charAt(0).toUpperCase() + filterStatus.slice(1)}
                    <button
                      onClick={() => setFilterStatus('all')}
                      className="ml-2 hover:text-green-600"
                    >
                      ×
                    </button>
                  </span>
                )}
                {filterCategory !== 'all' && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-800">
                    Category: {filterCategory}
                    <button
                      onClick={() => setFilterCategory('all')}
                      className="ml-2 hover:text-purple-600"
                    >
                      ×
                    </button>
                  </span>
                )}
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setFilterStatus('all');
                    setFilterCategory('all');
                  }}
                  className="text-sm text-gray-500 hover:text-gray-700 underline"
                >
                  Clear All
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h3 className="text-xl font-semibold mb-4">
              {editingDebt ? 'Edit Debt Record' : 'Add New Debt Record'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Debt Amount *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.debtAmount}
                  onChange={(e) => setFormData({...formData, debtAmount: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount Paid</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.amountPaid}
                  onChange={(e) => setFormData({...formData, amountPaid: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="Friend">Friend</option>
                  <option value="Family">Family</option>
                  <option value="Business">Business</option>
                  <option value="Bank">Bank</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Interest Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.interestRate}
                  onChange={(e) => setFormData({...formData, interestRate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="md:col-span-2 lg:col-span-3 flex gap-4">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  {loading ? 'Saving...' : (editingDebt ? 'Update Debt' : 'Add Debt')}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={loading}
                  className="bg-gray-300 hover:bg-gray-400 disabled:bg-gray-200 text-gray-700 px-6 py-2 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-600">Loading...</span>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Data Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Debt Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount Paid</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Remaining</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredDebts.map((debt, index) => (
                  <tr key={debt.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900"> {index + 1}. {debt.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(parseFloat(debt.debt_amount || 0))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(parseFloat(debt.amount_paid || 0))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(parseFloat(debt.debt_amount || 0) - parseFloat(debt.amount_paid || 0))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {debt.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(debt.status)}`}>
                        {debt.status.charAt(0).toUpperCase() + debt.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedDebt(debt);
                            setShowPaymentModal(true);
                          }}
                          className="text-green-600 hover:text-green-900"
                          title="Add Payment"
                        >
                          <CreditCard className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(debt)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(debt.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredDebts.length === 0 && !loading && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No debt records found</p>
              <p className="text-gray-400">Try adjusting your search or filters</p>
            </div>
          )}
        </div>

        {/* Payment Modal */}
        {showPaymentModal && selectedDebt && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Add Payment for {selectedDebt.name}</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={paymentData.amount}
                    onChange={(e) => setPaymentData({...paymentData, amount: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Date</label>
                  <input
                    type="date"
                    value={paymentData.payment_date}
                    onChange={(e) => setPaymentData({...paymentData, payment_date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                  <select
                    value={paymentData.payment_method}
                    onChange={(e) => setPaymentData({...paymentData, payment_method: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="UPI">UPI</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                  <textarea
                    value={paymentData.notes}
                    onChange={(e) => setPaymentData({...paymentData, notes: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows="3"
                  />
                </div>
              </div>
              <div className="flex gap-4 mt-6">
                <button
                  onClick={handleAddPayment}
                  disabled={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-2 rounded-lg transition-colors"
                >
                  {loading ? 'Adding...' : 'Add Payment'}
                </button>
                <button
                  onClick={() => {
                    setShowPaymentModal(false);
                    setSelectedDebt(null);
                    setPaymentData({
                      amount: '',
                      payment_date: new Date().toISOString().split('T')[0],
                      payment_method: 'Cash',
                      notes: ''
                    });
                  }}
                  disabled={loading}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 disabled:bg-gray-200 text-gray-700 py-2 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DebtTracker;
