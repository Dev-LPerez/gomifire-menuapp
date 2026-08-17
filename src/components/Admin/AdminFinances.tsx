import React, { useState, useEffect } from 'react';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  Wrench,
  ShoppingBag,
  X,
  Award,
  CreditCard,
  Banknote,
  Receipt,
  PieChart,
  ArrowUpRight
} from 'lucide-react';
import type { Order, Expense, MotoExpense } from '../../types';

export const AdminFinances: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [motoExpenses, setMotoExpenses] = useState<MotoExpense[]>([]);
  const [loading, setLoading] = useState(true);

  // Time period filters
  const [period, setPeriod] = useState<'today' | 'yesterday' | 'last3days' | 'lastweek' | 'custom'>('today');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Modals state
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isMotoModalOpen, setIsMotoModalOpen] = useState(false);

  // Add forms states
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseAmt, setExpenseAmt] = useState('');
  
  const [motoDesc, setMotoDesc] = useState('');
  const [motoAmt, setMotoAmt] = useState('');

  // Synchronize collections in real-time
  useEffect(() => {
    setLoading(true);
    
    const ordersUnsubscribe = onSnapshot(
      query(collection(db, 'orders'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        const items = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date()
        })) as Order[];
        setOrders(items);
      }
    );

    const expensesUnsubscribe = onSnapshot(
      query(collection(db, 'expenses'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        const items = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date()
        })) as Expense[];
        setExpenses(items);
      }
    );

    const motoUnsubscribe = onSnapshot(
      query(collection(db, 'motoExpenses'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        const items = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date()
        })) as MotoExpense[];
        setMotoExpenses(items);
        setLoading(false);
      }
    );

    return () => {
      ordersUnsubscribe();
      expensesUnsubscribe();
      motoUnsubscribe();
    };
  }, []);

  const getFilteredData = () => {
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

    const filteredOrders = orders.filter(
      o => o.createdAt && o.createdAt >= start && o.createdAt <= end
    );
    const filteredExpenses = expenses.filter(
      e => e.createdAt && e.createdAt >= start && e.createdAt <= end
    );
    const filteredMotoExpenses = motoExpenses.filter(
      m => m.createdAt && m.createdAt >= start && m.createdAt <= end
    );

    return { filteredOrders, filteredExpenses, filteredMotoExpenses };
  };

  const { filteredOrders, filteredExpenses, filteredMotoExpenses } = getFilteredData();

  // Financial calculations
  let totalSales = 0;
  let totalReinvest = 0;
  let totalDeliveryFees = 0;
  let totalExpenses = 0;
  let totalMotoExpenses = 0;

  // Real-time analytics aggregations
  const productSalesMap: Record<string, { name: string; quantity: number; revenue: number }> = {};
  let cashOrdersCount = 0;
  let transferOrdersCount = 0;

  filteredOrders.forEach((o) => {
    totalSales += o.subtotal || 0;
    totalDeliveryFees += o.deliveryFee || 0;

    if (o.paymentMethod === 'Transferencia') {
      transferOrdersCount++;
    } else {
      cashOrdersCount++;
    }

    if (o.items) {
      o.items.forEach((item) => {
        totalReinvest += (item.cost || 0) * (item.quantity || 0);
        
        // Aggregate top selling products
        const key = item.id || item.name;
        if (!productSalesMap[key]) {
          productSalesMap[key] = { name: item.name, quantity: 0, revenue: 0 };
        }
        productSalesMap[key].quantity += item.quantity || 0;
        productSalesMap[key].revenue += (item.price || 0) * (item.quantity || 0);
      });
    }
  });

  filteredExpenses.forEach((e) => {
    totalExpenses += e.amount || 0;
  });

  filteredMotoExpenses.forEach((m) => {
    totalMotoExpenses += m.amount || 0;
  });

  const netProfits = totalSales - totalReinvest;
  const availableInvestment = totalReinvest - totalExpenses;
  const motoBalance = totalDeliveryFees - totalMotoExpenses;
  
  const totalOrdersCount = filteredOrders.length;
  const avgTicket = totalOrdersCount > 0 ? totalSales / totalOrdersCount : 0;
  const profitMarginPct = totalSales > 0 ? Math.max(0, ((netProfits / totalSales) * 100)).toFixed(1) : '0';

  // Sorted Top Selling Sweets
  const topProductsList = Object.values(productSalesMap)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const maxSoldQty = topProductsList.length > 0 ? topProductsList[0].quantity : 1;

  // Expense Handlers
  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(expenseAmt);
    if (!expenseDesc.trim() || isNaN(amount) || amount <= 0) {
      alert("Por favor completa los datos correctamente.");
      return;
    }

    try {
      await addDoc(collection(db, 'expenses'), {
        description: expenseDesc.trim(),
        amount,
        createdAt: serverTimestamp()
      });
      setExpenseDesc('');
      setExpenseAmt('');
      setIsExpenseModalOpen(false);
    } catch (err) {
      console.error(err);
      alert("Error al registrar el gasto.");
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (window.confirm("¿Deseas eliminar este registro de gasto general?")) {
      await deleteDoc(doc(db, 'expenses', id));
    }
  };

  // Moto Expense Handlers
  const handleSaveMotoExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(motoAmt);
    if (!motoDesc.trim() || isNaN(amount) || amount <= 0) {
      alert("Por favor completa los datos correctamente.");
      return;
    }

    try {
      await addDoc(collection(db, 'motoExpenses'), {
        description: motoDesc.trim(),
        amount,
        createdAt: serverTimestamp()
      });
      setMotoDesc('');
      setMotoAmt('');
      setIsMotoModalOpen(false);
    } catch (err) {
      console.error(err);
      alert("Error al registrar el gasto de moto.");
    }
  };

  const handleDeleteMotoExpense = async (id: string) => {
    if (window.confirm("¿Deseas eliminar este registro de gasto de moto?")) {
      await deleteDoc(doc(db, 'motoExpenses', id));
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="space-y-6 font-space">
      {/* Date Range Selectors */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#161311] font-baloo flex items-center gap-2">
              <PieChart className="w-5 h-5 text-[#E8291D]" /> ESTADÍSTICAS Y MÉTRICAS CLAVE
            </h2>
            <p className="text-xs text-gray-600 mt-0.5 font-medium">Análisis en tiempo real de rendimiento, ganancias y ventas</p>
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
              <label htmlFor="fin-start-date" className="block text-xs font-bold text-[#161311] mb-1">
                Desde:
              </label>
              <input
                type="date"
                id="fin-start-date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full text-base p-2.5 sticker-input"
              />
            </div>
            <div>
              <label htmlFor="fin-end-date" className="block text-xs font-bold text-[#161311] mb-1">
                Hasta:
              </label>
              <input
                type="date"
                id="fin-end-date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full text-base p-2.5 sticker-input"
              />
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-[#161311] border-t-[#E8291D] mx-auto"></div>
          <p className="text-[#161311] text-xs mt-3 font-bold">Calculando balance estadístico...</p>
        </div>
      ) : (
        <>
          {/* Main Financial KPI Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Sales Card */}
            <div className="bg-[#B4DE3A] p-5 rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] text-[#161311] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-[#161311] text-white px-2.5 py-1 rounded-md border border-[#161311]">
                    Ventas Totales
                  </span>
                  <Receipt className="w-5 h-5 text-[#161311] stroke-[2.5]" />
                </div>
                <p className="text-2xl sm:text-3xl font-black mt-3 font-space">{formatCurrency(totalSales)}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#161311]/20 flex justify-between items-center text-xs font-bold">
                <span>Pedidos Realizados:</span>
                <span className="bg-[#161311] text-white px-2 py-0.5 rounded">{totalOrdersCount}</span>
              </div>
            </div>

            {/* Reinvest Card */}
            <div className="bg-[#FFC72C] p-5 rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] text-[#161311] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-[#161311] text-white px-2.5 py-1 rounded-md border border-[#161311]">
                    Costo / Reinversión
                  </span>
                  <ShoppingBag className="w-5 h-5 text-[#161311] stroke-[2.5]" />
                </div>
                <p className="text-2xl sm:text-3xl font-black mt-3 font-space">{formatCurrency(totalReinvest)}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#161311]/20 flex justify-between items-center text-xs font-bold">
                <span>Costo Mercancía:</span>
                <span>{totalSales > 0 ? `${((totalReinvest / totalSales) * 100).toFixed(0)}% de ventas` : '0%'}</span>
              </div>
            </div>

            {/* Profit Card */}
            <div className="bg-[#FF2D78] p-5 rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] text-white flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-[#161311] text-white px-2.5 py-1 rounded-md border border-white/20">
                    Ganancia Limpia
                  </span>
                  <TrendingUp className="w-5 h-5 text-white stroke-[2.5]" />
                </div>
                <p className="text-2xl sm:text-3xl font-black mt-3 font-space">{formatCurrency(netProfits)}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-white/20 flex justify-between items-center text-xs font-bold">
                <span>Margen Neto:</span>
                <span className="bg-[#161311] text-white px-2 py-0.5 rounded font-black">{profitMarginPct}%</span>
              </div>
            </div>

            {/* Average Ticket Card */}
            <div className="bg-white p-5 rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] text-[#161311] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-[#FFC72C] text-[#161311] px-2.5 py-1 rounded-md border border-[#161311]">
                    Ticket Promedio
                  </span>
                  <ArrowUpRight className="w-5 h-5 text-[#E8291D] stroke-[2.5]" />
                </div>
                <p className="text-2xl sm:text-3xl font-black mt-3 font-space">{formatCurrency(avgTicket)}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-gray-200 flex justify-between items-center text-xs font-bold">
                <span>Promedio / Pedido:</span>
                <span className="text-gray-600">Por cliente</span>
              </div>
            </div>
          </div>

          {/* Statistical Analytics Breakdown Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Top Best-Selling Products Ranking */}
            <div className="bg-white p-5 rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#161311] pb-3">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#FFC72C] fill-[#FFC72C] stroke-[#161311]" />
                  <h3 className="text-base font-black text-[#161311] font-baloo">DULCES MÁS VENDIDOS</h3>
                </div>
                <span className="text-[10px] font-extrabold bg-[#E8291D] text-white px-2.5 py-1 rounded-md border border-[#161311] uppercase tracking-wider">
                  Ranking
                </span>
              </div>

              {topProductsList.length === 0 ? (
                <div className="text-center py-8 text-xs text-gray-500 font-medium">
                  No hay ventas registradas en el período seleccionado.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {topProductsList.map((item, idx) => {
                    const percentage = Math.round((item.quantity / maxSoldQty) * 100);
                    const rankColors = ['bg-[#FFC72C]', 'bg-[#B4DE3A]', 'bg-[#FF2D78]', 'bg-blue-300', 'bg-purple-300'];
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <div className="flex items-center gap-2">
                            <span className={`w-5 h-5 rounded-full border border-[#161311] flex items-center justify-center font-black text-[10px] ${rankColors[idx % rankColors.length]}`}>
                              #{idx + 1}
                            </span>
                            <span className="font-extrabold text-[#161311] font-baloo text-sm">{item.name}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-black text-[#E8291D]">{item.quantity} u.</span>
                            <span className="text-gray-500 ml-1 text-[11px]">({formatCurrency(item.revenue)})</span>
                          </div>
                        </div>
                        {/* Progress Bar */}
                        <div className="w-full h-3 bg-gray-100 rounded-full border border-[#161311] overflow-hidden">
                          <div
                            className={`h-full ${rankColors[idx % rankColors.length]} transition-all duration-500`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Payment Methods & Channel Analytics */}
            <div className="bg-white p-5 rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b-2 border-[#161311] pb-3">
                  <div className="flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-[#E8291D] stroke-[2.5]" />
                    <h3 className="text-base font-black text-[#161311] font-baloo">DISTRIBUCIÓN DE MÉTODOS DE PAGO</h3>
                  </div>
                  <span className="text-[10px] font-extrabold bg-[#B4DE3A] text-[#161311] px-2.5 py-1 rounded-md border border-[#161311] uppercase tracking-wider">
                    Finanzas
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4">
                  {/* Cash Box */}
                  <div className="p-3.5 rounded-xl border-2 border-[#161311] bg-[#FFC72C]/30 text-center">
                    <Banknote className="w-6 h-6 text-[#161311] mx-auto mb-1 stroke-[2.5]" />
                    <span className="text-[10px] font-extrabold uppercase text-gray-600 block">Efectivo</span>
                    <span className="text-xl font-black text-[#161311] font-space block">{cashOrdersCount}</span>
                    <span className="text-[10px] font-bold text-gray-500">
                      {totalOrdersCount > 0 ? `${Math.round((cashOrdersCount / totalOrdersCount) * 100)}% de pedidos` : '0%'}
                    </span>
                  </div>

                  {/* Bank Transfer Box */}
                  <div className="p-3.5 rounded-xl border-2 border-[#161311] bg-blue-100 text-center">
                    <CreditCard className="w-6 h-6 text-blue-800 mx-auto mb-1 stroke-[2.5]" />
                    <span className="text-[10px] font-extrabold uppercase text-blue-900 block">Transferencia</span>
                    <span className="text-xl font-black text-blue-900 font-space block">{transferOrdersCount}</span>
                    <span className="text-[10px] font-bold text-blue-700">
                      {totalOrdersCount > 0 ? `${Math.round((transferOrdersCount / totalOrdersCount) * 100)}% de pedidos` : '0%'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-[#F3E3BE]/40 rounded-xl border-2 border-[#161311] text-xs font-bold text-[#161311] mt-3">
                <div className="flex justify-between items-center mb-1">
                  <span>Balance de Cajas Registradas:</span>
                  <span className="font-black text-[#E8291D]">{formatCurrency(totalSales)}</span>
                </div>
                <p className="text-[10px] text-gray-600 font-medium leading-relaxed">
                  Recuerda contrastar los comprobantes de Nequi/Daviplata antes de entregar los domicilios pagados con transferencia.
                </p>
              </div>
            </div>
          </div>

          {/* Three-Column Operational Audit Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            
            {/* Column 1: Order Income */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] flex flex-col justify-between min-h-[400px]">
              <div>
                <h3 className="text-base font-black text-[#161311] font-baloo border-b-2 border-[#161311] pb-3 flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-green-600 stroke-[2.5]" /> INGRESOS DE PEDIDOS
                </h3>
                <div className="space-y-2 mt-3 overflow-y-auto max-h-[45vh] pr-1">
                  {filteredOrders.length === 0 ? (
                    <p className="text-xs text-gray-500 text-center py-8">Sin ingresos en este período.</p>
                  ) : (
                    filteredOrders.map((order) => (
                      <div key={order.id} className="flex justify-between items-center text-xs p-2.5 bg-green-50 rounded-xl border-2 border-[#161311]">
                        <div>
                          <p className="font-extrabold text-[#161311] font-baloo">{order.receiverName || 'Pedido'}</p>
                          <p className="text-[10px] text-gray-600 font-medium">
                            {order.createdAt.toLocaleDateString('es-CO')}
                          </p>
                        </div>
                        <span className="font-black text-green-700 font-space">+{formatCurrency(order.subtotal)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Column 2: General Expenses */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] flex flex-col justify-between min-h-[400px]">
              <div>
                <div className="border-b-2 border-[#161311] pb-3 flex justify-between items-center">
                  <h3 className="text-base font-black text-[#161311] font-baloo flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-[#E8291D] stroke-[2.5]" /> GASTOS GENERALES
                  </h3>
                  <div className="text-right">
                    <span className="text-[10px] text-gray-600 font-bold block">Total Gastos</span>
                    <span className="text-sm font-black text-[#E8291D]">{formatCurrency(totalExpenses)}</span>
                  </div>
                </div>

                {/* Investment Indicator */}
                <div className="mt-3 p-3 bg-[#FFC72C]/40 rounded-xl border-2 border-[#161311] text-center flex flex-col items-center">
                  <span className="text-[10px] font-extrabold text-[#161311] uppercase tracking-wider font-baloo">Inversión Disponible</span>
                  <span className={`text-xl font-black mt-0.5 font-space ${availableInvestment >= 0 ? 'text-[#161311]' : 'text-red-600'}`}>
                    {formatCurrency(availableInvestment)}
                  </span>
                </div>

                <div className="space-y-2 mt-3 overflow-y-auto max-h-[30vh] pr-1">
                  {filteredExpenses.length === 0 ? (
                    <p className="text-xs text-gray-500 text-center py-6">Sin gastos generales registrados.</p>
                  ) : (
                    filteredExpenses.map((exp) => (
                      <div key={exp.id} className="flex justify-between items-center text-xs p-2.5 bg-red-50 rounded-xl border-2 border-[#161311]">
                        <div className="min-w-0 flex-1 pr-2">
                          <p className="font-extrabold text-[#161311] truncate">{exp.description}</p>
                          <p className="text-[10px] text-gray-600 font-medium">
                            {exp.createdAt.toLocaleDateString('es-CO')}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <span className="font-black text-[#E8291D]">{formatCurrency(exp.amount)}</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteExpense(exp.id)}
                            className="text-gray-400 hover:text-[#FF2D78] p-1 min-h-[32px] min-w-[32px] flex items-center justify-center"
                            aria-label="Eliminar gasto"
                          >
                            <Trash2 className="w-3.5 h-3.5 stroke-[2.5]" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsExpenseModalOpen(true)}
                className="w-full mt-4 inline-flex items-center justify-center gap-1.5 bg-[#E8291D] hover:bg-red-700 text-white font-extrabold border-2 border-[#161311] shadow-[3px_3px_0px_#161311] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none text-xs py-2.5 px-4 rounded-xl transition-all min-h-[44px]"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Registrar Gasto General</span>
              </button>
            </div>

            {/* Column 3: Moto Delivery Fees */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] flex flex-col justify-between min-h-[400px]">
              <div>
                <div className="border-b-2 border-[#161311] pb-3 flex justify-between items-center">
                  <h3 className="text-base font-black text-[#161311] font-baloo flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-purple-600 stroke-[2.5]" /> CAJA MOTO / ENVÍOS
                  </h3>
                  <div className="text-right">
                    <span className="text-[10px] text-gray-600 font-bold block">Total Recaudado</span>
                    <span className="text-sm font-black text-teal-700">{formatCurrency(totalDeliveryFees)}</span>
                  </div>
                </div>

                <div className="mt-3 p-3 bg-purple-50 rounded-xl border-2 border-[#161311] text-center flex flex-col items-center">
                  <span className="text-[10px] font-extrabold text-[#161311] uppercase tracking-wider font-baloo">Disponible Moto</span>
                  <span className={`text-xl font-black mt-0.5 font-space ${motoBalance >= 0 ? 'text-purple-900' : 'text-red-600'}`}>
                    {formatCurrency(motoBalance)}
                  </span>
                </div>

                <div className="mt-3 space-y-3 overflow-y-auto max-h-[30vh] pr-1">
                  <div>
                    <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Egresos Moto</h4>
                    {filteredMotoExpenses.length === 0 ? (
                      <p className="text-[11px] text-gray-500 font-medium">Sin egresos de moto.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {filteredMotoExpenses.map((mExp) => (
                          <div key={mExp.id} className="flex justify-between items-center text-[11px] p-2 bg-purple-50 rounded-lg border-2 border-[#161311]">
                            <div className="min-w-0 flex-1 pr-2">
                              <p className="font-bold text-[#161311] truncate">{mExp.description}</p>
                              <p className="text-[9px] text-gray-600">
                                {mExp.createdAt.toLocaleDateString('es-CO')}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <span className="font-extrabold text-purple-700">-{formatCurrency(mExp.amount)}</span>
                              <button
                                type="button"
                                onClick={() => handleDeleteMotoExpense(mExp.id)}
                                className="text-gray-400 hover:text-red-600 p-1 min-h-[32px] min-w-[32px] flex items-center justify-center"
                                aria-label="Eliminar gasto moto"
                              >
                                <Trash2 className="w-3 h-3 stroke-[2.5]" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsMotoModalOpen(true)}
                className="w-full mt-4 inline-flex items-center justify-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white font-extrabold border-2 border-[#161311] shadow-[3px_3px_0px_#161311] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none text-xs py-2.5 px-4 rounded-xl transition-all min-h-[44px]"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Registrar Gasto de Moto</span>
              </button>
            </div>

          </div>
        </>
      )}

      {/* Add Expense Modal */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-[6px_6px_0px_#161311] w-full max-w-sm p-5 border-3 border-[#161311] relative">
            <button
              type="button"
              onClick={() => setIsExpenseModalOpen(false)}
              className="absolute top-4 right-4 text-[#161311] hover:bg-gray-100 p-2 rounded-full border-2 border-[#161311] min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>

            <h3 className="text-base font-black text-[#161311] font-baloo mb-4 flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-[#E8291D] stroke-[2.5]" />
              <span>Registrar Gasto General</span>
            </h3>

            <form onSubmit={handleSaveExpense} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#161311] mb-1 uppercase tracking-wider">
                  Descripción (¿Qué se compró?)
                </label>
                <input
                  type="text"
                  required
                  value={expenseDesc}
                  onChange={(e) => setExpenseDesc(e.target.value)}
                  className="block w-full px-3.5 py-3 text-base sticker-input font-medium"
                  placeholder="Ej: Vasos plásticos, Bolsas"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#161311] mb-1 uppercase tracking-wider">
                  Monto del Gasto ($)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="100"
                  inputMode="numeric"
                  value={expenseAmt}
                  onChange={(e) => setExpenseAmt(e.target.value)}
                  className="block w-full px-3.5 py-3 text-base sticker-input font-bold"
                  placeholder="15000"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsExpenseModalOpen(false)}
                  className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-[#161311] font-bold rounded-xl border-2 border-[#161311] text-xs transition-colors min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-[#E8291D] hover:bg-red-700 text-white font-bold rounded-xl border-2 border-[#161311] shadow-[2.5px_2.5px_0px_#161311] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none text-xs transition-all min-h-[44px]"
                >
                  Guardar Gasto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Moto Expense Modal */}
      {isMotoModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-[6px_6px_0px_#161311] w-full max-w-sm p-5 border-3 border-[#161311] relative">
            <button
              type="button"
              onClick={() => setIsMotoModalOpen(false)}
              className="absolute top-4 right-4 text-[#161311] hover:bg-gray-100 p-2 rounded-full border-2 border-[#161311] min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>

            <h3 className="text-base font-black text-[#161311] font-baloo mb-4 flex items-center gap-2">
              <Wrench className="w-4 h-4 text-purple-600 stroke-[2.5]" />
              <span>Registrar Gasto de Moto</span>
            </h3>

            <form onSubmit={handleSaveMotoExpense} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#161311] mb-1 uppercase tracking-wider">
                  Descripción (Gasolina, Reparaciones...)
                </label>
                <input
                  type="text"
                  required
                  value={motoDesc}
                  onChange={(e) => setMotoDesc(e.target.value)}
                  className="block w-full px-3.5 py-3 text-base sticker-input font-medium"
                  placeholder="Ej: Combustible"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#161311] mb-1 uppercase tracking-wider">
                  Monto del Gasto ($)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="100"
                  inputMode="numeric"
                  value={motoAmt}
                  onChange={(e) => setMotoAmt(e.target.value)}
                  className="block w-full px-3.5 py-3 text-base sticker-input font-bold"
                  placeholder="8000"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsMotoModalOpen(false)}
                  className="px-4 py-2.5 bg-[#161311] text-white font-bold rounded-xl border-2 border-[#161311] text-xs transition-colors min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl border-2 border-[#161311] shadow-[2.5px_2.5px_0px_#161311] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none text-xs transition-all min-h-[44px]"
                >
                  Guardar Gasto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
