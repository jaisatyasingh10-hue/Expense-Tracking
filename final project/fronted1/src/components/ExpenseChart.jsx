import {
  BarChart, Bar, XAxis, YAxis,
  ResponsiveContainer, CartesianGrid,
  Legend, AreaChart, Area
} from "recharts";

const COLORS = ['#6c5ce7', '#e17055', '#00b894', '#0984e3', '#fd79a8', '#fdcb6e', '#00cec9', '#e84393', '#636e72'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(26, 29, 46, 0.92)',
        backdropFilter: 'blur(10px)',
        padding: '12px 16px',
        borderRadius: '10px',
        border: '1px solid rgba(255,255,255,0.1)',
        color: '#fff',
        fontSize: '0.85rem'
      }}>
        <p style={{ fontWeight: 700, marginBottom: 4 }}>{label}</p>
        <p style={{ color: '#a29bfe' }}>₹{payload[0].value.toLocaleString('en-IN')}</p>
      </div>
    );
  }
  return null;
};

const ExpenseChart = ({ expenses }) => {
  /* Category-wise data for pie chart */
  const categoryMap = {};
  expenses.forEach(e => {
    const cat = e.category || 'other';
    categoryMap[cat] = (categoryMap[cat] || 0) + e.amount;
  });

  const pieData = Object.entries(categoryMap).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value
  }));

  /* Daily spending for area chart */
  const dailyMap = {};
  expenses.forEach(e => {
    const d = e.date;
    dailyMap[d] = (dailyMap[d] || 0) + e.amount;
  });

  const dailyData = Object.entries(dailyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, amount]) => ({
      name: new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      amount
    }));

  if (expenses.length === 0) {
    return (
      <div className="glass-card" id="expense-charts">
        <div className="glass-card-header">
          <h3 className="glass-card-title">
            <span className="icon">📊</span> Spending Analytics
          </h3>
        </div>
        <div className="charts-empty">
          <div className="empty-icon">📈</div>
          <p>Add some expenses to see your spending analytics come alive!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card" id="expense-charts">
      <div className="glass-card-header">
        <h3 className="glass-card-title">
          <span className="icon">📊</span> Spending Analytics
        </h3>
        <span className="glass-card-badge">{expenses.length} entries</span>
      </div>

      <div className="charts-grid">
        {/* Area Chart — Daily Spending */}
        <div className="chart-container">
          <h4 style={{
            fontSize: '0.88rem',
            fontWeight: 600,
            color: 'var(--text-secondary)',
            marginBottom: 12,
            textAlign: 'center'
          }}>
            📈 Daily Spending Trend
          </h4>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={dailyData}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6c5ce7" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#6c5ce7" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(150,150,150,0.1)" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#8e93ab' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#8e93ab' }}
                  axisLine={false}
                  tickLine={false}
                  width={50}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#6c5ce7"
                  strokeWidth={2.5}
                  fill="url(#areaGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart — Category Breakdown */}
        <div className="chart-container">
          <h4 style={{
            fontSize: '0.88rem',
            fontWeight: 600,
            color: 'var(--text-secondary)',
            marginBottom: 12,
            textAlign: 'center'
          }}>
            🍩 Category Breakdown
          </h4>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  innerRadius={50}
                  paddingAngle={3}
                  stroke="none"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => `₹${val.toLocaleString('en-IN')}`}
                  contentStyle={{
                    background: 'rgba(26,29,46,0.92)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 10,
                    color: '#fff',
                    fontSize: '0.85rem'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseChart;
