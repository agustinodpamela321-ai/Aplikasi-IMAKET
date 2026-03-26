/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { TopAppBar } from './components/TopAppBar';
import { BottomNavBar } from './components/BottomNavBar';
import { CuratorHome } from './components/CuratorHome';
import { MemberManagement } from './components/MemberManagement';
import { EventsHub } from './components/EventsHub';
import { FinanceVault } from './components/FinanceVault';
import { TasksManagement } from './components/TasksManagement';
import { Settings } from './components/Settings';
import { About } from './components/About';
import { Notifications } from './components/Notifications';
import { Verification } from './components/Verification';
import { Screen } from './types';
import { cn } from './lib/utils';
import { X, User, Settings as SettingsIcon, Info, Bell, ShieldCheck, LogOut, ArrowUp, LogIn, Users, Calendar, Wallet, ClipboardList } from 'lucide-react';
import { motion, AnimatePresence, useScroll } from 'motion/react';
import { useAuth, logout, loginWithGoogle } from './firebase';

export default function App() {
  const { user, role, loading: authLoading } = useAuth();
  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isBottomNavVisible, setIsBottomNavVisible] = useState(false);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const checkMobile = () => {
      const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const isMobileWidth = window.innerWidth < 768;
      if (isTouchDevice || isMobileWidth) {
        setIsBottomNavVisible(true);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    const handleMouseMove = (e: MouseEvent) => {
      const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const isMobileWidth = window.innerWidth < 768;
      if (isTouchDevice || isMobileWidth) return;

      const threshold = 100;
      const isNearBottom = window.innerHeight - e.clientY < threshold;
      setIsBottomNavVisible(isNearBottom);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('resize', checkMobile);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeScreen]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    try {
      await logout();
      setIsSidebarOpen(false);
      setActiveScreen('home');
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const renderScreen = () => {
    if (authLoading) {
      return (
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      );
    }

    switch (activeScreen) {
      case 'home': return <CuratorHome />;
      case 'members': return <MemberManagement />;
      case 'events': return <EventsHub />;
      case 'finance': return <FinanceVault />;
      case 'tasks': return <TasksManagement />;
      case 'settings': return <Settings />;
      case 'about': return <About />;
      case 'notifications': return <Notifications />;
      case 'verification': return <Verification />;
      default: return <CuratorHome />;
    }
  };

  const sidebarItems = [
    { id: 'home', label: 'Beranda', icon: User },
    { id: 'members', label: 'Anggota', icon: Users, adminOnly: true },
    { id: 'events', label: 'Kegiatan', icon: Calendar },
    { id: 'finance', label: 'Keuangan', icon: Wallet, adminOnly: true },
    { id: 'tasks', label: 'Tugas', icon: ClipboardList },
    { id: 'notifications', label: 'Notifikasi', icon: Bell },
    { id: 'verification', label: 'Verifikasi', icon: ShieldCheck },
    { id: 'about', label: 'Tentang', icon: Info },
    { id: 'settings', label: 'Pengaturan', icon: SettingsIcon },
  ];

  const filteredSidebarItems = sidebarItems.filter(item => !item.adminOnly || role === 'admin');

  const screenTitles: Record<Screen, string> = {
    home: "IMAKET",
    members: "Anggota",
    events: "Kegiatan",
    finance: "Keuangan",
    tasks: "Tugas",
    settings: "Pengaturan",
    about: "Tentang",
    notifications: "Notifikasi",
    verification: "Verifikasi"
  };

  return (
    <div className="min-h-screen bg-background motif-overlay">
      {/* Scroll Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-primary z-[100] origin-left"
        style={{ scaleX: scrollYProgress }}
      />

      <TopAppBar 
        title={screenTitles[activeScreen]} 
        onMenuClick={() => setIsSidebarOpen(true)} 
      />
      
      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-on-surface/40 backdrop-blur-sm z-[60] transition-opacity duration-500"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar Drawer */}
      <aside className={cn(
        "fixed top-0 left-0 h-full w-80 bg-surface z-[70] shadow-2xl transition-transform duration-500 ease-out p-8 flex flex-col",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-fixed flex items-center justify-center text-primary font-black">IM</div>
            <span className="text-primary font-headline font-bold italic text-xl md:text-2xl">IMAKET</span>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="p-2 rounded-full hover:bg-surface-container-high transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {user && (
          <div className="mb-8 p-4 bg-surface-container-low rounded-3xl border border-outline-variant/10 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-primary/20">
              <img 
                src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} 
                alt="Profile" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex-grow min-w-0">
              <h4 className="font-bold font-serif italic text-on-surface truncate">{user.displayName}</h4>
              <p className="text-[10px] text-outline font-black uppercase tracking-widest truncate">{user.email}</p>
            </div>
          </div>
        )}
        
        <nav className="flex-grow space-y-2">
          {filteredSidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveScreen(item.id as Screen);
                setIsSidebarOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-4 p-4 rounded-2xl transition-all group",
                activeScreen === item.id 
                  ? "bg-primary-fixed text-primary font-bold shadow-sm" 
                  : "text-on-surface-variant hover:bg-surface-container-low"
              )}
            >
              <item.icon size={20} className={cn("transition-transform group-hover:scale-110", activeScreen === item.id ? "text-primary" : "text-outline")} />
              <span className="font-sans text-sm uppercase tracking-widest font-bold">{item.label}</span>
            </button>
          ))}
        </nav>
        
        <div className="pt-8 border-t border-outline-variant/10">
          {user ? (
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-4 p-4 rounded-2xl text-error hover:bg-error/5 transition-all group"
            >
              <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
              <span className="font-sans text-sm uppercase tracking-widest font-bold">Keluar Akun</span>
            </button>
          ) : (
            <button 
              onClick={() => {
                loginWithGoogle();
                setIsSidebarOpen(false);
              }}
              className="w-full flex items-center gap-4 p-4 rounded-2xl text-primary hover:bg-primary/5 transition-all group"
            >
              <LogIn size={20} className="group-hover:translate-x-1 transition-transform" />
              <span className="font-sans text-sm uppercase tracking-widest font-bold">Masuk Akun</span>
            </button>
          )}
        </div>
      </aside>

      <main className="max-w-7xl mx-auto px-6 pt-24 pb-32">
        {renderScreen()}
      </main>

      <AnimatePresence>
        {isBottomNavVisible && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 z-50"
          >
            <BottomNavBar 
              activeScreen={activeScreen} 
              onScreenChange={(screen) => setActiveScreen(screen)} 
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll to Top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            onClick={scrollToTop}
            className="fixed bottom-24 right-6 w-12 h-12 bg-primary text-on-primary rounded-full shadow-2xl z-[40] flex items-center justify-center hover:scale-110 active:scale-95 transition-transform"
          >
            <ArrowUp size={24} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

