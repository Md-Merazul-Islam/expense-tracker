import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Plus, Trash2, Edit2, Wallet,
  Utensils, Car, ShoppingBag,
  Film, Package, TrendingUp,
  X, Check, Globe, DollarSign,
  Home, Zap, HeartPulse, GraduationCap,
  PiggyBank, Coffee,
  Banknote,
  Coins
} from 'lucide-react';
import {
  PieChart, Pie, Cell,
  ResponsiveContainer, Tooltip as RechartsTooltip
} from 'recharts';
import './App.css';

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka' },
];

const CATEGORIES = [
  { id: 'food', name: 'Food & Drinks', icon: Coffee, color: '#FF6B6B' },
  { id: 'transport', name: 'Transport', icon: Car, color: '#4DABF7' },
  { id: 'shopping', name: 'Shopping', icon: ShoppingBag, color: '#BE4BDB' },
  { id: 'entertainment', name: 'Entertainment', icon: Film, color: '#FAB005' },
  { id: 'housing', name: 'Rent & Housing', icon: Home, color: '#FF922B' },
  { id: 'utilities', name: 'Utilities', icon: Zap, color: '#20C997' },
  { id: 'health', name: 'Health & Medical', icon: HeartPulse, color: '#FA5252' },
  { id: 'education', name: 'Education', icon: GraduationCap, color: '#748FFC' },
  { id: 'savings', name: 'Savings', icon: PiggyBank, color: '#51CF66' },
  { id: 'other', name: 'Other', icon: Package, color: '#868E96' },
];

function App() {
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('expenses');
    return saved ? JSON.parse(saved) : [];
  });

  const [initialBalance, setInitialBalance] = useState(() => {
    const saved = localStorage.getItem('initialBalance');
    return saved ? parseFloat(saved) : 5000;
  });

  const [currency, setCurrency] = useState(() => {
    const saved = localStorage.getItem('currency');
    return saved ? JSON.parse(saved) : CURRENCIES[0];
  });

  const [isEditingBalance, setIsEditingBalance] = useState(false);
  const [isChangingCurrency, setIsChangingCurrency] = useState(false);

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showSplash, setShowSplash] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: 'other',
    date: new Date().toISOString().split('T')[0]
  });

  const [userName, setUserName] = useState(() => {
    return localStorage.getItem('userName') || '';
  });
  const [userAvatar, setUserAvatar] = useState(() => {
    return localStorage.getItem('userAvatar') || '';
  });

  const [activeTab, setActiveTab] = useState('home'); // home, trending, wallet

  const [selectedMonth, setSelectedMonth] = useState(() => {
    return new Date().toISOString().slice(0, 7); // YYYY-MM
  });

  useEffect(() => {
    localStorage.setItem('userName', userName);
  }, [userName]);

  useEffect(() => {
    localStorage.setItem('userAvatar', userAvatar);
  }, [userAvatar]);

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('initialBalance', initialBalance.toString());
  }, [initialBalance]);

  useEffect(() => {
    localStorage.setItem('currency', JSON.stringify(currency));
  }, [currency]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter(exp => exp.date.startsWith(selectedMonth));
  }, [expenses, selectedMonth]);

  const totalSpending = useMemo(() => {
    return expenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
  }, [expenses]);

  const monthlySpending = useMemo(() => {
    return filteredExpenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
  }, [filteredExpenses]);

  const currentBalance = initialBalance - totalSpending;

  // Assuming initialBalance is total, and we want to see monthly performance
  // Let's define monthly savings as (Income - Monthly Spending)
  // Since we don't have monthly income, we can't show "savings" in a traditional way 
  // unless we treat balance as total pool.
  // But usually people want to see "Left this month".
  const monthlySavings = useMemo(() => {
    // If we had a monthly budget/income, it would be better.
    // For now, let's just show (InitialBalance/12 - monthlySpending) or similar?
    // Actually, let's just show the balance and the monthly total.
    return Math.max(0, (initialBalance / 12) - monthlySpending);
  }, [initialBalance, monthlySpending]);

  // const chartData = useMemo(() => {
  //   return CATEGORIES.map(cat => {
  //     const value = filteredExpenses
  //       .filter(exp => exp.category === cat.id)
  //       .reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
  //     return { name: cat.name, value, color: cat.color };
  //   }).filter(cat => cat.value > 0);
  // }, [filteredExpenses]);

  const chartData = useMemo(() => {
    const total = filteredExpenses.reduce(
      (sum, exp) => sum + parseFloat(exp.amount || 0),
      0
    );

    return CATEGORIES.map(cat => {
      const value = filteredExpenses
        .filter(exp => exp.category === cat.id)
        .reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);

      const percentage = total > 0 ? (value / total) * 100 : 0;

      return {
        name: cat.name,
        value,
        percentage,
        color: cat.color
      };
    }).filter(cat => cat.value > 0);
  }, [filteredExpenses]);

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percentage }) => {
    if (percentage < 5) return null;

    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.6;

    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="#fff"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={12}
        fontWeight="600"
      >
        {`${percentage.toFixed(0)}%`}
      </text>
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.amount) return;

    if (editingId) {
      setExpenses(expenses.map(exp =>
        exp.id === editingId ? { ...formData, id: editingId, amount: parseFloat(formData.amount) } : exp
      ));
      setEditingId(null);
    } else {
      setExpenses([...expenses, { ...formData, id: Date.now(), amount: parseFloat(formData.amount) }]);
    }

    setFormData({ title: '', amount: '', category: 'other', date: new Date().toISOString().split('T')[0] });
    setIsAdding(false);
  };

  const handleEdit = (expense) => {
    setFormData({
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      date: expense.date
    });
    setEditingId(expense.id);
    setIsAdding(true);
  };

  const deleteExpense = (id) => {
    setExpenses(expenses.filter(exp => exp.id !== id));
  };

  const cancelForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormData({ title: '', amount: '', category: 'other', date: new Date().toISOString().split('T')[0] });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'trending':
        return <TrendingView filteredExpenses={filteredExpenses} currency={currency} />;
      case 'wallet':
        return <WalletView
          initialBalance={initialBalance}
          setInitialBalance={setInitialBalance}
          currency={currency}
          totalSpending={totalSpending}
          currentBalance={currentBalance}
        />;
      default:
        return (
          <>
            <SummaryCard
              initialBalance={initialBalance}
              totalSpending={totalSpending}
              currency={currency}
              chartData={chartData}
              renderCustomLabel={renderCustomLabel}
              onEditBalance={() => setIsEditingBalance(true)}
              currentBalance={currentBalance}
            />
            <TransactionSection
              selectedMonth={selectedMonth}
              setSelectedMonth={setSelectedMonth}
              filteredExpenses={filteredExpenses}
              currency={currency}
              CATEGORIES={CATEGORIES}
              handleEdit={handleEdit}
            />
          </>
        );
    }
  };

  if (showSplash) {
    return (
      <div className="splash-screen">
        <div className="splash-content">
          <div className="splash-icon">
            <Wallet size={64} />
          </div>
          <h1 className="splash-title">EXPENSE TRACKER</h1>
          <div className="splash-loader"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <Header
        userName={userName}
        setUserName={setUserName}
        userAvatar={userAvatar}
        setUserAvatar={setUserAvatar}
        getGreeting={getGreeting}
        setIsChangingCurrency={setIsChangingCurrency}
      />

      {renderContent()}

      <div className="fab-container">
        <button className="fab-btn" onClick={() => setIsAdding(true)}>
          <Plus size={32} />
        </button>
      </div>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab}  setIsChangingCurrency={setIsChangingCurrency}/>

      {isAdding && (
        <AddExpenseModal
          editingId={editingId}
          formData={formData}
          setFormData={setFormData}
          handleSubmit={handleSubmit}
          cancelForm={cancelForm}
          currency={currency}
          CATEGORIES={CATEGORIES}
        />
      )}

      {isEditingBalance && (
        <div className="modal-overlay">
          <div className="card modal-card small">
            <h2 className="modal-title">Set Initial Balance</h2>
            <p className="modal-desc">
              Enter your starting account balance. We'll subtract your expenses from this.
            </p>
            <div className="form-group">
              <input
                type="number" className="input"
                value={initialBalance}
                onChange={(e) => setInitialBalance(parseFloat(e.target.value) || 0)}
              />
            </div>
            <button className="btn btn-primary full-width" onClick={() => setIsEditingBalance(false)}>
              Save Balance
            </button>
          </div>
        </div>
      )}

      {isChangingCurrency && (
        <CurrencyModal
          CURRENCIES={CURRENCIES}
          currency={currency}
          setCurrency={setCurrency}
          setIsChangingCurrency={setIsChangingCurrency}
        />
      )}
    </div>
  );
}

// Components
const Header = ({
  userName,
  setUserName,
  userAvatar,
  setUserAvatar,
  getGreeting,
  setIsChangingCurrency
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const fileInputRef = useRef(null);
  const displayUserName = userName || 'John Smith';
  const initials = displayUserName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      setUserAvatar(reader.result?.toString() || '');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="mobile-header">
      <div className="user-profile">
        <button
          type="button"
          className="avatar avatar-button"
          onClick={() => fileInputRef.current?.click()}
          title="Upload profile photo"
        >
          {userAvatar ? (
            <img src={userAvatar} alt={`${displayUserName} avatar`} className="avatar-image" />
          ) : (
            initials
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarUpload}
          style={{ display: 'none' }}
        />
        <div>
          <p className="welcome-text">{getGreeting()},</p>
          {isEditingName ? (
            <input
              autoFocus
              className="name-input-inline"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              onBlur={() => setIsEditingName(false)}
              onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
              placeholder="Your name"
            />
          ) : (<div className="user-name-row">
              <h2 className="user-name" onClick={() => setIsEditingName(true)}>{displayUserName}</h2>
            </div>
          )}
        </div>
      </div>
      <button className="currency-btn" onClick={() => setIsChangingCurrency(true)}>
        <Coins   size={20} />
      </button>
    </div>
  );
};

const SummaryCard = ({ initialBalance, totalSpending, currency, chartData, onEditBalance, currentBalance }) => (
  <div className="summary-card-top">
    <div className="stats-group">
      <div className="stat-box income">
        <div className="stat-indicator"></div>

        <div className="stat-content">
          <p className="stat-label">Income</p>

          <div className="stat-value-row">
            <h3 className="stat-value">
              {currency.symbol}{initialBalance.toLocaleString()}
            </h3>

            <button className="edit-btn" onClick={onEditBalance}>
              <Edit2 size={14} />
            </button>
          </div>
        </div>
      </div>
      <div className="stat-box spent">
        <div className="stat-indicator"></div>
        <div>
          <p className="stat-label">Spent</p>
          <h3 className="stat-value">{currency.symbol}{totalSpending.toLocaleString()}</h3>
        </div>
      </div>      
        {/* Savings */}

      <div className="stat-box spent">
            <div className="stat-indicator-savings"></div>
            <div>
              <p className="stat-label">Savings</p>
              <h3 className="stat-value">{currency.symbol}{currentBalance.toLocaleString()}</h3>
            </div>
          </div>

    </div>
    <div className="chart-side">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData.length > 0 ? chartData : [{ name: 'Empty', value: 1, percentage: 100, color: '#f3f4f6' }]}
            innerRadius="65%"
            outerRadius="90%"
            paddingAngle={5}
            dataKey="value"
            stroke="none"
            labelLine={false}
          // label={renderCustomLabel}
          >
            {chartData.length > 0 ? chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            )) : <Cell fill="#f3f4f6" />}
          </Pie>
          <RechartsTooltip
            formatter={(value, name, props) => [
              `${props.payload.percentage.toFixed(1)}% (${value})`,
              name
            ]}
          />

        </PieChart>
      </ResponsiveContainer>
    </div>
  </div>
);

const TransactionSection = ({ selectedMonth, setSelectedMonth, filteredExpenses, currency, CATEGORIES, handleEdit }) => (
  <>
    {/* <div className="section-header">
      <h2 className="section-title">Recent transactions</h2>
      <button className="see-all-btn">
        See All <Plus size={14} style={{ transform: 'rotate(45deg)' }} />
      </button>
    </div> */}

    <div className="transactions-container">
      <div className="month-selector-bar">
        <input
          type="month"
          className="month-picker-inline"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        />
      </div>

      <div className="expense-list-modern">
        {filteredExpenses.length === 0 ? (
          <div className="empty-state-modern">
            <p>No transactions this month</p>
          </div>
        ) : (
          filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date)).map(exp => {
            const category = CATEGORIES.find(c => c.id === exp.category) || CATEGORIES[4];
            const Icon = category.icon;
            return (
              <div key={exp.id} className="transaction-item-modern" onClick={() => handleEdit(exp)}>
                <div className={`icon-box category-${category.id}`}>
                  <Icon size={24} />
                </div>
                <div className="transaction-details">
                  <h3 className="transaction-title">{exp.title}</h3>
                  <p className="transaction-sub">{category.name}</p>
                </div>
                <div className="transaction-right">
                  <p className="transaction-amount">-{currency.symbol}{parseFloat(exp.amount).toFixed(0)}</p>
                  <p className="transaction-date">
                    {new Date(exp.date).toLocaleDateString(undefined, { month: 'short', day: '2-digit', year: 'numeric' })}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  </>
);

const TrendingView = ({ filteredExpenses, currency }) => {
  const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const catSpending = CATEGORIES.map(cat => {
    const value = filteredExpenses
      .filter(exp => exp.category === cat.id)
      .reduce((sum, exp) => sum + exp.amount, 0);
    const percentage = total > 0 ? (value / total) * 100 : 0;
    return { ...cat, value, percentage };
  }).filter(c => c.value > 0).sort((a, b) => b.value - a.value);

  return (
    <div className="view-container">
      <h2 className="view-title">Spending Analytics</h2>
      <div className="analytics-card">
        {catSpending.length > 0 ? catSpending.map(cat => (
          <div key={cat.id} className="analytics-item">
            <div className="analytics-header">
              <div className="analytics-label">
                <cat.icon size={18} />
                <span>{cat.name}</span>
              </div>
              <span className="analytics-val">{currency.symbol}{cat.value.toFixed(0)} ({cat.percentage.toFixed(0)}%)</span>
            </div>
            <div className="progress-bg">
              <div
                className="progress-fill-multi"
                style={{ width: `${cat.percentage}%`, background: cat.color }}
              ></div>
            </div>
          </div>
        )) : (
          <div className="empty-state-modern">
            <TrendingUp size={48} style={{ opacity: 0.1, marginBottom: '1rem' }} />
            <p>No data to analyze yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const WalletView = ({ initialBalance, setInitialBalance, currency, totalSpending, currentBalance }) => (
  <div className="view-container">
    <h2 className="view-title">My Wallet</h2>
    <div className="wallet-card-premium">
      <div className="wallet-main">
        <p className="wallet-label">Total Balance</p>
        <h2 className="wallet-balance">{currency.symbol}{currentBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h2>
      </div>
      <div className="wallet-footer">
        <p>Total Monthly Income: {currency.symbol}{initialBalance.toLocaleString()}</p>
      </div>
    </div>

    <div className="wallet-settings">
      <h3 className="settings-title">Balance Settings</h3>
      <div className="settings-card">
        <label>Update Monthly Income</label>
        <div className="input-group-modern">
          <span className="input-prefix">{currency.symbol}</span>
          <input
            type="number"
            className="input-modern"
            value={initialBalance}
            onChange={(e) => setInitialBalance(parseFloat(e.target.value) || 0)}
          />
        </div>
        <p className="settings-info">This will update your starting balance for all calculations.</p>
      </div>
    </div>
  </div>
);

const BottomNav = ({ activeTab, setActiveTab, setIsChangingCurrency }) => (
  <nav className="bottom-nav">
    <button
      className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
      onClick={() => setActiveTab('home')}
    >
      <Home size={24} />
    </button>
    <button
      className={`nav-item ${activeTab === 'trending' ? 'active' : ''}`}
      onClick={() => setActiveTab('trending')}
    >
      <TrendingUp size={24} />
    </button>
    <div className="nav-spacer"></div>
    <button
      className={`nav-item ${activeTab === 'wallet' ? 'active' : ''}`}
      onClick={() => setActiveTab('wallet')}
    >
      <Wallet size={24} />
    </button>
    <button className="nav-item">
      <Coins size={24}  onClick={() => setIsChangingCurrency(true)}/>
    </button>
  </nav>
);

const AddExpenseModal = ({ editingId, formData, setFormData, handleSubmit, cancelForm, currency, CATEGORIES }) => (
  <div className="modal-overlay">
    <div className="card modal-card">
      <button className="close-btn" onClick={cancelForm}>
        <X size={20} />
      </button>
      <h2 className="modal-title">{editingId ? 'Edit Expense' : 'Add New Expense'}</h2>
      <form onSubmit={handleSubmit} className="modal-form">
        <div className="form-group">
          <label>Title</label>
          <input
            autoFocus
            className="input"
            placeholder="What was this for?"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Amount ({currency.symbol})</label>
            <input
              type="number" step="0.01" className="input" placeholder="0.00"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Date</label>
            <input
              type="date" className="input"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
          </div>
        </div>
        <div className="form-group">
          <label>Category</label>
          <select
            className="input select-input"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          >
            {CATEGORIES.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={cancelForm}>Cancel</button>
          <button type="submit" className="btn btn-primary">
            {editingId ? <><Check size={20} /> Update</> : <><Plus size={20} /> Add Expense</>}
          </button>
        </div>
      </form>
    </div>
  </div>
);

const CurrencyModal = ({ CURRENCIES, currency, setCurrency, setIsChangingCurrency }) => {
  const getCurrencyColor = (code) => {
    const colors = {
      USD: '#3b82f6',
      EUR: '#8b5cf6',
      GBP: '#ec4899',
      JPY: '#f59e0b',
      BDT: '#10b981'
    };
    return colors[code] || '#64748b';
  };

  return (
    <div className="modal-overlay" onClick={() => setIsChangingCurrency(false)}>
      <div className="card modal-card currency-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header-simple">
          <h2 className="modal-title">Select Currency</h2>
          <p className="modal-subtitle">Choose your preferred currency for all transactions</p>
        </div>
        <div className="currency-list-premium">
          {CURRENCIES.map(curr => {
            const isActive = currency.code === curr.code;
            const color = getCurrencyColor(curr.code);
            return (
              <button
                key={curr.code}
                className={`curr-card ${isActive ? 'active' : ''}`}
                style={{ '--curr-color': color }}
                onClick={() => {
                  setCurrency(curr);
                  setIsChangingCurrency(false);
                }}
              >
                <div className="curr-icon-bg">
                  <span className="curr-sym">{curr.symbol}</span>
                </div>
                <div className="curr-text">
                  <span className="curr-name-full">{curr.name}</span>
                  <span className="curr-code-short">{curr.code}</span>
                </div>
                {isActive && <div className="active-dot"></div>}
              </button>
            );
          })}
        </div>
        <button className="btn btn-ghost full-width mt-1" onClick={() => setIsChangingCurrency(false)}>
          Close
        </button>
      </div>
    </div>
  );
};

export default App;
