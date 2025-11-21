import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext/AuthContext';
import AdminLayout from './layouts/AdminLayout'; // Importar el Layout
import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard/Dashboard'; // Importar el Dashboard real
import Products from './pages/Products/Products';
import ProductDetail from './pages/ProductDetail/ProductDetail';

// Componente Wrapper para proteger rutas y aplicar Layout
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  
  if (!user) return <Navigate to="/login" />;

  // Si está logueado, renderizamos el Layout con el contenido adentro
  return <AdminLayout>{children}</AdminLayout>;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />

          <Route path="/products" element={
              <ProtectedRoute> <Products /> </ProtectedRoute>
          } />

          {/* NUEVA RUTA DINÁMICA: Detalle del Producto */}
          <Route path="/products/:id" element={
              <ProtectedRoute> <ProductDetail /> </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;