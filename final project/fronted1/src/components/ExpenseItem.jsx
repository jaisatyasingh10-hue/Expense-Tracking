const CATEGORY_ICONS = {
  food: '🍔',
  transport: '🚗',
  shopping: '🛍️',
  bills: '📄',
  entertainment: '🎬',
  health: '🏥',
  education: '📚',
  rent: '🏠',
  other: '📦',
};

const CATEGORY_COLORS = {
  food: '#e17055',
  transport: '#0984e3',
  shopping: '#fd79a8',
  bills: '#fdcb6e',
  entertainment: '#6c5ce7',
  health: '#00b894',
  education: '#00cec9',
  rent: '#e84393',
  other: '#636e72',
};

const ExpenseItem = ({ expense, onDelete, index }) => {
  const icon = CATEGORY_ICONS[expense.category] || '📦';
  const color = CATEGORY_COLORS[expense.category] || '#636e72';

  const formattedDate = new Date(expense.date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const formattedAmount = expense.amount.toLocaleString('en-IN');

  return (
    <div
      className="expense-item"
      style={{ animationDelay: `${index * 0.05}s` }}
      id={`expense-item-${expense.id}`}
    >
      <div
        className="expense-category-icon"
        style={{ background: `${color}18` }}
      >
        {icon}
      </div>

      <div className="expense-info">
        <div className="expense-title">{expense.title}</div>
        <div className="expense-meta">
          <span
            className="category-tag"
            style={{ background: `${color}18`, color: color }}
          >
            {expense.category || 'other'}
          </span>
          <span className="dot"></span>
          <span>{formattedDate}</span>
          {expense.note && (
            <>
              <span className="dot"></span>
              <span>{expense.note}</span>
            </>
          )}
        </div>
      </div>

      <div className="expense-amount">-₹{formattedAmount}</div>

      <button
        className="expense-delete"
        onClick={() => onDelete(expense.id)}
        title="Delete expense"
      >
        🗑️
      </button>
    </div>
  );
};

export default ExpenseItem;
