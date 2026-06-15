import { createContext, useContext, useState, useCallback } from 'react';
import { api, setToken } from '../services/api';

const AuthContext = createContext(null);
const CURRENT_USER_KEY = 'expnic_current_user';

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  });

  const saveSession = (authResponse) => {
    const normalizedUser = {
      ...authResponse.user,
      role: String(authResponse.user.role || 'USER').toLowerCase(),
    };
    setToken(authResponse.token);
    setCurrentUser(normalizedUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(normalizedUser));
    return normalizedUser;
  };

  const login = useCallback(async (username, password) => {
    try {
      const data = await api.auth.login(username, password);
      const user = saveSession(data);
      return { success: true, user };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }, []);

  const signup = useCallback(async (username, password) => {
    try {
      const data = await api.auth.signup(username, password);
      const user = saveSession(data);
      return { success: true, user };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setCurrentUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  }, []);

  const getAllUsers = useCallback(() => api.admin.users(), []);
  const getUserExpenses = useCallback((userId) => api.admin.userExpenses(userId), []);
  const deleteUserExpense = useCallback((userId, expenseId) => api.admin.deleteUserExpense(userId, expenseId), []);
  const clearUserExpenses = useCallback(async (userId) => {
    const expenses = await api.admin.userExpenses(userId);
    await Promise.all(expenses.map(expense => api.admin.deleteUserExpense(userId, expense.id)));
  }, []);
  const deleteUser = useCallback((userId) => api.admin.deleteUser(userId), []);

  const value = {
    currentUser,
    login,
    signup,
    logout,
    getAllUsers,
    getUserExpenses,
    deleteUserExpense,
    clearUserExpenses,
    deleteUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
