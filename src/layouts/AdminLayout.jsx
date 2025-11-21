import { useAuth } from '../context/AuthContext/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Home, Package, LogOut, CreditCard } from 'lucide-react';

export default function AdminLayout({ children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Función para saber si el link está activo y pintarlo de azul
  const isActive = (path) => location.pathname === path ? "text-blue-600" : "text-gray-500 hover:text-blue-400";

  return (
    <div className="min-h-screen bg-gray-50 pb-20"> {/* pb-20 para que el contenido no quede tapado por la barra */}
      
      {/* Contenido Principal */}
      <main className="max-w-4xl mx-auto p-4">
        {children}
      </main>

      {/* Barra de Navegación Inferior */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
        <div className="max-w-4xl mx-auto flex justify-around items-center h-16">
          
          {/* Botón 1: Dashboard (Pagos) */}
          <Link to="/" className={`flex flex-col items-center justify-center w-full h-full ${isActive('/')}`}>
            <CreditCard className="w-6 h-6" />
            <span className="text-xs mt-1 font-medium">Pagos</span>
          </Link>

          {/* Botón 2: Productos */}
          <Link to="/products" className={`flex flex-col items-center justify-center w-full h-full ${isActive('/products')}`}>
            <Package className="w-6 h-6" />
            <span className="text-xs mt-1 font-medium">Productos</span>
          </Link>

          {/* Botón 3: Salir */}
          <button 
            onClick={handleLogout} 
            className="flex flex-col items-center justify-center w-full h-full text-red-500 hover:bg-red-50"
          >
            <LogOut className="w-6 h-6" />
            <span className="text-xs mt-1 font-medium">Salir</span>
          </button>

        </div>
      </nav>
    </div>
  );
}