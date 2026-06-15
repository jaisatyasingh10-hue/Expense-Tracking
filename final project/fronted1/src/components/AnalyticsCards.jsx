const AnalyticsCards = ({ expenses, income, avgMonthlySpend }) => {
  const totalExpense = expenses.reduce((a, b) => a + b.amount, 0);
  const balance = income - totalExpense;
  const savingsRate = income > 0 ? ((balance / income) * 100).toFixed(1) : 0;

  const thisMonth = new Date().getMonth();
  const thisYear = new Date().getFullYear();
  const thisMonthExpenses = expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
  });
  const monthlyTotal = thisMonthExpenses.reduce((a, b) => a + b.amount, 0);

  // Compare current month spent against historical average
  const diffFromAvg = monthlyTotal - avgMonthlySpend;
  const isOverAvg = diffFromAvg > 0 && avgMonthlySpend > 0;
  const comparisonText = avgMonthlySpend > 0
    ? (isOverAvg 
        ? `₹${Math.abs(diffFromAvg).toLocaleString('en-IN')} above avg` 
        : `₹${Math.abs(diffFromAvg).toLocaleString('en-IN')} below avg`)
    : 'No history yet';

  const cards = [
    {
      type: 'income',
      icon: '💳',
      label: 'Total Income',
      value: income,
      trend: '+12.5%',
      trendDir: 'up',
      subtitle: 'Monthly salary'
    },
    {
      type: 'expense',
      icon: '🔥',
      label: 'Total Spent',
      value: totalExpense,
      trend: expenses.length > 3 ? '+8.2%' : '0%',
      trendDir: expenses.length > 3 ? 'down' : 'up',
      subtitle: `${expenses.length} transactions`
    },
    {
      type: 'balance',
      icon: '✨',
      label: 'Balance',
      value: balance,
      trend: balance >= 0 ? 'Healthy' : 'Low',
      trendDir: balance >= 0 ? 'up' : 'down',
      subtitle: `${savingsRate}% savings rate`
    },
    {
      type: 'savings',
      icon: '📊',
      label: 'This Month',
      value: monthlyTotal,
      trend: comparisonText,
      trendDir: isOverAvg ? 'down' : 'up',
      subtitle: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    }
  ];

  const formatCurrency = (val) => {
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(1)}K`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  return (
    <div className="analytics-cards" id="analytics-cards">
      {cards.map((card) => (
        <div className={`analytics-card ${card.type}`} key={card.type}>
          <div className="card-header">
            <div className="card-icon">{card.icon}</div>
            <span className={`card-trend ${card.trendDir}`}>
              {card.trendDir === 'up' ? '↑' : '↓'} {card.trend}
            </span>
          </div>
          <div className="card-label">{card.label}</div>
          <div className="card-value">{formatCurrency(card.value)}</div>
          <div className="card-subtitle">{card.subtitle}</div>
        </div>
      ))}
    </div>
  );
};

export default AnalyticsCards;
