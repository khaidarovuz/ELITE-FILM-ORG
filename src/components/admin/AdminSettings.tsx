import React, { useState } from 'react';
import { 
  Database, 
  CheckCircle2, 
  Send, 
  ShieldCheck, 
  RefreshCw,
  FolderOpen,
  Code2,
  Lock,
  Flame,
  Globe
} from 'lucide-react';
import { updateAdminPassword } from '../../lib/firebase';
import firebaseConfigJson from '../../../firebase-applet-config.json';

interface AdminSettingsProps {
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({ onShowToast }) => {
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim()) {
      onShowToast('Yangi parolni kiriting.', 'error');
      return;
    }
    setIsChangingPass(true);
    const { success, error } = await updateAdminPassword(newPassword.trim());
    setIsChangingPass(false);
    if (success) {
      onShowToast('Admin paroli muvaffaqiyatli o‘zgartirildi!', 'success');
      setNewPassword('');
    } else {
      onShowToast(error || 'Parolni o‘zgartirishda xatolik yuz berdi.', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase italic">
          Tizim va Google Firebase Sozlamalari
        </h2>
        <p className="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-[#666]">
          Google Cloud Firestore, Realtime ma'lumotlar bazasi va Telegram bot integratsiyasi
        </p>
      </div>

      {/* Connection Status Card */}
      <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1a1a1a] pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 text-white flex items-center justify-center">
              <Flame className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">Google Firebase Firestore</h3>
              <p className="text-[10px] font-bold text-[#666] tracking-widest uppercase">
                Loyixa ID: {firebaseConfigJson.projectId}
              </p>
            </div>
          </div>

          <div className="px-3.5 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>ULANGAN (LIVE FIRESTORE)</span>
          </div>
        </div>

        {/* Firebase Config Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#0e0e0e] border border-[#1a1a1a] space-y-1">
            <span className="text-[9px] font-bold text-[#666] tracking-widest uppercase">Firebase Project ID</span>
            <p className="text-xs font-mono font-bold text-white">{firebaseConfigJson.projectId}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#0e0e0e] border border-[#1a1a1a] space-y-1">
            <span className="text-[9px] font-bold text-[#666] tracking-widest uppercase">Firestore Database</span>
            <p className="text-xs font-mono font-bold text-white">{firebaseConfigJson.firestoreDatabaseId || '(default)'}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#0e0e0e] border border-[#1a1a1a] space-y-1">
            <span className="text-[9px] font-bold text-[#666] tracking-widest uppercase">Auth Domain</span>
            <p className="text-xs font-mono font-bold text-white">{firebaseConfigJson.authDomain}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#0e0e0e] border border-[#1a1a1a] space-y-1">
            <span className="text-[9px] font-bold text-[#666] tracking-widest uppercase">Realtime Listener</span>
            <p className="text-xs font-mono font-bold text-emerald-400">onSnapshot (Aktiv)</p>
          </div>
        </div>
      </div>

      {/* Telegram Bot Integrations */}
      <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
        <h3 className="text-xs font-black text-white tracking-widest uppercase flex items-center gap-2">
          <Send className="w-4 h-4 text-sky-400" />
          <span>Telegram Integratsiyasi</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#0e0e0e] border border-[#1a1a1a] space-y-1.5">
            <span className="text-[9px] font-bold text-[#666] tracking-widest uppercase">Telegram Bot</span>
            <p className="text-xs font-bold text-white">@elitefilm_bot</p>
            <p className="text-[10px] text-[#666] font-mono">https://t.me/elitefilm_bot?start=CODE</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#0e0e0e] border border-[#1a1a1a] space-y-1.5">
            <span className="text-[9px] font-bold text-[#666] tracking-widest uppercase">Telegram Kanal</span>
            <p className="text-xs font-bold text-white">@elitefilm_uz</p>
            <p className="text-[10px] text-[#666] font-mono">https://t.me/elitefilm_uz</p>
          </div>
        </div>
      </div>

      {/* Admin Password Changer */}
      <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
        <h3 className="text-xs font-black text-white tracking-widest uppercase flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-400" />
          <span>Admin Parolini Yangilash</span>
        </h3>

        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-black text-[#888] uppercase tracking-widest">
              Yangi Maxfiy Parol
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Kamida 4 ta belgi"
              className="w-full px-4 py-2.5 rounded-full bg-[#111] border border-[#222] focus:border-white text-white text-xs outline-none placeholder-[#555]"
            />
          </div>

          <button
            type="submit"
            disabled={isChangingPass}
            className="px-6 py-2.5 rounded-full font-black text-[10px] tracking-widest uppercase bg-white text-black hover:bg-[#eee] transition-all cursor-pointer disabled:opacity-50"
          >
            {isChangingPass ? 'Saqlanmoqda...' : 'Parolni Saqlash'}
          </button>
        </form>
      </div>
    </div>
  );
};
