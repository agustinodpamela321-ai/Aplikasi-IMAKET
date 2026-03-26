import React from 'react';
import { Home, Users, Calendar, Wallet, ClipboardList } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Screen } from '@/src/types';
import { useAuth } from '../firebase';

interface BottomNavBarProps {
  activeScreen: Screen;
  onScreenChange: (screen: Screen) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeScreen, onScreenChange }) => {
  const { role } = useAuth();
  
  const navItems: { id: Screen; label: string; icon: React.ElementType; adminOnly?: boolean }[] = [
    { id: 'home', label: 'Beranda', icon: Home },
    { id: 'members', label: 'Anggota', icon: Users, adminOnly: true },
    { id: 'events', label: 'Kegiatan', icon: Calendar },
    { id: 'finance', label: 'Keuangan', icon: Wallet, adminOnly: true },
    { id: 'tasks', label: 'Tugas', icon: ClipboardList },
  ];

  const filteredNavItems = navItems.filter(item => !item.adminOnly || role === 'admin');

  return (
    <nav className="w-full bg-surface/90 backdrop-blur-xl border-t border-outline-variant/20 z-50 shadow-[0_-4px_20px_rgba(28,28,25,0.04)] rounded-t-2xl">
      <div className="flex justify-around items-center h-20 pb-safe px-2 max-w-7xl mx-auto">
        {filteredNavItems.map((item) => {
          const isActive = activeScreen === item.id;
          const Icon = item.icon;
          
          return (
            <button
              key={item.id}
              onClick={() => onScreenChange(item.id)}
              className={cn(
                "flex flex-col items-center justify-center transition-all duration-300 px-2 md:px-4 py-2 rounded-2xl",
                isActive 
                  ? "bg-primary-fixed text-primary scale-105 shadow-sm" 
                  : "text-secondary opacity-70 hover:opacity-100"
              )}
            >
              <Icon size={isActive ? 24 : 22} strokeWidth={isActive ? 2.5 : 2} />
              <span className="font-sans text-[10px] font-bold uppercase tracking-widest mt-1">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
