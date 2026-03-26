import React, { useState } from 'react';
import { Camera, Upload, CheckCircle2, AlertCircle, ChevronRight, ArrowLeft, FileText, User, LogIn, ShieldCheck } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useAuth, loginWithGoogle, db, doc, setDoc } from '../firebase';

export const Verification: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const [step, setStep] = useState(1);
  const [files, setFiles] = useState<{ photo: string | null; id: string | null }>({ photo: null, id: null });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'photo' | 'id') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFiles(prev => ({ ...prev, [type]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!user || !files.photo || !files.id) return;
    setIsSubmitting(true);
    try {
      // In a real app, we would upload to Firebase Storage
      // For now, we'll just update the user's verification status in Firestore
      await setDoc(doc(db, 'verifications', user.uid), {
        uid: user.uid,
        status: 'pending',
        timestamp: new Date().toISOString(),
        // photo: files.photo, // Base64 might be too large for Firestore
        // id: files.id
      });
      setStep(3);
    } catch (error) {
      console.error("Error submitting verification:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-6">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary">
          <ShieldCheck size={40} />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl md:text-2xl font-bold font-serif italic">Akses Terbatas</h2>
          <p className="text-on-surface-variant max-w-xs mx-auto">Silakan masuk untuk melakukan verifikasi berkas keanggotaan Anda.</p>
        </div>
        <button 
          onClick={loginWithGoogle}
          className="px-8 py-4 bg-primary text-on-primary rounded-2xl font-bold flex items-center gap-3 shadow-lg shadow-primary/20 active:scale-95 transition-all"
        >
          <LogIn size={20} />
          Masuk dengan Google
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <section className="flex items-center gap-4">
        <button 
          onClick={() => step > 1 && setStep(step - 1)} 
          className={cn(
            "p-2 rounded-full hover:bg-surface-container-high text-secondary transition-colors",
            step === 3 && "hidden"
          )}
        >
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 className="text-2xl md:text-3xl font-medium text-on-surface tracking-tight italic">Verifikasi Berkas</h1>
          <p className="text-on-surface-variant text-xs font-sans font-medium uppercase tracking-widest">
            {step === 3 ? "Selesai" : `Langkah ${step} dari 2`}
          </p>
        </div>
      </section>

      {/* Progress Bar */}
      <div className="flex gap-2 h-1.5 w-full">
        {[1, 2].map((s) => (
          <div key={s} className={cn(
            "flex-1 rounded-full transition-all duration-500",
            s <= step ? "bg-primary" : "bg-surface-container-highest"
          )}></div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
          <div className="bg-primary-fixed/30 p-8 rounded-3xl border border-primary/10">
            <h2 className="text-2xl font-bold font-serif italic mb-4">Unggah Foto Profil</h2>
            <p className="text-sm text-on-surface-variant font-sans font-medium mb-8 leading-relaxed">
              Gunakan foto formal dengan latar belakang polos. Foto ini akan digunakan untuk ID Digital Anda.
            </p>
            <div className="flex justify-center">
              <div className="w-48 h-48 rounded-[2.5rem] bg-surface-container-lowest border-2 border-dashed border-outline-variant flex flex-col items-center justify-center group cursor-pointer hover:border-primary transition-colors relative overflow-hidden">
                {files.photo ? (
                  <img src={files.photo} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <Camera size={48} className="text-outline group-hover:text-primary transition-colors mb-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-outline">Ambil Foto</span>
                  </>
                )}
                <input 
                  type="file" 
                  accept="image/*"
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                  onChange={(e) => handleFileUpload(e, 'photo')} 
                />
              </div>
            </div>
          </div>
          <button 
            onClick={() => files.photo && setStep(2)}
            disabled={!files.photo}
            className={cn(
              "w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg",
              files.photo ? "bg-primary text-on-primary shadow-primary/20" : "bg-surface-container-highest text-outline cursor-not-allowed"
            )}
          >
            Lanjutkan <ChevronRight size={20} />
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
          <div className="bg-surface-container-low p-8 rounded-3xl border border-outline-variant-low">
            <h2 className="text-2xl font-bold font-serif italic mb-4">Kartu Tanda Mahasiswa (KTM)</h2>
            <p className="text-sm text-on-surface-variant font-sans font-medium mb-8 leading-relaxed">
              Unggah foto Kartu Tanda Mahasiswa (KTM) yang masih berlaku untuk verifikasi keanggotaan organisasi.
            </p>
            <div className="space-y-4">
              <div className="relative bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/10 flex items-center gap-6 group cursor-pointer hover:border-primary transition-all overflow-hidden min-h-[120px]">
                {files.id ? (
                  <div className="flex items-center gap-4 w-full">
                    <div className="w-20 h-14 bg-surface-container-high rounded-lg overflow-hidden border border-outline-variant/20">
                      <img src={files.id} alt="KTM Preview" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-grow">
                      <h4 className="font-bold font-serif italic text-primary">KTM Terunggah</h4>
                      <p className="text-[10px] text-outline font-black uppercase tracking-widest">Klik untuk ganti file</p>
                    </div>
                    <CheckCircle2 className="text-emerald-600" size={24} />
                  </div>
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-xl bg-primary-fixed/30 flex items-center justify-center text-primary">
                      <Upload size={24} />
                    </div>
                    <div className="flex-grow">
                      <h4 className="font-bold font-serif italic">Pilih Foto KTM</h4>
                      <p className="text-[10px] text-outline font-black uppercase tracking-widest">JPG atau PNG (Maks 5MB)</p>
                    </div>
                  </>
                )}
                <input 
                  type="file" 
                  accept="image/*"
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                  onChange={(e) => handleFileUpload(e, 'id')} 
                />
              </div>
            </div>
          </div>
          <button 
            onClick={handleSubmit}
            disabled={!files.id || isSubmitting}
            className={cn(
              "w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg",
              files.id && !isSubmitting ? "bg-primary text-on-primary shadow-primary/20" : "bg-surface-container-highest text-outline cursor-not-allowed"
            )}
          >
            {isSubmitting ? "Mengirim..." : "Kirim Berkas Verifikasi"} <ChevronRight size={20} />
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-8 animate-in zoom-in-95 duration-500 text-center">
          <div className="w-24 h-24 bg-primary-fixed rounded-full flex items-center justify-center text-primary mx-auto mb-6 shadow-xl">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-3xl font-bold font-serif italic">Berkas Terkirim!</h2>
          <p className="text-on-surface-variant font-sans font-medium leading-relaxed max-w-xs mx-auto">
            Terima kasih, Ahmad. Tim kurator kami akan meninjau berkas Anda dalam waktu 1-2 hari kerja.
          </p>
          <div className="bg-surface-container-low p-6 rounded-3xl border border-outline-variant/10 text-left space-y-4">
            <div className="flex items-center gap-3 text-secondary">
              <AlertCircle size={18} />
              <span className="text-[10px] font-black uppercase tracking-widest">Status: Menunggu Peninjauan</span>
            </div>
            <div className="flex items-center justify-between py-3 border-t border-outline-variant/10">
              <span className="text-sm font-medium font-sans">ID Pengajuan</span>
              <span className="font-bold font-mono text-xs">#VER-2026-0326</span>
            </div>
          </div>
          <button className="w-full py-4 bg-on-surface text-white rounded-2xl font-bold transition-all active:scale-95 shadow-xl">
            Kembali ke Beranda
          </button>
        </div>
      )}
    </div>
  );
};
