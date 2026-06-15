CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  email VARCHAR(160) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('USER', 'ADMIN')),
  monthly_income NUMERIC(12,2) NOT NULL DEFAULT 50000 CHECK (monthly_income >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  display_name VARCHAR(120) NOT NULL,
  color VARCHAR(20) NOT NULL,
  icon VARCHAR(16),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE expenses (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id BIGINT NOT NULL REFERENCES categories(id),
  title VARCHAR(160) NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  expense_date DATE NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_expenses_user_date ON expenses(user_id, expense_date DESC);
CREATE INDEX idx_expenses_user_category ON expenses(user_id, category_id);
CREATE INDEX idx_expenses_title ON expenses(title);

INSERT INTO categories (name, display_name, color, icon) VALUES
('food', 'Food & Dining', '#e17055', 'food'),
('transport', 'Transport', '#0984e3', 'car'),
('shopping', 'Shopping', '#fd79a8', 'bag'),
('bills', 'Bills & Utilities', '#fdcb6e', 'file'),
('entertainment', 'Entertainment', '#6c5ce7', 'film'),
('health', 'Health', '#00b894', 'heart'),
('education', 'Education', '#00cec9', 'book'),
('rent', 'Rent', '#e84393', 'home'),
('other', 'Other', '#636e72', 'box');

INSERT INTO users (username, email, password_hash, role)
VALUES ('admin', 'admin@expense.local', '$2a$10$QiBDmSxwbWhcLfMz7hoKneGZCNoGpTPwHpJfAt7J4MuwwZ8R8I0.a', 'ADMIN');
