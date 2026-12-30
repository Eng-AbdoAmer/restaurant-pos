import React, { useState } from 'react';
import { Order } from '../types';
import { Clock, CheckCircle2, PlayCircle, Utensils } from 'lucide-react';
import { motion } from 'motion/react';

interface KitchenViewProps {
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  onUpdateOrder: (order: Order) => void;
}

export default function KitchenView({ orders, setOrders, onUpdateOrder }: KitchenViewProps) {
  const updateStatus = (id: string, newStatus: Order['status']) => {
    const order = orders.find(o => o.id === id);
    if (order) {
      onUpdateOrder({ ...order, status: newStatus });
    }
  };

  const columns = [
    { title: 'طلبات جديدة', status: 'pending', icon: <PlayCircle className="w-5 h-5 text-red-500" /> },
    { title: 'قيد التحضير', status: 'preparing', icon: <Clock className="w-5 h-5 text-orange-500" /> },
    { title: 'جاهز للتسليم', status: 'ready', icon: <CheckCircle2 className="w-5 h-5 text-green-500" /> },
  ];

  return (
    <div className="h-full p-6 flex gap-6 overflow-hidden">
      {columns.map(col => (
        <div key={col.status} className="flex-1 flex flex-col gap-4 bg-gray-50/50 rounded-3xl border border-gray-200">
          <div className="p-4 flex items-center justify-between border-b border-gray-100 bg-white rounded-t-3xl shadow-sm">
            <div className="flex items-center gap-3">
              {col.icon}
              <h2 className="font-bold text-gray-800">{col.title}</h2>
            </div>
            <span className="bg-gray-100 text-gray-600 font-bold px-3 py-1 rounded-full text-xs">
              {orders.filter(o => o.status === col.status).length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {orders.filter(o => o.status === col.status).map(order => (
              <motion.div
                layout
                key={order.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
              >
                <div className="p-4 bg-gray-50 flex items-center justify-between border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="bg-slate-900 text-white w-10 h-10 flex items-center justify-center rounded-xl font-bold">
                      {order.tableNumber}
                    </span>
                    <div>
                      <div className="text-xs text-gray-500">طاولة</div>
                      <div className="text-sm font-bold">طلب #{order.id}</div>
                    </div>
                  </div>
                  <div className="text-xs font-medium text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {order.timestamp}
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  {order.items.map(item => (
                    <div key={item.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="bg-orange-100 text-orange-700 w-6 h-6 flex items-center justify-center rounded-md text-xs font-bold">
                          {item.quantity}
                        </span>
                        <span className="font-medium text-sm text-gray-700">{item.name}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 pt-0">
                  {order.status === 'pending' && (
                    <button 
                      onClick={() => updateStatus(order.id, 'preparing')}
                      className="w-full bg-slate-900 text-white rounded-xl py-3 font-bold text-sm hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                    >
                      <PlayCircle className="w-4 h-4" />
                      بدء التحضير
                    </button>
                  )}
                  {order.status === 'preparing' && (
                    <button 
                      onClick={() => updateStatus(order.id, 'ready')}
                      className="w-full bg-orange-500 text-white rounded-xl py-3 font-bold text-sm hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      تم التحضير
                    </button>
                  )}
                  {order.status === 'ready' && (
                    <button 
                      onClick={() => updateStatus(order.id, 'served')}
                      className="w-full bg-green-500 text-white rounded-xl py-3 font-bold text-sm hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <Utensils className="w-4 h-4" />
                      تم التسليم
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
