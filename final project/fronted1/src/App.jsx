import { useState, useEffect, useCallback } from "react";
import { useAuth } from "./context/AuthContext";
import { api } from "./services/api";
import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import Navbar from "./components/Navbar";
import AnalyticsCards from "./components/AnalyticsCards";
import ExpenseForm from "./components/ExpenseForm";
import ExpenseList from "./components/ExpenseList";
import Filter from "./components/Filter";
import BudgetTracker from "./components/BudgetTracker";
import SpendingRing from "./components/SpendingRing";
import QuickActions from "./components/QuickActions";
import FinancialTips from "./components/FinancialTips";
import RecentActivity from "./components/RecentActivity";
import MonthlyOverview from "./components/MonthlyOverview";
import ToastContainer from "./components/ToastContainer";
import IncomeModal from "./components/IncomeModal";
import "./App.css";

function App() {
  const { currentUser, logout } = useAuth();

  /* If not logged in, show the login page */
  if (!currentUser) return <LoginPage />;

  /* If admin, show admin dashboard */
  if (currentUser.role === 'admin') return <AdminDashboard />;

  /* Otherwise, render normal user dashboard */
  return <UserDashboard currentUser={currentUser} logout={logout} />;
}

/* ============================================================
   USER DASHBOARD (extracted from original App)
   ============================================================ */
function UserDashboard({ currentUser, logout }) {
  /* ---- STATE ---- */
  const incKey = `expnic_income_${currentUser.id}`;
  const budgetsKey = `expnic_budgets_${currentUser.id}`;

  const [expenses, setExpenses] = useState([]);

  const [income, setIncome] = useState(() => {
    const saved = localStorage.getItem(incKey);
    return saved ? JSON.parse(saved) : 50000;
  });

  const [budgets, setBudgets] = useState(() => {
    const saved = localStorage.getItem(budgetsKey);
    return saved ? JSON.parse(saved) : [
      { category: 'food', label: 'Food & Dining', emoji: '🍔', limit: 8000 },
      { category: 'transport', label: 'Transport', emoji: '🚗', limit: 3000 },
      { category: 'shopping', label: 'Shopping', emoji: '🛍️', limit: 5000 },
      { category: 'bills', label: 'Bills & Utilities', emoji: '📄', limit: 6000 },
      { category: 'entertainment', label: 'Entertainment', emoji: '🎬', limit: 4000 },
      { category: 'health', label: 'Health', emoji: '🏥', limit: 2000 },
      { category: 'other', label: 'Other', emoji: '📦', limit: 5000 }
    ];
  });

  const [logs, setLogs] = useState([]);

  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem("expnic_theme");
    return saved === "dark";
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [toasts, setToasts] = useState([]);

  /* ---- PERSIST ---- */
  useEffect(() => {
    localStorage.setItem(incKey, JSON.stringify(income));
  }, [income, incKey]);

  useEffect(() => {
    localStorage.setItem(budgetsKey, JSON.stringify(budgets));
  }, [budgets, budgetsKey]);

  useEffect(() => {
    document.body.className = dark ? "dark" : "light";
    localStorage.setItem("expnic_theme", dark ? "dark" : "light");
  }, [dark]);

  /* ---- TOAST HELPERS ---- */
  const addToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const fetchLogs = useCallback(async () => {
    try {
      const data = await api.logs.list();
      setLogs(data || []);
    } catch (err) {
      console.error("Could not fetch user logs", err);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api.expenses.list()
      .then(data => {
        if (active) setExpenses(data);
      })
      .catch(() => {
        if (active) addToast("Could not load expenses from backend", "error");
      });

    api.logs.list()
      .then(data => {
        if (active) setLogs(data || []);
      })
      .catch(err => {
        console.error("Could not fetch user logs", err);
      });

    return () => {
      active = false;
    };
  }, [addToast]);

  /* ---- HANDLERS ---- */
  const toggleTheme = () => setDark(prev => !prev);

  const addExpense = async (exp) => {
    try {
      const saved = await api.expenses.create(exp);
      setExpenses(prev => [saved, ...prev]);
      addToast(`Added "${saved.title}" — ₹${Number(saved.amount).toLocaleString('en-IN')}`, "success");
      setTimeout(fetchLogs, 500);
    } catch (error) {
      addToast(error.message || "Could not add expense", "error");
    }
  };

  const deleteExpense = async (id) => {
    const exp = expenses.find(e => e.id === id);
    try {
      await api.expenses.delete(id);
      setExpenses(prev => prev.filter(e => e.id !== id));
      if (exp) addToast(`Deleted "${exp.title}"`, "info");
      setTimeout(fetchLogs, 500);
    } catch (error) {
      addToast(error.message || "Could not delete expense", "error");
    }
  };

  const clearAll = async () => {
    if (expenses.length === 0) return;
    try {
      await api.expenses.clear();
      setExpenses([]);
      addToast("All expenses cleared", "info");
      setTimeout(fetchLogs, 500);
    } catch (error) {
      addToast(error.message || "Could not clear expenses", "error");
    }
  };

  const saveIncome = async (val) => {
    try {
      await api.income.update(val);
      setIncome(val);
      setShowIncomeModal(false);
      addToast(`Income set to ₹${val.toLocaleString('en-IN')}`, "success");
      setTimeout(fetchLogs, 500);
    } catch (error) {
      addToast(error.message || "Could not update income", "error");
    }
  };

  const exportCSV = () => {
    if (expenses.length === 0) {
      addToast("No expenses to export", "error");
      return;
    }
    const headers = "Title,Amount,Category,Date,Note\n";
    const rows = expenses.map(e =>
      `"${e.title}",${e.amount},"${e.category || 'other'}","${e.date}","${e.note || ''}"`
    ).join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `expnic_expenses_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast("CSV exported successfully!", "success");
  };

  /* ---- FILTERED EXPENSES ---- */
  const filteredExpenses = activeCategory === "all"
    ? expenses
    : expenses.filter(e => e.category === activeCategory);

  /* ---- GREETING ---- */
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  /* ---- STATS & AVERAGES ---- */
  const _totalExpense = expenses.reduce((a, b) => a + b.amount, 0);
  
  // Calculate average of all months
  const monthlySpendingMap = {};
  expenses.forEach(e => {
    if (!e.date) return;
    const monthKey = e.date.substring(0, 7); // "YYYY-MM"
    monthlySpendingMap[monthKey] = (monthlySpendingMap[monthKey] || 0) + e.amount;
  });
  const activeMonths = Object.keys(monthlySpendingMap);
  const totalMonthsCount = activeMonths.length || 1;
  const sumAllMonths = Object.values(monthlySpendingMap).reduce((a, b) => a + b, 0);
  const avgMonthlySpend = Number((sumAllMonths / totalMonthsCount).toFixed(0));

  // Current month spent
  const thisMonth = new Date().getMonth();
  const thisYear = new Date().getFullYear();
  const thisMonthExpenses = expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
  });
  const currentMonthSpent = thisMonthExpenses.reduce((a, b) => a + b.amount, 0);

  // Warning check: if current month's expenses exceed the historical monthly average
  const isOverAverage = currentMonthSpent > avgMonthlySpend && activeMonths.length > 0;

  const topCategory = expenses.length > 0
    ? Object.entries(
        expenses.reduce((acc, e) => {
          acc[e.category || 'other'] = (acc[e.category || 'other'] || 0) + e.amount;
          return acc;
        }, {})
      ).sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A'
    : 'N/A';

  return (
    <div className="app">
      <Navbar
        toggleTheme={toggleTheme}
        dark={dark}
        username={currentUser.username}
        onLogout={logout}
      />

      <div className="main-content">
        {/* Welcome */}
        <div className="welcome-section">
          <h2>👋 {getGreeting()}, {currentUser.username}!</h2>
          <p>Here's your financial overview. Track, manage, and optimize your spending.</p>
        </div>

        {/* Over-Average Warning Banner */}
        {isOverAverage && (
          <div className="warning-banner glass-card" style={{
            background: "linear-gradient(135deg, rgba(235, 94, 85, 0.15), rgba(235, 94, 85, 0.05))",
            border: "1px solid rgba(235, 94, 85, 0.4)",
            color: "var(--text-primary)",
            padding: "16px 20px",
            borderRadius: "16px",
            marginBottom: "24px",
            display: "flex",
            alignItems: "center",
            gap: "12px"
          }}>
            <span style={{ fontSize: "1.6rem" }}>⚠️</span>
            <div>
              <h4 style={{ margin: 0, fontWeight: 700, color: "#eb5e55" }}>Warning: High Spending!</h4>
              <p style={{ margin: "4px 0 0 0", fontSize: "0.85rem", opacity: 0.9 }}>
                Your spending this month (<strong>₹{currentMonthSpent.toLocaleString('en-IN')}</strong>) has exceeded your average monthly spending (<strong>₹{avgMonthlySpend.toLocaleString('en-IN')}</strong>). We advise adjusting your budget to avoid unnecessary expenses.
              </p>
            </div>
          </div>
        )}

        {/* Analytics Cards */}
        <AnalyticsCards expenses={expenses} income={income} avgMonthlySpend={avgMonthlySpend} budgets={budgets} />

        {/* Quick Stats Row */}
        <div className="stats-row">
          <div className="stat-item">
            <div className="stat-value">{expenses.length}</div>
            <div className="stat-label">Total Transactions</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">₹{Number(avgMonthlySpend).toLocaleString('en-IN')}</div>
            <div className="stat-label">Avg Monthly Spend</div>
          </div>
          <div className="stat-item">
            <div className="stat-value" style={{ textTransform: 'capitalize' }}>{topCategory}</div>
            <div className="stat-label">Top Category</div>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="dashboard-grid">
          {/* Sidebar */}
          <div className="sidebar-panel">
            <ExpenseForm onAddExpense={addExpense} />
            <SpendingRing expenses={expenses} income={income} />
            <QuickActions
              onExportCSV={exportCSV}
              onClearAll={clearAll}
              onSetIncome={() => setShowIncomeModal(true)}
              expenseCount={expenses.length}
            />
            <FinancialTips />
          </div>

          {/* Main Panel */}
          <div className="main-panel">
            <MonthlyOverview expenses={expenses} />
            <BudgetTracker expenses={expenses} budgets={budgets} setBudgets={setBudgets} income={income} />
            <Filter
              activeCategory={activeCategory}
              setActiveCategory={setActiveCategory}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
            />

            {/* Expense List Card */}
            <div className="glass-card" id="transactions-section">
              <div className="glass-card-header">
                <h3 className="glass-card-title">
                  <span className="icon">📋</span> Transactions
                </h3>
                <span className="glass-card-badge">
                  {filteredExpenses.length} items
                </span>
              </div>
              <ExpenseList
                expenses={filteredExpenses}
                onDelete={deleteExpense}
                searchTerm={searchTerm}
              />
            </div>

            <RecentActivity expenses={expenses} logs={logs} />
          </div>
        </div>
      </div>

      {/* Income Modal */}
      {showIncomeModal && (
        <IncomeModal
          currentIncome={income}
          onSave={saveIncome}
          onClose={() => setShowIncomeModal(false)}
        />
      )}

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
}

export default App;
