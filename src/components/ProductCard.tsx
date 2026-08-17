import React, { useState } from 'react';
import { Plus, Check, Eye, Package, Zap } from 'lucide-react';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  quantityInCart: number;
  onAddToCart: (product: Product) => void;
  onShowImage: (imageUrl: string, name: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  quantityInCart,
  onAddToCart,
  onShowImage,
}) => {
  const [isAdded, setIsAdded] = useState(false);

  const availableStock = product.stock || 0;
  const isAvailable = availableStock > 0;
  const hasDiscount = product.discount > 0;
  const canAddToCart = isAvailable && quantityInCart < availableStock;

  const discountedPrice = hasDiscount
    ? product.price * (1 - product.discount / 100)
    : product.price;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canAddToCart) return;
    setIsAdded(true);
    onAddToCart(product);
    setTimeout(() => {
      setIsAdded(false);
    }, 1200);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div
      className={`relative p-3.5 bg-white rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] transition-all select-none ${
        isAvailable
          ? 'active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_#161311]'
          : 'opacity-70 bg-gray-50'
      }`}
    >
      {/* Badges */}
      {!isAvailable && (
        <span className="absolute -top-2 -left-2 z-10 bg-[#E8291D] text-white font-extrabold text-[10px] uppercase tracking-wider py-0.5 px-2 rounded-md border-2 border-[#161311] shadow-[1.5px_1.5px_0px_#161311]">
          Agotado
        </span>
      )}
      {isAvailable && hasDiscount && (
        <span className="absolute -top-2 -left-2 z-10 bg-[#FF2D78] text-white font-extrabold text-[10px] tracking-wider py-0.5 px-2.5 rounded-md border-2 border-[#161311] shadow-[1.5px_1.5px_0px_#161311]">
          -{product.discount}%
        </span>
      )}

      {/* ========================================================= */}
      {/* 1. MOBILE LAYOUT (< lg): Original Horizontal Row Card     */}
      {/* ========================================================= */}
      <div className="flex lg:hidden items-center justify-between">
        {/* Left: Thumbnail Image & Details */}
        <div className="flex items-center space-x-3 flex-1 min-w-0 pr-2">
          {product.imageUrl ? (
            <div
              className="relative group flex-shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 border-[#161311] shadow-[2px_2px_0px_#161311] bg-white"
              onClick={() => product.imageUrl && onShowImage(product.imageUrl, product.name)}
            >
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-14 h-14 object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Eye className="w-4 h-4 text-white" />
              </div>
            </div>
          ) : (
            <div className="w-14 h-14 bg-[#FFC72C] rounded-xl flex items-center justify-center flex-shrink-0 border-2 border-[#161311] shadow-[2px_2px_0px_#161311] text-[#161311]">
              <Package className="w-6 h-6 stroke-[2]" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="font-extrabold text-[#161311] text-xs sm:text-sm leading-tight font-baloo break-words">
              {product.name}
            </h3>
            
            {/* Stock Info */}
            {isAvailable ? (
              availableStock <= 2 ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#E8291D] bg-red-100 px-1.5 py-0.5 rounded border border-[#161311] mt-0.5">
                  <Zap className="w-3 h-3 fill-[#E8291D]" /> Útimas {availableStock} u.
                </span>
              ) : (
                <span className="inline-flex items-center text-[10px] font-bold text-[#161311] bg-[#B4DE3A] px-1.5 py-0.5 rounded border border-[#161311] mt-0.5">
                  {availableStock} disponibles
                </span>
              )
            ) : (
              <span className="text-[10px] font-bold text-red-600 block mt-0.5">
                Sin stock disponible
              </span>
            )}
          </div>
        </div>

        {/* Right: Prices & Add Button */}
        <div className="flex items-center space-x-2.5 flex-shrink-0">
          <div className="text-right font-space">
            {hasDiscount ? (
              <>
                <del className="text-[10px] text-gray-500 block -mb-0.5">
                  {formatCurrency(product.price)}
                </del>
                <span className="font-bold text-sm sm:text-base text-[#E8291D]">
                  {formatCurrency(discountedPrice)}
                </span>
              </>
            ) : (
              <span className="font-bold text-sm sm:text-base text-[#161311]">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!canAddToCart}
            aria-label={`Agregar ${product.name} al carrito`}
            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center border-2 border-[#161311] transition-all focus:outline-none min-h-[40px] min-w-[40px] ${
              isAdded
                ? 'bg-[#B4DE3A] text-[#161311] shadow-[1px_1px_0px_#161311] translate-x-0.5 translate-y-0.5'
                : canAddToCart
                ? 'bg-[#E8291D] hover:bg-red-700 text-white shadow-[3px_3px_0px_#161311] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#161311]'
                : 'bg-gray-200 text-gray-400 border-gray-300 shadow-none cursor-not-allowed'
            }`}
          >
            {isAdded ? (
              <Check className="w-5 h-5 stroke-[3]" />
            ) : (
              <Plus className="w-5 h-5 stroke-[3]" />
            )}
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. DESKTOP LAYOUT (>= lg): Vertical Sticker Card          */}
      {/* ========================================================= */}
      <div className="hidden lg:flex flex-col justify-between h-full">
        <div>
          {/* Image Box */}
          <div
            className="w-full h-36 rounded-xl border-2 border-[#161311] shadow-[2px_2px_0px_#161311] overflow-hidden bg-[#F3E3BE]/40 relative group cursor-pointer flex items-center justify-center mb-3"
            onClick={() => product.imageUrl && onShowImage(product.imageUrl, product.name)}
          >
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full bg-[#FFC72C]/30 flex flex-col items-center justify-center text-[#161311]">
                <Package className="w-10 h-10 stroke-[1.8] mb-1" />
                <span className="text-[10px] font-extrabold uppercase font-baloo">GomiFire</span>
              </div>
            )}
            {product.imageUrl && (
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Eye className="w-6 h-6 text-white" />
              </div>
            )}
          </div>

          {/* Product Title */}
          <h3 className="font-extrabold text-[#161311] text-sm leading-snug font-baloo mb-1.5">
            {product.name}
          </h3>

          {/* Stock Info */}
          <div className="mb-3">
            {isAvailable ? (
              availableStock <= 2 ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#E8291D] bg-red-100 px-2 py-0.5 rounded border border-[#161311]">
                  <Zap className="w-3 h-3 fill-[#E8291D]" /> Últimas {availableStock} u.
                </span>
              ) : (
                <span className="inline-flex items-center text-[10px] font-bold text-[#161311] bg-[#B4DE3A] px-2 py-0.5 rounded border border-[#161311]">
                  {availableStock} disponibles
                </span>
              )
            ) : (
              <span className="text-[10px] font-bold text-red-600 block">
                Sin stock disponible
              </span>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-end justify-between border-t-2 border-[#161311] pt-2.5 mt-2">
          <div className="font-space">
            <span className="text-[10px] text-gray-500 font-bold block uppercase tracking-wider -mb-0.5">Precio</span>
            {hasDiscount ? (
              <div className="flex items-baseline gap-1.5">
                <span className="font-bold text-base text-[#E8291D]">
                  {formatCurrency(discountedPrice)}
                </span>
                <del className="text-[11px] text-gray-400">
                  {formatCurrency(product.price)}
                </del>
              </div>
            ) : (
              <span className="font-bold text-base text-[#161311]">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!canAddToCart}
            aria-label={`Agregar ${product.name} al carrito`}
            className={`h-10 px-3.5 rounded-xl flex items-center gap-1.5 border-2 border-[#161311] font-bold text-xs transition-all focus:outline-none min-h-[40px] ${
              isAdded
                ? 'bg-[#B4DE3A] text-[#161311] shadow-[1px_1px_0px_#161311] translate-x-0.5 translate-y-0.5'
                : canAddToCart
                ? 'bg-[#E8291D] hover:bg-red-700 text-white shadow-[3px_3px_0px_#161311] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#161311]'
                : 'bg-gray-200 text-gray-400 border-gray-300 shadow-none cursor-not-allowed'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-4 h-4 stroke-[3]" />
                <span>¡Listo!</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Agregar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
