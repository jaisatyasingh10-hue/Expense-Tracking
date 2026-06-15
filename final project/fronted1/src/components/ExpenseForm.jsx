import { useState } from "react";

const CATEGORIES = [
  { value: 'food', label: '🍔 Food & Dining', color: '#e17055' },
  { value: 'transport', label: '🚗 Transport', color: '#0984e3' },
  { value: 'shopping', label: '🛍️ Shopping', color: '#fd79a8' },
  { value: 'bills', label: '📄 Bills & Utilities', color: '#fdcb6e' },
  { value: 'entertainment', label: '🎬 Entertainment', color: '#6c5ce7' },
  { value: 'health', label: '🏥 Health', color: '#00b894' },
  { value: 'education', label: '📚 Education', color: '#00cec9' },
  { value: 'rent', label: '🏠 Rent', color: '#e84393' },
  { value: 'other', label: '📦 Other', color: '#636e72' },
];

const ExpenseForm = ({ onAddExpense }) => {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState("food");
  const [note, setNote] = useState("");

  const submitHandler = (e) => {
    e.preventDefault();
    if (!title.trim() || !amount || !date) return;

    const cat = CATEGORIES.find(c => c.value === category);
    onAddExpense({
      id: Date.now(),
      title: title.trim(),
      amount: +amount,
      date,
      category,
      categoryLabel: cat?.label || '📦 Other',
      categoryColor: cat?.color || '#636e72',
      note: note.trim(),
      createdAt: new Date().toISOString()
    });

    setTitle("");
    setAmount("");
    setDate(new Date().toISOString().split('T')[0]);
    setCategory("food");
    setNote("");
  };

  return (
    <div className="glass-card expense-form" id="expense-form">
      <div className="glass-card-header">
        <h3 className="glass-card-title">
          <span className="icon">➕</span> Add Expense
        </h3>
      </div>

      <form onSubmit={submitHandler}>
        <div className="form-group">
          <label className="form-label">Expense Name</label>
          <input
            className="form-input"
            placeholder="e.g. Grocery shopping, Uber ride..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            id="expense-name-input"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Amount (₹)</label>
            <input
              className="form-input"
              type="number"
              placeholder="0.00"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              id="expense-amount-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              className="form-input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              id="expense-date-input"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Category</label>
          <select
            className="category-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            id="expense-category-select"
          >
            {CATEGORIES.map(cat => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Note (optional)</label>
          <input
            className="form-input"
            placeholder="Any additional details..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            id="expense-note-input"
          />
        </div>

        <button className="btn btn-primary" type="submit" id="add-expense-btn">
          💸 Add Expense
        </button>
      </form>
    </div>
  );
};

export { CATEGORIES };
export default ExpenseForm;
