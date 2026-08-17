import React, { useEffect, useState } from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import type { CartItem } from '../types';

interface FloatingCartBarProps {
  cart: CartItem[];
  isDeliveryFeeActive: boolean;
  onOpenCart: () => void;
}

export const FloatingCartBar: React.FC<FloatingCartBarProps> = ({
  cart,
  isDeliveryFeeActive,
  onOpenCart,
}) => {
  const [animatePulse, setAnimatePulse] = useState(false);

  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = cart.length > 0 && isDeliveryFeeActive ? 2000 : 0;
  const total = subtotal + deliveryFee;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(value);
  };

  useEffect(() => {
    if (totalQuantity > 0) {
      setAnimatePulse(true);
      const timer = setTimeout(() => setAnimatePulse(false), 500);
      return () => clearTimeout(timer);
    }
  }, [totalQuantity]);

  if (cart.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 p-3 sm:p-4 bg-gradient-to-t from-[#F3E3BE] via-[#F3E3BE]/95 to-transparent select-none">
      <div className="max-w-lg mx-auto">
        <button
          type="button"
          onClick={onOpenCart}
          className={`w-full bg-[#E8291D] hover:bg-red-700 text-white p-3.5 sm:p-4 rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] flex items-center justify-between transition-all duration-150 transform active:translate-x-1 active:translate-y-1 active:shadow-[1px_1px_0px_#161311] min-h-[52px] ${
            animatePulse ? 'scale-102 ring-4 ring-[#FFC72C]' : ''
          }`}
          aria-label="Ver pedido"
        >
          {/* Item count badge */}
          <div className="flex items-center gap-3">
            <div className="relative bg-[#FFC72C] text-[#161311] p-2 rounded-xl flex items-center justify-center border-2 border-[#161311]">
              <ShoppingBag className="w-5 h-5 stroke-[2.5]" />
              <span className="absolute -top-2 -right-2 bg-[#FF2D78] text-white text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#161311]">
                {totalQuantity}
              </span>
            </div>
            <div className="text-left font-baloo">
              <span className="text-sm font-extrabold uppercase tracking-wider block leading-none">
                VER PEDIDO
              </span>
              <span className="text-xs font-bold text-white/90 block mt-0.5 font-space">
                {totalQuantity} {totalQuantity === 1 ? 'producto' : 'productos'}
              </span>
            </div>
          </div>

          {/* Total amount */}
          <div className="flex items-center gap-2">
            <span className="text-base sm:text-lg font-black font-space tracking-tight text-white">
              {formatCurrency(total)}
            </span>
            <div className="bg-[#161311] text-white p-1.5 rounded-lg border border-white/20">
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
