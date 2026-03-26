import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Brain, TrendingUp, Group, BarChart3, Wallet, UserPlus, Receipt, CalendarCheck, ChevronRight, ShieldCheck, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import { db, collection, onSnapshot, query, orderBy, limit, where, doc, getDoc, useAuth } from '../firebase';
// import { useAuth } from '../hooks/useAuth';
import { cn } from '@/src/lib/utils';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export const CuratorHome: React.FC = () => {
  const { user, role } = useAuth();
  const isAdmin = role === 'admin';
  const [stats, setStats] = useState({
    totalMembers: 0,
    totalBalance: 0,
    recentActivities: [] as any[],
    pendingVerifications: 0
  });

  const handleFirestoreError = (error: any, operationType: OperationType, path: string | null) => {
    const errInfo = {
      error: error?.message || String(error),
      operationType,
      path,
      authInfo: {
        userId: user?.uid,
        email: user?.email,
        emailVerified: user?.emailVerified,
        isAnonymous: user?.isAnonymous,
        tenantId: user?.tenantId,
        providerInfo: user?.providerData.map(provider => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL
        })) || []
      }
    };
    console.error('Firestore Error:', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  };

  useEffect(() => {
    if (!user) return;

    // Fetch total members (Publicly readable by authenticated users)
    const unsubscribeMembers = onSnapshot(collection(db, 'members'), (snapshot) => {
      setStats(prev => ({ ...prev, totalMembers: snapshot.size }));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'members'));

    // Fetch recent activities (Publicly readable)
    const unsubscribeRecent = onSnapshot(
      query(collection(db, 'members'), orderBy('name', 'desc'), limit(3)),
      (snapshot) => {
        const activities = snapshot.docs.map(doc => ({
          id: doc.id,
          icon: UserPlus,
          title: "Anggota Baru",
          desc: `${doc.data().name} bergabung.`,
          time: "Baru saja",
          color: "bg-primary-fixed"
        }));
        setStats(prev => ({ ...prev, recentActivities: activities }));
      }, (error) => handleFirestoreError(error, OperationType.LIST, 'members')
    );

    let unsubscribeTransactions: () => void = () => {};
    let unsubscribeVerifications: () => void = () => {};

    // Only fetch these if admin or if we want to show personal stats
    // For now, let's only fetch global stats if admin
    if (isAdmin) {
      unsubscribeTransactions = onSnapshot(collection(db, 'transactions'), (snapshot) => {
        const balance = snapshot.docs.reduce((acc, doc) => {
          const data = doc.data();
          return data.type === 'in' ? acc + data.amount : acc - data.amount;
        }, 0);
        setStats(prev => ({ ...prev, totalBalance: balance }));
      }, (error) => handleFirestoreError(error, OperationType.LIST, 'transactions'));

      unsubscribeVerifications = onSnapshot(
        query(collection(db, 'verifications'), where('status', '==', 'pending')),
        (snapshot) => {
          setStats(prev => ({ ...prev, pendingVerifications: snapshot.size }));
        }, (error) => handleFirestoreError(error, OperationType.LIST, 'verifications')
      );
    } else {
      // If not admin, maybe fetch personal balance?
      unsubscribeTransactions = onSnapshot(
        query(collection(db, 'transactions'), where('uid', '==', user.uid)),
        (snapshot) => {
          const balance = snapshot.docs.reduce((acc, doc) => {
            const data = doc.data();
            return data.type === 'in' ? acc + data.amount : acc - data.amount;
          }, 0);
          setStats(prev => ({ ...prev, totalBalance: balance }));
        }, (error) => handleFirestoreError(error, OperationType.LIST, 'transactions')
      );

      unsubscribeVerifications = onSnapshot(
        query(collection(db, 'verifications'), where('uid', '==', user.uid), where('status', '==', 'pending')),
        (snapshot) => {
          setStats(prev => ({ ...prev, pendingVerifications: snapshot.size }));
        }, (error) => handleFirestoreError(error, OperationType.LIST, 'verifications')
      );
    }

    return () => {
      unsubscribeMembers();
      unsubscribeTransactions();
      unsubscribeVerifications();
      unsubscribeRecent();
    };
  }, [user, isAdmin]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Welcome Section */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-medium text-on-surface tracking-tight leading-none italic mb-2">
            Halo, {user?.displayName?.split(' ')[0] || 'Kurator'}
          </h1>
          <p className="text-on-surface-variant font-sans text-sm uppercase tracking-widest font-bold">
            {isAdmin ? "Panel Kendali Admin" : "Dashboard Anggota"} • {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div className="flex gap-3">
          <div className="px-4 py-2 bg-primary/10 rounded-full border border-primary/20 flex items-center gap-2">
            <div className={cn("w-2 h-2 rounded-full animate-pulse", isAdmin ? "bg-primary" : "bg-secondary")}></div>
            <span className="text-[10px] font-black uppercase tracking-widest text-primary">{isAdmin ? "Admin Mode" : "User Mode"}</span>
          </div>
        </div>
      </section>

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
                <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-primary text-[10px] font-bold">AKTIF</span>
              </div>
              <h2 className="text-lg md:text-2xl font-bold italic text-on-surface leading-tight font-serif">
                {stats.totalMembers > 0 
                  ? `Organisasi kini memiliki ${stats.totalMembers} anggota aktif.`
                  : "Selamat datang di IMAKET. Mulai tambahkan anggota untuk melihat wawasan."}
              </h2>
              <p className="text-on-surface-variant text-sm max-w-2xl font-body">
                Sistem sedang memantau aktivitas anggota dan transaksi keuangan secara real-time untuk memberikan rekomendasi terbaik bagi pertumbuhan organisasi Anda.
              </p>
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
            <h3 className="text-3xl md:text-4xl font-bold text-on-surface font-serif">{stats.totalMembers.toLocaleString()}</h3>
            <div className="flex items-center gap-1 text-primary">
              <TrendingUp size={14} />
              <span className="text-xs font-bold">Total anggota terdaftar</span>
            </div>
          </div>
          <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
            <div className="bg-primary h-full w-[100%] rounded-full"></div>
          </div>
        </div>

        {isAdmin ? (
          <>
            {/* Heatmap / Event Card - Admin Only */}
            <div className="min-w-[280px] md:min-w-0 flex-1 bg-surface-container-lowest p-6 rounded-2xl space-y-4 border border-outline-variant/20 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">Verifikasi Tertunda</span>
                <ShieldCheck className="text-secondary" size={20} />
              </div>
              <div className="space-y-1">
                <h3 className="text-3xl md:text-4xl font-bold text-on-surface font-serif">{stats.pendingVerifications}</h3>
                <div className="flex items-center gap-1 text-secondary">
                  <AlertCircle size={14} />
                  <span className="text-xs font-bold">Berkas menunggu peninjauan</span>
                </div>
              </div>
              <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                <div className={cn("h-full rounded-full transition-all duration-500", stats.pendingVerifications > 0 ? "bg-secondary w-[50%]" : "bg-emerald-500 w-0")}></div>
              </div>
            </div>

            {/* Finance Card - Admin Only */}
            <div className="min-w-[280px] md:min-w-0 flex-1 bg-surface-container-lowest p-6 rounded-2xl space-y-4 border border-outline-variant/20 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">Saldo Saat Ini</span>
                <Wallet className="text-secondary" size={20} />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl md:text-2xl font-bold text-on-surface font-serif truncate">{formatCurrency(stats.totalBalance)}</h3>
                <p className="text-[10px] text-outline font-medium">Terakhir diperbarui: Baru saja</p>
              </div>
              <div className="flex gap-2">
                <span className="px-2 py-1 rounded bg-surface-container-high text-[10px] font-bold text-secondary uppercase tracking-tighter">IDR</span>
                <span className="px-2 py-1 rounded bg-surface-container-high text-[10px] font-bold text-secondary uppercase tracking-tighter">REAL_TIME</span>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Personal Stats Card - User Only */}
            <div className="min-w-[280px] md:min-w-0 flex-1 bg-surface-container-lowest p-6 rounded-2xl space-y-4 border border-outline-variant/20 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">Poin Keaktifan</span>
                <TrendingUp className="text-secondary" size={20} />
              </div>
              <div className="space-y-1">
                <h3 className="text-3xl md:text-4xl font-bold text-on-surface font-serif">850</h3>
                <div className="flex items-center gap-1 text-secondary">
                  <Sparkles size={14} />
                  <span className="text-xs font-bold">Top 10% Anggota Aktif</span>
                </div>
              </div>
              <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                <div className="bg-secondary h-full w-[85%] rounded-full"></div>
              </div>
            </div>

            {/* Events Card - User Only */}
            <div className="min-w-[280px] md:min-w-0 flex-1 bg-surface-container-lowest p-6 rounded-2xl space-y-4 border border-outline-variant/20 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">Kegiatan Diikuti</span>
                <CalendarCheck className="text-emerald-600" size={20} />
              </div>
              <div className="space-y-1">
                <h3 className="text-3xl md:text-4xl font-bold text-on-surface font-serif">12</h3>
                <div className="flex items-center gap-1 text-emerald-600">
                  <CheckCircle2 size={14} />
                  <span className="text-xs font-bold">Partisipasi aktif</span>
                </div>
              </div>
              <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full w-[60%] rounded-full"></div>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Lower Section: Activity & Records */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Recent Activity Feed */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg md:text-xl font-bold italic tracking-tight font-serif">Aktivitas Terbaru</h2>
            <button className="text-xs font-bold text-primary uppercase tracking-widest hover:underline">LIHAT SEMUA</button>
          </div>
          <div className="flex md:flex-col gap-4 overflow-x-auto md:overflow-x-visible pb-4 md:pb-0 no-scrollbar -mx-6 px-6 md:mx-0 md:px-0">
            {stats.recentActivities.length > 0 ? (
              stats.recentActivities.map((item, i) => (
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
              ))
            ) : (
              <div className="p-8 text-center bg-surface-container-lowest rounded-2xl border border-dashed border-outline-variant/20">
                <p className="text-sm text-on-surface-variant italic">Belum ada aktivitas terbaru.</p>
              </div>
            )}
          </div>
        </div>

        {/* Focus Tasks Sidebar */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg md:text-xl font-bold italic tracking-tight font-serif">Tugas Fokus</h2>
          <div className="bg-surface-container-lowest rounded-2xl p-6 space-y-5 border border-outline-variant/20 shadow-sm">
            {[
              { label: "Rutin", title: "Verifikasi Data Anggota", desc: `${stats.pendingVerifications} verifikasi tertunda`, color: "bg-primary" },
              { label: "Selesai", title: "Setup Database Firebase", desc: "Selesai", color: "bg-secondary", done: true },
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
        </div>
      </section>
    </div>
  );
};
