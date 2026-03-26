import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Verified, QrCode, Filter, UserCheck, GraduationCap, UserPlus, Heart, ShieldCheck, MapPin, Navigation, Loader2, X, CheckCircle2, Phone } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { GoogleGenAI } from "@google/genai";

interface Member {
  id: string;
  name: string;
  role: 'Aktif' | 'Alumni' | 'Orang Tua' | 'Pembina';
  dept: string;
  points: number;
  events: number;
  progress: number;
  color: string;
  img: string;
  address?: string;
  phone: string;
}

export const MemberManagement: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('Semua');
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const itemsPerPage = 6;
  const [newMember, setNewMember] = useState({
    name: '',
    role: 'Aktif' as Member['role'],
    dept: '',
    phone: '',
    img: 'https://i.pravatar.cc/150?u=' + Date.now()
  });

  const roles = ['Semua', 'Aktif', 'Alumni', 'Orang Tua', 'Pembina'];

  const [members, setMembers] = useState<Member[]>([
    { id: '1', name: "Budi Santoso", role: "Aktif", dept: "Departemen Hubungan Internal", points: 850, events: 12, progress: 80, color: "bg-primary-fixed", img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCAC3-FJtI_2x19-HJibNYnCL4Cp7vfuiGOv4wBo_iAswER3j6scmAbxBw_ewgyHk6do-ekIiiohGaivZjyAXzN7ofFf0mSfsGOGxV4RvMkXwFGkw7BerPvRnw_N89KMwVfE0rvvTIWb7gSyr-L5cQV5yw-X5iqyfxSLw2PHz1eMrVQJrAwX6T1PORAM6BfgJycTLuwe6kCfsePvxdeaVOs2aXyMKXYruKoDf69-wP5kpv015jmJgGG_lGGiq-FYgcFbQC6fMPSE0Af", address: "Jl. Merdeka No. 10, Jakarta", phone: "0812-3456-7890" },
    { id: '2', name: "Siti Aminah", role: "Alumni", dept: "Mantan Ketua Teknologi", points: 1240, events: 45, progress: 100, color: "bg-surface-container-highest", img: "https://lh3.googleusercontent.com/aida-public/AB6AXuArEbYoGRpybAUc7w0OqDwjVoTFNprBCaoGsaLkE68KyEAiS-TImuSqpyoECJyGp_tI7EKDNzOGM6DcBwhffkPmijnCYkv15TvYvBCHWRqJdAZCSAJEJ8X_Qxnn1mKUxG7YJbnKHeDyb5YP5XgN7e7r23Z8A_MfgJUgrsCHb1PpShXn-BWkcRyLOHPlNGxz3miebTV2Jo1xcYb3tcSVxXEiDJX6Thr5CGCPSq6FPsHnFC33m0LN_a6vAWfTIOktMNnJTzENlhH0WKnn", phone: "0856-7890-1234" },
    { id: '3', name: "Drs. Heru Prasetyo", role: "Pembina", dept: "Dewan Penasehat Organisasi", points: 5600, events: 120, progress: 100, color: "bg-secondary/20 text-secondary", img: "https://i.pravatar.cc/150?u=heru", phone: "0811-2233-4455" },
    { id: '4', name: "Ibu Ratna Sari", role: "Orang Tua", dept: "Komunitas Orang Tua Mahasiswa", points: 450, events: 8, progress: 100, color: "bg-error/10 text-error", img: "https://i.pravatar.cc/150?u=ratna", phone: "0813-4455-6677" },
    { id: '5', name: "Andi Wijaya", role: "Aktif", dept: "Departemen Humas", points: 320, events: 5, progress: 40, color: "bg-primary-fixed", img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCh6DMzaviPRCrb0S_wDcHgRkZXmkurBcPxpUWG1_X4KXQzwUYQmFG6ZQshfFu9x858ymLXVT3Gf68lL6eWrF4m3GbXPQGKqqKI5snESwk8mpKgvfUb87udmuC5VBB89ZjL-7rDTIHkKE4IRkOl3LPJLrBG1S6EhmbGpZu7R8HUKZLStxfvX0t0YZ08mlQ7y8HH8Z3zwYSgzEH_pW2o16DSZyJxYrAQVy7A2k_K6qnGS8QcybllC6WOpCL2I1qzyWdsqFKlmSnXX_Xf", phone: "0821-9988-7766" },
  ]);

  const filteredMembers = members.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         member.dept.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         member.phone.includes(searchQuery);
    const matchesRole = selectedRole === 'Semua' || member.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedMembers = filteredMembers.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Reset to first page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedRole]);

  const handleUpdateAddress = async (memberId: string) => {
    setLoadingId(memberId);
    try {
      // 1. Get current location
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        });
      });

      const { latitude, longitude } = position.coords;

      // 2. Use Gemini with Google Maps to get address
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Berapa alamat lengkap lokasi pada koordinat ${latitude}, ${longitude}? Berikan alamat yang ringkas dan profesional dalam bahasa Indonesia.`,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: { latitude, longitude }
            }
          }
        },
      });

      const newAddress = response.text || "Alamat tidak ditemukan";

      // 3. Update state
      setMembers(prev => prev.map(m => 
        m.id === memberId ? { ...m, address: newAddress } : m
      ));
    } catch (error) {
      console.error("Error updating address:", error);
      alert("Gagal mengambil lokasi. Pastikan izin GPS aktif.");
    } finally {
      setLoadingId(null);
    }
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.name || !newMember.dept) return;

    const member: Member = {
      id: Date.now().toString(),
      name: newMember.name,
      role: newMember.role,
      dept: newMember.dept,
      phone: newMember.phone,
      points: 0,
      events: 0,
      progress: 0,
      color: newMember.role === 'Aktif' ? "bg-primary-fixed" : 
             newMember.role === 'Alumni' ? "bg-surface-container-highest" :
             newMember.role === 'Pembina' ? "bg-secondary/20 text-secondary" : "bg-error/10 text-error",
      img: newMember.img,
    };

    setMembers(prev => [member, ...prev]);
    setIsAddModalOpen(false);
    setNewMember({ name: '', role: 'Aktif', dept: '', phone: '', img: 'https://i.pravatar.cc/150?u=' + Date.now() });
    
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-700">
      {/* Hero: Digital ID Section */}
      <section>
        <div className="bg-gradient-to-br from-primary to-secondary rounded-3xl p-10 text-white shadow-2xl flex flex-col items-center gap-10 relative overflow-hidden border border-white/10">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
          <div className="text-center z-10 w-full">
            <h2 className="font-headline text-4xl md:text-5xl font-bold tracking-tight mb-4 italic">ID Digital Saya</h2>
            <p className="text-white/80 text-sm max-w-md mx-auto mb-10 leading-relaxed font-sans font-medium">
              Identitas digital resmi IMAKET. Gunakan QR ini untuk kehadiran acara dan identifikasi kurator.
            </p>
            <div className="flex flex-col items-center gap-5">
              <div className="w-24 h-24 rounded-full border-4 border-primary-fixed/30 bg-surface-container-highest overflow-hidden shadow-2xl">
                <img 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuC96SGtwemDinKXu_3TM97G40yPIALgT4MforZZY_8u8mid1uEFZ2hbTC3hKxueILwVV8juq0bHr6s5ft-f0loDTP2QUeia0f-_JwODKEVuxhLRyr2jMImoESD10BOg86aPzj_XlOu7bZQlJmZWOBYLHmBoIuFlXXZ3D7hJG0IKQMuoLM_ba5YdviU5aNZ0DZ7ieWo1HNu9vuCpclmJlr_AP-8-mpJ8LjcWZNkZge66VVhYrrLpLKlGXuiszPxFEfz_JZpwIy5QQkMY" 
                  alt="User" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <p className="font-serif text-2xl font-bold italic tracking-wide">Ahmad Fauzi</p>
                <p className="text-xs opacity-70 tracking-[0.3em] font-sans font-black uppercase">IMKT-2023-0892</p>
              </div>
            </div>
          </div>
          
          <div className="shrink-0 bg-white/95 p-8 rounded-3xl z-10 shadow-[0_20px_50px_rgba(0,0,0,0.2)] backdrop-blur-md flex flex-col items-center">
            <div className="w-44 h-44 bg-stone-50 rounded-2xl flex items-center justify-center border border-stone-100 shadow-inner">
              <QrCode size={140} strokeWidth={1.5} className="text-primary" />
            </div>
            <div className="flex items-center justify-center gap-2 mt-6">
              <Verified className="text-emerald-600" size={18} />
              <p className="text-primary text-[11px] font-black text-center tracking-[0.2em] uppercase font-sans">Anggota Terverifikasi</p>
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="space-y-8">
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-emerald-500 text-white px-6 py-4 rounded-2xl flex items-center gap-3 shadow-lg shadow-emerald-500/20 font-sans font-bold"
          >
            <CheckCircle2 size={20} />
            Anggota berhasil ditambahkan!
          </motion.div>
        )}
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
          <div className="relative w-full md:max-w-lg">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-outline" size={20} />
            <input 
              type="text" 
              placeholder="Cari anggota..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-14 pr-6 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all placeholder:text-outline font-sans font-medium"
            />
          </div>
          <div className="flex flex-wrap gap-3 items-center w-full md:w-auto">
            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
              {roles.map((role) => (
                <button 
                  key={role} 
                  onClick={() => setSelectedRole(role)}
                  className={cn(
                    "px-8 py-3 rounded-full text-sm font-black whitespace-nowrap active:scale-95 transition-all",
                    selectedRole === role 
                      ? "bg-primary text-on-primary shadow-lg shadow-primary/20" 
                      : "bg-surface-container-high text-secondary hover:bg-surface-container-highest"
                  )}
                >
                  {role}
                </button>
              ))}
            </div>
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="px-8 py-3 bg-secondary text-on-secondary rounded-full text-sm font-black flex items-center gap-2 shadow-lg shadow-secondary/20 hover:opacity-90 active:scale-95 ml-auto md:ml-0"
            >
              <UserPlus size={18} />
              Tambah Anggota
            </button>
          </div>
        </div>
      </section>

      {/* Add Member Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-surface-container-lowest w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-outline-variant/20"
          >
            <div className="p-8">
              <div className="flex justify-between items-center mb-8">
                <h4 className="text-2xl font-headline font-bold italic text-on-surface">Tambah Anggota Baru</h4>
                <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-surface-container-high rounded-full transition-colors">
                  <X size={24} className="text-outline" />
                </button>
              </div>

              <form onSubmit={handleAddMember} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Nama Lengkap</label>
                  <input 
                    type="text" 
                    required
                    placeholder="misal: Budi Santoso"
                    value={newMember.name}
                    onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Peran</label>
                  <select 
                    value={newMember.role}
                    onChange={(e) => setNewMember({ ...newMember, role: e.target.value as Member['role'] })}
                    className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium appearance-none"
                  >
                    {roles.filter(r => r !== 'Semua').map(role => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Departemen / Jabatan</label>
                  <input 
                    type="text" 
                    required
                    placeholder="misal: Departemen Humas"
                    value={newMember.dept}
                    onChange={(e) => setNewMember({ ...newMember, dept: e.target.value })}
                    className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-outline ml-1">Nomor HP</label>
                  <input 
                    type="tel" 
                    required
                    placeholder="misal: 0812-xxxx-xxxx"
                    value={newMember.phone}
                    onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                    className="w-full px-5 py-4 bg-surface-container-low rounded-2xl border-none ring-1 ring-outline-variant/30 focus:ring-2 focus:ring-primary outline-none transition-all font-sans font-medium"
                  />
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    className="w-full py-4 bg-primary text-on-primary rounded-2xl font-black uppercase tracking-widest text-sm shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-3"
                  >
                    <UserPlus size={20} />
                    Simpan Anggota
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}

      {/* Member Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {paginatedMembers.map((member) => (
          <motion.div 
            key={member.id} 
            layout
            onClick={() => setExpandedId(expandedId === member.id ? null : member.id)}
            className={cn(
              "bg-surface-container-lowest p-8 rounded-3xl hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 group relative border border-outline-variant/10 hover:border-primary/30 cursor-pointer overflow-hidden",
              expandedId === member.id ? "ring-2 ring-primary/20 shadow-xl" : "active:scale-[0.99]"
            )}
          >
            <div className="flex justify-between items-start mb-8">
              <div className="w-20 h-20 rounded-2xl bg-surface-container-low overflow-hidden shadow-inner border border-outline-variant/10">
                <img src={member.img} alt={member.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
              </div>
              <span className={cn("px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] font-sans shadow-sm", member.color)}>
                {member.role}
              </span>
            </div>
            <h3 className="font-headline font-bold text-2xl mb-1 group-hover:text-primary transition-colors italic">{member.name}</h3>
            <p className="text-sm text-secondary font-medium mb-4 font-sans">{member.dept}</p>
            
            {/* GPS Button - Always Visible */}
            <div className="mb-4">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  handleUpdateAddress(member.id);
                }}
                disabled={loadingId === member.id}
                className="w-full py-3 bg-surface-container-high hover:bg-primary hover:text-white text-primary text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
              >
                {loadingId === member.id ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Navigation size={14} />
                )}
                Update Alamat (GPS)
              </button>
            </div>

            {/* Collapsible Details */}
            <motion.div 
              initial={false}
              animate={{ 
                height: expandedId === member.id ? "auto" : 0,
                opacity: expandedId === member.id ? 1 : 0,
                marginBottom: expandedId === member.id ? 32 : 0
              }}
              transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
              className="overflow-hidden space-y-4"
            >
              <div className="p-5 bg-surface-container-low rounded-2xl border border-outline-variant/5">
                <div className="flex items-start gap-3">
                  <MapPin size={16} className="text-primary shrink-0 mt-1" />
                  <div className="flex-1">
                    <p className="text-[10px] uppercase text-outline font-black tracking-widest font-sans mb-1">Alamat Lengkap</p>
                    <p className="text-xs font-medium text-on-surface-variant leading-relaxed">
                      {member.address || "Alamat belum diatur"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 bg-surface-container-low rounded-2xl border border-outline-variant/5">
                <div className="flex items-center gap-3">
                  <Phone size={16} className="text-primary shrink-0" />
                  <div className="flex-1">
                    <p className="text-[10px] uppercase text-outline font-black tracking-widest font-sans mb-1">Nomor Telepon</p>
                    <p className="text-xs font-bold text-on-surface tracking-wide">
                      {member.phone}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="space-y-6">
              <div className="flex items-center justify-between pt-6 border-t border-outline-variant/10">
                <div className="text-center flex-1">
                  <p className="text-2xl font-bold font-headline text-primary">{member.points}</p>
                  <p className="text-[10px] uppercase text-outline font-black tracking-widest font-sans mt-1">Poin</p>
                </div>
                <div className="w-px h-10 bg-outline-variant/20"></div>
                <div className="text-center flex-1">
                  <p className="text-2xl font-bold font-headline text-primary">{member.events}</p>
                  <p className="text-[10px] uppercase text-outline font-black tracking-widest font-sans mt-1">Kegiatan</p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {paginatedMembers.length === 0 && (
          <div className="col-span-full py-20 text-center">
            <p className="text-on-surface-variant font-serif italic text-xl">Tidak ada anggota yang ditemukan.</p>
          </div>
        )}
      </section>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <section className="flex justify-center items-center gap-4 pt-10">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-4 bg-surface-container-high text-on-surface rounded-2xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-surface-container-highest transition-all active:scale-95"
          >
            <Navigation size={20} className="-rotate-90" />
          </button>
          
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={cn(
                  "w-12 h-12 rounded-2xl font-black text-sm transition-all active:scale-95",
                  currentPage === page
                    ? "bg-primary text-on-primary shadow-lg shadow-primary/20"
                    : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high"
                )}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-4 bg-surface-container-high text-on-surface rounded-2xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-surface-container-highest transition-all active:scale-95"
          >
            <Navigation size={20} className="rotate-90" />
          </button>
        </section>
      )}
    </div>
  );
};
