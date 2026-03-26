import React from 'react';
import { CheckCircle2, Circle, Clock, AlertCircle, Plus, Filter, Calendar } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export const TasksManagement: React.FC = () => {
  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span className="text-primary font-bold tracking-[0.2em] text-[10px] uppercase mb-2 block font-sans">Fokus Kurator</span>
          <h1 className="text-4xl md:text-6xl font-medium text-on-surface tracking-tight leading-none italic">Agenda & Tugas</h1>
        </div>
        <div className="flex gap-3">
          <button className="px-6 py-3 bg-primary text-on-primary font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95">
            <Plus size={18} />
            Tambah Tugas
          </button>
        </div>
      </section>

      {/* Task Categories */}
      <section className="flex md:grid md:grid-cols-3 gap-6 overflow-x-auto md:overflow-x-visible pb-4 md:pb-0 no-scrollbar -mx-6 px-6 md:mx-0 md:px-0">
        {[
          { label: "Mendesak", count: 3, color: "bg-error text-white" },
          { label: "Sedang Berjalan", count: 8, color: "bg-primary-container text-on-primary-container" },
          { label: "Selesai", count: 24, color: "bg-surface-container-high text-secondary" },
        ].map((cat, i) => (
          <div key={i} className="min-w-[200px] md:min-w-0 flex-1 bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 shadow-sm flex items-center justify-between">
            <span className="text-sm font-bold font-sans uppercase tracking-widest">{cat.label}</span>
            <span className={cn("w-8 h-8 rounded-full flex items-center justify-center font-black text-xs", cat.color)}>
              {cat.count}
            </span>
          </div>
        ))}
      </section>

      {/* Task List */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-serif font-medium italic tracking-tight">Daftar Agenda</h3>
          <button className="p-2 rounded-full hover:bg-surface-container-high text-secondary transition-colors">
            <Filter size={20} />
          </button>
        </div>
        
        <div className="space-y-4">
          {[
            { title: "Verifikasi Berkas Calon Anggota", deadline: "Hari ini, 17:00", priority: "Tinggi", status: "pending", icon: AlertCircle, color: "text-error" },
            { title: "Finalisasi Laporan Keuangan Q1", deadline: "Besok, 12:00", priority: "Sedang", status: "in-progress", icon: Clock, color: "text-primary" },
            { title: "Rapat Koordinasi Divisi Humas", deadline: "28 Okt, 19:00", priority: "Rendah", status: "pending", icon: Calendar, color: "text-secondary" },
            { title: "Update Konten Instagram", deadline: "Selesai", priority: "Rutin", status: "done", icon: CheckCircle2, color: "text-emerald-600" },
          ].map((task, i) => (
            <div key={i} className={cn(
              "p-6 rounded-2xl border transition-all flex items-center gap-6 group cursor-pointer",
              task.status === 'done' ? "bg-surface-container-low/50 border-outline-variant/10 opacity-70" : "bg-surface-container-lowest border-outline-variant/20 hover:border-primary hover:shadow-md"
            )}>
              <div className={cn("shrink-0", task.color)}>
                {task.status === 'done' ? <CheckCircle2 size={24} /> : <Circle size={24} className="group-hover:hidden" />}
                {task.status !== 'done' && <task.icon size={24} className="hidden group-hover:block animate-in zoom-in-50" />}
              </div>
              <div className="flex-grow">
                <h4 className={cn("font-serif font-bold text-lg italic", task.status === 'done' && "line-through")}>{task.title}</h4>
                <div className="flex items-center gap-4 mt-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-outline font-sans">{task.deadline}</span>
                  <span className={cn("text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded", 
                    task.priority === 'Tinggi' ? "bg-error/10 text-error" : 
                    task.priority === 'Sedang' ? "bg-primary/10 text-primary" : "bg-surface-container-high text-secondary"
                  )}>
                    {task.priority}
                  </span>
                </div>
              </div>
              <button className="p-2 rounded-full hover:bg-surface-container-high text-outline opacity-0 group-hover:opacity-100 transition-opacity">
                <Plus size={20} className="rotate-45" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
