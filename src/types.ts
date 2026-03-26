export type Screen = 'home' | 'members' | 'events' | 'finance' | 'tasks' | 'settings' | 'about' | 'notifications' | 'verification';

export interface Member {
  id: string;
  name: string;
  role: 'Aktif' | 'Alumni' | 'Kader';
  department: string;
  points: number;
  eventsCount: number;
  progress: number;
  avatar: string;
}

export interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  participants: number;
  maxParticipants?: number;
  registered?: boolean;
  status?: 'Coming Soon' | 'Past';
}

export interface Transaction {
  id: string;
  title: string;
  date: string;
  amount: number;
  type: 'income' | 'expense';
}
