import React, { useState, useEffect } from 'react';
import {
  collection,
  onSnapshot,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import {
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  TrendingUp,
  Image as ImageIcon,
  Inbox,
  X,
  Package,
  UploadCloud,
  CheckCircle2
} from 'lucide-react';
import type { Product } from '../../types';

export const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  
  // Form states
  const [productId, setProductId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [price, setPrice] = useState('');
  const [cost, setCost] = useState('');
  const [discount, setDiscount] = useState('0');
  const [stock, setStock] = useState('0');

  // Real-time catalog subscription
  useEffect(() => {
    const productsCol = collection(db, 'products');
    const q = query(productsCol, orderBy('order', 'asc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];
      setProducts(items);
      setLoading(false);
    }, (error) => {
      console.error("Error loading products:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const uniqueCategories = Array.from(new Set(products.map(p => p.category)));

  const handleOpenModal = (product?: Product) => {
    setUploadSuccess(false);
    setUploadingImage(false);
    if (product) {
      setProductId(product.id);
      setName(product.name);
      setCategory(product.category);
      setImageUrl(product.imageUrl || '');
      setPrice(product.price.toString());
      setCost(product.cost.toString());
      setDiscount(product.discount.toString());
      setStock(product.stock.toString());
    } else {
      setProductId(null);
      setName('');
      setCategory('');
      setImageUrl('');
      setPrice('');
      setCost('0');
      setDiscount('0');
      setStock('10');
    }
    setIsModalOpen(true);
  };

  // High-efficiency Canvas Compression to WebP (~25 KB)
  const compressLocalImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (e) => {
        const img = new Image();
        img.src = e.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDimension = 350; // Optimal thumbnail dimensions
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxDimension) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            }
          } else {
            if (height > maxDimension) {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // Export WebP with 0.82 quality for ultra fast rendering without CORS
            const webpDataUrl = canvas.toDataURL('image/webp', 0.82);
            resolve(webpDataUrl);
          } else {
            reject(new Error("No se pudo obtener el contexto del canvas."));
          }
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  // Local file upload handler
  const handleLocalImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    setUploadingImage(true);
    setUploadSuccess(false);

    try {
      const compressedWebpUrl = await compressLocalImage(file);
      setImageUrl(compressedWebpUrl);
      setUploadSuccess(true);
    } catch (err) {
      console.error("Error al procesar la imagen:", err);
      alert("No se pudo procesar la imagen seleccionada.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const parsedPrice = parseFloat(price);
    const parsedCost = parseFloat(cost);
    const parsedDiscount = parseInt(discount);
    const parsedStock = parseInt(stock);

    if (!name.trim() || !category.trim() || isNaN(parsedPrice) || isNaN(parsedCost) || isNaN(parsedDiscount) || isNaN(parsedStock)) {
      alert("Por favor completa todos los campos correctamente.");
      return;
    }

    const productData = {
      name: name.trim(),
      category: category.trim().toUpperCase(),
      imageUrl: imageUrl.trim() || null,
      price: parsedPrice,
      cost: parsedCost,
      discount: parsedDiscount,
      stock: parsedStock,
    };

    try {
      if (productId) {
        const productRef = doc(db, 'products', productId);
        await updateDoc(productRef, productData);
      } else {
        const newId = `prod_${Date.now()}`;
        const maxOrder = products.length > 0 ? Math.max(...products.map(p => p.order || 0)) : 0;
        const newProductRef = doc(db, 'products', newId);
        await setDoc(newProductRef, {
          ...productData,
          id: newId,
          order: maxOrder + 1
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving product:", error);
      alert("Hubo un error al guardar el producto en Firestore.");
    }
  };

  const handleDeleteProduct = async (id: string, productName: string) => {
    const confirmation = window.prompt(
      `Escribe "ELIMINAR" para borrar de forma permanente el producto "${productName}":`
    );
    if (confirmation === 'ELIMINAR') {
      try {
        await deleteDoc(doc(db, 'products', id));
      } catch (error) {
        console.error("Error deleting product:", error);
        alert('No se pudo eliminar el producto.');
      }
    } else if (confirmation !== null) {
      alert('Confirmación incorrecta. No se eliminó el producto.');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value);
  };

  const currentPrice = parseFloat(price) || 0;
  const currentCost = parseFloat(cost) || 0;
  const estimatedProfit = currentPrice - currentCost;

  return (
    <div className="space-y-5 font-space">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 sm:p-5 rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311]">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#161311] font-baloo">Catálogo de Productos</h2>
          <p className="text-xs text-gray-600 mt-0.5">Gestión de precios, costos e inventario activo</p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#E8291D] hover:bg-red-700 text-white font-extrabold text-xs sm:text-sm py-2.5 px-5 rounded-xl border-2 border-[#161311] shadow-[3px_3px_0px_#161311] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all min-h-[44px]"
        >
          <Plus className="w-4.5 h-4.5 stroke-[3]" />
          <span>Agregar Producto</span>
        </button>
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-[#161311] border-t-[#E8291D] mx-auto"></div>
          <p className="text-[#161311] text-xs mt-3 font-bold">Cargando inventario...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] flex flex-col items-center">
          <Inbox className="w-12 h-12 text-gray-400 mb-2.5" />
          <p className="text-[#161311] font-extrabold text-sm font-baloo">No hay productos registrados</p>
          <p className="text-xs text-gray-600 mt-1 max-w-xs leading-relaxed">
            Presiona el botón "Agregar Producto" para añadir elementos al menú.
          </p>
        </div>
      ) : (
        /* Products Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {products.map((product) => {
            const isLowStock = product.stock <= 2;
            const isOutOfStock = product.stock === 0;
            const profit = product.price - product.cost;
            const discountedPrice = product.discount > 0 
              ? product.price * (1 - product.discount / 100) 
              : product.price;
            
            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl p-4 border-3 border-[#161311] shadow-[4px_4px_0px_#161311] transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top Badge Strip */}
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-[#FFC72C] text-[#161311] border-2 border-[#161311] rounded-md shadow-[1.5px_1.5px_0px_#161311]">
                      {product.category}
                    </span>
                    {isOutOfStock ? (
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-[#E8291D] text-white border-2 border-[#161311] rounded-md flex items-center gap-1 shadow-[1.5px_1.5px_0px_#161311]">
                        <AlertTriangle className="w-3 h-3 stroke-[2.5]" /> Agotado
                      </span>
                    ) : isLowStock ? (
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-[#FF2D78] text-white border-2 border-[#161311] rounded-md flex items-center gap-1 shadow-[1.5px_1.5px_0px_#161311]">
                        <AlertTriangle className="w-3 h-3 stroke-[2.5]" /> Stock Bajo ({product.stock})
                      </span>
                    ) : (
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-[#B4DE3A] text-[#161311] border-2 border-[#161311] rounded-md shadow-[1.5px_1.5px_0px_#161311]">
                        Stock: {product.stock}
                      </span>
                    )}
                  </div>

                  {/* Body Product Info */}
                  <div className="flex gap-3.5 items-start">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-14 h-14 object-cover rounded-xl border-2 border-[#161311] shadow-[2px_2px_0px_#161311] flex-shrink-0 bg-white"
                      />
                    ) : (
                      <div className="w-14 h-14 bg-[#FFC72C] rounded-xl border-2 border-[#161311] shadow-[2px_2px_0px_#161311] flex items-center justify-center flex-shrink-0 text-[#161311]">
                        <Package className="w-6 h-6 stroke-[2]" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-extrabold text-[#161311] text-sm leading-tight truncate font-baloo">
                        {product.name}
                      </h3>
                      <div className="mt-2 space-y-1 text-xs text-gray-700 font-medium">
                        <p className="flex justify-between">
                          <span>Precio Venta:</span>
                          <span className="font-bold text-[#161311]">
                            {formatCurrency(product.price)}
                            {product.discount > 0 && (
                              <span className="text-[10px] text-[#FF2D78] ml-1 font-bold">
                                ({formatCurrency(discountedPrice)})
                              </span>
                            )}
                          </span>
                        </p>
                        <p className="flex justify-between">
                          <span>Costo Producto:</span>
                          <span className="font-bold text-[#161311]">{formatCurrency(product.cost)}</span>
                        </p>
                        <div className="h-px bg-gray-200 my-1"></div>
                        <p className="flex justify-between items-center text-xs font-extrabold pt-0.5">
                          <span className="text-[11px] text-gray-600 font-bold">Margen Ganancia:</span>
                          <span className={profit >= 0 ? 'text-green-700' : 'text-red-600'}>
                            {formatCurrency(profit)}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="flex gap-2 mt-4 border-t-2 border-[#161311] pt-3">
                  <button
                    type="button"
                    onClick={() => handleOpenModal(product)}
                    className="flex-1 inline-flex items-center justify-center gap-1 bg-[#FFC72C] hover:bg-yellow-400 text-[#161311] font-bold text-xs py-2 px-3 rounded-xl border-2 border-[#161311] shadow-[2px_2px_0px_#161311] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all min-h-[44px]"
                  >
                    <Edit2 className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Editar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(product.id, product.name)}
                    className="flex-1 inline-flex items-center justify-center gap-1 bg-[#FF2D78] hover:bg-pink-600 text-white font-bold text-xs py-2 px-3 rounded-xl border-2 border-[#161311] shadow-[2px_2px_0px_#161311] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all min-h-[44px]"
                  >
                    <Trash2 className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Eliminar</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit/Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-[6px_6px_0px_#161311] w-full max-w-md p-5 sm:p-6 max-h-[90vh] overflow-y-auto border-3 border-[#161311] relative">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-[#161311] hover:bg-gray-100 p-2 rounded-full border-2 border-[#161311] min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Cerrar ventana"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>

            <h3 className="text-lg font-black text-[#161311] font-baloo mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-[#E8291D]" />
              <span>{productId ? 'Editar Producto' : 'Agregar Nuevo Producto'}</span>
            </h3>

            <form onSubmit={handleSaveProduct} className="space-y-4 font-space">
              <div>
                <label className="block text-xs font-bold text-[#161311] mb-1 uppercase tracking-wider">
                  Nombre del Producto
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full px-3.5 py-3 text-base sticker-input font-medium"
                  placeholder="Ej: Gomas de Tiburón"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#161311] mb-1 uppercase tracking-wider">
                  Categoría
                </label>
                <input
                  type="text"
                  required
                  list="category-suggestions"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="block w-full px-3.5 py-3 text-base sticker-input font-medium"
                  placeholder="Ej: CON GOMITAS"
                />
                <datalist id="category-suggestions">
                  {uniqueCategories.map(cat => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>

              {/* Local File Upload Dropzone + URL Field */}
              <div>
                <label className="block text-xs font-bold text-[#161311] mb-1 uppercase tracking-wider">
                  Imagen del Producto
                </label>

                {/* Local File Picker Button */}
                <div className="space-y-2 mb-2">
                  <input
                    type="file"
                    id="local-image-input"
                    accept="image/*"
                    onChange={handleLocalImageUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="local-image-input"
                    className={`w-full inline-flex items-center justify-center gap-2 cursor-pointer py-3 px-4 rounded-xl border-2 border-[#161311] font-bold text-xs transition-all min-h-[44px] ${
                      uploadingImage
                        ? 'bg-gray-200 text-gray-600'
                        : 'bg-[#FFC72C] hover:bg-yellow-400 text-[#161311] shadow-[2.5px_2.5px_0px_#161311] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none'
                    }`}
                  >
                    <UploadCloud className="w-4 h-4 stroke-[2.5]" />
                    <span>{uploadingImage ? 'Procesando foto...' : 'Subir Imagen desde mi Celular / PC'}</span>
                  </label>

                  {uploadSuccess && (
                    <p className="text-[11px] font-bold text-green-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Foto procesada e integrada con éxito.
                    </p>
                  )}
                </div>

                {/* Thumbnail Preview */}
                {imageUrl && (
                  <div className="mb-2 p-2 bg-gray-50 rounded-xl border-2 border-[#161311] flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={imageUrl}
                        alt="Vista previa"
                        className="w-10 h-10 object-cover rounded-lg border border-[#161311] flex-shrink-0"
                      />
                      <span className="text-xs font-bold text-[#161311] truncate">Imagen cargada correctamente</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setImageUrl(''); setUploadSuccess(false); }}
                      className="text-red-600 font-bold text-xs hover:underline p-1"
                    >
                      Quitar
                    </button>
                  </div>
                )}

                {/* Manual URL Input */}
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="block w-full pl-10 pr-3.5 py-2.5 text-xs sticker-input font-medium"
                    placeholder="O pega una URL de imagen externa..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#161311] mb-1 uppercase tracking-wider">
                    Precio Venta ($)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="100"
                    inputMode="numeric"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="block w-full px-3.5 py-3 text-base sticker-input font-bold"
                    placeholder="5000"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#161311] mb-1 uppercase tracking-wider">
                    Costo Unidad ($)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="100"
                    inputMode="numeric"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="block w-full px-3.5 py-3 text-base sticker-input font-bold"
                    placeholder="2500"
                  />
                </div>
              </div>

              {/* Profit Indicator */}
              <div className="p-3 rounded-xl bg-[#B4DE3A]/40 border-2 border-[#161311] flex items-center justify-between text-xs">
                <span className="font-bold text-[#161311] flex items-center gap-1.5 font-space">
                  <TrendingUp className="w-4 h-4 stroke-[2.5]" /> Ganancia Estimada:
                </span>
                <span className={`font-black text-sm ${estimatedProfit >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                  {formatCurrency(estimatedProfit)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#161311] mb-1 uppercase tracking-wider">
                    Descuento (%)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="100"
                    inputMode="numeric"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="block w-full px-3.5 py-3 text-base sticker-input font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#161311] mb-1 uppercase tracking-wider">
                    Unidades Stock
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    inputMode="numeric"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="block w-full px-3.5 py-3 text-base sticker-input font-bold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t-2 border-[#161311]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-[#161311] font-bold rounded-xl border-2 border-[#161311] text-xs transition-colors min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={uploadingImage}
                  className="px-5 py-2.5 bg-[#E8291D] hover:bg-red-700 text-white font-bold rounded-xl border-2 border-[#161311] shadow-[2.5px_2.5px_0px_#161311] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none text-xs transition-all min-h-[44px] disabled:opacity-50"
                >
                  Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
