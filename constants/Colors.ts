/**
 * OpenSeat Renk Paleti
 * Dark Mode Tema - Glassmorphism efektleri için optimize edilmiş
 */

export const Colors = {
  // Ana Arka Plan
  background: '#0F172A', // Slate-900
  
  // Gradient Renkler (Primary)
  primary: {
    start: '#7C3AED', // Menekşe
    end: '#F97316',   // Turuncu
  },
  
  // Aksiyon Rengi (Oyun/Ödül)
  action: '#FFD700', // Altın Sarısı
  
  // Metin Renkleri
  text: {
    primary: '#F8FAFC',   // Beyaz
    secondary: '#94A3B8', // Açık Gri
    muted: '#64748B',     // Orta Gri
  },
  
  // Glassmorphism için
  glass: {
    background: 'rgba(15, 23, 42, 0.8)', // Slate-900 with opacity
    border: 'rgba(148, 163, 184, 0.2)',   // Açık gri border
    blur: 20,
  },
  
  // Durum Renkleri
  status: {
    open: '#10B981',    // Yeşil
    full: '#F59E0B',    // Sarı
    completed: '#6B7280', // Gri
    pending: '#3B82F6',  // Mavi
  },
  
  // Aktivite Tipleri
  activity: {
    meal: '#EF4444',     // Kırmızı
    coffee: '#8B4513',   // Kahverengi
    drink: '#3B82F6',    // Mavi
    party: '#A855F7',    // Mor
  },
} as const;

