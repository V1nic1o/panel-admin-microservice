import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Package, X,Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Estado para el formulario de nuevo producto
  const [newProduct, setNewProduct] = useState({
    name: '',
    product_id: '',
    description: '',
    price: ''
  });

  // 1. Cargar productos
  const fetchProducts = async () => {
    try {
      const res = await api.get('/admin/api/v1/products');
      setProducts(res.data.products || []);
    } catch (error) {
      toast.error('Error cargando productos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // 2. Crear Producto
  const handleCreate = async (e) => {
    e.preventDefault();
    
    // Validación rápida
    if (!newProduct.name || !newProduct.product_id || !newProduct.price) {
      toast.error('Completa los campos obligatorios');
      return;
    }

    try {
      await api.post('/admin/api/v1/products', {
        ...newProduct,
        price: parseFloat(newProduct.price) // Asegurar que sea número
      });
      
      toast.success('Producto creado exitosamente');
      setIsModalOpen(false);
      setNewProduct({ name: '', product_id: '', description: '', price: '' }); // Limpiar form
      fetchProducts(); // Recargar lista
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al crear producto');
    }
  };

  // 3. Eliminar Producto
  const handleDelete = async (id, name) => {
    if (!confirm(`¿Seguro que quieres eliminar "${name}"?`)) return;

    try {
      await api.delete(`/admin/api/v1/products/${id}`);
      toast.success('Producto eliminado');
      fetchProducts();
    } catch (error) {
      toast.error('No se pudo eliminar');
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Cargando catálogo...</div>;

return (
    <div className="pb-24"> {/* Espacio extra para el botón flotante */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Mis Productos</h1>
        <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
          {products.length} Total
        </span>
      </div>

      {/* Lista de Productos */}
      <div className="grid gap-4 md:grid-cols-2">
        {products.map((p) => (
          <div key={p.ID} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 relative group">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg text-gray-900">{p.Name}</h3>
                <code className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded mt-1 inline-block">
                  ID: {p.ProductID}
                </code>
              </div>
              <p className="text-xl font-bold text-green-600">Q{p.Price}</p>
            </div>
            
            <p className="text-gray-500 text-sm mt-3 line-clamp-2">
              {p.Description || "Sin descripción"}
            </p>

            <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
              {/* BOTÓN DE NAVEGACIÓN AL NIVEL 2 */}
              <Link 
                to={`/products/${p.ProductID}`}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-sm"
              >
                <Package className="w-4 h-4" /> Ver Clientes
              </Link>

              <button 
                onClick={() => handleDelete(p.ProductID, p.Name)}
                className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Botón Flotante (FAB) */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-20 right-6 bg-blue-600 text-white p-4 rounded-full shadow-xl hover:bg-blue-700 transition transform hover:scale-105 z-40"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Modal de Creación */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-2xl animate-fade-in">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Nuevo Producto</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Nombre del Producto</label>
                <input
                  type="text"
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                  placeholder="Ej. Plan Premium"
                  value={newProduct.name}
                  onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">ID Único (Sin espacios)</label>
                <input
                  type="text"
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                  placeholder="Ej. premium_v1"
                  value={newProduct.product_id}
                  onChange={e => setNewProduct({...newProduct, product_id: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Precio (Q)</label>
                <input
                  type="number"
                  required
                  step="0.01"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                  placeholder="150.00"
                  value={newProduct.price}
                  onChange={e => setNewProduct({...newProduct, price: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Descripción</label>
                <textarea
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                  rows="3"
                  value={newProduct.description}
                  onChange={e => setNewProduct({...newProduct, description: e.target.value})}
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 font-medium mt-2"
              >
                Guardar Producto
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}