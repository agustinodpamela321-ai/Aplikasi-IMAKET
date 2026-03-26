import React, { useState, useEffect } from 'react';
import { CheckCircle2, Circle, Clock, AlertCircle, Plus, Filter, Calendar, LogIn, ShieldCheck } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useAuth, loginWithGoogle, db, collection, onSnapshot, query, orderBy, addDoc, updateDoc, doc, deleteDoc, where } from '../firebase';

export const TasksManagement: React.FC = () => {
  const { user, role, loading: authLoading } = useAuth();
  const isAdmin = role === 'admin';
  const [tasks, setTasks] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', deadline: '', priority: 'Sedang' });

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
    if (!user) return;

    const q = isAdmin 
      ? query(collection(db, 'tasks'), orderBy('timestamp', 'desc'))
      : query(collection(db, 'tasks'), where('uid', '==', user.uid), orderBy('timestamp', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tasksData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTasks(tasksData);
    }, (error) => {
      handleFirestoreError(error, 'list', 'tasks');
    });

    return () => unsubscribe();
  }, [user]);

  const handleAddTask = async () => {
    if (!user || !newTask.title) return;
    const path = 'tasks';
    try {
      await addDoc(collection(db, path), {
        ...newTask,
        status: 'pending',
        uid: user.uid,
        timestamp: new Date().toISOString()
      });
      setNewTask({ title: '', deadline: '', priority: 'Sedang' });
      setIsAdding(false);
    } catch (error) {
      handleFirestoreError(error, 'create', path);
    }
  };

  const toggleTaskStatus = async (taskId: string, currentStatus: string) => {
    const path = `tasks/${taskId}`;
    try {
      const newStatus = currentStatus === 'done' ? 'pending' : 'done';
      await updateDoc(doc(db, 'tasks', taskId), { status: newStatus });
    } catch (error) {
      handleFirestoreError(error, 'update', path);
    }
  };

  const deleteTask = async (taskId: string) => {
    const path = `tasks/${taskId}`;
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
    } catch (error) {
      handleFirestoreError(error, 'delete', path);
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
          <Calendar size={40} />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl md:text-2xl font-bold font-serif italic">Akses Terbatas</h2>
          <p className="text-on-surface-variant max-w-xs mx-auto">Silakan masuk untuk mengelola agenda dan tugas organisasi Anda.</p>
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

  const stats = {
    mendesak: tasks.filter(t => t.priority === 'Tinggi' && t.status !== 'done').length,
    berjalan: tasks.filter(t => t.status === 'pending' || t.status === 'in-progress').length,
    selesai: tasks.filter(t => t.status === 'done').length
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span className="text-primary font-bold tracking-[0.2em] text-[10px] uppercase mb-2 block font-sans">
            {isAdmin ? "Manajemen Organisasi" : "Fokus Kurator"}
          </span>
          <h1 className="text-3xl md:text-6xl font-medium text-on-surface tracking-tight leading-none italic">
            {isAdmin ? "Semua Agenda" : "Agenda & Tugas"}
          </h1>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsAdding(true)}
            className="px-6 py-3 bg-primary text-on-primary font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95"
          >
            <Plus size={18} />
            Tambah Tugas
          </button>
        </div>
      </section>

      {/* Add Task Form */}
      {isAdding && (
        <section className="bg-surface-container-low p-6 rounded-3xl border border-primary/20 animate-in zoom-in-95 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input 
              type="text" 
              placeholder="Judul Tugas" 
              className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/20 focus:border-primary outline-none transition-all"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            />
            <input 
              type="text" 
              placeholder="Tenggat (e.g. Besok, 12:00)" 
              className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/20 focus:border-primary outline-none transition-all"
              value={newTask.deadline}
              onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
            />
            <select 
              className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/20 focus:border-primary outline-none transition-all"
              value={newTask.priority}
              onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
            >
              <option value="Tinggi">Tinggi</option>
              <option value="Sedang">Sedang</option>
              <option value="Rendah">Rendah</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <button onClick={() => setIsAdding(false)} className="px-6 py-2 text-on-surface-variant font-bold">Batal</button>
            <button onClick={handleAddTask} className="px-6 py-2 bg-primary text-on-primary rounded-xl font-bold shadow-md">Simpan</button>
          </div>
        </section>
      )}

      {/* Task Categories */}
      <section className="flex md:grid md:grid-cols-3 gap-6 overflow-x-auto md:overflow-x-visible pb-4 md:pb-0 no-scrollbar -mx-6 px-6 md:mx-0 md:px-0">
        {[
          { label: "Mendesak", count: stats.mendesak, color: "bg-error text-white" },
          { label: "Sedang Berjalan", count: stats.berjalan, color: "bg-primary-container text-on-primary-container" },
          { label: "Selesai", count: stats.selesai, color: "bg-surface-container-high text-secondary" },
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
          {tasks.length > 0 ? (
            tasks.map((task, i) => (
              <div key={task.id} className={cn(
                "p-6 rounded-2xl border transition-all flex items-center gap-6 group cursor-pointer",
                task.status === 'done' ? "bg-surface-container-low/50 border-outline-variant/10 opacity-70" : "bg-surface-container-lowest border-outline-variant/20 hover:border-primary hover:shadow-md"
              )}>
                <div 
                  className={cn("shrink-0", task.status === 'done' ? "text-emerald-600" : task.priority === 'Tinggi' ? "text-error" : "text-primary")}
                  onClick={() => toggleTaskStatus(task.id, task.status)}
                >
                  {task.status === 'done' ? <CheckCircle2 size={24} /> : <Circle size={24} className="group-hover:hidden" />}
                  {task.status !== 'done' && <Clock size={24} className="hidden group-hover:block animate-in zoom-in-50" />}
                </div>
                <div className="flex-grow" onClick={() => toggleTaskStatus(task.id, task.status)}>
                  <h4 className={cn("font-serif font-bold text-lg italic", task.status === 'done' && "line-through")}>{task.title}</h4>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-outline font-sans">{task.deadline || "Tanpa Tenggat"}</span>
                    <span className={cn("text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded", 
                      task.priority === 'Tinggi' ? "bg-error/10 text-error" : 
                      task.priority === 'Sedang' ? "bg-primary/10 text-primary" : "bg-surface-container-high text-secondary"
                    )}>
                      {task.priority}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => deleteTask(task.id)}
                  className="p-2 rounded-full hover:bg-error/10 text-outline hover:text-error opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Plus size={20} className="rotate-45" />
                </button>
              </div>
            ))
          ) : (
            <div className="p-12 text-center bg-surface-container-lowest rounded-3xl border border-dashed border-outline-variant/20">
              <p className="text-on-surface-variant font-serif italic">Belum ada agenda yang ditambahkan.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
