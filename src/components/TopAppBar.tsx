import React from 'react';
import { Search, Bell, Menu } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface TopAppBarProps {
  title?: string;
  onMenuClick?: () => void;
  showAvatar?: boolean;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({ title = "IMAKET", onMenuClick, showAvatar = true }) => {
  return (
    <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/15 shadow-[0_8px_32px_rgba(28,28,25,0.06)]">
      <div className="flex justify-between items-center px-6 h-16 w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <button 
            onClick={onMenuClick}
            className="p-2 rounded-full hover:bg-surface-container-high transition-colors active:scale-95 text-primary"
          >
            <Menu size={24} />
          </button>
          <span className="text-primary font-headline font-bold italic tracking-tighter text-xl md:text-2xl">
            {title}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-full hover:bg-surface-container-high transition-colors active:scale-95 text-secondary">
            <Search size={20} />
          </button>
          <button className="p-2 rounded-full hover:bg-surface-container-high transition-colors active:scale-95 text-primary relative">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-surface"></span>
          </button>
          {showAvatar && (
            <div className="ml-2 w-8 h-8 rounded-full overflow-hidden border border-primary-container shadow-sm">
              <img 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDa0DdPZhzasz9IIJ4hSNMxTp6_ofBdHDiK2ikoNSIXXsVFDc7u65sbV3QN2QGoYT4OXzfkVMFisvrYicAvV0JElnFSYQWhvLmCeMqX5nGWVgtky3zRpxF19gY125GgDe7hHvjeUSbuM9tKm1CNwsbBx3eXa51RUlgM6q1xjOoSu8uEZ875D_hrvQtze1w52CneR1njaymVKOz7wet5vwJQtE3WlZZ9iYxEe93EloR6QRTlYaqiHpxWuxjWNYwtF0fJ-SujGuDQM6B1" 
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
