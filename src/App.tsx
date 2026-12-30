/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { MenuItem, ViewType, User, Order, Setting } from './types';
import { MENU_ITEMS as INITIAL_MENU_ITEMS, CATEGORIES as INITIAL_CATEGORIES } from './constants';
import CashierView from './views/CashierView';
import KitchenView from './views/KitchenView';
import ManagerView from './views/ManagerView';
import LoginView from './views/LoginView';
import ChangePasswordView from './views/ChangePasswordView';
import { LayoutDashboard, UtensilsCrossed, Monitor, LogOut, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const INITIAL_USERS: User[] = [
  { id: '1', name: 'أحمد علي', email: 'admin@test.com', role: 'admin', phone: '0500000000', isActive: true, hireDate: '2024-01-01' },
  { id: '2', name: 'سارة محمد', email: 'cashier@test.com', role: 'cashier', phone: '0511111111', isActive: true, hireDate: '2024-02-01' },
  { id: '3', name: 'محمود حسن', email: 'kitchen@test.com', role: 'kitchen', phone: '0522222222', isActive: true, hireDate: '2024-03-01' },
];

const INITIAL_ORDERS: Order[] = [
  {
    id: '101',
    tableNumber: 5,
    timestamp: '14:20',
    total: 85,
    status: 'pending',
    type: 'dine_in',
    items: [
      { id: '1', name: 'برجر لحم', category: 'وجبات', price: 25, quantity: 2 },
      { id: '3', name: 'كوكاكولا', category: 'مشروبات', price: 5, quantity: 2 },
    ]
  },
  {
    id: '102',
    tableNumber: 3,
    timestamp: '14:15',
    total: 45,
    status: 'preparing',
    type: 'dine_in',
    items: [
      { id: '2', name: 'بيتزا خضار', category: 'بيتزا', price: 45, quantity: 1 },
    ]
  }
];

const INITIAL_SETTINGS: Setting = {
  restaurantName: 'مطعمي المتكامل',
  taxPercentage: 15,
  currency: 'ر.س',
  receiptFooter: 'شكراً لزيارتكم'
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  
  const [currentView, setCurrentView] = useState<ViewType>('cashier');
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [categories, setCategories] = useState<string[]>(INITIAL_CATEGORIES);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<Setting>(INITIAL_SETTINGS);

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/orders');
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  useEffect(() => {
    fetchOrders();
    // Poll for updates every 10 seconds for real-time feel
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleOrderSubmit = async (newOrder: Order) => {
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder),
      });
      if (response.ok) {
        setOrders(prev => [newOrder, ...prev]);
      }
    } catch (error) {
      console.error('Error submitting order:', error);
      setOrders(prev => [newOrder, ...prev]);
    }
  };

  const handleUpdateOrder = async (updatedOrder: Order) => {
    try {
      const response = await fetch(`/api/orders/${updatedOrder.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedOrder),
      });
      if (response.ok) {
        setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
      }
    } catch (error) {
      console.error('Error updating order:', error);
      setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setOrders(prev => prev.filter(o => o.id !== orderId));
      }
    } catch (error) {
      console.error('Error deleting order:', error);
      setOrders(prev => prev.filter(o => o.id !== orderId));
    }
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'admin') setCurrentView('manager');
    else if (user.role === 'kitchen') setCurrentView('kitchen');
    else setCurrentView('cashier');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('cashier');
    setIsChangingPassword(false);
  };

  const renderView = () => {
    if (isChangingPassword) {
      return (
        <ChangePasswordView 
          onSuccess={() => setIsChangingPassword(false)}
          onBack={() => setIsChangingPassword(false)}
        />
      );
    }

    switch (currentView) {
      case 'cashier': return (
        <CashierView 
          menuItems={menuItems} 
          categories={categories} 
          onOrderSubmit={handleOrderSubmit}
          settings={settings}
        />
      );
      case 'kitchen': return (
        <KitchenView 
          orders={orders} 
          setOrders={setOrders} 
          onUpdateOrder={handleUpdateOrder}
        />
      );
      case 'manager': return (
        <ManagerView 
          menuItems={menuItems} 
          setMenuItems={setMenuItems} 
          categories={categories} 
          setCategories={setCategories}
          users={users}
          setUsers={setUsers}
          orders={orders}
          setOrders={setOrders}
          onUpdateOrder={handleUpdateOrder}
          onDeleteOrder={handleDeleteOrder}
          settings={settings}
          setSettings={setSettings}
        />
      );
      default: return <CashierView menuItems={menuItems} categories={categories} settings={settings} onOrderSubmit={(o) => setOrders(p => [o, ...p])} />;
    }
  };

  if (!currentUser) {
    return <LoginView users={users} onLogin={handleLogin} />;
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden" dir="rtl">
      {/* Top Navbar */}
      <nav className="bg-slate-900 text-white h-20 flex items-center justify-between px-8 shadow-xl z-50">
        <div className="flex items-center gap-4">
          <div className="bg-orange-500 p-2.5 rounded-2xl shadow-lg shadow-orange-500/20 transform rotate-3">
            <UtensilsCrossed className="w-7 h-7 text-white transform -rotate-3" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight leading-none mb-1">{settings.restaurantName}</h1>
            <div className="text-[10px] text-orange-400 font-bold uppercase tracking-wider">نظام الإدارة المتكامل</div>
          </div>
        </div>

        <div className="flex items-center bg-slate-800 rounded-2xl p-1.5 border border-slate-700/50 shadow-inner">
          {(currentUser.role === 'admin' || currentUser.role === 'cashier') && (
            <button
              onClick={() => { setCurrentView('cashier'); setIsChangingPassword(false); }}
              className={`flex items-center gap-3 px-6 py-2.5 rounded-xl transition-all ${
                currentView === 'cashier' && !isChangingPassword ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="w-5 h-5" />
              <span className="font-bold text-sm">الكاشير</span>
            </button>
          )}
          {(currentUser.role === 'admin' || currentUser.role === 'kitchen') && (
            <button
              onClick={() => { setCurrentView('kitchen'); setIsChangingPassword(false); }}
              className={`flex items-center gap-3 px-6 py-2.5 rounded-xl transition-all ${
                currentView === 'kitchen' && !isChangingPassword ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-slate-400 hover:text-white'
              }`}
            >
              <UtensilsCrossed className="w-5 h-5" />
              <span className="font-bold text-sm">المطبخ</span>
            </button>
          )}
          {currentUser.role === 'admin' && (
            <button
              onClick={() => { setCurrentView('manager'); setIsChangingPassword(false); }}
              className={`flex items-center gap-3 px-6 py-2.5 rounded-xl transition-all ${
                currentView === 'manager' && !isChangingPassword ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span className="font-bold text-sm">المدير</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end leading-none">
            <div className="text-sm font-black text-white mb-1">{currentUser.name}</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
              {currentUser.role === 'admin' ? 'مدير النظام' : currentUser.role === 'cashier' ? 'كاشير' : 'شيف بالمطبخ'}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsChangingPassword(true)}
              className={`p-3 rounded-xl transition-all ${isChangingPassword ? 'bg-slate-700 text-orange-500' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
              title="تغيير كلمة المرور"
            >
              <Lock className="w-5 h-5" />
            </button>
            <button 
              onClick={handleLogout}
              className="p-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all"
              title="تسجيل الخروج"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden bg-slate-50">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView + (isChangingPassword ? '-pwd' : '')}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
