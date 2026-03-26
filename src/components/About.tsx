import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { History, Target, Eye, Users, Heart, ArrowRight } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { db, collection, onSnapshot } from '../firebase';

export const About: React.FC = () => {
  const [stats, setStats] = useState({
    totalMembers: 0,
    totalEvents: 0,
  });

  useEffect(() => {
    const unsubscribeMembers = onSnapshot(collection(db, 'members'), (snapshot) => {
      setStats(prev => ({ ...prev, totalMembers: snapshot.size }));
    });

    const unsubscribeEvents = onSnapshot(collection(db, 'events'), (snapshot) => {
      setStats(prev => ({ ...prev, totalEvents: snapshot.size }));
    });

    return () => {
      unsubscribeMembers();
      unsubscribeEvents();
    };
  }, []);

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-20">
      {/* Hero Carousel Placeholder */}
      <section className="relative h-[400px] rounded-[2.5rem] overflow-hidden group shadow-2xl border border-outline-variant/10">
        <img 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuB3ps8iqGyx5JpQqmafed11e-MkTyqJYnWLdwZnuqOGDWl3vY3nHhbZ9UIm1oUbeo2QYx4YfHOQKWlBozJwXbi_hIvFYNrOkLNyPMe-6nmX0b8HgeM3Jq2i9rF05gEHYcqvYRi7irccKA09szE9UOtYdcriTzMXf9g5Ypth1aj_Jb-olrl6A0gSYnVdF-m0yFlXmaMOgowyDuEd_AEvQDFnVMdjv0iyLRc0RhUPaXxuWCL2f_FF3m7W-fp_hooOsIFot_dmJ2xnwetn" 
          alt="IMAKET Members" 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-[3000ms] group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-on-surface via-on-surface/20 to-transparent"></div>
        <div className="absolute bottom-12 left-12 right-12">
          <span className="text-primary-fixed font-black tracking-[0.3em] text-[10px] uppercase mb-4 block font-sans">Est. 2018</span>
          <h1 className="text-5xl md:text-7xl font-headline font-bold text-white tracking-tight italic leading-none">Tentang IMAKET</h1>
        </div>
      </section>

      {/* History Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary-fixed flex items-center justify-center text-primary">
              <History size={24} />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold font-serif italic tracking-tight">Sejarah Kami</h2>
          </div>
          <p className="text-on-surface-variant leading-relaxed font-sans font-medium">
            Ikatan Mahasiswa Keo Tengah (IMAKET) lahir dari semangat persaudaraan dan keinginan luhur untuk memajukan tanah kelahiran. Berawal dari diskusi kecil di Yogyakarta, kini IMAKET telah berkembang menjadi wadah intelektual bagi ratusan mahasiswa asal Keo Tengah di seluruh penjuru nusantara.
          </p>
          <p className="text-on-surface-variant leading-relaxed font-sans font-medium">
            Selama lebih dari setengah dekade, kami telah menginisiasi berbagai program pengabdian masyarakat, riset budaya, dan pengembangan SDM yang berdampak langsung bagi masyarakat di pelosok Keo Tengah.
          </p>
          <button className="flex items-center gap-2 text-primary font-black text-xs uppercase tracking-[0.2em] hover:underline font-sans">
            Baca Selengkapnya <ArrowRight size={16} />
          </button>
        </div>
        <div className="bg-surface-container-low rounded-[2rem] p-4 border border-outline-variant/10 shadow-sm">
          <div className="aspect-video rounded-[1.5rem] bg-surface-container-highest overflow-hidden relative">
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDAGEH5Sllj3eTB8deKj_eEhYtKk0VKg42HeiYN3Voj-9Wpewyaj28LSNQx6-BWJcNKAxRgmi0rnUcesCMxtwomy62h2RVmDfqc-3C2ffFB3Mr4aVQ2grpfeSZ_TSKhprf5K_YolsJhSCCuxTzxLSbsndZOaZDm_vCszk3nlbUAkGEFzr5t2wjD4jSTYa8_1xC2_V3NKZTzvEQ1Ktmf1B0SpwpdYvPoLBRY8Cu-Urlo8hWKHQvHmPULOm-cLSJUsqEtRikmcOe6QdG6" 
              alt="History" 
              className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white cursor-pointer hover:scale-110 transition-transform">
                <Eye size={32} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-surface-container-lowest p-10 rounded-[2.5rem] border border-outline-variant/20 shadow-sm space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-primary flex items-center justify-center text-on-primary shadow-lg shadow-primary/20">
            <Target size={32} />
          </div>
          <h3 className="text-2xl md:text-3xl font-bold font-serif italic tracking-tight">Visi</h3>
          <p className="text-on-surface-variant font-sans font-medium leading-relaxed italic text-lg">
            "Menjadi pusat inkubasi intelektual mahasiswa Keo Tengah yang berintegritas, inovatif, dan berakar pada nilai-nilai luhur budaya lokal."
          </p>
        </div>
        <div className="bg-primary p-10 rounded-[2.5rem] text-on-primary shadow-2xl space-y-6 relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
          <div className="w-16 h-16 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white">
            <Heart size={32} />
          </div>
          <h3 className="text-2xl md:text-3xl font-bold font-serif italic tracking-tight">Misi</h3>
          <ul className="space-y-4 font-sans font-medium text-white/80">
            <li className="flex gap-3"><span className="text-primary-fixed font-black">01.</span> Mempererat tali persaudaraan antar mahasiswa.</li>
            <li className="flex gap-3"><span className="text-primary-fixed font-black">02.</span> Mengembangkan potensi akademik dan non-akademik anggota.</li>
            <li className="flex gap-3"><span className="text-primary-fixed font-black">03.</span> Berkontribusi aktif dalam pembangunan daerah.</li>
          </ul>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-surface-container-high rounded-[3rem] p-12 flex flex-wrap justify-around gap-12 text-center border border-outline-variant/10 shadow-sm">
        {[
          { label: "Anggota Aktif", val: stats.totalMembers.toLocaleString() + "+" },
          { label: "Program Kerja", val: stats.totalEvents.toLocaleString() },
          { label: "Alumni Sukses", val: "350+" },
          { label: "Mitra Strategis", val: "12" },
        ].map((stat, i) => (
          <div key={i} className="space-y-2">
            <p className="text-4xl md:text-5xl font-bold font-headline text-primary italic">{stat.val}</p>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-outline font-sans">{stat.label}</p>
          </div>
        ))}
      </section>
    </div>
  );
};
