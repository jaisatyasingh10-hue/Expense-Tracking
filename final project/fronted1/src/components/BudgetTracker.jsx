import { useState } from "react";

const BudgetTracker = ({ expenses, budgets, setBudgets, income }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedLimits, setEditedLimits] = useState({});

  // Savings goal state
  const [savingsGoalPercent, setSavingsGoalPercent] = useState(() => {
    const saved = localStorage.getItem("expnic_savings_goal_percent");
    return saved ? Number(saved) : 20; // default to 20%
  });

  const handleStartEditing = () => {
    const initial = {};
    budgets.forEach(b => {
      initial[b.category] = b.limit;
    });
    setEditedLimits(initial);
    setIsEditing(true);
  };

  const handleSave = () => {
    const updatedBudgets = budgets.map(b => ({
      ...b,
      limit: Number(editedLimits[b.category]) || 0
    }));
    setBudgets(updatedBudgets);
    setIsEditing(false);
  };

  const handleLimitChange = (category, value) => {
    setEditedLimits(prev => ({
      ...prev,
      [category]: Number(value) || 0
    }));
  };

  // Calculations for current month's savings
  const thisMonth = new Date().getMonth();
  const thisYear = new Date().getFullYear();
  const spentThisMonth = expenses
    .filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
    })
    .reduce((a, b) => a + b.amount, 0);

  const actualSavings = Math.max(0, income - spentThisMonth);
  const targetSavingsGoal = Math.round(income * (savingsGoalPercent / 100));
  const savingsProgressPercent = targetSavingsGoal > 0 
    ? Math.min(100, Math.max(0, (actualSavings / targetSavingsGoal) * 100))
    : 100;

  return (
    <div className="glass-card" id="budget-tracker" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div>
        <div className="glass-card-header">
          <h3 className="glass-card-title">
            <span className="icon">🎯</span> Monthly Planner & Budgets
          </h3>
          <button 
            onClick={isEditing ? handleSave : handleStartEditing} 
            className="glass-card-badge" 
            style={{
              background: isEditing ? "var(--accent)" : "rgba(255, 255, 255, 0.08)",
              color: isEditing ? "#fff" : "var(--text-primary)",
              border: "none",
              padding: "4px 10px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: 600
            }}
          >
            {isEditing ? "Save Plan" : "Edit Planner"}
          </button>
        </div>

        <div className="budget-section" style={{ marginTop: "12px" }}>
          {budgets.map(budget => {
            const spent = expenses
              .filter(e => e.category === budget.category)
              .reduce((a, b) => a + b.amount, 0);
            const limit = isEditing ? (editedLimits[budget.category] ?? budget.limit) : budget.limit;
            const percent = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
            const colorClass = percent < 60 ? 'green' : percent < 85 ? 'orange' : 'red';

            return (
              <div className="budget-item" key={budget.category}>
                <div className="budget-item-header">
                  <div className="budget-item-label">
                    <span className="emoji">{budget.emoji}</span>
                    {budget.label}
                  </div>
                  {isEditing ? (
                    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <span>₹</span>
                      <input
                        type="number"
                        value={limit}
                        onChange={(e) => handleLimitChange(budget.category, e.target.value)}
                        style={{
                          width: "70px",
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(255,255,255,0.1)",
                          borderRadius: "4px",
                          color: "var(--text-primary)",
                          padding: "2px 4px",
                          fontSize: "0.8rem",
                          textAlign: "right"
                        }}
                      />
                    </div>
                  ) : (
                    <div className="budget-item-values">
                      ₹{spent.toLocaleString('en-IN')} / ₹{limit.toLocaleString('en-IN')}
                    </div>
                  )}
                </div>
                <div className="budget-progress-track">
                  <div
                    className={`budget-progress-fill ${colorClass}`}
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ borderTop: "1px solid rgba(255, 255, 255, 0.08)", paddingTop: "16px" }}>
        <div className="glass-card-header">
          <h3 className="glass-card-title">
            <span className="icon">💰</span> Monthly Savings Goal
          </h3>
          {isEditing ? (
            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <input
                type="number"
                value={savingsGoalPercent}
                onChange={(e) => {
                  const val = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                  setSavingsGoalPercent(val);
                  localStorage.setItem("expnic_savings_goal_percent", val.toString());
                }}
                style={{
                  width: "45px",
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "4px",
                  color: "var(--text-primary)",
                  padding: "2px 4px",
                  fontSize: "0.8rem",
                  textAlign: "right"
                }}
              />
              <span style={{ fontSize: "0.8rem" }}>% of Income</span>
            </div>
          ) : (
            <span className="glass-card-badge">{savingsGoalPercent}% Target</span>
          )}
        </div>

        <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem" }}>
            <span style={{ color: "var(--text-secondary)" }}>Actual Savings:</span>
            <span style={{ fontWeight: 600, color: actualSavings >= targetSavingsGoal ? "#00b894" : "var(--text-primary)" }}>
              ₹{actualSavings.toLocaleString('en-IN')}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem" }}>
            <span style={{ color: "var(--text-secondary)" }}>Savings Target:</span>
            <span style={{ fontWeight: 600 }}>₹{targetSavingsGoal.toLocaleString('en-IN')}</span>
          </div>
          
          <div className="budget-progress-track" style={{ height: "10px", marginTop: "4px" }}>
            <div
              className={`budget-progress-fill ${savingsProgressPercent >= 100 ? 'green' : 'orange'}`}
              style={{ 
                width: `${savingsProgressPercent}%`, 
                height: "100%", 
                borderRadius: "5px",
                background: savingsProgressPercent >= 100 
                  ? "linear-gradient(90deg, #00b894, #55efc4)"
                  : "linear-gradient(90deg, #fdcb6e, #ffeaa7)"
              }}
            ></div>
          </div>
          
          <div style={{ fontSize: "0.76rem", color: "var(--text-secondary)", textAlign: "right", marginTop: "2px" }}>
            {savingsProgressPercent.toFixed(0)}% Achieved
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetTracker;
