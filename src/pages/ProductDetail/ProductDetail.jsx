import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { ArrowLeft, User, Calendar, Clock, Search, DollarSign, FileText } from 'lucide-react';

export default function ProductDetail() {
  const { id } = useParams(); // Obtenemos el product_id de la URL
  const navigate = useNavigate();
  
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Estado para el Modal de Historial
  const [selectedUser, setSelectedUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // 1. Cargar Usuarios del Producto
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get(`/admin/api/v1/products/${id}/users`);
        setUsers(res.data.subscribers || []);
      } catch (error) {
        toast.error('Error cargando clientes');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [id]);

  // 2. Cargar Historial de un Usuario (Al hacer click)
  const handleUserClick = async (user) => {
    setSelectedUser(user);
    setLoadingHistory(true);
    try {
      const res = await api.get(`/admin/api/v1/users/${user.user_id}/payments`);
      setHistory(res.data.history || []);
    } catch (error) {
      toast.error('Error cargando historial');
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div className="pb-24">
      {/* Header con Botón Atrás */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate('/products')} className="p-2 hover:bg-gray-200 rounded-full">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Clientes Suscritos</h1>
          <p className="text-gray-500 text-sm">Producto: <span className="font-mono font-bold">{id}</span></p>
        </div>
      </div>

      {/* Lista de Usuarios (Tabla Elegante) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Cargando datos...</div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Nadie ha comprado este producto aún.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-600 text-sm uppercase">
                <tr>
                  <th className="p-4">Usuario</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4">Fecha Inicio</th>
                  <th className="p-4">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u.subscription_id} className="hover:bg-gray-50 transition">
                    <td className="p-4">
                      <div className="font-medium text-gray-900">{u.email}</div>
                      <div className="text-xs text-gray-400">ID: {u.user_id}</div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        u.subscription_status === 'Activa' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {u.subscription_status}
                      </span>
                    </td>
                    <td className="p-4 text-gray-500 text-sm">{u.subscription_date}</td>
                    <td className="p-4">
                      <button 
                        onClick={() => handleUserClick(u)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                      >
                        <Search className="w-4 h-4" /> Historial
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* --- MODAL DE HISTORIAL (NIVEL 3) --- */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl animate-fade-in">
            
            {/* Header Modal */}
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-xl">
              <div>
                <h3 className="font-bold text-lg">Historial de Pagos</h3>
                <p className="text-sm text-gray-500">{selectedUser.email}</p>
              </div>
              <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-gray-600">
                <ArrowLeft className="w-6 h-6" />
              </button>
            </div>

            {/* Body Modal (Scrollable) */}
            <div className="p-5 overflow-y-auto flex-1">
              {loadingHistory ? (
                <p className="text-center text-gray-500">Cargando historial...</p>
              ) : history.length === 0 ? (
                <p className="text-center text-gray-500">No hay registros de pago.</p>
              ) : (
                <div className="space-y-3">
                  {history.map((h) => (
                    <div key={h.ID} className="border border-gray-200 rounded-lg p-3 flex justify-between items-center hover:border-blue-200 transition">
                      <div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" /> 
                          {new Date(h.PaymentDate).toLocaleDateString()}
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            h.Status === 'APPROVED' ? 'bg-green-100 text-green-700' : 
                            h.Status === 'AWAITING_REVIEW' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100'
                          }`}>{h.Status}</span>
                        </div>
                        <p className="font-bold text-gray-800 mt-1 flex items-center gap-1">
                          <DollarSign className="w-4 h-4 text-gray-400" /> Q{h.Amount}
                        </p>
                      </div>
                      
                      <a 
                        href={h.ProofURL} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition"
                        title="Ver Comprobante"
                      >
                        <FileText className="w-5 h-5" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}