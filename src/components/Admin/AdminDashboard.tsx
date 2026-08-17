import React, { useState, useEffect } from 'react';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import {
  ShoppingBag,
  Package,
  TrendingUp,
  LogOut,
  Menu,
  X,
  Truck,
  Flame,
  ShieldCheck
} from 'lucide-react';
import { AdminOrders } from './AdminOrders';
import { AdminProducts } from './AdminProducts';
import { AdminFinances } from './AdminFinances';

interface AdminDashboardProps {
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'finances'>('orders');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [deliveryFeeActive, setDeliveryFeeActive] = useState(false);

  // Sync delivery settings in real-time
  useEffect(() => {
    const settingsRef = doc(db, 'settings', 'config');
    const unsubscribe = onSnapshot(settingsRef, (docSnap) => {
      if (docSnap.exists()) {
        setDeliveryFeeActive(!!docSnap.data().deliveryFeeActive);
      }
    }, (error) => {
      console.error("Error fetching settings:", error);
    });
    return () => unsubscribe();
  }, []);

  const handleToggleDeliveryFee = async () => {
    try {
      const settingsRef = doc(db, 'settings', 'config');
      await updateDoc(settingsRef, {
        deliveryFeeActive: !deliveryFeeActive
      });
    } catch (error) {
      console.error("Error updating settings:", error);
      alert("No se pudo actualizar la configuración en Firestore.");
    }
  };

  const handleLogout = () => {
    if (window.confirm("¿Deseas cerrar la sesión de administración?")) {
      localStorage.removeItem('admin_session');
      onLogout();
    }
  };

  return (
    <div className="min-h-screen min-h-[100dvh] flex flex-col lg:flex-row bg-[#F3E3BE] text-[#161311] relative font-space">
      {/* Outer Halftone Dots Overlay */}
      <div className="absolute inset-0 bg-halftone pointer-events-none"></div>

      {/* Mobile Top Bar */}
      <header className="bg-white border-b-3 border-[#161311] px-4 py-3 flex items-center justify-between lg:hidden sticky top-0 z-30 shadow-[0px_3px_0px_#161311] min-h-[56px]">
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 rounded-xl text-[#161311] border-2 border-[#161311] hover:bg-gray-100 min-h-[44px] min-w-[44px] flex items-center justify-center shadow-[1.5px_1.5px_0px_#161311]"
          aria-label="Abrir menú"
        >
          <Menu className="w-6 h-6 stroke-[2.5]" />
        </button>
        <span className="text-lg font-black font-baloo text-[#E8291D] tracking-tight flex items-center gap-1.5">
          <Flame className="w-5 h-5 fill-[#E8291D] text-[#E8291D]" />
          <span>GOMIFIRE ADMIN</span>
        </span>
        <div className="w-11"></div>
      </header>

      {/* Sidebar overlay for mobile */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-white border-r-3 border-[#161311] flex flex-col justify-between z-50 transform lg:transform-none lg:sticky lg:top-0 lg:h-screen transition-transform duration-200 ease-out shadow-[4px_0px_0px_#161311] ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Sidebar Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b-3 border-[#161311] bg-[#FFC72C]">
            <div className="flex items-center gap-2.5">
              <img src="/gomifire.jpg" alt="Logo GomiFire" className="w-8 h-8 rounded-full border-2 border-[#161311] object-cover shadow-[1.5px_1.5px_0px_#161311]" />
              <span className="text-base font-black font-baloo text-[#161311] tracking-tight flex items-center gap-1">
                PANEL CONTROL
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden p-2 rounded-lg text-[#161311] border-2 border-[#161311] hover:bg-white min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Cerrar menú"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="mt-5 px-3 space-y-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('orders');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-extrabold text-xs sm:text-sm border-2 border-[#161311] transition-all min-h-[44px] ${
                activeTab === 'orders'
                  ? 'bg-[#E8291D] text-white shadow-[3px_3px_0px_#161311]'
                  : 'bg-white text-[#161311] hover:bg-gray-50 shadow-[1.5px_1.5px_0px_#161311]'
              }`}
            >
              <ShoppingBag className="w-4.5 h-4.5 stroke-[2.5]" />
              <span>Gestión Pedidos</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('products');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-extrabold text-xs sm:text-sm border-2 border-[#161311] transition-all min-h-[44px] ${
                activeTab === 'products'
                  ? 'bg-[#E8291D] text-white shadow-[3px_3px_0px_#161311]'
                  : 'bg-white text-[#161311] hover:bg-gray-50 shadow-[1.5px_1.5px_0px_#161311]'
              }`}
            >
              <Package className="w-4.5 h-4.5 stroke-[2.5]" />
              <span>Inventario Productos</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('finances');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-extrabold text-xs sm:text-sm border-2 border-[#161311] transition-all min-h-[44px] ${
                activeTab === 'finances'
                  ? 'bg-[#E8291D] text-white shadow-[3px_3px_0px_#161311]'
                  : 'bg-white text-[#161311] hover:bg-gray-50 shadow-[1.5px_1.5px_0px_#161311]'
              }`}
            >
              <TrendingUp className="w-4.5 h-4.5 stroke-[2.5]" />
              <span>Análisis Financiero</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t-3 border-[#161311]">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-[#FF2D78] hover:bg-pink-600 text-white font-extrabold py-2.5 px-4 rounded-xl border-2 border-[#161311] shadow-[2.5px_2.5px_0px_#161311] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all text-xs min-h-[44px]"
          >
            <LogOut className="w-4 h-4 stroke-[2.5]" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Desktop Header */}
        <header className="bg-white border-b-3 border-[#161311] py-4 px-8 hidden lg:flex items-center justify-between sticky top-0 z-30 shadow-[0px_3px_0px_#161311]">
          <h1 className="text-lg font-extrabold font-baloo text-[#161311] tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#E8291D]" />
            {activeTab === 'orders' && 'HISTORIAL Y GESTIÓN DE PEDIDOS'}
            {activeTab === 'products' && 'CATÁLOGO E INVENTARIO DE PRODUCTOS'}
            {activeTab === 'finances' && 'BALANCE FINANCIERO Y RENDIMIENTO'}
          </h1>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 bg-[#FFC72C] border-2 border-[#161311] shadow-[2px_2px_0px_#161311] py-1.5 px-4 rounded-xl">
              <span className="text-xs font-extrabold text-[#161311] flex items-center gap-1.5 font-space">
                <Truck className="w-4 h-4 stroke-[2.5]" /> Cobrar Domicilio ($2.000)
              </span>
              <button
                type="button"
                onClick={handleToggleDeliveryFee}
                className={`relative inline-flex h-6 w-11 items-center rounded-full border-2 border-[#161311] transition-colors focus:outline-none ${
                  deliveryFeeActive ? 'bg-[#B4DE3A]' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-[#161311] transition-transform ${
                    deliveryFeeActive ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            <span className="text-xs font-bold text-gray-500 font-space">GomiFire Admin</span>
          </div>
        </header>

        {/* Mobile Settings Bar */}
        <div className="lg:hidden bg-[#FFC72C] border-b-3 border-[#161311] py-2.5 px-4 flex items-center justify-between shadow-[0px_2px_0px_#161311]">
          <span className="text-xs font-extrabold text-[#161311] flex items-center gap-1.5">
            <Truck className="w-4 h-4 stroke-[2.5]" /> Cobrar Domicilio ($2.000)
          </span>
          <button
            type="button"
            onClick={handleToggleDeliveryFee}
            className={`relative inline-flex h-6 w-11 items-center rounded-full border-2 border-[#161311] transition-colors focus:outline-none ${
              deliveryFeeActive ? 'bg-[#B4DE3A]' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-[#161311] transition-transform ${
                deliveryFeeActive ? 'translate-x-5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Dashboard Tabs Content */}
        <main className="p-4 sm:p-6 lg:p-8 flex-1 overflow-y-auto">
          {activeTab === 'orders' && <AdminOrders />}
          {activeTab === 'products' && <AdminProducts />}
          {activeTab === 'finances' && <AdminFinances />}
        </main>
      </div>
    </div>
  );
};
