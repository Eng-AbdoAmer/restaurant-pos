import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { TrendingUp, Users, DollarSign, Clock, LayoutGrid, Package, Settings, Users2, Plus, Edit2, Trash2, X, Save, Layers, Printer } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MenuItem, User, Order, Setting } from '../types';

const DATA = [
  { name: 'السبت', sales: 4000, orders: 120 },
  { name: 'الأحد', sales: 3000, orders: 98 },
  { name: 'الأثنين', sales: 2000, orders: 65 },
  { name: 'الثلاثاء', sales: 2780, orders: 88 },
  { name: 'الأربعاء', sales: 1890, orders: 55 },
  { name: 'الخميس', sales: 2390, orders: 75 },
  { name: 'الجمعة', sales: 3490, orders: 110 },
];

const REVENUE_BY_CAT = [
  { name: 'وجبات رئيسية', value: 45 },
  { name: 'مقبلات', value: 25 },
  { name: 'مشروبات', value: 20 },
  { name: 'حلويات', value: 10 },
];

const CHART_COLORS = ['#f97316', '#3b82f6', '#10b981', '#a855f7'];

const PEAK_HOURS = [
  { hour: '12م', orders: 12 },
  { hour: '02م', orders: 18 },
  { hour: '04م', orders: 10 },
  { hour: '06م', orders: 25 },
  { hour: '08م', orders: 32 },
  { hour: '10م', orders: 20 },
];

interface ManagerViewProps {
  menuItems: MenuItem[];
  setMenuItems: React.Dispatch<React.SetStateAction<MenuItem[]>>;
  categories: string[];
  setCategories: React.Dispatch<React.SetStateAction<string[]>>;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  onUpdateOrder: (order: Order) => void;
  onDeleteOrder: (id: string) => void;
  settings: Setting;
  setSettings: React.Dispatch<React.SetStateAction<Setting>>;
}

export default function ManagerView({ 
  menuItems, setMenuItems, categories, setCategories, 
  users, setUsers, orders, setOrders, onUpdateOrder, onDeleteOrder, settings, setSettings 
}: ManagerViewProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'menu' | 'categories' | 'users' | 'invoices' | 'settings'>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [newItem, setNewItem] = useState<Partial<MenuItem>>({ name: '', price: 0, category: categories[1] || '' });

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');

  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newUser, setNewUser] = useState<Partial<User>>({ name: '', email: '', role: 'cashier', isActive: true });

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [itemSearchTerm, setItemSearchTerm] = useState('');
  const [showItemResults, setShowItemResults] = useState(false);

  const [deleteConfirmation, setDeleteConfirmation] = useState<{ type: 'item' | 'category' | 'user' | 'order', id: string } | null>(null);

  const handleSaveItem = () => {
    if (editingItem) {
      setMenuItems(prev => prev.map(item => item.id === editingItem.id ? { ...editingItem } : item));
    } else {
      const id = Date.now().toString();
      setMenuItems(prev => [...prev, { ...newItem, id } as MenuItem]);
    }
    setIsModalOpen(false);
    setEditingItem(null);
    setNewItem({ name: '', price: 0, category: categories[1] || '' });
  };

  const confirmDelete = () => {
    if (!deleteConfirmation) return;

    if (deleteConfirmation.type === 'item') {
      setMenuItems(prev => prev.filter(item => item.id !== deleteConfirmation.id));
    } else if (deleteConfirmation.type === 'category') {
      const cat = deleteConfirmation.id;
      setCategories(prev => prev.filter(c => c !== cat));
      setMenuItems(prev => prev.filter(item => item.category !== cat));
    } else if (deleteConfirmation.type === 'user') {
      setUsers(prev => prev.filter(u => u.id !== deleteConfirmation.id));
    } else if (deleteConfirmation.type === 'order') {
      onDeleteOrder(deleteConfirmation.id);
    }
    setDeleteConfirmation(null);
  };

  const handleSaveCategory = () => {
    if (editingCategory) {
      setCategories(prev => prev.map(c => c === editingCategory ? newCategoryName : c));
      // Update menu items that used this category
      setMenuItems(prev => prev.map(item => item.category === editingCategory ? { ...item, category: newCategoryName } : item));
    } else {
      if (categories.includes(newCategoryName)) {
        alert('هذا القسم موجود بالفعل');
        return;
      }
      setCategories(prev => [...prev, newCategoryName]);
    }
    setIsCategoryModalOpen(false);
    setEditingCategory(null);
    setNewCategoryName('');
  };

  const handleDeleteCategory = (cat: string) => {
    if (cat === 'الكل') return;
    setDeleteConfirmation({ type: 'category', id: cat });
  };

  const handleSaveUser = () => {
    if (editingUser) {
      setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...editingUser } : u));
    } else {
      const id = Date.now().toString();
      setUsers(prev => [...prev, { ...newUser, id, hireDate: new Date().toISOString().split('T')[0] } as User]);
    }
    setIsUserModalOpen(false);
    setEditingUser(null);
    setNewUser({ name: '', email: '', role: 'cashier', isActive: true });
  };

  const handleDeleteUser = (id: string) => {
    setDeleteConfirmation({ type: 'user', id });
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    alert('تم حفظ الإعدادات بنجاح');
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      onUpdateOrder({ ...order, status: newStatus });
    }
    if (selectedOrder?.id === orderId) {
      setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
    }
  };

  const handleDeleteItem = (id: string) => {
    setDeleteConfirmation({ type: 'item', id });
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Sidebar - Manager Specific */}
      <aside className="w-64 bg-white border-l border-gray-200 hidden lg:flex flex-col p-6 space-y-6">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-4">إدارة المشروع</h2>
        <nav className="space-y-1">
          <SidebarItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutGrid className="w-5 h-5" />} label="لوحة التحكم" />
          <SidebarItem active={activeTab === 'menu'} onClick={() => setActiveTab('menu')} icon={<Package className="w-5 h-5" />} label="قائمة الطعام" />
          <SidebarItem active={activeTab === 'categories'} onClick={() => setActiveTab('categories')} icon={<Layers className="w-5 h-5" />} label="أقسام المنيو" />
          <SidebarItem active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={<Users2 className="w-5 h-5" />} label="الموظفين" />
          <SidebarItem active={activeTab === 'invoices'} onClick={() => setActiveTab('invoices')} icon={<TrendingUp className="w-5 h-5" />} label="الفواتير" />
          <SidebarItem active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<Settings className="w-5 h-5" />} label="الإعدادات" />
        </nav>
      </aside>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-8 bg-gray-50">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8 pb-12"
            >
              {/* Header Stats */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight">لوحة المعلومات الرئيسية</h1>
                  <p className="text-slate-500 font-medium mt-1 leading-relaxed">
                    نظرة شاملة على أداء مطعمك اليوم والاتجاهات الحالية
                  </p>
                </div>
                <div className="flex gap-3 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
                  <div className="text-left px-4 border-l border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">حالة المتجر</p>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span className="text-sm font-black text-slate-900">مفتوح الآن</span>
                    </div>
                  </div>
                  <div className="text-left px-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">آخر تحديث</p>
                    <div className="text-sm font-black text-slate-900">{new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                </div>
              </div>

              {/* Top Row Stat Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  label="إجمالي المبيعات" 
                  value={`${orders.reduce((acc, curr) => acc + curr.total, 0).toLocaleString()} ${settings.currency}`} 
                  delta="+15.4%" 
                  icon={<DollarSign className="w-6 h-6" />} 
                  color="orange" 
                />
                <StatCard 
                  label="الطلبات اليوم" 
                  value={orders.length.toString()} 
                  delta="+8.2%" 
                  icon={<Package className="w-6 h-6" />} 
                  color="blue" 
                />
                <StatCard 
                  label="العملاء الجدد" 
                  value="42" 
                  delta="+12%" 
                  icon={<Users className="w-6 h-6" />} 
                  color="green" 
                />
                <StatCard 
                  label="الرضا العام" 
                  value="4.8/5" 
                  delta="+0.3" 
                  icon={<TrendingUp className="w-6 h-6" />} 
                  color="purple" 
                />
              </div>

              {/* Middle Row - Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Sales Area Chart */}
                <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-xl font-black text-slate-900">تحليل المبيعات</h3>
                      <p className="text-slate-400 text-xs font-bold mt-1">تطور الإيرادات خلال الأسبوع الحالي</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="px-4 py-2 bg-slate-50 text-slate-600 rounded-xl text-xs font-black hover:bg-slate-100 transition-all">أسبوعي</button>
                      <button className="px-4 py-2 bg-white text-slate-400 rounded-xl text-xs font-black hover:text-slate-600 transition-all">شهري</button>
                    </div>
                  </div>
                  <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={DATA}>
                        <defs>
                          <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f97316" stopOpacity={0.15}/>
                            <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                          dataKey="name" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 'bold'}} 
                          dy={15} 
                        />
                        <YAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 'bold'}} 
                          dx={-10}
                        />
                        <Tooltip 
                          cursor={{ stroke: '#f97316', strokeWidth: 2, strokeDasharray: '5 5' }}
                          contentStyle={{ 
                            borderRadius: '24px', 
                            border: 'none', 
                            boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                            padding: '16px'
                          }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="sales" 
                          stroke="#f97316" 
                          strokeWidth={4} 
                          fillOpacity={1} 
                          fill="url(#colorSales)" 
                          animationDuration={2000}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Donut Chart - Revenue by Category */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col">
                  <div className="mb-6">
                    <h3 className="text-xl font-black text-slate-900">توزيع الدخل</h3>
                    <p className="text-slate-400 text-xs font-bold mt-1">نسبة المبيعات حسب الأقسام</p>
                  </div>
                  <div className="h-[250px] w-full relative group">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={REVENUE_BY_CAT}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={8}
                          dataKey="value"
                          stroke="none"
                        >
                          {REVENUE_BY_CAT.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                      <div className="text-xs font-bold text-slate-400 uppercase leading-none">الإجمالي</div>
                      <div className="text-2xl font-black text-slate-900">100%</div>
                    </div>
                  </div>
                  <div className="mt-6 space-y-3 flex-1">
                    {REVENUE_BY_CAT.map((cat, idx) => (
                      <div key={idx} className="flex items-center justify-between group">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: CHART_COLORS[idx] }} />
                          <span className="text-sm font-bold text-slate-600 transition-colors group-hover:text-slate-900">{cat.name}</span>
                        </div>
                        <span className="text-sm font-black text-slate-900">{cat.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Row - Activity & Peaks */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Orders List */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-xl font-black text-slate-900">آخر العمليات</h3>
                      <p className="text-slate-400 text-xs font-bold mt-1">قائمة بأحدث 5 طلبات مكتملة</p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('invoices')}
                      className="text-orange-500 text-xs font-black hover:underline"
                    >
                      عرض الكل
                    </button>
                  </div>
                  <div className="space-y-4">
                    {orders.slice(0, 5).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-white border border-transparent hover:border-slate-100 hover:shadow-sm transition-all group">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400 group-hover:text-orange-500 transition-colors">
                            <Clock className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="font-black text-slate-900">طلب #{order.id}</div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{order.timestamp} • طاولة {order.tableNumber}</div>
                          </div>
                        </div>
                        <div className="text-left">
                          <div className="font-black text-slate-900">{order.total} {settings.currency}</div>
                          <div className={`text-[10px] font-bold uppercase ${
                            order.status === 'ready' ? 'text-green-500' : 'text-orange-500'
                          }`}>
                            {order.status === 'ready' ? 'مكتمل' : 'معالج'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Peak Hours Bar Chart */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-xl font-black text-slate-900">ساعات الذروة</h3>
                      <p className="text-slate-400 text-xs font-bold mt-1">توزيع الطلبات على مدار اليوم</p>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
                      <Users className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={PEAK_HOURS}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                          dataKey="hour" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 'bold'}} 
                          dy={15}
                        />
                        <YAxis axisLine={false} tickLine={false} hide />
                        <Tooltip 
                          cursor={{fill: '#f8fafc', radius: 10}}
                          contentStyle={{ borderRadius: '16px', border: 'none', shadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar 
                          dataKey="orders" 
                          fill="#3b82f6" 
                          radius={[8, 8, 8, 8]} 
                          barSize={30}
                          animationDuration={1500}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-8 p-6 bg-slate-900 rounded-3xl text-white flex items-center justify-between overflow-hidden relative group">
                    <div className="relative z-10">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">وقت الذروة اليوم</div>
                      <div className="text-xl font-black">الثامنة مساءً</div>
                    </div>
                    <div className="relative z-10 text-left">
                      <div className="text-3xl font-black text-orange-500">32</div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">طلب/ساعة</div>
                    </div>
                    <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full group-hover:scale-150 transition-transform duration-700" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'menu' && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">إدارة قائمة الطعام</h1>
                  <p className="text-gray-500 mt-1">أضف أو عدل أو احذف أصناف القائمة</p>
                </div>
                <button 
                  onClick={() => {
                    setEditingItem(null);
                    setNewItem({ name: '', price: 0, category: categories[1] || '' });
                    setIsModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-2xl font-bold shadow-lg shadow-orange-500/30 hover:bg-orange-600 transition-all"
                >
                  <Plus className="w-5 h-5" />
                  إضافة صنف جديد
                </button>
              </div>

              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-right">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-4 font-bold text-sm text-gray-600">الصنف</th>
                      <th className="px-6 py-4 font-bold text-sm text-gray-600">الفئة</th>
                      <th className="px-6 py-4 font-bold text-sm text-gray-600">السعر</th>
                      <th className="px-6 py-4 font-bold text-sm text-gray-600 text-left">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {menuItems.map(item => (
                      <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-500">
                              <Package className="w-5 h-5" />
                            </div>
                            <span className="font-bold text-gray-800">{item.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold">
                            {item.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold text-orange-600">{item.price} {settings.currency}</td>
                        <td className="px-6 py-4 text-left">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => {
                                setEditingItem(item);
                                setIsModalOpen(true);
                              }}
                              className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteItem(item.id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'categories' && (
            <motion.div
              key="categories"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">إدارة الأقسام</h1>
                  <p className="text-gray-500 mt-1">أضف أو عدل أو احذف أقسام المنيو</p>
                </div>
                <button 
                  onClick={() => {
                    setEditingCategory(null);
                    setNewCategoryName('');
                    setIsCategoryModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold shadow-lg hover:bg-slate-800 transition-all"
                >
                  <Plus className="w-5 h-5" />
                  إضافة قسم جديد
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map(cat => (
                  <div key={cat} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500">
                        <Layers className="w-6 h-6" />
                      </div>
                      <span className="font-black text-gray-800">{cat}</span>
                    </div>
                    {cat !== 'الكل' && (
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setEditingCategory(cat);
                            setNewCategoryName(cat);
                            setIsCategoryModalOpen(true);
                          }}
                          className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteCategory(cat)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'users' && (
            <motion.div key="users" className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">إدارة الموظفين</h1>
                <button onClick={() => { setEditingUser(null); setNewUser({ name: '', email: '', role: 'cashier', isActive: true }); setIsUserModalOpen(true); }} className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold">
                  <Plus className="w-5 h-5" /> إضافة موظف
                </button>
              </div>
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-right" dir="rtl">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr><th className="px-6 py-4 font-bold text-sm text-gray-600 text-right">الموظف</th><th className="px-6 py-4 font-bold text-sm text-gray-600 text-right">الدور</th><th className="px-6 py-4 font-bold text-sm text-gray-600 text-right">الحالة</th><th className="px-6 py-4 font-bold text-sm text-gray-600 text-left">الإجراءات</th></tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id} className="border-b border-gray-50">
                        <td className="px-6 py-4"><div><div className="font-bold">{user.name}</div><div className="text-xs text-gray-400">{user.email}</div></div></td>
                        <td className="px-6 py-4 font-bold text-sm">{user.role === 'admin' ? 'مدير' : user.role === 'cashier' ? 'كاشير' : 'مطبخ'}</td>
                        <td className="px-6 py-4">{user.isActive ? <span className="text-green-500 text-xs">● نشط</span> : <span className="text-red-500 text-xs">● معطل</span>}</td>
                        <td className="px-6 py-4 text-left"><div className="flex justify-end gap-2 text-gray-400"><button onClick={() => { setEditingUser(user); setIsUserModalOpen(true); }} className="p-2 hover:text-blue-500"><Edit2 className="w-4 h-4" /></button><button onClick={() => handleDeleteUser(user.id)} className="p-2 hover:text-red-500"><Trash2 className="w-4 h-4" /></button></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'invoices' && (
            <motion.div key="invoices" className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">سجل الفواتير والطلبات</h1>
                <div className="flex gap-2">
                  <span className="px-4 py-2 bg-slate-100 rounded-xl text-xs font-bold text-slate-500">إجمالي الطلبات: {orders.length}</span>
                </div>
              </div>
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden text-right">
                <table className="w-full" dir="rtl">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4 font-bold text-sm text-slate-600 text-right">رقم الفاتورة</th>
                      <th className="px-6 py-4 font-bold text-sm text-slate-600 text-right">التفاصيل</th>
                      <th className="px-6 py-4 font-bold text-sm text-slate-600 text-right">الوقت</th>
                      <th className="px-6 py-4 font-bold text-sm text-slate-600 text-right">الحالة</th>
                      <th className="px-6 py-4 font-bold text-sm text-slate-600 text-right">الإجمالي</th>
                      <th className="px-6 py-4 font-bold text-sm text-slate-600 text-left">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr 
                        key={order.id} 
                        onClick={() => { setSelectedOrder(order); setIsOrderModalOpen(true); }}
                        className="border-b border-gray-50 hover:bg-slate-50/50 transition-colors group cursor-pointer"
                      >
                        <td className="px-6 py-4">
                          <span className="font-black text-slate-900">#{order.id}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-bold text-slate-700">طاولة {order.tableNumber}</div>
                          <div className="text-[10px] text-slate-400">{order.items.length} أصناف</div>
                        </td>
                        <td className="px-6 py-4 text-xs font-medium text-slate-400">{order.timestamp}</td>
                        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                          <select 
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as Order['status'])}
                            className={`px-3 py-1 rounded-full text-[10px] font-black border-none cursor-pointer focus:ring-0 ${
                              order.status === 'ready' ? 'bg-green-100 text-green-700' : 
                              order.status === 'preparing' ? 'bg-blue-100 text-blue-700' : 
                              'bg-orange-100 text-orange-700'
                            }`}
                          >
                            <option value="pending">قيد الانتظار</option>
                            <option value="preparing">قيد التحضير</option>
                            <option value="ready">جاهز</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 font-black text-orange-600">{order.total} {settings.currency}</td>
                        <td className="px-6 py-4 text-left" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => { setSelectedOrder(order); setIsOrderModalOpen(true); }}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                              title="عرض التفاصيل"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => setDeleteConfirmation({ type: 'order', id: order.id })} 
                              className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                              title="حذف"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div key="settings" className="max-w-2xl bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8" dir="rtl">
              <h1 className="text-2xl font-bold text-gray-900">إعدادات النظام</h1>
              <form onSubmit={handleSaveSettings} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-600">اسم المطعم</label>
                  <input type="text" value={settings.restaurantName} onChange={e => setSettings({...settings, restaurantName: e.target.value})} className="w-full p-4 rounded-2xl border border-gray-200 font-bold focus:ring-2 focus:ring-orange-500/20" />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-600">نسبة الضريبة (%)</label>
                    <input type="number" value={settings.taxPercentage} onChange={e => setSettings({...settings, taxPercentage: parseInt(e.target.value)})} className="w-full p-4 rounded-2xl border border-gray-200 font-bold" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-600">العملة</label>
                    <input type="text" value={settings.currency} onChange={e => setSettings({...settings, currency: e.target.value})} className="w-full p-4 rounded-2xl border border-gray-200 font-bold" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-600">تذييل الفاتورة</label>
                  <textarea rows={3} value={settings.receiptFooter} onChange={e => setSettings({...settings, receiptFooter: e.target.value})} className="w-full p-4 rounded-2xl border border-gray-200 font-bold" />
                </div>
                <button type="submit" className="w-full bg-slate-900 text-white rounded-2xl py-4 font-bold shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-all">
                  حفظ جميع الإعدادات
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modal for Menu Item Add/Edit */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
              dir="rtl"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">
                  {editingItem ? 'تعديل صنف' : 'إضافة صنف جديد'}
                </h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="text-sm font-bold text-gray-600">اسم الصنف</label>
                  <input 
                    type="text"
                    value={editingItem ? editingItem.name : newItem.name}
                    onChange={(e) => {
                      if (editingItem) setEditingItem({ ...editingItem, name: e.target.value });
                      else setNewItem({ ...newItem, name: e.target.value });
                    }}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                    placeholder="مثال: برجر دجاج"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-gray-600">الفئة</label>
                    <select
                      value={editingItem ? editingItem.category : newItem.category}
                      onChange={(e) => {
                        if (editingItem) setEditingItem({ ...editingItem, category: e.target.value });
                        else setNewItem({ ...newItem, category: e.target.value });
                      }}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white font-bold"
                    >
                      {categories.filter(c => c !== 'الكل').map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-gray-600">السعر (ر.س)</label>
                    <input 
                      type="number"
                      value={editingItem ? editingItem.price : newItem.price}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (editingItem) setEditingItem({ ...editingItem, price: val });
                        else setNewItem({ ...newItem, price: val });
                      }}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 bg-gray-50 flex gap-3">
                <button 
                  onClick={handleSaveItem}
                  className="flex-1 bg-orange-500 text-white rounded-xl py-3 font-bold flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20"
                >
                  <Save className="w-5 h-5" />
                  حفظ البيانات
                </button>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 bg-white border border-gray-200 text-gray-600 rounded-xl py-3 font-bold hover:bg-gray-100 transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal for Category Add/Edit */}
      <AnimatePresence>
        {isCategoryModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCategoryModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden"
              dir="rtl"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">
                  {editingCategory ? 'تعديل قسم' : 'إضافة قسم جديد'}
                </h3>
                <button 
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="text-sm font-bold text-gray-600">اسم القسم</label>
                  <input 
                    type="text"
                    autoFocus
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveCategory()}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-black text-lg"
                    placeholder="مثال: منسف"
                  />
                </div>
              </div>

              <div className="p-6 bg-gray-50 flex gap-3">
                <button 
                  onClick={handleSaveCategory}
                  className="flex-1 bg-slate-900 text-white rounded-xl py-3 font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20"
                >
                  <Save className="w-5 h-5" />
                  حفظ القسم
                </button>
                <button 
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-6 bg-white border border-gray-200 text-gray-600 rounded-xl py-3 font-bold hover:bg-gray-100 transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal for User Add/Edit */}
      <AnimatePresence>
        {isUserModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsUserModalOpen(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl p-6" dir="rtl">
              <h3 className="text-xl font-bold mb-4">{editingUser ? 'تعديل موظف' : 'إضافة موظف جديد'}</h3>
              <div className="space-y-4">
                <input type="text" placeholder="الاسم" value={editingUser ? editingUser.name : newUser.name} onChange={e => editingUser ? setEditingUser({...editingUser, name: e.target.value}) : setNewUser({...newUser, name: e.target.value})} className="w-full p-4 rounded-xl border focus:ring-2 focus:ring-blue-500/20" />
                <input type="email" placeholder="البريد الإلكتروني" value={editingUser ? editingUser.email : newUser.email} onChange={e => editingUser ? setEditingUser({...editingUser, email: e.target.value}) : setNewUser({...newUser, email: e.target.value})} className="w-full p-4 rounded-xl border focus:ring-2 focus:ring-blue-500/20" />
                <select value={editingUser ? editingUser.role : newUser.role} onChange={e => editingUser ? setEditingUser({...editingUser, role: e.target.value as any}) : setNewUser({...newUser, role: e.target.value as any})} className="w-full p-4 rounded-xl border">
                  <option value="admin">مدير</option>
                  <option value="cashier">كاشير</option>
                  <option value="kitchen">مطبخ</option>
                </select>
                <div className="flex items-center gap-2 px-2">
                  <input type="checkbox" checked={editingUser ? editingUser.isActive : newUser.isActive} onChange={e => editingUser ? setEditingUser({...editingUser, isActive: e.target.checked}) : setNewUser({...newUser, isActive: e.target.checked})} className="w-5 h-5" />
                  <label className="text-sm font-bold">الحساب نشط</label>
                </div>
                <button onClick={handleSaveUser} className="w-full bg-blue-600 text-white p-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20">حفظ الموظف</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Detailed Order Modal */}
      <AnimatePresence>
        {isOrderModalOpen && selectedOrder && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsOrderModalOpen(false)} className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 30 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.9, y: 30 }} 
              className="relative bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden" 
              dir="rtl"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h2 className="text-2xl font-black text-slate-900">تفاصيل الفاتورة #{selectedOrder.id}</h2>
                  <p className="text-slate-500 text-sm font-medium mt-1">تاريخ الطلب: {selectedOrder.timestamp} | طاولة: {selectedOrder.tableNumber}</p>
                </div>
                <button onClick={() => setIsOrderModalOpen(false)} className="p-3 hover:bg-white rounded-2xl text-slate-400 hover:text-slate-900 transition-all border border-transparent hover:border-slate-100 shadow-sm">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-8 max-h-[60vh] overflow-y-auto">
                <div className="space-y-6">
                  {/* Add New Item Search */}
                  <div className="relative">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block mr-2">إضافة صنف جديد للفاتورة</label>
                    <div className="relative">
                      <input 
                        type="text"
                        value={itemSearchTerm}
                        onChange={(e) => {
                          setItemSearchTerm(e.target.value);
                          setShowItemResults(true);
                        }}
                        onFocus={() => setShowItemResults(true)}
                        className="w-full pl-4 pr-12 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-orange-500 focus:ring-0 transition-all font-bold"
                        placeholder="ابحث عن صنف لإضافته..."
                      />
                      <Plus className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    </div>

                    <AnimatePresence>
                      {showItemResults && itemSearchTerm && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute z-20 left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden max-h-48 overflow-y-auto"
                        >
                          {menuItems
                            .filter(i => i.name.toLowerCase().includes(itemSearchTerm.toLowerCase()))
                            .map(item => (
                              <button
                                key={item.id}
                                onClick={() => {
                                  const newItem = { ...item, quantity: 1 };
                                  const updatedItems = [...selectedOrder.items, newItem];
                                  const updatedTotal = updatedItems.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
                                  const updatedOrder = { ...selectedOrder, items: updatedItems, total: updatedTotal };
                                  onUpdateOrder(updatedOrder);
                                  setSelectedOrder(updatedOrder);
                                  setItemSearchTerm('');
                                  setShowItemResults(false);
                                }}
                                className="w-full p-4 hover:bg-slate-50 flex items-center justify-between transition-colors border-b border-slate-50 last:border-0"
                              >
                                <div className="text-right">
                                  <div className="font-bold text-slate-900">{item.name}</div>
                                  <div className="text-[10px] text-slate-400">{item.category}</div>
                                </div>
                                <div className="font-black text-orange-600">{item.price} {settings.currency}</div>
                              </button>
                            ))
                          }
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-5 text-xs font-black text-slate-400 uppercase tracking-widest px-4">
                      <div className="col-span-2">الصنف</div>
                      <div className="text-center">السعر</div>
                      <div className="text-center">الكمية</div>
                      <div className="text-left">الاجمالي</div>
                    </div>
                    <div className="space-y-2">
                      {selectedOrder.items.map((item, idx) => (
                        <div key={idx} className="grid grid-cols-5 items-center bg-slate-50 p-4 rounded-2xl border border-slate-100 transition-all hover:bg-white hover:shadow-sm group">
                          <div className="col-span-2">
                            <div className="font-black text-slate-900">{item.name}</div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase">{item.category}</div>
                          </div>
                          <div className="text-center">
                            <input 
                              type="number"
                              value={item.price}
                              onChange={(e) => {
                                const newPrice = parseFloat(e.target.value) || 0;
                                const updatedItems = selectedOrder.items.map((it, i) => i === idx ? { ...it, price: newPrice } : it);
                                const updatedTotal = updatedItems.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
                                const updatedOrder = { ...selectedOrder, items: updatedItems, total: updatedTotal };
                                onUpdateOrder(updatedOrder);
                                setSelectedOrder(updatedOrder);
                              }}
                              className="w-16 p-1 bg-white border border-slate-200 rounded-lg text-center font-bold text-slate-600 text-sm focus:ring-1 focus:ring-orange-500"
                            />
                          </div>
                          <div className="text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button 
                                onClick={() => {
                                  if (item.quantity <= 1) return;
                                  const updatedItems = selectedOrder.items.map((it, i) => i === idx ? { ...it, quantity: it.quantity - 1 } : it);
                                  const updatedTotal = updatedItems.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
                                  const updatedOrder = { ...selectedOrder, items: updatedItems, total: updatedTotal };
                                  onUpdateOrder(updatedOrder);
                                  setSelectedOrder(updatedOrder);
                                }}
                                className="w-6 h-6 bg-white border border-slate-200 rounded-lg flex items-center justify-center hover:bg-slate-100"
                              >-</button>
                              <span className="font-black text-slate-700 w-8 inline-block text-center">{item.quantity}</span>
                              <button 
                                onClick={() => {
                                  const updatedItems = selectedOrder.items.map((it, i) => i === idx ? { ...it, quantity: it.quantity + 1 } : it);
                                  const updatedTotal = updatedItems.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
                                  const updatedOrder = { ...selectedOrder, items: updatedItems, total: updatedTotal };
                                  onUpdateOrder(updatedOrder);
                                  setSelectedOrder(updatedOrder);
                                }}
                                className="w-6 h-6 bg-white border border-slate-200 rounded-lg flex items-center justify-center hover:bg-slate-100"
                              >+</button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="font-black text-orange-600">{item.price * item.quantity} {settings.currency}</div>
                            <button 
                              onClick={() => {
                                const updatedItems = selectedOrder.items.filter((_, i) => i !== idx);
                                const updatedTotal = updatedItems.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
                                const updatedOrder = { ...selectedOrder, items: updatedItems, total: updatedTotal };
                                onUpdateOrder(updatedOrder);
                                setSelectedOrder(updatedOrder);
                              }}
                              className="p-2 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all"
                              title="حذف الصنف من الفاتورة"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-8 bg-slate-900 text-white">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="text-slate-400 text-xs font-bold uppercase tracking-widest leading-none">تعديل حالة الفاتورة</div>
                      <div className="flex flex-wrap gap-2">
                        {['pending', 'preparing', 'ready'].map((status) => (
                          <button 
                            key={status}
                            onClick={() => handleUpdateOrderStatus(selectedOrder.id, status as any)}
                            className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all ${
                              selectedOrder.status === status 
                              ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20 scale-105' 
                              : 'bg-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            {status === 'pending' ? 'قيد الانتظار' : status === 'preparing' ? 'قيد التحضير' : 'جاهز'}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex gap-3">
                      <button 
                        onClick={() => {
                          alert(`جاري طباعة الفاتورة #${selectedOrder.id}...`);
                        }}
                        className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                      >
                        <Printer className="w-4 h-4" />
                        طباعة الفاتورة
                      </button>
                      <button 
                        onClick={() => {
                          setIsOrderModalOpen(false);
                          setDeleteConfirmation({ type: 'order', id: selectedOrder.id });
                        }}
                        className="flex-1 bg-red-500/20 hover:bg-red-500 text-red-500 hover:text-white py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        حذف نهائي
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4 text-left flex flex-col justify-end">
                    <div className="space-y-1">
                      <div className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">المبلغ الإجمالي</div>
                      <div className="text-5xl font-black text-orange-500 leading-none">{selectedOrder.total} <span className="text-xl opacity-80">{settings.currency}</span></div>
                    </div>
                    {settings.taxPercentage > 0 && (
                      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                        شامل ضريبة القيمة المضافة ({settings.taxPercentage}%)
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="text-[10px] text-slate-600 font-bold text-center border-t border-white/5 pt-6 flex items-center justify-between">
                  <span>{settings.restaurantName} - نظام الإدارة المتكامل</span>
                  <span>رقم المرجعي: INV-{selectedOrder.id}-{selectedOrder.timestamp.replace(':', '')}</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmation && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmation(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative bg-white w-full max-w-sm rounded-3xl shadow-2xl p-8 text-center"
              dir="rtl"
            >
              <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">تأكيد الحذف</h3>
              <p className="text-gray-500 mb-8 px-4">
                {deleteConfirmation.type === 'category' 
                  ? `هل أنت متأكد من حذف هذا القسم؟ سيتم حذف جميع الأصناف التابعة له أيضاً.` 
                  : deleteConfirmation.type === 'user'
                  ? `هل أنت متأكد من حذف هذا الموظف نهائياً؟`
                  : deleteConfirmation.type === 'order'
                  ? `هل أنت متأكد من حذف هذه الفاتورة نهائياً؟`
                  : `هل أنت متأكد من حذف هذا الصنف نهائياً من القائمة؟`}
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={confirmDelete}
                  className="flex-1 bg-red-500 text-white rounded-2xl py-4 font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-500/30"
                >
                  نعم، احذف
                </button>
                <button 
                  onClick={() => setDeleteConfirmation(null)}
                  className="flex-1 bg-gray-100 text-gray-600 rounded-2xl py-4 font-bold hover:bg-gray-200 transition-all"
                >
                  إلغاء
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarItem({ icon, label, active = false, onClick }: { icon: any, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
        active 
          ? 'bg-orange-50 text-orange-600' 
          : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
      }`}
    >
      {icon}
      <span>{label}</span>
      {active && <div className="mr-auto w-1.5 h-1.5 bg-orange-500 rounded-full" />}
    </button>
  );
}

function StatCard({ label, value, delta, icon, color }: any) {
  const colors: any = {
    green: 'bg-green-50',
    blue: 'bg-blue-50',
    orange: 'bg-orange-50',
    purple: 'bg-purple-50',
  };
  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-5">
      <div className={`p-4 rounded-2xl ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold text-gray-400">{label}</p>
        <div className="flex items-baseline gap-2 mt-1">
          <h4 className="text-xl font-black text-gray-900 tracking-tight">{value}</h4>
          <span className={`text-[10px] font-bold ${delta.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>{delta}</span>
        </div>
      </div>
    </div>
  );
}

function TopItem({ label, count, progress, color }: any) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="font-bold text-gray-700">{label}</span>
        <span className="text-gray-400 font-medium">{count} طلب</span>
      </div>
      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, delay: 0.5 }}
          className={`h-full ${color}`} 
        />
      </div>
    </div>
  );
}
