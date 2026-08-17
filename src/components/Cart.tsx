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
  CheckCircle2,
  X
} from 'lucide-react';
import type { CartItem } from '../types';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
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

export const Cart: React.FC<CartProps> = ({
  isOpen,
  onClose,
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
      setLocationStatus('Geolocalización no soportada por tu navegador.');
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
        setLocationStatus('Ubicación confirmada con éxito.');
      },
      (error) => {
        setLocationLoading(false);
        console.error(error);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationStatus('Permiso denegado. Habilita el GPS para compartir ubicación.');
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationStatus('Información de ubicación no disponible.');
            break;
          case error.TIMEOUT:
            setLocationStatus('Tiempo de espera agotado.');
            break;
          default:
            setLocationStatus('No se pudo obtener la ubicación.');
            break;
        }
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
      onClose();
    } catch (error) {
      console.error(error);
      alert('Hubo un error al procesar tu pedido. Por favor intenta de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/65 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-[6px_6px_0px_#161311] p-5 sm:p-6 border-3 border-[#161311] max-h-[90vh] overflow-y-auto animate-scaleUp relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Swipe Handle */}
        <div className="w-12 h-1.5 bg-[#161311] rounded-full mx-auto mb-3 sm:hidden"></div>

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-[#161311] mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#FFC72C] text-[#161311] rounded-xl border-2 border-[#161311] shadow-[2px_2px_0px_#161311]">
              <ShoppingBag className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#E8291D] font-baloo leading-tight">TU PEDIDO</h2>
              <p className="text-xs text-gray-600 font-medium font-space">Revisa tus dulces y completa el envío</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full text-[#161311] transition-colors focus:outline-none min-h-[44px] min-w-[44px] flex items-center justify-center border-2 border-[#161311]"
            aria-label="Cerrar pedido"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-8 bg-[#F3E3BE]/50 rounded-2xl border-2 border-[#161311]">
            <p className="text-[#161311] font-bold text-sm font-baloo">Tu carrito está vacío</p>
            <p className="text-xs text-gray-600 mt-1 font-space">Selecciona tus dulces del menú para agregarlos.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 font-space">
            {/* Cart Items List */}
            <div className="space-y-2 bg-[#F3E3BE]/30 p-3.5 rounded-2xl border-2 border-[#161311] max-h-[30vh] overflow-y-auto">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center text-[#161311] py-2 border-b border-gray-200 last:border-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1 pr-3">
                    <p className="font-extrabold text-[#161311] text-xs sm:text-sm truncate font-baloo">{item.name}</p>
                    <p className="text-[11px] text-gray-600 font-medium">{formatCurrency(item.price)} c/u</p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className="flex items-center border-2 border-[#161311] rounded-xl bg-white px-1 shadow-[2px_2px_0px_#161311]">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        className="w-7 h-7 flex items-center justify-center text-[#161311] hover:text-red-600 focus:outline-none min-h-[32px] min-w-[32px]"
                        aria-label="Disminuir cantidad"
                      >
                        <Minus className="w-3.5 h-3.5 stroke-[3]" />
                      </button>
                      <span className="font-extrabold text-xs text-[#161311] px-1 min-w-[18px] text-center font-space">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        className="w-7 h-7 flex items-center justify-center text-[#161311] hover:text-green-600 focus:outline-none min-h-[32px] min-w-[32px]"
                        aria-label="Aumentar cantidad"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[3]" />
                      </button>
                    </div>
                    <span className="font-bold text-xs sm:text-sm text-[#E8291D] w-16 text-right font-space">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Pricing Totals */}
            <div className="bg-white p-3.5 rounded-2xl border-2 border-[#161311] shadow-[3px_3px_0px_#161311] space-y-1.5">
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
                    <span className="text-[#161311] font-extrabold px-2 py-0.5 bg-[#B4DE3A] border border-[#161311] rounded text-[10px] uppercase">
                      Gratis
                    </span>
                  )}
                </span>
              </div>
              <div className="h-px bg-gray-200 my-1"></div>
              <div className="flex justify-between text-base font-black text-[#161311]">
                <span>Total a pagar:</span>
                <span className="text-[#E8291D] text-lg font-space font-bold">{formatCurrency(total)}</span>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-3 bg-[#F3E3BE]/20 p-3.5 sm:p-4 rounded-2xl border-2 border-[#161311]">
              {/* Payment Selector */}
              <div>
                <label className="block text-xs font-extrabold text-[#161311] mb-1.5 text-center uppercase tracking-wider font-baloo">
                  Método de Pago
                </label>
                <div className="grid grid-cols-2 gap-2.5 max-w-xs mx-auto">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Efectivo')}
                    className={`min-h-[44px] py-2 px-3 rounded-xl border-2 border-[#161311] text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      paymentMethod === 'Efectivo'
                        ? 'bg-[#FFC72C] text-[#161311] shadow-[2.5px_2.5px_0px_#161311]'
                        : 'bg-white text-gray-600 shadow-none'
                    }`}
                  >
                    <Banknote className="w-4 h-4" />
                    <span>Efectivo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Transferencia')}
                    className={`min-h-[44px] py-2 px-3 rounded-xl border-2 border-[#161311] text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      paymentMethod === 'Transferencia'
                        ? 'bg-[#FFC72C] text-[#161311] shadow-[2.5px_2.5px_0px_#161311]'
                        : 'bg-white text-gray-600 shadow-none'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Transferencia</span>
                  </button>
                </div>
              </div>

              {/* Receiver Name */}
              <div>
                <label htmlFor="modal-receiver-name" className="block text-xs font-bold text-[#161311] mb-1 uppercase tracking-wider">
                  Nombre de quien recibe
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#161311]">
                    <User className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    id="modal-receiver-name"
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                    className="block w-full pl-9 pr-3 py-2.5 text-base rounded-xl sticker-input font-medium"
                    placeholder="Ej: Juan Pérez"
                    required
                  />
                </div>
              </div>

              {/* GPS Location */}
              <div>
                <label className="block text-xs font-bold text-[#161311] mb-1 uppercase tracking-wider">
                  Ubicación de Entrega
                </label>
                
                {!userLocation ? (
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={handleGetLocation}
                      disabled={locationLoading}
                      className="w-full inline-flex items-center justify-center space-x-2 bg-blue-600 text-white font-bold text-xs min-h-[44px] py-2 px-4 rounded-xl border-2 border-[#161311] shadow-[3px_3px_0px_#161311] hover:bg-blue-700 transition-all active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50"
                    >
                      {locationLoading ? (
                        <Compass className="w-4 h-4 animate-spin" />
                      ) : (
                        <MapPin className="w-4 h-4" />
                      )}
                      <span>{locationLoading ? 'Buscando posición GPS...' : 'Compartir Ubicación GPS'}</span>
                    </button>
                    <p className="text-[11px] text-gray-600 mt-1 font-medium">
                      {locationStatus}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <iframe
                      title="Ubicación GPS seleccionada"
                      src={`https://maps.google.com/maps?q=${userLocation.latitude},${userLocation.longitude}&hl=es&z=17&output=embed`}
                      className="w-full h-32 rounded-xl border-2 border-[#161311] shadow-inner"
                      loading="lazy"
                    ></iframe>
                    <div className="flex items-center justify-between bg-[#B4DE3A] p-2 rounded-xl border-2 border-[#161311] text-xs">
                      <span className="font-bold text-[#161311] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> GPS Confirmado
                      </span>
                      <button
                        type="button"
                        onClick={() => setUserLocation(null)}
                        className="text-[#E8291D] hover:underline font-bold text-[11px]"
                      >
                        Cambiar
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Delivery Notes */}
              <div>
                <label htmlFor="modal-delivery-notes" className="block text-xs font-bold text-[#161311] mb-1 uppercase tracking-wider">
                  Notas Adicionales
                </label>
                <div className="relative">
                  <div className="absolute top-2.5 left-3 text-[#161311]">
                    <FileText className="h-4 w-4" />
                  </div>
                  <textarea
                    id="modal-delivery-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                    className="block w-full pl-9 pr-3 py-2 text-base rounded-xl sticker-input font-medium"
                    placeholder="Ej: Apto 302, reja negra. Llamar antes de entregar."
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Submit Order Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center space-x-2 bg-[#B4DE3A] hover:bg-lime-400 text-[#161311] font-black font-baloo text-lg min-h-[50px] py-3 px-6 rounded-xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all disabled:opacity-50"
            >
              <Send className="h-5 w-5 stroke-[2.5]" />
              <span>{isSubmitting ? 'Procesando...' : 'Hacer Pedido por WhatsApp'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
