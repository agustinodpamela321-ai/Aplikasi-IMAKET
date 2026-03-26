import React, { useState, useEffect } from 'react';
import { User, Shield, History, Users, Target, CheckCircle, ChevronRight, Camera, FileText, Globe, Bell, Moon, Sun, LogIn, LogOut, Settings as SettingsIcon } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useAuth, loginWithGoogle, logout, db, doc, onSnapshot, setDoc } from '../firebase';

export const Settings: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') || localStorage.getItem('theme') === 'dark';
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const menuItems = [
    { icon: User, label: "Profil Organisasi", desc: "Edit nama, logo, dan kontak resmi" },
    { icon: Globe, label: "Pengaturan Aplikasi", desc: "Bahasa, tema, dan preferensi sistem" },
    { icon: History, label: "Sejarah & Filosofi", desc: "Kelola narasi sejarah organisasi" },
    { icon: Shield, label: "Akun Admin", desc: "Kelola hak akses dan keamanan" },
    { icon: Target, label: "Visi & Misi", desc: "Perbarui tujuan strategis organisasi" },
    { icon: CheckCircle, label: "Verifikasi Status", desc: "Status legalitas dan sertifikasi" },
  ];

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
          <SettingsIcon size={40} />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl md:text-2xl font-bold font-serif italic">Akses Terbatas</h2>
          <p className="text-on-surface-variant max-w-xs mx-auto">Silakan masuk untuk mengakses pengaturan organisasi Anda.</p>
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
        <h1 className="text-3xl md:text-4xl font-medium text-on-surface tracking-tight italic mb-2">Pusat Kontrol</h1>
        <p className="text-on-surface-variant font-sans font-medium">Kelola seluruh aspek digital IMAKET dalam satu tempat.</p>
      </section>

      {/* Dark Mode Toggle */}
      <section className="bg-surface-container-lowest rounded-3xl p-6 border border-outline-variant/20 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary-fixed flex items-center justify-center text-primary">
            {isDarkMode ? <Moon size={24} /> : <Sun size={24} />}
          </div>
          <div>
            <h3 className="font-serif font-bold text-lg italic">Mode Gelap</h3>
            <p className="text-xs text-on-surface-variant font-sans font-medium">Ubah tampilan aplikasi ke tema gelap</p>
          </div>
        </div>
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={cn(
            "w-14 h-8 rounded-full transition-all relative p-1",
            isDarkMode ? "bg-primary" : "bg-surface-container-highest"
          )}
        >
          <div className={cn(
            "w-6 h-6 rounded-full bg-white transition-all shadow-sm",
            isDarkMode ? "translate-x-6" : "translate-x-0"
          )}></div>
        </button>
      </section>

      {/* Profile Card */}
      <section className="bg-surface-container-lowest rounded-3xl p-8 border border-outline-variant/20 shadow-sm flex flex-col md:flex-row items-center gap-8">
        <div className="relative group">
          <div className="w-32 h-32 rounded-3xl bg-primary-fixed flex items-center justify-center overflow-hidden border-4 border-surface shadow-xl">
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDa0DdPZhzasz9IIJ4hSNMxTp6_ofBdHDiK2ikoNSIXXsVFDc7u65sbV3QN2QGoYT4OXzfkVMFisvrYicAvV0JElnFSYQWhvLmCeMqX5nGWVgtky3zRpxF19gY125GgDe7hHvjeUSbuM9tKm1CNwsbBx3eXa51RUlgM6q1xjOoSu8uEZ875D_hrvQtze1w52CneR1njaymVKOz7wet5vwJQtE3WlZZ9iYxEe93EloR6QRTlYaqiHpxWuxjWNYwtF0fJ-SujGuDQM6B1" 
              alt="Org Logo" 
              className="w-full h-full object-cover"
            />
          </div>
          <button className="absolute -bottom-2 -right-2 p-2 bg-primary text-on-primary rounded-xl shadow-lg hover:scale-110 transition-transform active:scale-95">
            <Camera size={18} />
          </button>
        </div>
        <div className="text-center md:text-left flex-grow">
          <h2 className="text-2xl font-bold font-serif italic mb-1">Ikatan Mahasiswa Keo Tengah</h2>
          <p className="text-sm text-on-surface-variant font-sans font-medium mb-4">Terdaftar sejak 2018 • ID: IMKT-ORG-001</p>
          <div className="flex flex-wrap justify-center md:justify-start gap-3">
            <span className="px-3 py-1 bg-primary-fixed text-primary text-[10px] font-black uppercase tracking-widest rounded-lg">PREMIUM PLAN</span>
            <span className="px-3 py-1 bg-surface-container-high text-secondary text-[10px] font-black uppercase tracking-widest rounded-lg">VERIFIED</span>
          </div>
        </div>
        <button className="px-6 py-3 border-2 border-primary text-primary font-bold rounded-xl hover:bg-primary hover:text-on-primary transition-all active:scale-95">
          Edit Profil
        </button>
      </section>

      {/* Menu List */}
      <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/20 overflow-hidden shadow-sm">
        <div className="divide-y divide-outline-variant/10">
          {menuItems.map((item, i) => (
            <button key={i} className="w-full p-6 flex items-center gap-6 hover:bg-surface-container-low transition-colors group text-left">
              <div className="w-12 h-12 rounded-2xl bg-surface-container-high flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-all">
                <item.icon size={24} />
              </div>
              <div className="flex-grow">
                <h4 className="font-serif font-bold text-lg italic group-hover:text-primary transition-colors">{item.label}</h4>
                <p className="text-xs text-on-surface-variant font-sans font-medium">{item.desc}</p>
              </div>
              <ChevronRight className="text-outline group-hover:translate-x-1 transition-transform" size={20} />
            </button>
          ))}
        </div>
      </section>

      {/* Danger Zone */}
      <section className="p-8 bg-error/5 rounded-3xl border border-error/10">
        <h3 className="text-error font-bold font-serif italic text-xl mb-4">Zona Berbahaya</h3>
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-sm text-on-surface-variant font-sans font-medium">Menghapus data organisasi bersifat permanen dan tidak dapat dibatalkan.</p>
          <button className="px-6 py-3 bg-error text-white font-bold rounded-xl hover:opacity-90 transition-all active:scale-95 shadow-lg shadow-error/20">
            Hapus Organisasi
          </button>
        </div>
      </section>
    </div>
  );
};
