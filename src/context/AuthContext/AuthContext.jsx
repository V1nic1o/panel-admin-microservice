import { createContext, useState, useContext, useEffect } from 'react';
import api from '../../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Al cargar la app, revisamos si ya hay un token guardado
  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    const role = localStorage.getItem('admin_role');
    
    if (token && role === 'admin') {
      setUser({ role: 'admin' });
    }
    setLoading(false);
  }, []);

  // Función de Login
  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/admin/login', { email, password });
      
      // Guardar token y rol en el navegador
      const { token, role } = response.data;
      localStorage.setItem('admin_token', token);
      localStorage.setItem('admin_role', role);
      
      setUser({ role });
      return { success: true };
    } catch (error) {
      console.error("Error de login:", error);
      return { 
        success: false, 
        message: error.response?.data?.error || 'Error al conectar con el servidor' 
      };
    }
  };

  // Función de Logout
  const logout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_role');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);