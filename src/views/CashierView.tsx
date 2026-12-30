import { useState } from 'react';
import { OrderItem, MenuItem, Order, Setting } from '../types';
import { ShoppingCart, Plus, Minus, Trash2, CreditCard, Pizza, Coffee, Utensils as Burger, Salad } from 'lucide-react';
import { motion } from 'motion/react';

interface CashierViewProps {
  menuItems: MenuItem[];
  categories: string[];
  settings: Setting;
  onOrderSubmit: (order: Order) => void;
}

export default function CashierView({ menuItems, categories, settings, onOrderSubmit }: CashierViewProps) {
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [tableNumber, setTableNumber] = useState(1);
  const [orderType, setOrderType] = useState<'dine_in' | 'takeaway'>('dine_in');

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * (settings.taxPercentage / 100);
  const total = subtotal + tax;

  const handleSubmit = () => {
    if (cart.length === 0) return;
    
    const newOrder: Order = {
      id: Date.now().toString().slice(-4),
      tableNumber,
      items: [...cart],
      status: 'pending',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      total,
      type: orderType,
    };

    onOrderSubmit(newOrder);
    setCart([]);
    alert('تم إرسال الطلب للمطبخ بنجاح');
  };

  const filteredItems = selectedCategory === 'الكل' 
    ? menuItems 
    : menuItems.filter(item => item.category === selectedCategory);

  const getUtensilsIcon = (category: string) => {
    switch(category) {
      case 'مشروبات': return <Coffee className="w-8 h-8" />;
      case 'بيتزا': return <Pizza className="w-8 h-8" />;
      case 'سلطات': return <Salad className="w-8 h-8" />;
      default: return <Burger className="w-8 h-8" />;
    }
  };

  return (
    <div className="flex h-full p-4 gap-4 overflow-hidden">
      {/* Menu Section */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden text-right" dir="rtl">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-2 rounded-xl border flex-shrink-0 transition-all font-medium ${
                selectedCategory === cat 
                  ? 'bg-orange-500 border-orange-500 text-white shadow-lg' 
                  : 'bg-white border-gray-200 text-gray-600 hover:border-orange-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 overflow-y-auto pr-2 pb-4">
          {filteredItems.map(item => (
            <motion.div
              layout
              key={item.id}
              onClick={() => addToCart(item)}
              whileTap={{ scale: 0.95 }}
              className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md cursor-pointer transition-all flex flex-col items-center text-center gap-3 relative group"
            >
              <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center text-orange-500 group-hover:bg-orange-100 transition-colors">
                {getUtensilsIcon(item.category)}
              </div>
              <div>
                <h3 className="font-bold text-gray-800">{item.name}</h3>
                <p className="text-orange-600 font-bold mt-1">{item.price} ر.س</p>
              </div>
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Plus className="w-5 h-5 bg-orange-500 text-white rounded-full p-1" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Cart Section */}
      <div className="w-96 bg-white rounded-3xl border border-gray-100 shadow-xl flex flex-col overflow-hidden" dir="rtl">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-orange-500" />
            <h2 className="text-lg font-bold">الطلب الحالي</h2>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="bg-orange-100 text-orange-700 font-bold px-3 py-1 rounded-full text-[10px]">
              {cart.length} أصناف
            </span>
          </div>
        </div>

        <div className="px-6 py-4 border-b border-gray-50 grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400">رقم الطاولة</label>
            <input 
              type="number" 
              value={tableNumber} 
              onChange={(e) => setTableNumber(parseInt(e.target.value))}
              className="w-full bg-gray-50 border-none rounded-xl px-3 py-2 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400">نوع الطلب</label>
            <select 
              value={orderType}
              onChange={(e) => setOrderType(e.target.value as any)}
              className="w-full bg-gray-50 border-none rounded-xl px-3 py-2 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
            >
              <option value="dine_in">داخلي</option>
              <option value="takeaway">سفري</option>
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-4 opacity-50">
              <ShoppingCart className="w-16 h-16" />
              <p className="font-medium">السلة فارغة</p>
            </div>
          ) : (
            cart.map(item => (
              <motion.div
                layout
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                key={item.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-gray-50 border border-gray-100"
              >
                <div className="flex-1 text-right">
                  <h4 className="font-bold text-sm text-gray-800">{item.name}</h4>
                  <p className="text-xs text-gray-500">{item.price} ر.س</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-white rounded-lg border border-gray-200">
                    <button 
                      onClick={() => updateQuantity(item.id, -1)}
                      className="p-1 hover:text-orange-500 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, 1)}
                      className="p-1 hover:text-orange-500 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>

        <div className="p-6 bg-gray-50 space-y-3">
          <div className="flex justify-between text-sm text-gray-600">
            <span>المجموع الفرعي</span>
            <span>{subtotal.toFixed(2)} ر.س</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>الضريبة (15%)</span>
            <span>{tax.toFixed(2)} ر.س</span>
          </div>
          <div className="flex justify-between text-xl font-black text-gray-900 border-t border-gray-200 pt-3">
            <span>الإجمالي</span>
            <span className="text-orange-600">{total.toFixed(2)} {settings.currency}</span>
          </div>
          <button 
            disabled={cart.length === 0}
            onClick={handleSubmit}
            className="w-full bg-orange-500 text-white rounded-2xl py-4 font-bold flex items-center justify-center gap-2 shadow-lg shadow-orange-500/30 hover:bg-orange-600 disabled:bg-gray-300 disabled:shadow-none transition-all mt-4"
          >
            <CreditCard className="w-5 h-5" />
            إرسال للمطبخ
          </button>
        </div>
      </div>
    </div>
  );
}
