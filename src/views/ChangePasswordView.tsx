import React, { useState } from 'react';
import { Lock, CheckCircle2, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';

interface ChangePasswordViewProps {
  onSuccess: () => void;
  onBack: () => void;
}

export default function ChangePasswordView({ onSuccess, onBack }: ChangePasswordViewProps) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('كلمة المرور الجديدة غير متطابقة');
      return;
    }

    if (newPassword.length < 6) {
      setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }

    // Success simulation
    setIsSuccess(true);
    setTimeout(() => {
      onSuccess();
    }, 2000);
  };

  const ToggleButton = ({ show, onToggle }: { show: boolean, onToggle: () => void }) => (
    <button 
      type="button" 
      onClick={onToggle}
      className="absolute left-4 top-1/2 -translate-y-1/2 p-2 hover:bg-slate-200 rounded-xl text-slate-400 hover:text-slate-600 transition-colors z-10"
    >
      {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
    </button>
  );

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center"
        >
          <CheckCircle2 className="w-12 h-12" />
        </motion.div>
        <h2 className="text-2xl font-black text-slate-900">تم تغيير كلمة المرور بنجاح</h2>
        <p className="text-slate-500">سيتم توجيهك الآن...</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto py-12 px-6" dir="rtl">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors mb-8 font-bold"
      >
        <ChevronRight className="w-5 h-5" />
        رجوع للرئيسية
      </button>

      <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm space-y-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-slate-100 text-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">تغيير كلمة المرور</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 text-right">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-xs font-bold text-center">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600 mr-2">كلمة المرور الجديدة</label>
            <div className="relative">
              <input 
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full p-4 pl-12 bg-slate-50 border-none rounded-xl font-bold focus:ring-2 focus:ring-orange-500/20 transition-all"
                required
              />
              <ToggleButton show={showNew} onToggle={() => setShowNew(!showNew)} />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600 mr-2">تأكيد كلمة المرور الجديدة</label>
            <div className="relative">
              <input 
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full p-4 pl-12 bg-slate-50 border-none rounded-xl font-bold focus:ring-2 focus:ring-orange-500/20 transition-all"
                required
              />
              <ToggleButton show={showConfirm} onToggle={() => setShowConfirm(!showConfirm)} />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-all"
          >
            تحديث كلمة المرور
          </button>
        </form>
      </div>
    </div>
  );
}
