import React, { useState } from 'react';
import {
  ShoppingBag,
  MapPin,
  Plus,
  Minus,
  User,
  FileText,
  Send,
  Compass,
  Banknote,
  CreditCard,
  CheckCircle2
} from 'lucide-react';
import type { CartItem } from '../types';

interface DesktopCartProps {
  cart: CartItem[];
  isDeliveryFeeActive: boolean;
  onUpdateQuantity: (productId: string, change: number) => void;
  onSubmitOrder: (orderDetails: {
    paymentMethod: 'Efectivo' | 'Transferencia';
    receiverName: string;
    notes: string;
    location: { latitude: number; longitude: number } | null;
  }) => Promise<void>;
}

export const DesktopCart: React.FC<DesktopCartProps> = ({
  cart,
  isDeliveryFeeActive,
  onUpdateQuantity,
  onSubmitOrder,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'Efectivo' | 'Transferencia'>('Efectivo');
  const [receiverName, setReceiverName] = useState('');
  const [notes, setNotes] = useState('');
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationStatus, setLocationStatus] = useState('Aún no has compartido tu ubicación GPS.');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const DELIVERY_FEE_AMOUNT = 2000;
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = cart.length > 0 && isDeliveryFeeActive ? DELIVERY_FEE_AMOUNT : 0;
  const total = subtotal + deliveryFee;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Geolocalización no soportada.');
      return;
    }

    setLocationLoading(true);
    setLocationStatus('Obteniendo posición GPS...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setUserLocation(coords);
        setLocationLoading(false);
        setLocationStatus('Ubicación GPS confirmada.');
      },
      (error) => {
        setLocationLoading(false);
        console.error(error);
        setLocationStatus('No se pudo obtener la ubicación GPS.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!receiverName.trim()) {
      alert('Por favor ingresa el nombre de la persona que recibe el pedido.');
      return;
    }
    if (!userLocation) {
      const confirmNoLocation = window.confirm(
        'No has compartido tu ubicación GPS. ¿Deseas continuar? Asegúrate de detallar la dirección en las notas.'
      );
      if (!confirmNoLocation) return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitOrder({
        paymentMethod,
        receiverName: receiverName.trim(),
        notes: notes.trim(),
        location: userLocation,
      });
      setReceiverName('');
      setNotes('');
      setUserLocation(null);
      setLocationStatus('Aún no has compartido tu ubicación GPS.');
    } catch (error) {
      console.error(error);
      alert('Hubo un error al procesar tu pedido. Por favor intenta de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FFFDF7] rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] p-4 space-y-4 font-space">
      {/* Widget Header */}
      <div className="flex items-center justify-between pb-2.5 border-b-2 border-[#161311]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-[#FFC72C] text-[#161311] rounded-lg border-2 border-[#161311] shadow-[1.5px_1.5px_0px_#161311]">
            <ShoppingBag className="w-4 h-4 stroke-[2.5]" />
          </div>
          <h3 className="font-baloo font-extrabold text-base text-[#E8291D] uppercase tracking-wide">
            RESUMEN DE TU PEDIDO
          </h3>
        </div>
        <span className="text-[10px] font-extrabold bg-[#161311] text-white px-2 py-0.5 rounded border border-[#161311]">
          {cart.reduce((sum, item) => sum + item.quantity, 0)} items
        </span>
      </div>

      {cart.length === 0 ? (
        <div className="text-center py-6 bg-[#F3E3BE]/40 rounded-xl border-2 border-[#161311]">
          <p className="text-[#161311] font-bold text-xs font-baloo">Tu carrito está vacío</p>
          <p className="text-[11px] text-gray-600 mt-0.5">Haz clic en "+" en cualquier dulce para agregarlo.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Cart Items List */}
          <div className="space-y-2 bg-[#F3E3BE]/20 p-3 rounded-xl border-2 border-[#161311] max-h-[35vh] overflow-y-auto">
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-center text-[#161311] py-1.5 border-b border-gray-200 last:border-0 last:pb-0"
              >
                <div className="min-w-0 flex-1 pr-2">
                  <p className="font-extrabold text-[#161311] text-xs truncate font-baloo">{item.name}</p>
                  <p className="text-[10px] text-gray-600 font-medium">{formatCurrency(item.price)} c/u</p>
                </div>
                
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center border-2 border-[#161311] rounded-lg bg-white px-1 shadow-[1.5px_1.5px_0px_#161311]">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, -1)}
                      className="w-6 h-6 flex items-center justify-center text-[#161311] hover:text-red-600 focus:outline-none"
                      aria-label="Disminuir cantidad"
                    >
                      <Minus className="w-3 h-3 stroke-[3]" />
                    </button>
                    <span className="font-extrabold text-xs text-[#161311] px-1 min-w-[16px] text-center">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, 1)}
                      className="w-6 h-6 flex items-center justify-center text-[#161311] hover:text-green-600 focus:outline-none"
                      aria-label="Aumentar cantidad"
                    >
                      <Plus className="w-3 h-3 stroke-[3]" />
                    </button>
                  </div>
                  <span className="font-bold text-xs text-[#E8291D] w-14 text-right">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Pricing Totals */}
          <div className="bg-white p-3 rounded-xl border-2 border-[#161311] shadow-[2px_2px_0px_#161311] space-y-1">
            <div className="flex justify-between text-xs text-gray-700 font-semibold">
              <span>Subtotal:</span>
              <span className="font-bold text-[#161311]">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs items-center text-gray-700 font-semibold">
              <span>Domicilio:</span>
              <span>
                {isDeliveryFeeActive ? (
                  <span className="font-bold text-[#161311]">{formatCurrency(deliveryFee)}</span>
                ) : (
                  <span className="text-[#161311] font-extrabold px-1.5 py-0.5 bg-[#B4DE3A] border border-[#161311] rounded text-[9px] uppercase">
                    Gratis
                  </span>
                )}
              </span>
            </div>
            <div className="h-px bg-gray-200 my-1"></div>
            <div className="flex justify-between text-sm font-black text-[#161311]">
              <span>Total:</span>
              <span className="text-[#E8291D] font-bold">{formatCurrency(total)}</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-[11px] font-extrabold text-[#161311] mb-1 uppercase tracking-wider font-baloo">
              Método de Pago
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('Efectivo')}
                className={`py-1.5 px-2 rounded-xl border-2 border-[#161311] text-xs font-bold transition-all flex items-center justify-center gap-1 min-h-[38px] ${
                  paymentMethod === 'Efectivo'
                    ? 'bg-[#FFC72C] text-[#161311] shadow-[2px_2px_0px_#161311]'
                    : 'bg-white text-gray-600'
                }`}
              >
                <Banknote className="w-3.5 h-3.5" />
                <span>Efectivo</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Transferencia')}
                className={`py-1.5 px-2 rounded-xl border-2 border-[#161311] text-xs font-bold transition-all flex items-center justify-center gap-1 min-h-[38px] ${
                  paymentMethod === 'Transferencia'
                    ? 'bg-[#FFC72C] text-[#161311] shadow-[2px_2px_0px_#161311]'
                    : 'bg-white text-gray-600'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Transferencia</span>
              </button>
            </div>
          </div>

          {/* Receiver Name */}
          <div>
            <label htmlFor="desktop-receiver-name" className="block text-[11px] font-bold text-[#161311] mb-0.5 uppercase tracking-wider">
              Nombre de quien recibe
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-[#161311]">
                <User className="h-3.5 w-3.5" />
              </div>
              <input
                type="text"
                id="desktop-receiver-name"
                value={receiverName}
                onChange={(e) => setReceiverName(e.target.value)}
                className="block w-full pl-8 pr-2.5 py-2 text-sm rounded-xl sticker-input font-medium"
                placeholder="Ej: Juan Pérez"
                required
              />
            </div>
          </div>

          {/* GPS Location Button / Status */}
          <div>
            {!userLocation ? (
              <button
                type="button"
                onClick={handleGetLocation}
                disabled={locationLoading}
                className="w-full inline-flex items-center justify-center space-x-1.5 bg-blue-600 text-white font-bold text-xs py-2 px-3 rounded-xl border-2 border-[#161311] shadow-[2px_2px_0px_#161311] hover:bg-blue-700 transition-all min-h-[38px] disabled:opacity-50"
              >
                {locationLoading ? (
                  <Compass className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <MapPin className="w-3.5 h-3.5" />
                )}
                <span>{locationLoading ? 'Buscando GPS...' : 'Compartir Ubicación GPS'}</span>
              </button>
            ) : (
              <div className="flex items-center justify-between bg-[#B4DE3A] p-2 rounded-xl border-2 border-[#161311] text-xs">
                <span className="font-bold text-[#161311] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> GPS Confirmado
                </span>
                <button
                  type="button"
                  onClick={() => setUserLocation(null)}
                  className="text-[#E8291D] hover:underline font-bold text-[10px]"
                >
                  Cambiar
                </button>
              </div>
            )}
            <p className="text-[10px] text-gray-500 mt-0.5 font-medium">{locationStatus}</p>
          </div>

          {/* Additional Notes */}
          <div>
            <label htmlFor="desktop-notes" className="block text-[11px] font-bold text-[#161311] mb-0.5 uppercase tracking-wider">
              Notas de entrega
            </label>
            <div className="relative">
              <div className="absolute top-2 left-2.5 text-[#161311]">
                <FileText className="h-3.5 w-3.5" />
              </div>
              <textarea
                id="desktop-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="block w-full pl-8 pr-2.5 py-1.5 text-sm rounded-xl sticker-input font-medium"
                placeholder="Ej: Apto 302, reja negra..."
              ></textarea>
            </div>
          </div>

          {/* Submit Order Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center space-x-2 bg-[#B4DE3A] hover:bg-lime-400 text-[#161311] font-black font-baloo text-base py-2.5 px-4 rounded-xl border-3 border-[#161311] shadow-[3px_3px_0px_#161311] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50 min-h-[44px]"
          >
            <Send className="h-4.5 w-4.5 stroke-[2.5]" />
            <span>{isSubmitting ? 'Procesando...' : 'Hacer Pedido por WhatsApp'}</span>
          </button>
        </form>
      )}
    </div>
  );
};
