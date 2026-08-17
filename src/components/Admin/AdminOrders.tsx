import React, { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  deleteDoc,
  getDoc,
  writeBatch,
  increment,
  Timestamp
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import {
  MapPin,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Inbox,
  Banknote,
  FileText
} from 'lucide-react';
import type { Order } from '../../types';

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'today' | 'yesterday' | 'last3days' | 'lastweek' | 'custom'>('today');
  
  // Custom dates
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const getDateRange = () => {
    const now = new Date();
    let start = new Date(now);
    let end = new Date(now);

    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    switch (period) {
      case 'yesterday':
        start.setDate(start.getDate() - 1);
        end.setDate(end.getDate() - 1);
        break;
      case 'last3days':
        start.setDate(start.getDate() - 2);
        break;
      case 'lastweek': {
        const day = now.getDay();
        const daysSinceMonday = (day + 6) % 7;
        const thisMonday = new Date(now);
        thisMonday.setDate(now.getDate() - daysSinceMonday);
        thisMonday.setHours(0, 0, 0, 0);
        
        start = new Date(thisMonday);
        start.setDate(thisMonday.getDate() - 7);
        
        end = new Date(thisMonday);
        end.setDate(thisMonday.getDate() - 1);
        end.setHours(23, 59, 59, 999);
        break;
      }
      case 'custom': {
        if (startDate && endDate) {
          start = new Date(startDate + 'T00:00:00');
          end = new Date(endDate + 'T23:59:59');
        }
        break;
      }
    }
    return { start, end };
  };

  useEffect(() => {
    setLoading(true);
    const { start, end } = getDateRange();
    
    const ordersCol = collection(db, 'orders');
    const q = query(
      ordersCol,
      where('createdAt', '>=', Timestamp.fromDate(start)),
      where('createdAt', '<=', Timestamp.fromDate(end)),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Order[];
      setOrders(items);
      setLoading(false);
    }, (error) => {
      console.error("Error loading orders:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [period, startDate, endDate]);

  const handleConfirmOrder = async (orderId: string) => {
    if (!window.confirm("¿Seguro que quieres confirmar este pedido? Se descontará el stock correspondiente en el catálogo.")) {
      return;
    }

    const orderRef = doc(db, 'orders', orderId);
    try {
      const orderSnap = await getDoc(orderRef);
      if (!orderSnap.exists()) {
        alert("El pedido no existe.");
        return;
      }

      const orderData = orderSnap.data() as Order;
      if (orderData.stockProcessed) {
        alert("Este pedido ya ha sido procesado anteriormente.");
        return;
      }

      const batch = writeBatch(db);

      orderData.items.forEach((item) => {
        const productRef = doc(db, 'products', item.id);
        batch.update(productRef, {
          stock: increment(-item.quantity)
        });
      });

      batch.update(orderRef, {
        stockProcessed: true
      });

      await batch.commit();
    } catch (error) {
      console.error("Error confirming order:", error);
      alert("Hubo un error al procesar el pedido.");
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    const confirmation = window.prompt('Escribe "ELIMINAR" para borrar este pedido de forma definitiva:');
    if (confirmation === 'ELIMINAR') {
      try {
        await deleteDoc(doc(db, 'orders', orderId));
      } catch (error) {
        console.error("Error deleting order:", error);
        alert('No se pudo borrar el pedido.');
      }
    } else if (confirmation !== null) {
      alert('Confirmación incorrecta. No se eliminó el pedido.');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value);
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Fecha no registrada';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-5 font-space">
      {/* Date Range Selectors */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#161311] font-baloo">Filtros de Historial</h2>
            <p className="text-xs text-gray-600 mt-0.5 font-medium">Filtra tus pedidos y ventas por rango de fecha</p>
          </div>
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {(['today', 'yesterday', 'last3days', 'lastweek', 'custom'] as const).map((p) => {
              const labelMap = {
                today: 'Hoy',
                yesterday: 'Ayer',
                last3days: 'Últimos 3 Días',
                lastweek: 'Semana Pasada',
                custom: 'Rango Personalizado'
              };
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`text-xs font-bold py-2.5 px-3.5 rounded-xl border-2 border-[#161311] transition-all min-h-[44px] ${
                    period === p
                      ? 'bg-[#E8291D] text-white shadow-[2px_2px_0px_#161311]'
                      : 'bg-[#FFC72C] text-[#161311] shadow-[1.5px_1.5px_0px_#161311] hover:bg-yellow-400'
                  }`}
                >
                  {labelMap[p]}
                </button>
              );
            })}
          </div>
        </div>

        {period === 'custom' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 items-end gap-3 pt-3 border-t-2 border-[#161311]">
            <div>
              <label htmlFor="start-date" className="block text-xs font-bold text-[#161311] mb-1">
                Desde:
              </label>
              <input
                type="date"
                id="start-date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full text-base p-2.5 sticker-input"
              />
            </div>
            <div>
              <label htmlFor="end-date" className="block text-xs font-bold text-[#161311] mb-1">
                Hasta:
              </label>
              <input
                type="date"
                id="end-date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full text-base p-2.5 sticker-input"
              />
            </div>
          </div>
        )}
      </div>

      {/* Orders Output */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-[#161311] border-t-[#E8291D] mx-auto"></div>
          <p className="text-[#161311] text-xs mt-3 font-bold">Cargando pedidos en tiempo real...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] flex flex-col items-center">
          <Inbox className="w-12 h-12 text-gray-400 mb-2.5" />
          <p className="text-[#161311] font-extrabold text-sm font-baloo">No hay pedidos en este rango</p>
          <p className="text-xs text-gray-600 mt-1">
            Selecciona otro período en los filtros superiores.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orders.map((order) => {
            const hasLocation = order.location && order.location.latitude && order.location.longitude;
            return (
              <div
                key={order.id}
                className={`bg-white rounded-2xl p-4 sm:p-5 border-3 border-[#161311] shadow-[4px_4px_0px_#161311] relative flex flex-col justify-between ${
                  order.stockProcessed
                    ? 'bg-white'
                    : 'bg-[#FFC72C]/10'
                }`}
              >
                {/* Delete Button */}
                <button
                  type="button"
                  onClick={() => handleDeleteOrder(order.id)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-[#FF2D78] p-2 rounded-full border-2 border-[#161311] bg-white min-h-[44px] min-w-[44px] flex items-center justify-center focus:outline-none"
                  aria-label="Eliminar pedido"
                >
                  <Trash2 className="w-4 h-4 stroke-[2.5]" />
                </button>

                <div>
                  {/* Timestamp & Info Header */}
                  <div className="pr-12">
                    <span className="text-[10px] text-gray-500 font-bold block mb-1">
                      {formatDate(order.createdAt)}
                    </span>
                    <h3 className="font-extrabold text-[#161311] text-sm sm:text-base leading-tight font-baloo">
                      Recibe: {order.receiverName || 'Cliente'}
                    </h3>
                    <p className="text-xs text-[#161311] font-bold mt-1 flex items-center gap-1.5">
                      <Banknote className="w-3.5 h-3.5" />
                      <span>Pago:</span>
                      <span className="bg-[#FFC72C] text-[#161311] px-2 py-0.5 rounded border border-[#161311] text-[10px] font-extrabold">
                        {order.paymentMethod}
                      </span>
                    </p>
                  </div>

                  {/* Location Map Pin Link */}
                  {hasLocation ? (
                    <div className="mt-3">
                      <a
                        href={`https://www.google.com/maps?q=${order.location!.latitude},${order.location!.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-blue-700 font-bold bg-blue-100 border-2 border-[#161311] shadow-[2px_2px_0px_#161311] px-2.5 py-1.5 rounded-xl min-h-[36px]"
                      >
                        <MapPin className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Ver mapa GPS en Google Maps</span>
                      </a>
                    </div>
                  ) : (
                    <div className="mt-3">
                      <span className="inline-flex items-center gap-1 text-xs text-gray-600 bg-gray-100 border border-[#161311] px-2.5 py-1 rounded-lg font-medium">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        <span>Sin mapa (Ver notas de dirección)</span>
                      </span>
                    </div>
                  )}

                  {/* Items List */}
                  <div className="mt-3.5 pt-3 border-t-2 border-[#161311]">
                    <p className="text-[11px] font-extrabold text-[#161311] mb-1.5 uppercase tracking-wider font-baloo">
                      Detalle del pedido:
                    </p>
                    <ul className="space-y-1 pl-2 border-l-3 border-[#E8291D]">
                      {order.items && order.items.map((item, idx) => (
                        <li key={idx} className="text-xs font-bold text-gray-800">
                          <span className="font-black text-[#E8291D] bg-red-100 px-1 py-0.5 rounded mr-1">
                            {item.quantity}x
                          </span>
                          {item.name}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Notes Card */}
                  {order.notes && (
                    <div className="mt-3 bg-[#F3E3BE]/50 p-2.5 rounded-xl border-2 border-[#161311] text-xs font-medium text-[#161311] leading-relaxed flex items-start gap-1.5">
                      <FileText className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-gray-600" />
                      <span>"{order.notes}"</span>
                    </div>
                  )}
                </div>

                {/* Subtotals & Stock Processing Controls */}
                <div className="mt-4 border-t-2 border-[#161311] pt-3 flex flex-col justify-end gap-3">
                  <div className="flex justify-between items-center text-xs text-[#161311] font-semibold bg-gray-100 border-2 border-[#161311] px-3 py-2 rounded-xl">
                    <div>
                      Subtotal: <span className="font-bold">{formatCurrency(order.subtotal || 0)}</span>
                    </div>
                    <div>
                      Envío: <span className="font-bold">{order.deliveryFee > 0 ? formatCurrency(order.deliveryFee) : 'Gratis'}</span>
                    </div>
                    <div className="text-sm font-extrabold text-[#E8291D]">
                      Total: {formatCurrency(order.total || 0)}
                    </div>
                  </div>

                  {order.stockProcessed ? (
                    <div className="w-full inline-flex items-center justify-center gap-1.5 bg-[#B4DE3A] text-[#161311] font-black border-2 border-[#161311] py-2.5 px-3 rounded-xl text-xs min-h-[44px]">
                      <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                      <span>Stock Confirmado</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleConfirmOrder(order.id)}
                      className="w-full inline-flex items-center justify-center gap-1.5 bg-[#E8291D] hover:bg-red-700 text-white font-extrabold border-2 border-[#161311] shadow-[3px_3px_0px_#161311] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none py-2.5 px-3 rounded-xl text-xs transition-all min-h-[44px]"
                    >
                      <AlertCircle className="w-4 h-4 stroke-[2.5]" />
                      <span>Confirmar y Descontar Stock</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
