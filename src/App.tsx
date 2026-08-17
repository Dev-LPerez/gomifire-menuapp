import React, { useState, useEffect } from 'react';
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  addDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './config/firebase';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ProductCard } from './components/ProductCard';
import { Cart } from './components/Cart';
import { DesktopCart } from './components/DesktopCart';
import { FloatingCartBar } from './components/FloatingCartBar';
import { Login } from './components/Login';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import type { Product, CartItem, ViewState } from './types';
import { EyeOff, Sparkles, X, Flame } from 'lucide-react';

export const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('menu');
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [deliveryFeeActive, setDeliveryFeeActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // Selected category filter / active scroll section
  const [activeCategory, setActiveCategory] = useState<string>('Todos');

  // Image lightbox modal state
  const [previewImage, setPreviewImage] = useState<{ url: string; name: string } | null>(null);

  const BASE_WHATSAPP_URL = 'https://wa.me/573148969941';

  // Check local session storage for active admin login
  useEffect(() => {
    const isSessionActive = localStorage.getItem('admin_session') === 'true';
    if (isSessionActive) {
      setView('admin');
    }
  }, []);

  // Real-time DB listeners for Products and settings
  useEffect(() => {
    const productsCol = collection(db, 'products');
    const q = query(productsCol, orderBy('order', 'asc'));

    const unsubscribeProducts = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[];
      setProducts(items);
      setLoading(false);
    }, (err) => {
      console.error("Error reading products:", err);
      setLoading(false);
    });

    const settingsRef = doc(db, 'settings', 'config');
    const unsubscribeSettings = onSnapshot(settingsRef, (docSnap) => {
      if (docSnap.exists()) {
        setDeliveryFeeActive(!!docSnap.data().deliveryFeeActive);
      }
    });

    return () => {
      unsubscribeProducts();
      unsubscribeSettings();
    };
  }, []);

  // Cart operations
  const handleAddToCart = (product: Product) => {
    const isAvailable = product.stock > 0;
    if (!isAvailable) return;

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      const discountedPrice = product.discount > 0
        ? product.price * (1 - product.discount / 100)
        : product.price;

      if (existing) {
        if (existing.quantity >= product.stock) {
          alert('No hay más unidades disponibles de este producto.');
          return prevCart;
        }
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [
          ...prevCart,
          {
            id: product.id,
            name: product.name,
            price: discountedPrice,
            quantity: 1,
            cost: product.cost || 0,
          },
        ];
      }
    });
  };

  const handleUpdateQuantity = (productId: string, change: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === productId);
      if (!existing) return prevCart;

      const newQty = existing.quantity + change;
      if (newQty <= 0) {
        const updated = prevCart.filter((item) => item.id !== productId);
        if (updated.length === 0) setIsCartOpen(false);
        return updated;
      }
      if (change > 0 && newQty > product.stock) {
        alert('No hay más unidades disponibles en el inventario.');
        return prevCart;
      }

      return prevCart.map((item) =>
        item.id === productId ? { ...item, quantity: newQty } : item
      );
    });
  };

  // Submit order to Firestore and generate WhatsApp payload redirect
  const handleSubmitOrder = async (deliveryDetails: {
    paymentMethod: 'Efectivo' | 'Transferencia';
    receiverName: string;
    notes: string;
    location: { latitude: number; longitude: number } | null;
  }) => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = deliveryFeeActive ? 2000 : 0;
    const total = subtotal + deliveryFee;

    const orderData = {
      items: cart,
      subtotal,
      deliveryFee,
      total,
      paymentMethod: deliveryDetails.paymentMethod,
      receiverName: deliveryDetails.receiverName,
      notes: deliveryDetails.notes,
      location: deliveryDetails.location,
      createdAt: serverTimestamp(),
      stockProcessed: false,
    };

    // Save doc to Firestore
    await addDoc(collection(db, 'orders'), orderData);

    // Format WhatsApp redirect payload
    const formatCurrency = (val: number) =>
      new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0,
      }).format(val);

    let message = '¡Hola GomiFire! Quisiera hacer el siguiente pedido:\n\n';
    cart.forEach((item) => {
      message += `*${item.quantity}x* ${item.name} - ${formatCurrency(item.price * item.quantity)}\n`;
    });

    message += `\n*Subtotal:* ${formatCurrency(subtotal)}`;
    message += `\n*Domicilio:* ${deliveryFee > 0 ? formatCurrency(deliveryFee) : 'GRATIS'}`;
    message += `\n*Total a Pagar:* ${formatCurrency(total)}`;
    message += `\n\n*Método de Pago:* ${deliveryDetails.paymentMethod}`;

    let deliveryInfo = '';
    if (deliveryDetails.receiverName) {
      deliveryInfo += `\n*Recibe:* ${deliveryDetails.receiverName}`;
    }
    if (deliveryDetails.location) {
      const mapsLink = `https://maps.google.com/?q=${deliveryDetails.location.latitude},${deliveryDetails.location.longitude}`;
      deliveryInfo += `\n*Mi ubicación GPS es:*\n${mapsLink}`;
    }
    if (deliveryDetails.notes) {
      deliveryInfo += `\n\n*Notas Adicionales:*\n${deliveryDetails.notes}`;
    }

    if (deliveryInfo.trim()) {
      message += `\n\n--- DATOS DE ENTREGA ---${deliveryInfo}`;
    }

    // Open WhatsApp Web / App
    window.location.href = `${BASE_WHATSAPP_URL}?text=${encodeURIComponent(message)}`;

    // Reset Cart
    setCart([]);
    setIsCartOpen(false);
  };

  const handleShowImage = (imageUrl: string, name: string) => {
    setPreviewImage({ url: imageUrl, name });
  };

  // Unique category list
  const uniqueCategories = Array.from(new Set(products.map((p) => p.category)));
  const categoryNavItems = ['Todos', ...uniqueCategories];

  // Group products by category section
  const groupedProducts = uniqueCategories.reduce((acc, cat) => {
    acc[cat] = products.filter((p) => p.category === cat);
    return acc;
  }, {} as Record<string, Product[]>);

  // Smooth scroll to category section animation
  const handleScrollToCategory = (categoryName: string) => {
    setActiveCategory(categoryName);
    if (categoryName === 'Todos') {
      const topElem = document.getElementById('menu-top');
      if (topElem) {
        topElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      const sectionElem = document.getElementById(`category-section-${categoryName}`);
      if (sectionElem) {
        sectionElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  // Loading Screen
  if (loading && view !== 'admin') {
    return (
      <div className="min-h-screen min-h-[100dvh] flex flex-col items-center justify-center bg-[#F3E3BE] text-[#161311]">
        <div className="w-10 h-10 border-4 border-[#161311] border-t-[#E8291D] rounded-full animate-spin"></div>
        <p className="text-[#161311] font-bold text-xs mt-4 font-space">Cargando Menú GomiFire...</p>
      </div>
    );
  }

  // Admin Dashboard View
  if (view === 'admin') {
    return <AdminDashboard onLogout={() => setView('menu')} />;
  }

  // Login View
  if (view === 'login') {
    return (
      <div className="min-h-screen min-h-[100dvh] flex items-center justify-center p-4 bg-[#F3E3BE] relative">
        <div className="absolute inset-0 bg-halftone pointer-events-none"></div>
        <Login onBack={() => setView('menu')} onLoginSuccess={() => setView('admin')} />
      </div>
    );
  }

  // Client Storefront View
  return (
    <div className="min-h-screen min-h-[100dvh] pb-24 py-4 sm:py-8 px-3 sm:px-6 max-w-lg lg:max-w-6xl mx-auto flex flex-col justify-between relative bg-[#F3E3BE]">
      {/* Outer Kraft Paper Halftone Pattern */}
      <div className="absolute inset-0 bg-halftone pointer-events-none"></div>

      {/* Main Printed Bag Container Sheet */}
      <div id="menu-top" className="w-full bg-white rounded-3xl shadow-[6px_6px_0px_#161311] border-3 border-[#161311] p-4 sm:p-7 relative z-10">
        
        {/* Desktop 2-Column Layout Grid */}
        <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-start">
          
          {/* Left Column (Desktop Sidebar: 5 cols / Mobile: full width) */}
          <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-6">
            <Header onAdminTrigger={() => setView('login')} />

            {/* Non-clipped Responsive Categories Navigation Bar */}
            <div className="bg-white/95 backdrop-blur-xs p-3 rounded-2xl border-2 border-[#161311] shadow-[3px_3px_0px_#161311]">
              <span className="text-[10px] font-extrabold text-[#161311] uppercase tracking-widest block mb-2 text-center font-space">
                Categorías
              </span>
              <div className="flex flex-wrap gap-2 justify-center">
                {categoryNavItems.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleScrollToCategory(cat)}
                    className={`text-xs font-bold py-2 px-3.5 rounded-xl border-2 border-[#161311] transition-all flex-shrink-0 focus:outline-none min-h-[40px] ${
                      activeCategory === cat
                        ? 'bg-[#E8291D] text-white shadow-[2px_2px_0px_#161311] scale-102'
                        : 'bg-[#FFC72C] text-[#161311] shadow-[1.5px_1.5px_0px_#161311] hover:bg-yellow-400'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Desktop Real-time Cart Widget */}
            <div className="hidden lg:block">
              <DesktopCart
                cart={cart}
                isDeliveryFeeActive={deliveryFeeActive}
                onUpdateQuantity={handleUpdateQuantity}
                onSubmitOrder={handleSubmitOrder}
              />
            </div>

            {/* Footer Links */}
            <div className="hidden lg:block">
              <Footer />
            </div>
          </div>

          {/* Right Column (Desktop Catalog: 7 cols / Mobile: full width) */}
          <div className="lg:col-span-7 space-y-8 mt-6 lg:mt-0">
            <main className="space-y-8">
              {products.length === 0 ? (
                <div className="text-center py-10 bg-[#F3E3BE]/50 rounded-2xl border-2 border-[#161311]">
                  <EyeOff className="w-8 h-8 text-[#161311] mx-auto mb-2" />
                  <p className="text-[#161311] font-bold text-xs font-baloo">No hay productos disponibles</p>
                  <p className="text-[11px] text-gray-600 mt-0.5 font-space">Intenta recargar en unos minutos.</p>
                </div>
              ) : (
                Object.entries(groupedProducts).map(([categoryName, categoryProducts]) => (
                  <section
                    key={categoryName}
                    id={`category-section-${categoryName}`}
                    className="space-y-3 pt-2 scroll-mt-24"
                  >
                    {/* Category Section Divider Header */}
                    <div className="flex items-center justify-between bg-[#FFC72C] px-3.5 py-2 rounded-xl border-2 border-[#161311] shadow-[3px_3px_0px_#161311]">
                      <div className="flex items-center gap-2">
                        <Flame className="w-4.5 h-4.5 text-[#E8291D] fill-[#E8291D]" />
                        <h2 className="font-baloo font-extrabold text-base text-[#161311] uppercase tracking-wide">
                          {categoryName}
                        </h2>
                      </div>
                      <span className="text-[11px] font-space font-extrabold bg-[#161311] text-white px-2 py-0.5 rounded-md border border-[#161311]">
                        {categoryProducts.length} {categoryProducts.length === 1 ? 'opción' : 'opciones'}
                      </span>
                    </div>

                    {/* Products Grid in this category */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {categoryProducts.map((product) => {
                        const item = cart.find((i) => i.id === product.id);
                        const quantityInCart = item ? item.quantity : 0;
                        return (
                          <ProductCard
                            key={product.id}
                            product={product}
                            quantityInCart={quantityInCart}
                            onAddToCart={handleAddToCart}
                            onShowImage={handleShowImage}
                          />
                        );
                      })}
                    </div>
                  </section>
                ))
              )}
            </main>

            <div className="lg:hidden">
              <Footer />
            </div>
          </div>

        </div>
      </div>

      {/* Floating Bottom Cart Notification Bar (Mobile Only) */}
      <div className="lg:hidden">
        <FloatingCartBar
          cart={cart}
          isDeliveryFeeActive={deliveryFeeActive}
          onOpenCart={() => setIsCartOpen(true)}
        />
      </div>

      {/* Bottom Sheet Drawer Cart Modal (Mobile Only) */}
      <div className="lg:hidden">
        <Cart
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          cart={cart}
          isDeliveryFeeActive={deliveryFeeActive}
          onUpdateQuantity={handleUpdateQuantity}
          onSubmitOrder={handleSubmitOrder}
        />
      </div>

      {/* Lightbox Image Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative bg-white p-2.5 rounded-2xl shadow-[6px_6px_0px_#161311] max-w-sm w-full animate-scaleUp overflow-hidden border-3 border-[#161311] text-[#161311]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              className="absolute top-3 right-3 bg-[#FFC72C] text-[#161311] rounded-full h-9 w-9 text-lg font-bold flex items-center justify-center border-2 border-[#161311] shadow-[2px_2px_0px_#161311] focus:outline-none min-h-[44px] min-w-[44px]"
              aria-label="Cerrar vista previa"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>
            <img
              src={previewImage.url}
              alt={previewImage.name}
              className="w-full h-auto rounded-xl object-contain max-h-[60vh] bg-[#F3E3BE]/40 border-2 border-[#161311]"
            />
            <div className="p-3 text-center font-baloo">
              <h4 className="font-extrabold text-[#161311] text-base flex items-center justify-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#E8291D]" />
                <span>{previewImage.name}</span>
              </h4>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default App;
