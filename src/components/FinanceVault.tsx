import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  MoreVertical, 
  PlusSquare, 
  Receipt, 
  Download, 
  Settings, 
  ChevronDown, 
  ChevronsUp, 
  ChevronsDown, 
  FileText, 
  Table,
  X,
  Plus,
  AlertCircle,
  CheckCircle2,
  LogIn,
  LogOut,
  CalendarCheck
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { db, collection, addDoc, onSnapshot, query, where, orderBy, useAuth, loginWithGoogle, logout } from '../firebase';

interface Transaction {
  id: string;
  type: 'in' | 'out';
  amount: number;
  category: string;
  date: string;
  title: string;
  description?: string;
  uid: string;
}

interface BudgetItem {
  label: string;
  val: number;
  color: string;
}

export const FinanceVault: React.FC = () => {
  const { user, role, loading: authLoading } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'in' | 'out'>('in');
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel' | 'csv'>('pdf');
  const [financeSettings, setFinanceSettings] = useState({
    monthlyDues: 250000,
    currency: 'IDR',
    fiscalYearStart: '01-01',
    autoRemind: true
  });
  const [newTx, setNewTx] = useState({ title: '', memberName: '', description: '', amount: '', category: 'Iuran' });
  const [filterRange, setFilterRange] = useState<'all' | 'this-month' | 'this-year' | 'last-year' | 'custom'>('all');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });

  const handleFirestoreError = (error: any, operationType: string, path: string | null) => {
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
  };

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      return;
    }

    const q = query(
      collection(db, 'transactions'),
      where('uid', '==', user.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Transaction[];
      setTransactions(data);
    }, (error) => {
      handleFirestoreError(error, 'list', 'transactions');
    });

    return unsubscribe;
  }, [user]);

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const startOfLastYear = new Date(now.getFullYear() - 1, 0, 1);
    const endOfLastYear = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59);

    return transactions.filter(t => {
      const txDate = new Date(t.date);
      if (filterRange === 'this-month') return txDate >= startOfMonth;
      if (filterRange === 'this-year') return txDate >= startOfYear;
      if (filterRange === 'last-year') return txDate >= startOfLastYear && txDate <= endOfLastYear;
      if (filterRange === 'custom') {
        const start = customRange.start ? new Date(customRange.start) : new Date(0);
        const end = customRange.end ? new Date(customRange.end) : new Date();
        end.setHours(23, 59, 59, 999);
        return txDate >= start && txDate <= end;
      }
      return true;
    });
  }, [transactions, filterRange, customRange]);

  const stats = useMemo(() => {
    const totalIn = filteredTransactions.filter(t => t.type === 'in').reduce((acc, t) => acc + t.amount, 0);
    const totalOut = filteredTransactions.filter(t => t.type === 'out').reduce((acc, t) => acc + t.amount, 0);
    const balance = totalIn - totalOut;
    const growth = totalIn > 0 ? ((totalIn - totalOut) / totalIn) * 100 : 0;
    
    return {
      balance,
      totalIn,
      totalOut,
      growth: growth.toFixed(1),
      outflowPercent: totalIn > 0 ? ((totalOut / totalIn) * 100).toFixed(1) : "0"
    };
  }, [filteredTransactions]);

  const chartData = useMemo(() => {
    const categories = Array.from(new Set(filteredTransactions.map(t => t.category)));
    return categories.map(cat => ({
      name: cat,
      value: filteredTransactions.filter(t => t.category === cat).reduce((acc, t) => acc + t.amount, 0)
    }));
  }, [filteredTransactions]);

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (modalType === 'in' && (!newTx.memberName || !newTx.description || !newTx.amount)) return;
    if (modalType === 'out' && (!newTx.title || !newTx.amount)) return;

    const path = 'transactions';
    try {
      await addDoc(collection(db, path), {
        title: modalType === 'in' ? `${newTx.memberName} — ${newTx.description}` : newTx.title,
        amount: parseFloat(newTx.amount),
        type: modalType,
        date: new Date().toISOString(),
        category: modalType === 'in' ? 'Iuran' : 'Biaya Operasional',
        uid: user.uid
      });

      setIsModalOpen(false);
      setNewTx({ title: '', memberName: '', description: '', amount: '', category: 'Iuran' });
    } catch (error) {
      handleFirestoreError(error, 'create', path);
    }
  };

  const formatIDR = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-6">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary">
          <Receipt size={40} />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl md:text-2xl font-bold font-serif italic">Akses Terbatas</h2>
          <p className="text-on-surface-variant max-w-xs mx-auto">
            {!user 
              ? "Silakan masuk untuk mengelola keuangan organisasi Anda secara aman." 
              : "Anda tidak memiliki izin untuk mengakses fitur keuangan."}
          </p>
        </div>
        {!user && (
          <button 
            onClick={loginWithGoogle}
            className="px-8 py-4 bg-primary text-on-primary rounded-2xl font-bold flex items-center gap-3 shadow-lg shadow-primary/20 active:scale-95 transition-all"
          >
            <LogIn size={20} />
            Masuk dengan Google
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Filter Section */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-container-low p-6 rounded-3xl border border-outline-variant/20 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
            <CalendarCheck size={20} />
          </div>
          <div>
            <h3 className="font-headline font-bold text-lg text-on-surface italic">Filter Rentang Waktu</h3>
            <p className="text-[10px] text-on-surface-variant font-black uppercase tracking-widest">Sesuaikan data keuangan yang ditampilkan</p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <select 
            value={filterRange}
            onChange={(e) => setFilterRange(e.target.value as any)}
            className="px-4 py-2.5 bg-surface-container-lowest rounded-xl border border-outline-variant/30 text-xs font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary transition-all appearance-none cursor-pointer"
          >
            <option value="all">Semua Waktu</option>
            <option value="this-month">Bulan Ini</option>
            <option value="this-year">Tahun Ini</option>
            <option value="last-year">Tahun Lalu</option>
            <option value="custom">Rentang Kustom</option>
          </select>

          {filterRange === 'custom' && (
            <div className="flex items-center gap-2 animate-in slide-in-from-right-4 duration-300">
              <input 
                type="date" 
                value={customRange.start}
                onChange={(e) => setCustomRange({ ...customRange, start: e.target.value })}
                className="px-3 py-2 bg-surface-container-lowest rounded-xl border border-outline-variant/30 text-[10px] font-bold outline-none focus:ring-2 focus:ring-primary"
              />
              <span className="text-outline text-xs">s/d</span>
              <input 
                type="date" 
                value={customRange.end}
                onChange={(e) => setCustomRange({ ...customRange, end: e.target.value })}
                className="px-3 py-2 bg-surface-container-lowest rounded-xl border border-outline-variant/30 text-[10px] font-bold outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          )}
        </div>
      </section>

      {/* Total Kas Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 relative overflow-hidden rounded-3xl bg-on-surface p-10 text-white shadow-2xl">
          <div className="absolute right-0 top-0 w-1/2 h-full bg-primary-container/10 -skew-x-12 transform translate-x-1/4"></div>
          <div className="relative z-10 flex flex-col justify-between h-full">
            <div>
              <p className="text-primary-container font-bold tracking-[0.2em] text-[10px] uppercase mb-4">Portofolio Aset Saat Ini</p>
              <h2 className="text-5xl md:text-7xl font-headline font-bold tracking-tight">{formatIDR(stats.balance)}</h2>
            </div>
            <div className="mt-16 flex flex-wrap items-center gap-10 border-t border-white/10 pt-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-container rounded-xl flex items-center justify-center text-on-surface shadow-lg">
                  <TrendingUp size={24} />
                </div>
                <div>
                  <p className="text-[10px] text-white/60 uppercase font-black tracking-widest">Pertumbuhan Bersih</p>
                  <p className="text-xl font-bold text-primary-container">+{stats.growth}%</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center text-white shadow-lg">
                  <TrendingDown size={24} />
                </div>
                <div>
                  <p className="text-[10px] text-white/60 uppercase font-black tracking-widest">Rasio Pengeluaran</p>
                  <p className="text-xl font-bold">-{stats.outflowPercent}%</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-surface-container-low rounded-3xl p-8 border border-outline-variant/20 flex flex-col justify-between shadow-sm">
          <div className="flex justify-between items-start mb-6">
            <h3 className="font-headline font-bold text-xl md:text-2xl text-on-surface italic">Aksi Cepat</h3>
            <button className="p-2 rounded-full hover:bg-surface-container-high text-outline transition-colors">
              <MoreVertical size={20} />
            </button>
          </div>
          <div className="flex lg:grid lg:grid-cols-2 gap-4 overflow-x-auto lg:overflow-x-visible pb-4 lg:pb-0 no-scrollbar -mx-2 px-2 lg:mx-0 lg:px-0">
            <button 
              onClick={() => { setModalType('in'); setIsModalOpen(true); }}
              className="min-w-[120px] lg:min-w-0 flex-1 flex flex-col items-center justify-center p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 hover:border-primary transition-all group shadow-sm active:scale-95"
            >
              <PlusSquare className="mb-3 transition-transform group-hover:scale-110 text-primary" size={28} />
              <span className="text-[10px] font-black uppercase tracking-tighter text-on-surface-variant">Catat Iuran</span>
            </button>
            <button 
              onClick={() => { setModalType('out'); setIsModalOpen(true); }}
              className="min-w-[120px] lg:min-w-0 flex-1 flex flex-col items-center justify-center p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 hover:border-primary transition-all group shadow-sm active:scale-95"
            >
              <Receipt className="mb-3 transition-transform group-hover:scale-110 text-error" size={28} />
              <span className="text-[10px] font-black uppercase tracking-tighter text-on-surface-variant">Operasional</span>
            </button>
            <button 
              onClick={() => setIsExportModalOpen(true)}
              className="min-w-[120px] lg:min-w-0 flex-1 flex flex-col items-center justify-center p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 hover:border-primary transition-all group shadow-sm active:scale-95"
            >
              <Download className="mb-3 transition-transform group-hover:scale-110 text-secondary" size={28} />
              <span className="text-[10px] font-black uppercase tracking-tighter text-on-surface-variant">Ekspor Laporan</span>
            </button>
            <button 
              onClick={() => setIsSettingsModalOpen(true)}
              className="min-w-[120px] lg:min-w-0 flex-1 flex flex-col items-center justify-center p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 hover:border-primary transition-all group shadow-sm active:scale-95"
            >
              <Settings className="mb-3 transition-transform group-hover:scale-110 text-on-surface" size={28} />
              <span className="text-[10px] font-black uppercase tracking-tighter text-on-surface-variant">Pengaturan</span>
            </button>
          </div>
        </div>
      </section>

      {/* Visual Breakdown */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Revenue vs Expense Chart */}
        <div className="bg-surface-container-lowest rounded-3xl p-10 border border-outline-variant/20 shadow-sm">
          <div className="flex justify-between items-center mb-10">
            <h3 className="font-headline font-bold text-xl md:text-2xl text-on-surface italic">Distribusi Alur Kas</h3>
            <div className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase tracking-widest bg-primary-fixed/20 px-4 py-2 rounded-full">
              Data Real-time
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e5e7eb" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 800, fill: '#6b7280' }}
                  width={100}
                />
                <Tooltip 
                  formatter={(value: number) => formatIDR(value)}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.name === 'Iuran' ? '#D4AF37' : '#141414'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-8 mt-10 border-t border-outline-variant/10 pt-8">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-primary-container shadow-sm"></span>
              <span className="text-[11px] font-black uppercase tracking-widest text-on-surface">Iuran</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-on-surface shadow-sm"></span>
              <span className="text-[11px] font-black uppercase tracking-widest text-outline">Biaya Operasional</span>
            </div>
          </div>
        </div>

        {/* Budget Allocation */}
        <div className="bg-surface-container-low border border-outline-variant/20 rounded-3xl p-10 shadow-sm">
          <h3 className="font-headline font-bold text-2xl text-on-surface mb-10 italic">Alokasi Anggaran</h3>
          <div className="space-y-8">
            {[
              { label: "Hardware & Litbang", val: 42, color: "bg-primary-container" },
              { label: "Acara & Komunitas", val: 28, color: "bg-secondary" },
              { label: "Administrasi", val: 15, color: "bg-on-surface" },
              { label: "Dana Cadangan", val: 15, color: "bg-outline" },
            ].map((item, i) => (
              <div key={i} className="space-y-3">
                <div className="flex justify-between text-[11px] font-black uppercase tracking-[0.15em]">
                  <span className="text-on-surface-variant">{item.label}</span>
                  <span className={cn("font-bold", item.color.replace('bg-', 'text-'))}>{item.val}%</span>
                </div>
                <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden shadow-inner">
                  <div className={cn("h-full rounded-full transition-all duration-1000", item.color)} style={{ width: `${item.val}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lower Section: History & Outstanding */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 pb-12">
        {/* Transaction History */}
        <div className="space-y-8">
          <div className="flex justify-between items-baseline">
            <h3 className="font-headline font-bold text-2xl text-on-surface italic">Buku Besar Terbaru</h3>
            <button className="text-primary font-black text-[10px] uppercase tracking-widest hover:underline">Arsip Lengkap</button>
          </div>
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 no-scrollbar">
            {filteredTransactions.length > 0 ? (
              filteredTransactions.map((tx) => (
                <div key={tx.id} className="bg-surface-container-lowest border border-outline-variant/15 p-5 rounded-2xl flex items-center justify-between hover:shadow-xl hover:scale-[1.01] transition-all cursor-pointer group">
                  <div className="flex items-center gap-5">
                    <div className={cn(
                      "w-12 h-12 rounded-xl border flex items-center justify-center transition-colors",
                      tx.type === 'in' ? "bg-primary-container/10 text-primary-container border-primary-container/20" : "bg-secondary/10 text-secondary border-secondary/20"
                    )}>
                      {tx.type === 'in' ? <ChevronsUp size={24} /> : <ChevronsDown size={24} />}
                    </div>
                    <div>
                      <p className="font-bold text-on-surface text-sm group-hover:text-primary transition-colors">{tx.title}</p>
                      <p className="text-[10px] text-outline font-black uppercase tracking-widest mt-1">
                        {new Date(tx.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} • {new Date(tx.date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <p className={cn("font-headline font-bold italic text-lg", tx.type === 'in' ? "text-primary-container" : "text-on-surface")}>
                    {tx.type === 'in' ? '+' : '-'}{formatIDR(tx.amount)}
                  </p>
                </div>
              ))
            ) : (
              <div className="p-12 text-center bg-surface-container-low rounded-2xl border border-dashed border-outline-variant/20">
                <p className="text-sm text-on-surface-variant italic">Tidak ada transaksi dalam rentang waktu ini.</p>
              </div>
            )}
          </div>
        </div>

        {/* Outstanding Items */}
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h3 className="font-headline font-bold text-2xl text-on-surface italic">Item Belum Lunas</h3>
            <div className="bg-primary-container text-on-surface px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">8 Terlambat</div>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant/15 rounded-3xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant/10">
                <tr>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant">Anggota</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant text-right">Saldo</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/5">
                {/* Outstanding items would be calculated from member transactions in a real app */}
                <tr>
                  <td colSpan={3} className="px-8 py-20 text-center text-on-surface-variant font-serif italic">
                    Tidak ada tunggakan iuran saat ini.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Add Transaction Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-surface-container-lowest w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-outline-variant/20"
            >
              <div className="p-8">
                <div className="flex justify-between items-center mb-8">
                  <h4 className="text-2xl font-headline font-bold italic text-on-surface">
                    {modalType === 'in' ? 'Catat Iuran / Pemasukan' : 'Catat Operasional / Pengeluaran'}
                  </h4>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-surface-container-high rounded-full transition-colors">
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleAddTransaction} className="space-y-6">
                  {modalType === 'in' ? (
                    <>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Nama Anggota</label>
                        <input 
                          type="text" 
                          required
                          placeholder="Contoh: Ahmad Fauzi"
                          value={newTx.memberName}
                          onChange={(e) => setNewTx({ ...newTx, memberName: e.target.value })}
                          className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Keterangan (Iuran Bulanan, dll)</label>
                        <input 
                          type="text" 
                          required
                          placeholder="Contoh: Iuran Bulanan Mei"
                          value={newTx.description}
                          onChange={(e) => setNewTx({ ...newTx, description: e.target.value })}
                          className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Keterangan Pengeluaran</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Contoh: Sewa Server Cloud"
                        value={newTx.title}
                        onChange={(e) => setNewTx({ ...newTx, title: e.target.value })}
                        className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Jumlah (Rp)</label>
                    <input 
                      type="number" 
                      required
                      placeholder="0"
                      value={newTx.amount}
                      onChange={(e) => setNewTx({ ...newTx, amount: e.target.value })}
                      className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                    />
                  </div>

                  <div className="pt-4">
                    <button 
                      type="submit"
                      className={cn(
                        "w-full py-4 rounded-2xl font-black uppercase tracking-widest text-sm shadow-lg transition-all active:scale-95 flex items-center justify-center gap-3",
                        modalType === 'in' ? "bg-primary text-on-primary shadow-primary/20" : "bg-on-surface text-white shadow-on-surface/20"
                      )}
                    >
                      <Plus size={20} />
                      Simpan Transaksi
                    </button>
                  </div>
                </form>
              </div>
              
              <div className="bg-surface-container-low p-6 flex items-start gap-4">
                <AlertCircle className="text-primary shrink-0" size={20} />
                <p className="text-[10px] font-bold text-on-surface-variant leading-relaxed">
                  Transaksi yang dicatat akan langsung memperbarui saldo kas dan laporan keuangan secara real-time.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Export Report Modal */}
      <AnimatePresence>
        {isExportModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-surface-container-lowest w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-outline-variant/20"
            >
              <div className="p-8">
                <div className="flex justify-between items-center mb-8">
                  <h4 className="text-2xl font-headline font-bold italic text-on-surface">Ekspor Laporan</h4>
                  <button onClick={() => setIsExportModalOpen(false)} className="p-2 hover:bg-surface-container-high rounded-full transition-colors">
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Format Laporan</label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['pdf', 'excel', 'csv'] as const).map((format) => (
                        <button
                          key={format}
                          onClick={() => setExportFormat(format)}
                          className={cn(
                            "flex flex-col items-center justify-center p-4 rounded-2xl border transition-all",
                            exportFormat === format 
                              ? "bg-primary/10 border-primary text-primary" 
                              : "bg-surface-container-low border-outline-variant/30 text-outline hover:border-outline"
                          )}
                        >
                          {format === 'pdf' && <FileText size={24} className="mb-2" />}
                          {format === 'excel' && <Table size={24} className="mb-2" />}
                          {format === 'csv' && <Receipt size={24} className="mb-2" />}
                          <span className="text-[10px] font-black uppercase tracking-widest">{format}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Rentang Waktu</label>
                    <select className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium appearance-none">
                      <option>Bulan Ini (Mei 2024)</option>
                      <option>Bulan Lalu (April 2024)</option>
                      <option>Kuartal Ini (Q2 2024)</option>
                      <option>Tahun Ini (2024)</option>
                      <option>Kustom...</option>
                    </select>
                  </div>

                  <button 
                    onClick={() => {
                      // Simulate export
                      alert(`Laporan ${exportFormat.toUpperCase()} sedang disiapkan...`);
                      setIsExportModalOpen(false);
                    }}
                    className="w-full py-4 bg-secondary text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-lg shadow-secondary/20 transition-all active:scale-95 flex items-center justify-center gap-3"
                  >
                    <Download size={20} />
                    Unduh Laporan
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Finance Settings Modal */}
      <AnimatePresence>
        {isSettingsModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-surface-container-lowest w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-outline-variant/20"
            >
              <div className="p-8">
                <div className="flex justify-between items-center mb-8">
                  <h4 className="text-2xl font-headline font-bold italic text-on-surface">Pengaturan Keuangan</h4>
                  <button onClick={() => setIsSettingsModalOpen(false)} className="p-2 hover:bg-surface-container-high rounded-full transition-colors">
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Iuran Bulanan (Rp)</label>
                    <input 
                      type="number" 
                      value={financeSettings.monthlyDues}
                      onChange={(e) => setFinanceSettings({ ...financeSettings, monthlyDues: parseInt(e.target.value) })}
                      className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                    />
                  </div>

                  <div className="flex items-center justify-between p-5 bg-surface-container-low rounded-2xl border border-outline-variant/5">
                    <div>
                      <p className="font-bold text-on-surface font-sans">Pengingat Otomatis</p>
                      <p className="text-xs text-on-surface-variant">Kirim notifikasi untuk iuran terlambat</p>
                    </div>
                    <button 
                      onClick={() => setFinanceSettings(prev => ({ ...prev, autoRemind: !prev.autoRemind }))}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        financeSettings.autoRemind ? "bg-primary" : "bg-outline-variant"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                        financeSettings.autoRemind ? "left-7" : "left-1"
                      )}></div>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Mata Uang Utama</label>
                    <select className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium appearance-none">
                      <option>IDR - Rupiah Indonesia</option>
                      <option>USD - US Dollar</option>
                      <option>EUR - Euro</option>
                    </select>
                  </div>

                  <button 
                    onClick={() => {
                      alert("Pengaturan berhasil disimpan.");
                      setIsSettingsModalOpen(false);
                    }}
                    className="w-full py-4 bg-primary text-on-primary rounded-2xl font-black uppercase tracking-widest text-sm shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={18} />
                    Simpan Perubahan
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
