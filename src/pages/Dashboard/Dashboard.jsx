import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { CheckCircle, ExternalLink, Clock } from 'lucide-react';

export default function Dashboard() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Cargar pagos al iniciar
  const fetchPayments = async () => {
    try {
      const res = await api.get('/admin/api/v1/payments/pending');
      // Si la API devuelve { payments: [...] }, usamos eso. Si devuelve array directo, usamos res.data.
      setPayments(res.data.payments || []);
    } catch (error) {
      toast.error('Error cargando pagos');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  // 2. Función para Aprobar Pago
  const handleApprove = async (paymentId) => {
    if (!confirm("¿Estás seguro de aprobar este pago?")) return;

    try {
      await api.post('/admin/api/v1/subscription/activate', { 
        payment_order_id: paymentId 
      });
      toast.success('¡Pago aprobado y servicio activado!');
      fetchPayments(); // Recargar la lista
    } catch (error) {
      toast.error('Error al aprobar el pago');
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Cargando pagos...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Pagos Pendientes</h1>

      {payments.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-100 shadow-sm">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
          <p className="text-gray-500">¡Todo al día! No hay pagos pendientes.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {payments.map((p) => (
            <div key={p.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              
              {/* Info del Pago */}
              <div>
                <p className="text-sm text-gray-500 flex items-center gap-1 mb-1">
                  <Clock className="w-3 h-3" /> {new Date(p.payment_date).toLocaleDateString()}
                </p>
                <h3 className="font-semibold text-gray-900">{p.user_email}</h3>
                <p className="text-sm text-gray-600">
                  Producto: <span className="font-medium">{p.product_id}</span>
                </p>
                <p className="text-lg font-bold text-blue-600 mt-1">Q{p.amount}</p>
              </div>

              {/* Botones de Acción */}
              <div className="flex gap-3 w-full sm:w-auto">
                <a 
                  href={p.proof_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
                >
                  <ExternalLink className="w-4 h-4" /> Ver Foto
                </a>
                
                <button
                  onClick={() => handleApprove(p.id)}
                  className="flex-1 sm:flex-none px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium shadow-sm"
                >
                  Aprobar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}