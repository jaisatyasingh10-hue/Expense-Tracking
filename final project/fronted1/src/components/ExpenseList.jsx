import ExpenseItem from "./ExpenseItem";

const ExpenseList = ({ expenses, onDelete, searchTerm }) => {
  const filtered = searchTerm
    ? expenses.filter(
        (e) =>
          e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (e.category && e.category.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (e.note && e.note.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    : expenses;

  const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));

  if (sorted.length === 0) {
    return (
      <div className="empty-state" id="empty-expense-list">
        <span className="empty-state-icon">📭</span>
        <h4>{searchTerm ? 'No matches found' : 'No expenses yet'}</h4>
        <p>
          {searchTerm
            ? `No expenses match "${searchTerm}". Try a different search.`
            : 'Start by adding your first expense above. Your spending history will appear here.'}
        </p>
      </div>
    );
  }

  return (
    <div className="expense-list" id="expense-list">
      {sorted.map((exp, i) => (
        <ExpenseItem
          key={exp.id}
          expense={exp}
          onDelete={onDelete}
          index={i}
        />
      ))}
    </div>
  );
};

export default ExpenseList;
