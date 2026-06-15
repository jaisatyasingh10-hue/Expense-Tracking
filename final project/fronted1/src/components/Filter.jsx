import { CATEGORIES } from "./ExpenseForm";

const Filter = ({ activeCategory, setActiveCategory, searchTerm, setSearchTerm }) => {
  return (
    <div className="glass-card" id="filter-section">
      <div className="glass-card-header">
        <h3 className="glass-card-title">
          <span className="icon">🔍</span> Filter & Search
        </h3>
      </div>

      <div className="filter-bar">
        <div className="search-wrapper">
          <span className="search-icon">🔎</span>
          <input
            className="filter-search"
            placeholder="Search expenses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            id="search-input"
          />
        </div>
      </div>

      <div className="filter-chips" style={{ marginTop: 14 }}>
        <button
          className={`filter-chip ${activeCategory === 'all' ? 'active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          📋 All
        </button>
        {CATEGORIES.map(cat => (
          <button
            key={cat.value}
            className={`filter-chip ${activeCategory === cat.value ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.value)}
          >
            {cat.label.split(' ')[0]} {cat.label.split(' ').slice(1).join(' ')}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Filter;
