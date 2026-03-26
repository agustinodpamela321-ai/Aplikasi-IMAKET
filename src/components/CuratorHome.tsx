import React from 'react';
import { motion } from 'motion/react';
import { Brain, TrendingUp, Group, BarChart3, Wallet, UserPlus, Receipt, CalendarCheck, ChevronRight } from 'lucide-react';

export const CuratorHome: React.FC = () => {
  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* AI Insight Section */}
      <section>
        <div className="bg-gradient-to-br from-primary to-primary-container rounded-2xl p-[1px] shadow-sm">
          <div className="bg-surface-container-lowest rounded-[calc(1rem-1px)] p-6 md:p-8 flex flex-col md:flex-row gap-6 items-center">
            <div className="flex-shrink-0 w-16 h-16 rounded-full bg-primary-fixed flex items-center justify-center shadow-inner">
              <Brain className="text-primary" size={32} />
            </div>
            <div className="flex-grow space-y-2 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-primary">Wawasan Kurator AI</span>
                <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-primary text-[10px] font-bold">DIOPTIMALKAN</span>
              </div>
              <h2 className="text-xl md:text-2xl font-bold italic text-on-surface leading-tight font-serif">
                Divisi Media & Kreatif mencapai 94% produktivitas minggu ini.
              </h2>
              <p className="text-on-surface-variant text-sm max-w-2xl font-body">
                Keterlibatan anggota mencapai puncaknya pada jam malam. Pertimbangkan untuk menjadwalkan acara 'Design Sprint' mendatang pada hari Rabu pukul 19:00 untuk partisipasi maksimal.
              </p>
            </div>
            <div className="flex-shrink-0 w-full md:w-auto">
              <button className="w-full px-6 py-3 bg-primary text-on-primary rounded-lg font-bold text-sm hover:opacity-90 transition-all active:scale-95 shadow-md">
                Lihat Detail
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="flex md:grid md:grid-cols-3 gap-6 overflow-x-auto md:overflow-x-visible pb-4 md:pb-0 no-scrollbar -mx-6 px-6 md:mx-0 md:px-0">
        {/* Active Members Card */}
        <div className="min-w-[280px] md:min-w-0 flex-1 bg-surface-container-lowest p-6 rounded-2xl space-y-4 border border-outline-variant/20 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">Anggota Aktif</span>
            <Group className="text-primary" size={20} />
          </div>
          <div className="space-y-1">
            <h3 className="text-4xl font-bold text-on-surface font-serif">1,284</h3>
            <div className="flex items-center gap-1 text-primary">
              <TrendingUp size={14} />
              <span className="text-xs font-bold">+12% dari bulan lalu</span>
            </div>
          </div>
          <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
            <div className="bg-primary h-full w-[85%] rounded-full"></div>
          </div>
        </div>

        {/* Heatmap / Event Card */}
        <div className="min-w-[280px] md:min-w-0 flex-1 bg-surface-container-lowest p-6 rounded-2xl space-y-4 border border-outline-variant/20 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">Partisipasi Kegiatan</span>
            <BarChart3 className="text-secondary" size={20} />
          </div>
          <div className="flex gap-1.5 h-20 items-end">
            {[40, 60, 80, 100, 55, 35, 75].map((h, i) => (
              <div 
                key={i} 
                className={cn(
                  "flex-1 rounded-t-sm transition-all duration-500",
                  i === 3 ? "bg-primary" : "bg-primary-fixed/50"
                )} 
                style={{ height: `${h}%` }}
              ></div>
            ))}
          </div>
          <div className="flex items-center justify-between text-[9px] font-bold text-outline uppercase tracking-widest">
            <span>Sen</span><span>Rab</span><span>Jum</span><span>Min</span>
          </div>
        </div>

        {/* Finance Card */}
        <div className="min-w-[280px] md:min-w-0 flex-1 bg-surface-container-lowest p-6 rounded-2xl space-y-4 border border-outline-variant/20 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">Saldo Saat Ini</span>
            <Wallet className="text-secondary" size={20} />
          </div>
          <div className="space-y-1">
            <h3 className="text-3xl font-bold text-on-surface font-serif">Rp 42.8M</h3>
            <p className="text-[10px] text-outline font-medium">Terakhir diperbarui: 5 menit yang lalu</p>
          </div>
          <div className="flex gap-2">
            <span className="px-2 py-1 rounded bg-surface-container-high text-[10px] font-bold text-secondary uppercase tracking-tighter">IDR</span>
            <span className="px-2 py-1 rounded bg-surface-container-high text-[10px] font-bold text-secondary uppercase tracking-tighter">BANK_BCA</span>
          </div>
        </div>
      </section>

      {/* Lower Section: Activity & Records */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Recent Activity Feed */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold italic tracking-tight font-serif">Aktivitas Terbaru</h2>
            <button className="text-xs font-bold text-primary uppercase tracking-widest hover:underline">LIHAT SEMUA</button>
          </div>
          <div className="flex md:flex-col gap-4 overflow-x-auto md:overflow-x-visible pb-4 md:pb-0 no-scrollbar -mx-6 px-6 md:mx-0 md:px-0">
            {[
              { icon: UserPlus, title: "Pendaftaran Anggota Baru", desc: "Ahmad Syarif bergabung dengan divisi Teknik Informatika.", time: "2mnt lalu", color: "bg-primary-fixed" },
              { icon: Receipt, title: "Transaksi Keuangan", desc: "Pembayaran dikonfirmasi untuk pemesanan tempat LDK 2024.", time: "1j lalu", color: "bg-surface-container-high" },
              { icon: CalendarCheck, title: "Kegiatan Dibuat", desc: "Rapat Umum Tahunan telah dijadwalkan pada 24 Okt.", time: "4j lalu", color: "bg-primary-fixed" },
            ].map((item, i) => (
              <div key={i} className="min-w-[280px] md:min-w-0 flex-1 bg-surface-container-lowest p-4 rounded-2xl flex items-start gap-4 hover:shadow-md transition-shadow border border-outline-variant/10">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0", item.color)}>
                  <item.icon className="text-primary" size={20} />
                </div>
                <div className="flex-grow">
                  <h4 className="text-sm font-bold text-on-surface font-serif">{item.title}</h4>
                  <p className="text-xs text-on-surface-variant">{item.desc}</p>
                </div>
                <span className="text-[10px] font-medium text-outline whitespace-nowrap">{item.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Focus Tasks Sidebar */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold italic tracking-tight font-serif">Tugas Fokus</h2>
          <div className="bg-surface-container-lowest rounded-2xl p-6 space-y-5 border border-outline-variant/20 shadow-sm">
            {[
              { label: "Kritis", title: "Setujui Proposal Anggaran", desc: "Tenggat: Hari ini, 17:00", color: "bg-error" },
              { label: "Rutin", title: "Verifikasi Data Anggota", desc: "14 verifikasi tertunda", color: "bg-primary" },
              { label: "Selesai", title: "Kirim Buletin", desc: "Selesai pada 09:12", color: "bg-secondary", done: true },
            ].map((task, i) => (
              <div key={i} className={cn("flex items-center gap-4 group cursor-pointer", task.done && "opacity-50")}>
                <div className={cn("w-1 h-10 rounded-full", task.color)}></div>
                <div className="flex-grow">
                  <span className={cn("text-[9px] font-bold uppercase tracking-[0.15em]", task.done ? "text-secondary" : task.color.replace('bg-', 'text-'))}>
                    {task.label}
                  </span>
                  <h5 className={cn("text-sm font-bold font-serif group-hover:text-primary transition-colors", task.done && "line-through")}>
                    {task.title}
                  </h5>
                  <p className="text-[11px] text-on-surface-variant font-body">{task.desc}</p>
                </div>
                {!task.done && <ChevronRight className="text-outline group-hover:translate-x-1 transition-transform" size={16} />}
              </div>
            ))}
          </div>
          
          {/* Guide Card */}
          <div className="relative h-40 rounded-2xl overflow-hidden group border border-outline-variant/20 shadow-sm">
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuB3ps8iqGyx5JpQqmafed11e-MkTyqJYnWLdwZnuqOGDWl3vY3nHhbZ9UIm1oUbeo2QYx4YfHOQKWlBozJwXbi_hIvFYNrOkLNyPMe-6nmX0b8HgeM3Jq2i9rF05gEHYcqvYRi7irccKA09szE9UOtYdcriTzMXf9g5Ypth1aj_Jb-olrl6A0gSYnVdF-m0yFlXmaMOgowyDuEd_AEvQDFnVMdjv0iyLRc0RhUPaXxuWCL2f_FF3m7W-fp_hooOsIFot_dmJ2xnwetn" 
              alt="Team" 
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2000ms]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-on-surface/90 via-on-surface/20 to-transparent"></div>
            <div className="absolute bottom-4 left-4 right-4">
              <h4 className="text-white font-bold italic text-sm font-serif">Panduan Kurator</h4>
              <p className="text-white/70 text-[10px] font-body uppercase tracking-widest">Diperbarui 2 hari yang lalu • Baca Sekarang</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
