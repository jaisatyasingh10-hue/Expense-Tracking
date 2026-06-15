import { useState } from "react";

const IncomeModal = ({ currentIncome, onSave, onClose }) => {
  const [value, setValue] = useState(currentIncome.toString());

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = parseFloat(value);
    if (num > 0) {
      onSave(num);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>💰 Set Monthly Income</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Monthly Income (₹)</label>
            <input
              className="form-input"
              type="number"
              placeholder="e.g. 50000"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              min="1"
              required
              autoFocus
              id="income-input"
            />
          </div>

          <p style={{
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
            marginBottom: 20,
            lineHeight: 1.5
          }}>
            This helps calculate your savings rate, spending percentage, and budget recommendations.
          </p>

          <button className="btn btn-success" type="submit" id="save-income-btn">
            ✅ Save Income
          </button>
        </form>
      </div>
    </div>
  );
};

export default IncomeModal;
