// context/AuthContext.jsx
// Gestión de Estado Global de Sesión (useState + Context)
import { createContext, useContext, useState, useCallback } from 'react';
import { AuthService } from '../services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => AuthService.checkSession());

  const login = useCallback((emailOrDoc, password) => {
    const result = AuthService.login(emailOrDoc, password);
    if (result.success) {
      setSession(AuthService.checkSession());
    }
    return result;
  }, []);

  const logout = useCallback(() => {
    AuthService.logout();
    setSession({ active: false });
  }, []);

  const register = useCallback((datos) => {
    return AuthService.register(datos);
  }, []);

  const refreshSession = useCallback(() => {
    setSession(AuthService.checkSession());
  }, []);

  return (
    <AuthContext.Provider value={{ session, login, logout, register, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
