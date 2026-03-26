import React, { useState, useEffect } from 'react';
import { Bell, Shield, MessageSquare, Calendar, Smartphone, Lock, ChevronRight, LogIn } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useAuth, loginWithGoogle, db, doc, onSnapshot, setDoc } from '../firebase';

export const Notifications: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const [settings, setSettings] = useState({
    push: true,
    finance: true,
    agenda: true,
    messages: false,
  });

  useEffect(() => {
    if (!user) return;

    const unsubscribe = onSnapshot(doc(db, 'settings', user.uid), (doc) => {
      if (doc.exists() && doc.data().notifications) {
        setSettings(doc.data().notifications);
      }
    });

    return () => unsubscribe();
  }, [user]);

  const toggle = async (key: keyof typeof settings) => {
    if (!user) return;
    const newSettings = { ...settings, [key]: !settings[key] };
    setSettings(newSettings);
    try {
      await setDoc(doc(db, 'settings', user.uid), {
        notifications: newSettings
      }, { merge: true });
    } catch (error) {
      console.error("Error saving notification settings:", error);
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-6">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary">
          <Bell size={40} />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl md:text-2xl font-bold font-serif italic">Akses Terbatas</h2>
          <p className="text-on-surface-variant max-w-xs mx-auto">Silakan masuk untuk mengatur notifikasi Anda.</p>
        </div>
        <button 
          onClick={loginWithGoogle}
          className="px-8 py-4 bg-primary text-on-primary rounded-2xl font-bold flex items-center gap-3 shadow-lg shadow-primary/20 active:scale-95 transition-all"
        >
          <LogIn size={20} />
          Masuk dengan Google
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <section>
        <h1 className="text-3xl md:text-4xl font-medium text-on-surface tracking-tight italic mb-2">Notifikasi</h1>
        <p className="text-on-surface-variant font-sans font-medium">Atur bagaimana Anda menerima pembaruan dari IMAKET.</p>
      </section>

      {/* Lock Screen Preview */}
      <section className="flex justify-center">
        <div className="w-full max-w-xs aspect-[9/19] bg-on-surface rounded-[3rem] p-3 shadow-2xl border-8 border-surface-container-highest relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center opacity-40"></div>
          <div className="relative h-full flex flex-col items-center pt-12 px-4">
            <span className="text-white/60 text-[10px] font-bold uppercase tracking-widest mb-2">Kamis, 26 Maret</span>
            <span className="text-white text-5xl font-headline font-light mb-12">05:55</span>
            
            <div className="w-full space-y-3">
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-4 rounded-2xl animate-in slide-in-from-bottom-8 duration-1000">
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-5 h-5 bg-primary rounded flex items-center justify-center text-[8px] font-black text-white">IM</div>
                  <span className="text-white/80 text-[10px] font-bold uppercase tracking-widest">IMAKET Portal</span>
                  <span className="text-white/40 text-[10px] ml-auto">Sekarang</span>
                </div>
                <p className="text-white font-bold text-xs">Pengingat Iuran Bulanan</p>
                <p className="text-white/60 text-[10px]">Halo Ahmad, jangan lupa untuk melakukan pembayaran iuran bulan Maret...</p>
              </div>
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-4 rounded-2xl opacity-60">
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-5 h-5 bg-primary rounded flex items-center justify-center text-[8px] font-black text-white">IM</div>
                  <span className="text-white/80 text-[10px] font-bold uppercase tracking-widest">IMAKET Portal</span>
                  <span className="text-white/40 text-[10px] ml-auto">2j lalu</span>
                </div>
                <p className="text-white font-bold text-xs">Agenda Baru: Rapat Umum</p>
              </div>
            </div>
            
            <div className="mt-auto mb-8 flex gap-12">
              <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white">
                <Smartphone size={20} />
              </div>
              <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white">
                <Lock size={20} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Settings List */}
      <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/20 overflow-hidden shadow-sm">
        <div className="divide-y divide-outline-variant/10">
          {[
            { id: 'push', icon: Bell, label: "Notifikasi Push", desc: "Terima pemberitahuan real-time di perangkat Anda" },
            { id: 'finance', icon: Shield, label: "Pengingat Keuangan", desc: "Notifikasi tagihan iuran dan laporan kas" },
            { id: 'agenda', icon: Calendar, label: "Informasi Agenda", desc: "Pembaruan jadwal kegiatan dan pendaftaran" },
            { id: 'messages', icon: MessageSquare, label: "Pesan Internal", desc: "Notifikasi dari pengurus dan anggota lain" },
          ].map((item) => (
            <div key={item.id} className="p-6 flex items-center gap-6">
              <div className="w-12 h-12 rounded-2xl bg-surface-container-high flex items-center justify-center text-primary">
                <item.icon size={24} />
              </div>
              <div className="flex-grow">
                <h4 className="font-serif font-bold text-lg italic">{item.label}</h4>
                <p className="text-xs text-on-surface-variant font-sans font-medium">{item.desc}</p>
              </div>
              <button 
                onClick={() => toggle(item.id as keyof typeof settings)}
                className={cn(
                  "w-12 h-6 rounded-full transition-all relative",
                  settings[item.id as keyof typeof settings] ? "bg-primary" : "bg-surface-container-highest"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm",
                  settings[item.id as keyof typeof settings] ? "left-7" : "left-1"
                )}></div>
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
