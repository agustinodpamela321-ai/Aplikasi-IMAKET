import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Calendar as CalendarIcon, Plus, Clock, MapPin, Users, QrCode, ArrowRight, FileText, Award, Image, FileBarChart, Presentation, CheckCircle2, XCircle, TrendingUp, BarChart3, PieChart as PieChartIcon, Sparkles, Zap, Trophy, Target, Mic2, Globe, Coffee, Music, Heart, Leaf, Bell, BellRing } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  Legend
} from 'recharts';

interface AgendaItem {
  id: string;
  day: string;
  month: string;
  title: string;
  loc: string;
  current: number;
  max?: number;
  label: string;
  registered: boolean;
  icon?: any;
  category: string;
  fullDate: Date;
}

const CATEGORY_DATA = [
  { name: 'Lokakarya', value: 12, color: '#3b82f6' },
  { name: 'Seminar', value: 8, color: '#10b981' },
  { name: 'Jejaring', value: 5, color: '#f59e0b' },
  { name: 'Sosial', value: 3, color: '#ef4444' },
];

const ATTENDANCE_DATA = [
  { month: 'Jun', attendees: 450 },
  { month: 'Jul', attendees: 520 },
  { month: 'Agu', attendees: 380 },
  { month: 'Sep', attendees: 610 },
  { month: 'Okt', attendees: 750 },
  { month: 'Nov', attendees: 890 },
];

export const EventsHub: React.FC = () => {
  const [featuredRegistered, setFeaturedRegistered] = useState(false);
  const [featuredCount, setFeaturedCount] = useState(42);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [notificationPrefs, setNotificationPrefs] = useState({
    oneDayBefore: true,
    registrationOpen: true,
    eventUpdates: false,
  });
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [newEvent, setNewEvent] = useState({
    title: '',
    date: '',
    time: '',
    location: '',
    description: '',
    banner: '',
    category: 'Lokakarya'
  });

  const [agenda, setAgenda] = useState<AgendaItem[]>([
    { id: '1', day: "15", month: "Nov", title: "Lokakarya Transformasi Digital", loc: "Lab Teknologi, Gedung B", current: 18, max: 25, label: "Peserta", registered: true, icon: Zap, category: 'Lokakarya', fullDate: new Date('2024-11-15') },
    { id: '2', day: "22", month: "Nov", title: "Pengarahan Kepemimpinan Akhir Tahun", loc: "Daring • Zoom", current: 120, label: "Terdaftar", registered: false, icon: Award, category: 'Seminar', fullDate: new Date('2024-11-22') },
    { id: '3', day: "04", month: "Des", title: "Hari Penghijauan Berkelanjutan", loc: "Taman Kota Utara", current: 54, label: "Relawan", registered: false, icon: Leaf, category: 'Sosial', fullDate: new Date('2024-12-04') },
    { id: '4', day: "10", month: "Des", title: "Networking Night: Tech & Coffee", loc: "Starbucks Reserve", current: 30, max: 50, label: "Peserta", registered: false, icon: Coffee, category: 'Jejaring', fullDate: new Date('2024-12-10') },
    { id: '5', day: "18", month: "Des", title: "Seminar Keamanan Siber 2024", loc: "Aula Serbaguna", current: 85, label: "Terdaftar", registered: true, icon: Globe, category: 'Seminar', fullDate: new Date('2024-12-18') },
    { id: '6', day: "22", month: "Des", title: "Konser Amal Akhir Tahun", loc: "Teater Terbuka", current: 210, label: "Penonton", registered: false, icon: Music, category: 'Sosial', fullDate: new Date('2024-12-22') },
    { id: '7', day: "28", month: "Des", title: "Workshop Fotografi Alam", loc: "Taman Nasional", current: 15, max: 20, label: "Peserta", registered: false, icon: Image, category: 'Lokakarya', fullDate: new Date('2024-12-28') },
    { id: '8', day: "05", month: "Jan", title: "Webinar Tren AI 2025", loc: "Daring • Google Meet", current: 340, label: "Terdaftar", registered: true, icon: Sparkles, category: 'Seminar', fullDate: new Date('2025-01-05') },
    { id: '9', day: "12", month: "Jan", title: "Turnamen E-Sports Komunitas", loc: "Gaming Hub Center", current: 64, max: 64, label: "Pemain", registered: false, icon: Trophy, category: 'Sosial', fullDate: new Date('2025-01-12') },
  ]);

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title || !newEvent.date) return;

    const dateObj = new Date(newEvent.date);
    const day = dateObj.getDate().toString().padStart(2, '0');
    const month = dateObj.toLocaleString('default', { month: 'short' });

    const item: AgendaItem = {
      id: Date.now().toString(),
      day,
      month,
      title: newEvent.title,
      loc: newEvent.location,
      current: 0,
      label: "Terdaftar",
      registered: false,
      icon: CalendarIcon,
      category: newEvent.category,
      fullDate: dateObj
    };

    setAgenda([item, ...agenda]);
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      setIsModalOpen(false);
      setNewEvent({ title: '', date: '', time: '', location: '', description: '', banner: '', category: 'Lokakarya' });
    }, 2000);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewEvent(prev => ({ ...prev, banner: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleFeaturedRegistration = () => {
    if (featuredRegistered) {
      setFeaturedCount(prev => prev - 1);
    } else {
      setFeaturedCount(prev => prev + 1);
    }
    setFeaturedRegistered(!featuredRegistered);
  };

  const toggleAgendaRegistration = (id: string) => {
    setAgenda(prev => prev.map(item => {
      if (item.id === id) {
        const newRegistered = !item.registered;
        return {
          ...item,
          registered: newRegistered,
          current: newRegistered ? item.current + 1 : item.current - 1
        };
      }
      return item;
    }));
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Editorial Header */}
      <section>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-primary font-bold tracking-[0.2em] text-[10px] uppercase mb-2 block font-sans">Portal Organisasi</span>
            <h1 className="text-4xl md:text-6xl font-medium text-on-surface tracking-tight leading-none italic">Pusat Kegiatan & Acara</h1>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setIsNotificationModalOpen(true)}
              className="p-3.5 bg-surface-container-high text-on-surface-variant rounded-xl hover:bg-surface-container-highest transition-all active:scale-95 shadow-sm"
              title="Pengaturan Notifikasi"
            >
              <Bell size={20} />
            </button>
            <button 
              onClick={() => setIsCalendarOpen(true)}
              className="px-6 py-3 bg-surface-container-high text-on-surface-variant font-bold rounded-xl flex items-center gap-2 transition-all hover:bg-surface-container-highest active:scale-95"
            >
              <CalendarIcon size={18} />
              Kalender
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 bg-primary text-on-primary font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95"
            >
              <Plus size={18} />
              Acara Baru
            </button>
          </div>
        </div>
      </section>

      {/* Create Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-surface-container-lowest w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-outline-variant/20 flex flex-col max-h-[90vh] relative"
          >
            {showSuccess && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 z-50 bg-primary/95 backdrop-blur-md flex flex-col items-center justify-center text-on-primary p-10 text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", damping: 12 }}
                >
                  <CheckCircle2 size={80} className="mb-6" />
                </motion.div>
                <h3 className="text-4xl font-serif font-bold italic mb-2">Acara Berhasil Dibuat!</h3>
                <p className="text-lg opacity-90 font-sans">Acara Anda telah dipublikasikan dan ditambahkan ke agenda.</p>
              </motion.div>
            )}
            <div className="p-8 border-b border-outline-variant/10">
              <div className="flex justify-between items-center">
                <h4 className="text-2xl font-headline font-bold italic text-on-surface">Buat Acara Baru</h4>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-surface-container-high rounded-full transition-colors">
                  <XCircle size={24} className="text-outline" />
                </button>
              </div>
            </div>

            <div className="p-8 overflow-y-auto no-scrollbar">
              <form onSubmit={handleCreateEvent} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Judul Acara</label>
                  <input 
                    type="text" 
                    required
                    placeholder="misal: Konferensi Teknologi Tahunan"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                    className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Tanggal</label>
                  <input 
                    type="date" 
                    required
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                    className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Waktu</label>
                  <input 
                    type="time" 
                    required
                    value={newEvent.time}
                    onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                    className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Lokasi</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" size={18} />
                    <input 
                      type="text" 
                      required
                      placeholder="misal: Aula Utama atau Link Zoom"
                      value={newEvent.location}
                      onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                      className="w-full pl-12 pr-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Deskripsi</label>
                  <textarea 
                    rows={3}
                    placeholder="Jelaskan secara singkat tentang acara ini..."
                    value={newEvent.description}
                    onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                    className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium resize-none"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Gambar Banner</label>
                  <div className="flex items-center gap-4">
                    <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-outline-variant/30 rounded-2xl p-6 hover:bg-surface-container-low transition-colors cursor-pointer">
                      <Image className="text-outline mb-2" size={24} />
                      <span className="text-xs font-bold text-outline">Klik untuk unggah banner</span>
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>
                    {newEvent.banner && (
                      <div className="w-24 h-24 rounded-xl overflow-hidden border border-outline-variant/20">
                        <img src={newEvent.banner} alt="Pratinjau" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Kategori</label>
                  <select 
                    value={newEvent.category}
                    onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })}
                    className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium appearance-none"
                  >
                    {CATEGORY_DATA.map(cat => (
                      <option key={cat.name} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2 pt-4">
                  <button 
                    type="submit"
                    className="w-full py-4 bg-primary text-on-primary rounded-2xl font-black uppercase tracking-widest text-sm shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-3"
                  >
                    <Plus size={20} />
                    Buat Acara
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}

      {/* Notification Preferences Modal */}
      {isNotificationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-surface-container-lowest w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-outline-variant/20"
          >
            <div className="p-8">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                    <BellRing size={20} />
                  </div>
                  <h4 className="text-2xl font-headline font-bold italic text-on-surface">Notifikasi</h4>
                </div>
                <button onClick={() => setIsNotificationModalOpen(false)} className="p-2 hover:bg-surface-container-high rounded-full transition-colors">
                  <XCircle size={24} className="text-outline" />
                </button>
              </div>

              <div className="space-y-6">
                <p className="text-sm text-on-surface-variant font-sans font-medium">
                  Atur bagaimana Anda ingin menerima pembaruan tentang kegiatan organisasi.
                </p>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-5 bg-surface-container-low rounded-2xl border border-outline-variant/5">
                    <div>
                      <p className="font-bold text-on-surface font-sans">Pengingat Acara</p>
                      <p className="text-xs text-on-surface-variant">1 hari sebelum acara dimulai</p>
                    </div>
                    <button 
                      onClick={() => setNotificationPrefs(prev => ({ ...prev, oneDayBefore: !prev.oneDayBefore }))}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        notificationPrefs.oneDayBefore ? "bg-primary" : "bg-outline-variant"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                        notificationPrefs.oneDayBefore ? "left-7" : "left-1"
                      )}></div>
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-5 bg-surface-container-low rounded-2xl border border-outline-variant/5">
                    <div>
                      <p className="font-bold text-on-surface font-sans">Pendaftaran Dibuka</p>
                      <p className="text-xs text-on-surface-variant">Saat acara baru tersedia untuk didaftar</p>
                    </div>
                    <button 
                      onClick={() => setNotificationPrefs(prev => ({ ...prev, registrationOpen: !prev.registrationOpen }))}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        notificationPrefs.registrationOpen ? "bg-primary" : "bg-outline-variant"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                        notificationPrefs.registrationOpen ? "left-7" : "left-1"
                      )}></div>
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-5 bg-surface-container-low rounded-2xl border border-outline-variant/5">
                    <div>
                      <p className="font-bold text-on-surface font-sans">Pembaruan Acara</p>
                      <p className="text-xs text-on-surface-variant">Informasi perubahan jadwal atau lokasi</p>
                    </div>
                    <button 
                      onClick={() => setNotificationPrefs(prev => ({ ...prev, eventUpdates: !prev.eventUpdates }))}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        notificationPrefs.eventUpdates ? "bg-primary" : "bg-outline-variant"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                        notificationPrefs.eventUpdates ? "left-7" : "left-1"
                      )}></div>
                    </button>
                  </div>
                </div>

                <button 
                  onClick={() => setIsNotificationModalOpen(false)}
                  className="w-full py-4 bg-primary text-on-primary rounded-2xl font-black uppercase tracking-widest text-sm shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <CheckCircle2 size={18} />
                  Simpan Preferensi
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Calendar Modal */}
      {isCalendarOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-surface-container-lowest w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-outline-variant/20"
          >
            <div className="p-8">
              <div className="flex justify-between items-center mb-8">
                <h4 className="text-2xl font-headline font-bold italic text-on-surface">Kalender Kegiatan</h4>
                <button onClick={() => setIsCalendarOpen(false)} className="p-2 hover:bg-surface-container-high rounded-full transition-colors">
                  <XCircle size={24} className="text-outline" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Calendar Header */}
                <div className="flex items-center justify-between">
                  <h5 className="font-serif font-bold text-xl italic text-primary">
                    {currentCalendarDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                  </h5>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setCurrentCalendarDate(new Date(currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1)))}
                      className="p-2 hover:bg-surface-container-high rounded-lg text-outline"
                    >
                      <ArrowRight className="rotate-180" size={20} />
                    </button>
                    <button 
                      onClick={() => setCurrentCalendarDate(new Date(currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1)))}
                      className="p-2 hover:bg-surface-container-high rounded-lg text-outline"
                    >
                      <ArrowRight size={20} />
                    </button>
                  </div>
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(day => (
                    <div key={day} className="text-center text-[10px] font-black uppercase tracking-widest text-outline py-2">
                      {day}
                    </div>
                  ))}
                  {(() => {
                    const days = [];
                    const firstDay = new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth(), 1).getDay();
                    const daysInMonth = new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() + 1, 0).getDate();
                    
                    for (let i = 0; i < firstDay; i++) {
                      days.push(<div key={`empty-${i}`} className="p-2"></div>);
                    }
                    
                    for (let d = 1; d <= daysInMonth; d++) {
                      const date = new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth(), d);
                      const hasEvents = agenda.some(item => 
                        item.fullDate.getDate() === d && 
                        item.fullDate.getMonth() === currentCalendarDate.getMonth() &&
                        item.fullDate.getFullYear() === currentCalendarDate.getFullYear()
                      );
                      
                      days.push(
                        <div 
                          key={d} 
                          onClick={() => {
                            if (selectedCalendarDate?.getDate() === d && 
                                selectedCalendarDate?.getMonth() === currentCalendarDate.getMonth() &&
                                selectedCalendarDate?.getFullYear() === currentCalendarDate.getFullYear()) {
                              setSelectedCalendarDate(null);
                            } else {
                              setSelectedCalendarDate(date);
                            }
                          }}
                          className={cn(
                            "relative p-2 text-center text-sm font-bold rounded-xl transition-all cursor-pointer",
                            hasEvents ? "bg-primary/10 text-primary" : "text-on-surface/60",
                            selectedCalendarDate?.getDate() === d && 
                            selectedCalendarDate?.getMonth() === currentCalendarDate.getMonth() &&
                            selectedCalendarDate?.getFullYear() === currentCalendarDate.getFullYear()
                              ? "ring-2 ring-primary bg-primary text-on-primary"
                              : "hover:bg-surface-container-high"
                          )}
                        >
                          {d}
                          {hasEvents && (
                            <div className={cn(
                              "absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full",
                              selectedCalendarDate?.getDate() === d && 
                              selectedCalendarDate?.getMonth() === currentCalendarDate.getMonth() &&
                              selectedCalendarDate?.getFullYear() === currentCalendarDate.getFullYear()
                                ? "bg-on-primary"
                                : "bg-primary"
                            )}></div>
                          )}
                        </div>
                      );
                    }
                    return days;
                  })()}
                </div>

                {/* Events for selected date or month */}
                <div className="pt-6 border-t border-outline-variant/10">
                  <div className="flex items-center justify-between mb-4">
                    <h6 className="text-[10px] font-black uppercase tracking-widest text-outline">
                      {selectedCalendarDate 
                        ? `Kegiatan: ${selectedCalendarDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}`
                        : "Kegiatan Bulan Ini"}
                    </h6>
                    {selectedCalendarDate && (
                      <button 
                        onClick={() => setSelectedCalendarDate(null)}
                        className="text-[10px] font-bold text-primary hover:underline"
                      >
                        Lihat Semua
                      </button>
                    )}
                  </div>
                  <div className="space-y-3 max-h-48 overflow-y-auto pr-2 no-scrollbar">
                    {agenda
                      .filter(item => {
                        if (selectedCalendarDate) {
                          return item.fullDate.getDate() === selectedCalendarDate.getDate() &&
                                 item.fullDate.getMonth() === selectedCalendarDate.getMonth() &&
                                 item.fullDate.getFullYear() === selectedCalendarDate.getFullYear();
                        }
                        return item.fullDate.getMonth() === currentCalendarDate.getMonth() &&
                               item.fullDate.getFullYear() === currentCalendarDate.getFullYear();
                      })
                      .sort((a, b) => a.fullDate.getTime() - b.fullDate.getTime())
                      .map(item => (
                        <div key={item.id} className="flex items-center gap-4 p-3 bg-surface-container-low rounded-xl border border-outline-variant/5">
                          <div className="flex flex-col items-center justify-center min-w-[40px] border-r border-outline-variant/20 pr-4">
                            <span className="text-[10px] font-bold text-primary uppercase">{item.month}</span>
                            <span className="text-lg font-serif font-bold italic">{item.day}</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-bold text-on-surface line-clamp-1">{item.title}</p>
                            <p className="text-[10px] text-on-surface-variant flex items-center gap-1">
                              <MapPin size={10} /> {item.loc}
                            </p>
                          </div>
                        </div>
                      ))}
                    {agenda.filter(item => {
                      if (selectedCalendarDate) {
                        return item.fullDate.getDate() === selectedCalendarDate.getDate() &&
                               item.fullDate.getMonth() === selectedCalendarDate.getMonth() &&
                               item.fullDate.getFullYear() === selectedCalendarDate.getFullYear();
                      }
                      return item.fullDate.getMonth() === currentCalendarDate.getMonth() &&
                             item.fullDate.getFullYear() === currentCalendarDate.getFullYear();
                    }).length === 0 && (
                      <p className="text-center py-4 text-xs text-outline italic">
                        {selectedCalendarDate ? "Tidak ada kegiatan di tanggal ini." : "Tidak ada kegiatan di bulan ini."}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Bento Layout: Active & Featured Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Featured Event */}
        <div className="lg:col-span-8 bg-surface-container-lowest rounded-2xl p-1.5 flex flex-col group overflow-hidden border border-outline-variant/10 shadow-sm">
          <div className="relative h-64 md:h-96 w-full rounded-xl overflow-hidden">
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDAGEH5Sllj3eTB8deKj_eEhYtKk0VKg42HeiYN3Voj-9Wpewyaj28LSNQx6-BWJcNKAxRgmi0rnUcesCMxtwomy62h2RVmDfqc-3C2ffFB3Mr4aVQ2grpfeSZ_TSKhprf5K_YolsJhSCCuxTzxLSbsndZOaZDm_vCszk3nlbUAkGEFzr5t2wjD4jSTYa8_1xC2_V3NKZTzvEQ1Ktmf1B0SpwpdYvPoLBRY8Cu-Urlo8hWKHQvHmPULOm-cLSJUsqEtRikmcOe6QdG6" 
              alt="Featured Event" 
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-on-surface/90 via-on-surface/30 to-transparent"></div>
            <div className="absolute bottom-8 left-8 right-8">
              <div className="flex gap-2 mb-4">
                <span className="px-3 py-1 bg-primary-container text-on-primary-container text-[10px] font-bold uppercase tracking-wider rounded-full">Segera Hadir</span>
                <span className={cn(
                  "px-3 py-1 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider rounded-full transition-colors",
                  featuredRegistered ? "bg-primary/40" : "bg-white/20"
                )}>
                  {featuredCount} Terdaftar {featuredRegistered && "• Anda"}
                </span>
              </div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-3 italic flex items-center gap-3">
                <CalendarIcon className="text-primary-container shrink-0" size={24} />
                <Sparkles className="text-primary-container shrink-0" size={32} />
                KTT Inovasi Kuartalan 2024
              </h2>
              <div className="flex flex-wrap items-center gap-6 text-white/80 text-sm font-sans">
                <span className="flex items-center gap-2"><Clock size={16} className="text-primary-container" /> 12 Nov • 09:00</span>
                <span className="flex items-center gap-2"><MapPin size={16} className="text-primary-container" /> Auditorium Utama</span>
              </div>
            </div>
          </div>
          <div className="p-6 flex flex-col sm:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="flex -space-x-3">
                {[1, 2, 3].map((i) => (
                  <img 
                    key={i}
                    src={`https://i.pravatar.cc/100?img=${i + 10}`} 
                    alt="Attendee" 
                    className="w-10 h-10 rounded-full border-2 border-surface-container-lowest shadow-sm"
                  />
                ))}
                <div className="w-10 h-10 rounded-full border-2 border-surface-container-lowest bg-primary-fixed flex items-center justify-center text-xs font-bold text-primary shadow-sm">
                  +{featuredCount - 3}
                </div>
              </div>
              <span className="text-xs font-bold text-secondary uppercase tracking-widest">Peserta</span>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <button 
                onClick={toggleFeaturedRegistration}
                className={cn(
                  "flex-1 sm:flex-none px-8 py-3.5 rounded-xl font-bold flex items-center justify-center gap-3 transition-all active:scale-95 shadow-md",
                  featuredRegistered 
                    ? "bg-surface-container-high text-on-surface hover:bg-error/10 hover:text-error" 
                    : "bg-primary text-on-primary hover:opacity-90"
                )}
              >
                {featuredRegistered ? (
                  <>
                    <CheckCircle2 size={20} className="group-hover:hidden" />
                    <XCircle size={20} className="hidden group-hover:block" />
                    <span className="group-hover:hidden">Terdaftar</span>
                    <span className="hidden group-hover:block">Batalkan Pendaftaran</span>
                  </>
                ) : (
                  <>
                    <Plus size={20} />
                    Daftar Sekarang
                  </>
                )}
              </button>
              {featuredRegistered && (
                <button className="bg-primary-container text-on-primary-container p-3.5 rounded-xl font-bold flex items-center justify-center gap-3 transition-all hover:brightness-105 active:scale-95 shadow-md">
                  <QrCode size={20} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Side Stats */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-surface-container-low rounded-2xl p-8 flex-1 relative overflow-hidden border border-outline-variant/10 shadow-sm">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-primary/5 rounded-full blur-3xl"></div>
            <h3 className="text-on-surface-variant font-bold text-[10px] uppercase tracking-[0.2em] mb-8 font-sans">Status Anda</h3>
            <div className="space-y-8">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-on-surface/70 font-sans font-medium">Acara Diikuti</span>
                  <span className="text-3xl font-serif font-bold text-primary italic">12</span>
                </div>
                <div className="h-2 w-full bg-surface-container-high rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-3/4 rounded-full"></div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-outline-variant/10">
                <span className="text-on-surface/70 font-sans font-medium">Kredit Diperoleh</span>
                <span className="text-3xl font-serif font-bold text-secondary italic">2,450</span>
              </div>
            </div>
            <div className="mt-10">
              <div className="bg-surface-container-lowest rounded-xl p-5 flex items-center gap-4 shadow-sm border border-outline-variant/5">
                <div className="w-12 h-12 bg-primary-fixed/30 rounded-xl flex items-center justify-center text-primary">
                  <Award size={24} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider font-sans">Lencana Terbaru</p>
                  <p className="font-serif font-bold text-on-surface italic text-lg">Master Agile</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Section */}
      <section className="bg-surface-container-lowest rounded-3xl p-10 border border-outline-variant/10 shadow-sm">
        <div className="flex items-center gap-4 mb-10">
          <div className="w-1.5 h-10 bg-secondary rounded-full"></div>
          <h3 className="text-3xl font-serif font-medium italic tracking-tight">Analitik Acara</h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Total Attendees Stat */}
          <div className="bg-surface-container-low p-8 rounded-2xl border border-outline-variant/5 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-6">
                <Users size={24} />
              </div>
              <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] mb-2 font-sans">Total Peserta</p>
              <h4 className="text-4xl font-serif font-bold text-on-surface italic">3,624</h4>
            </div>
            <div className="mt-6 flex items-center gap-2 text-emerald-600 font-bold text-sm">
              <TrendingUp size={16} />
              <span>+12.5% dari bulan lalu</span>
            </div>
          </div>

          {/* Completion Rate Stat */}
          <div className="bg-surface-container-low p-8 rounded-2xl border border-outline-variant/5 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center text-secondary mb-6">
                <CheckCircle2 size={24} />
              </div>
              <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] mb-2 font-sans">Tingkat Penyelesaian</p>
              <h4 className="text-4xl font-serif font-bold text-on-surface italic">94.2%</h4>
            </div>
            <div className="mt-6">
              <div className="h-2 w-full bg-surface-container-high rounded-full overflow-hidden">
                <div className="h-full bg-secondary w-[94.2%] rounded-full"></div>
              </div>
            </div>
          </div>

          {/* Popular Category Stat */}
          <div className="bg-surface-container-low p-8 rounded-2xl border border-outline-variant/5 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-500 mb-6">
                <Award size={24} />
              </div>
              <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] mb-2 font-sans">Kategori Teratas</p>
              <h4 className="text-4xl font-serif font-bold text-on-surface italic">Lokakarya</h4>
            </div>
            <p className="mt-6 text-sm text-on-surface-variant font-sans font-medium">12 acara diadakan tahun ini</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Attendance Trend Chart */}
          <div className="bg-surface-container-low p-8 rounded-2xl border border-outline-variant/5">
            <div className="flex items-center gap-3 mb-8">
              <BarChart3 size={20} className="text-primary" />
              <h5 className="text-lg font-serif font-bold italic">Tren Kehadiran</h5>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ATTENDANCE_DATA}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                  />
                  <Tooltip 
                    cursor={{ fill: '#f3f4f6' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  />
                  <Bar dataKey="attendees" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category Distribution Chart */}
          <div className="bg-surface-container-low p-8 rounded-2xl border border-outline-variant/5">
            <div className="flex items-center gap-3 mb-8">
              <PieChartIcon size={20} className="text-secondary" />
              <h5 className="text-lg font-serif font-bold italic">Distribusi Kategori</h5>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={CATEGORY_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {CATEGORY_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Agenda */}
      <section>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <h3 className="text-2xl font-serif font-medium italic tracking-tight">Agenda Mendatang</h3>
          
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="flex items-center gap-2 bg-surface-container-low p-1.5 rounded-2xl border border-outline-variant/10">
              <div className="flex items-center gap-2 px-3">
                <CalendarIcon size={14} className="text-outline" />
                <input 
                  type="date" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-transparent text-[10px] font-bold uppercase tracking-widest outline-none border-none focus:ring-0 p-0"
                />
              </div>
              <div className="w-px h-4 bg-outline-variant/20"></div>
              <div className="flex items-center gap-2 px-3">
                <CalendarIcon size={14} className="text-outline" />
                <input 
                  type="date" 
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-transparent text-[10px] font-bold uppercase tracking-widest outline-none border-none focus:ring-0 p-0"
                />
              </div>
              {(startDate || endDate) && (
                <button 
                  onClick={() => { setStartDate(''); setEndDate(''); }}
                  className="p-1.5 hover:bg-error/10 text-error rounded-lg transition-colors"
                >
                  <XCircle size={14} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
              {['Semua', ...CATEGORY_DATA.map(c => c.name)].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap",
                    selectedCategory === cat
                      ? "bg-primary text-on-primary shadow-md"
                      : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {agenda
            .filter(item => {
              const matchesCategory = selectedCategory === 'Semua' || item.category === selectedCategory;
              const matchesDateRange = (!startDate || item.fullDate >= new Date(startDate)) && 
                                       (!endDate || item.fullDate <= new Date(endDate));
              return matchesCategory && matchesDateRange;
            })
            .map((item) => (
            <div key={item.id} className="group bg-surface-container-lowest hover:bg-surface-container-low p-6 rounded-2xl transition-all flex flex-col md:flex-row items-center gap-8 border border-outline-variant/10 shadow-sm">
              <div className="flex flex-col items-center justify-center min-w-[80px] text-center border-r border-outline-variant/20 pr-8">
                <span className="text-on-surface-variant text-[10px] font-bold uppercase font-sans tracking-widest">{item.month}</span>
                <span className="text-4xl font-serif font-bold text-on-surface italic">{item.day}</span>
              </div>
              <div className="flex-1 text-center md:text-left">
                <h4 className="text-xl font-serif font-bold text-on-surface mb-2 group-hover:text-primary transition-colors italic flex items-center justify-center md:justify-start gap-3">
                  <CalendarIcon size={16} className="text-outline shrink-0" />
                  {item.icon && <item.icon size={24} className="text-primary/60 shrink-0" />}
                  {item.title}
                </h4>
                <div className="flex flex-wrap justify-center md:text-left items-center gap-6 text-on-surface-variant text-sm font-sans">
                  <span className="flex items-center gap-2"><MapPin size={14} /> {item.loc}</span>
                  <span className="flex items-center gap-2">
                    <Users size={14} /> 
                    {item.max ? `${item.current} / ${item.max}` : item.current} {item.label}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-4 w-full md:w-auto">
                {item.registered ? (
                  <div className="flex items-center gap-3 w-full md:w-auto">
                    <button 
                      onClick={() => toggleAgendaRegistration(item.id)}
                      className="flex-1 md:flex-none text-[10px] font-bold px-4 py-2 bg-primary-fixed text-primary rounded-lg font-sans tracking-widest hover:bg-error/10 hover:text-error transition-colors group/btn"
                    >
                      <span className="group-hover/btn:hidden">Terdaftar</span>
                      <span className="hidden group-hover/btn:inline">Batalkan Pendaftaran</span>
                    </button>
                    <button className="bg-surface-container-high text-on-surface p-3.5 rounded-xl hover:bg-primary hover:text-white transition-all shadow-sm">
                      <QrCode size={20} />
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => toggleAgendaRegistration(item.id)}
                    className="w-full md:w-auto bg-primary-container text-on-primary-container px-8 py-3.5 rounded-xl font-bold font-sans shadow-md hover:brightness-105 transition-all"
                  >
                    Daftar Sekarang
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Archived Section */}
      <section className="bg-surface-container-low rounded-3xl p-10 border border-outline-variant/10 shadow-sm">
        <div className="flex items-center gap-4 mb-10">
          <div className="w-1.5 h-10 bg-primary-container rounded-full"></div>
          <h3 className="text-3xl font-serif font-medium italic tracking-tight">Arsip & Dokumentasi</h3>
        </div>
        <div className="flex lg:grid lg:grid-cols-3 gap-8 overflow-x-auto lg:overflow-x-visible pb-6 lg:pb-0 no-scrollbar -mx-6 px-6 lg:mx-0 lg:px-0">
          {[
            { date: "Oktober 2024", title: "Rapat Umum Tahunan", icon: Users, links: [{ icon: FileText, text: "Notulensi Rapat.pdf" }, { icon: Award, text: "Sertifikat Partisipasi" }] },
            { date: "September 2024", title: "Gala Jejaring Musim Panas", icon: Music, links: [{ icon: Image, text: "Galeri Acara" }, { icon: FileBarChart, text: "Laporan Pasca-Acara" }] },
            { date: "Agustus 2024", title: "Perencanaan Strategis Q3", icon: Target, links: [{ icon: Presentation, text: "Presentasi Utama" }] },
          ].map((card, i) => (
            <div key={i} className="min-w-[280px] lg:min-w-0 flex-1 bg-surface-container-lowest p-8 rounded-2xl border border-outline-variant/10 hover:shadow-xl transition-all duration-500 group">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase mb-3 block font-sans tracking-[0.2em]">
                {card.date}
              </span>
              <h5 className="text-xl font-serif font-bold text-on-surface mb-6 italic group-hover:text-primary transition-colors flex items-center gap-3">
                <card.icon size={24} className="text-secondary/60 shrink-0" />
                {card.title}
              </h5>
              <div className="space-y-4">
                {card.links.map((link, j) => (
                  <a key={j} href="#" className="flex items-center gap-3 text-sm text-primary font-bold hover:underline font-sans group/link">
                    <link.icon size={16} className="text-secondary opacity-70 group-hover/link:opacity-100" />
                    {link.text}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Create Event Form Section */}
      <section className="bg-surface-container-lowest rounded-3xl p-10 border border-outline-variant/10 shadow-sm relative overflow-hidden">
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-10 bg-primary/95 backdrop-blur-md flex flex-col items-center justify-center text-on-primary p-10 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", damping: 12 }}
            >
              <CheckCircle2 size={80} className="mb-6" />
            </motion.div>
            <h3 className="text-4xl font-serif font-bold italic mb-2">Acara Berhasil Dibuat!</h3>
            <p className="text-lg opacity-90 font-sans">Acara Anda telah dipublikasikan dan ditambahkan ke agenda.</p>
          </motion.div>
        )}

        <div className="flex items-center gap-4 mb-10">
          <div className="w-1.5 h-10 bg-primary rounded-full"></div>
          <h3 className="text-3xl font-serif font-medium italic tracking-tight">Buat Acara Baru</h3>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Form Side */}
          <div className="lg:col-span-7">
            <form onSubmit={handleCreateEvent} className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Judul Acara</label>
                <input 
                  type="text" 
                  required
                  placeholder="misal: Konferensi Teknologi Tahunan"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  className="w-full px-6 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Tanggal</label>
                <input 
                  type="date" 
                  required
                  value={newEvent.date}
                  onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                  className="w-full px-6 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Waktu</label>
                <input 
                  type="time" 
                  required
                  value={newEvent.time}
                  onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                  className="w-full px-6 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Lokasi</label>
                <div className="relative">
                  <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-outline" size={20} />
                  <input 
                    type="text" 
                    required
                    placeholder="misal: Aula Utama atau Link Zoom"
                    value={newEvent.location}
                    onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                    className="w-full pl-14 pr-6 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                  />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Deskripsi</label>
                <textarea 
                  rows={4}
                  placeholder="Jelaskan secara singkat tentang acara ini..."
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                  className="w-full px-6 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium resize-none"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Gambar Banner</label>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                  <label className="w-full md:flex-1 flex flex-col items-center justify-center border-2 border-dashed border-outline-variant/30 rounded-2xl p-10 hover:bg-surface-container-low transition-colors cursor-pointer">
                    <Image className="text-outline mb-3" size={32} />
                    <span className="text-sm font-bold text-outline">Klik untuk unggah banner acara</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Kategori</label>
                <select 
                  value={newEvent.category}
                  onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })}
                  className="w-full px-6 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium appearance-none"
                >
                  {CATEGORY_DATA.map(cat => (
                    <option key={cat.name} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2 pt-6">
                <button 
                  type="submit"
                  className="w-full md:w-auto px-12 py-5 bg-primary text-on-primary rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-primary/20 transition-all hover:opacity-90 active:scale-95 flex items-center justify-center gap-3"
                >
                  <Plus size={24} />
                  Publikasikan Acara
                </button>
              </div>
            </form>
          </div>

          {/* Preview Side */}
          <div className="lg:col-span-5">
            <div className="sticky top-8">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-outline mb-4 ml-1">Pratinjau Kartu Acara</h4>
              <div className="bg-surface-container-low rounded-3xl overflow-hidden border border-outline-variant/10 shadow-lg group">
                <div className="relative h-48 w-full bg-surface-container-high">
                  {newEvent.banner ? (
                    <img src={newEvent.banner} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-outline/40">
                      <Image size={48} strokeWidth={1} />
                      <p className="text-xs mt-2 font-bold uppercase tracking-tighter">Belum ada banner</p>
                    </div>
                  )}
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-primary text-on-primary text-[10px] font-bold uppercase tracking-wider rounded-full shadow-lg">
                      {newEvent.category}
                    </span>
                  </div>
                </div>
                <div className="p-8">
                  <div className="flex items-start gap-6 mb-6">
                    <div className="flex flex-col items-center justify-center min-w-[50px] text-center border-r border-outline-variant/20 pr-6">
                      <span className="text-primary text-[10px] font-bold uppercase font-sans tracking-widest">
                        {newEvent.date ? new Date(newEvent.date).toLocaleString('default', { month: 'short' }) : '---'}
                      </span>
                      <span className="text-3xl font-serif font-bold text-on-surface italic">
                        {newEvent.date ? new Date(newEvent.date).getDate() : '--'}
                      </span>
                    </div>
                    <div>
                      <h5 className="text-xl font-serif font-bold text-on-surface mb-2 italic line-clamp-1">
                        {newEvent.title || "Judul Acara Anda"}
                      </h5>
                      <div className="space-y-1">
                        <p className="text-on-surface-variant text-xs flex items-center gap-2">
                          <MapPin size={12} className="text-primary" /> {newEvent.location || "Lokasi belum ditentukan"}
                        </p>
                        <p className="text-on-surface-variant text-xs flex items-center gap-2">
                          <Clock size={12} className="text-primary" /> {newEvent.time || "--:--"} WIB
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-on-surface-variant font-sans line-clamp-3 mb-8 italic">
                    {newEvent.description || "Deskripsi acara akan muncul di sini saat Anda mengetiknya..."}
                  </p>
                  <button disabled className="w-full py-3.5 bg-surface-container-highest text-outline font-bold rounded-xl flex items-center justify-center gap-2 opacity-50 cursor-not-allowed">
                    Daftar Sekarang
                  </button>
                </div>
              </div>
              
              <div className="mt-8 p-6 bg-primary/5 rounded-2xl border border-primary/10">
                <div className="flex items-center gap-3 text-primary mb-2">
                  <Sparkles size={18} />
                  <p className="text-xs font-bold uppercase tracking-widest">Tips Publikasi</p>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Gunakan judul yang menarik dan gambar banner berkualitas tinggi (rasio 16:9) untuk meningkatkan minat pendaftar.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
