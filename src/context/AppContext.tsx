/**
 * Central State & Offline-First Persistence for Hafidz Quran Islamicity
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  UserAyahProgress, 
  MemorizationStatus, 
  GamificationState, 
  StudentProgress, 
  ForumPost, 
  DailyReminderConfig, 
  AppLanguage, 
  AppTheme,
  UserPersonalReflection,
  DailyMemorizationTarget,
  DailyTargetType,
  MemorizationVoiceJournal,
  ReviewFrequencyLevel
} from '../types';
import {
  buildKhatamSyncSnapshot,
  buildSyncedSubTargets
} from '../utils/khatamSync';

interface AppContextType {
  activeTab: 'thinkquran' | 'tracker' | 'palace' | 'tajweed' | 'khatam' | 'sakosha' | 'pwa' | 'teacher' | 'gamification' | 'community';
  setActiveTab: (tab: 'thinkquran' | 'tracker' | 'palace' | 'tajweed' | 'khatam' | 'sakosha' | 'pwa' | 'teacher' | 'gamification' | 'community') => void;
  selectedSurah: number;
  setSelectedSurah: (surahNumber: number) => void;
  selectedAyah: number;
  setSelectedAyah: (ayahNumber: number) => void;
  userProgress: Record<string, UserAyahProgress>;
  updateAyahStatus: (surah: number, ayah: number, status: MemorizationStatus, tajweedScore?: number) => void;
  getAyahStatus: (surah: number, ayah: number) => MemorizationStatus;
  dailyTarget: DailyMemorizationTarget;
  updateDailyTarget: (newTarget: Partial<DailyMemorizationTarget>) => void;
  resetDailyTargetProgress: () => void;
  toggleSubTargetComplete: (subTargetId: string) => void;
  incrementSubTargetProgress: (subTargetId: string, delta: number) => void;
  syncKhatamPlannerToTarget: (params: {
    dailyNewAyahs?: number;
    reviewFrequency?: ReviewFrequencyLevel;
    dailyMinutes?: number;
    enabled?: boolean;
  }) => void;
  gamification: GamificationState;
  addXP: (amount: number, reason?: string) => void;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  fontSize: 'normal' | 'large' | 'huge';
  setFontSize: (size: 'normal' | 'large' | 'huge') => void;
  highContrast: boolean;
  setHighContrast: (val: boolean) => void;
  isOffline: boolean;
  cloudSyncStatus: 'synced' | 'syncing' | 'offline' | 'pending';
  lastSyncedTime: string;
  syncToken: string;
  triggerManualSync: () => Promise<void>;
  reminders: DailyReminderConfig[];
  updateReminders: (newReminders: DailyReminderConfig[]) => void;
  students: StudentProgress[];
  updateStudentNote: (studentId: string, note: string, newStatus?: StudentProgress['status']) => void;
  forumPosts: ForumPost[];
  addForumPost: (title: string, content: string, surahTag: string) => void;
  likeForumPost: (postId: string) => void;
  addForumReply: (postId: string, content: string) => void;
  notificationBanner: string | null;
  dismissNotificationBanner: () => void;
  showExportModal: boolean;
  setShowExportModal: (val: boolean) => void;
  showSyncModal: boolean;
  setShowSyncModal: (val: boolean) => void;
  showReminderModal: boolean;
  setShowReminderModal: (val: boolean) => void;
  isFocusMode: boolean;
  setIsFocusMode: (val: boolean) => void;
  checkInDailyStreak: () => void;
  savedReflections: UserPersonalReflection[];
  saveUserReflection: (reflection: Omit<UserPersonalReflection, 'id' | 'createdAt'>) => void;
  updateUserReflection: (id: string, updatedData: Partial<UserPersonalReflection>) => void;
  deleteUserReflection: (id: string) => void;
  toggleFavoriteReflection: (id: string) => void;
  activeReflectionAyah: { surahNumber: number; ayahNumber: number } | null;
  setActiveReflectionAyah: (val: { surahNumber: number; ayahNumber: number } | null) => void;
  openReflectionForAyah: (surahNumber: number, ayahNumber: number) => void;
  simulateGoalStreak: (days: number) => void;
  memorizationJournals: MemorizationVoiceJournal[];
  saveMemorizationJournal: (journal: Omit<MemorizationVoiceJournal, 'id' | 'createdAt'>) => void;
  updateMemorizationJournal: (id: string, updatedData: Partial<MemorizationVoiceJournal>) => void;
  deleteMemorizationJournal: (id: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEYS = {
  PROGRESS: 'hafidz_user_progress_v2',
  GAMIFICATION: 'hafidz_gamification_v2',
  STUDENTS: 'hafidz_students_v2',
  FORUM: 'hafidz_forum_v2',
  REMINDERS: 'hafidz_reminders_v2',
  SETTINGS: 'hafidz_settings_v2',
  SYNC_TOKEN: 'hafidz_sync_token_v2',
  REFLECTIONS: 'hafidz_reflections_v2',
  DAILY_TARGET: 'hafidz_daily_target_v2',
  MEMORIZATION_JOURNALS: 'hafidz_memorization_voice_journals_v2'
};

// Helper to generate recent consecutive completed dates
const getRecentConsecutiveDates = (daysCount: number): string[] => {
  const dates: string[] = [];
  const today = new Date();
  for (let i = 0; i < daysCount; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates.reverse();
};

const DEFAULT_DAILY_TARGET: DailyMemorizationTarget = {
  targetType: 'ayah_count',
  targetUnit: 'ayat',
  targetAyahCount: 5,
  targetPageCount: 1,
  targetSurahNumber: 67,
  targetSurahName: 'Al-Mulk',
  targetSurahAyahRange: { from: 1, to: 5 },
  dailyGoalMode: 'all',
  lastTargetDate: new Date().toISOString().split('T')[0],
  completedAyahKeys: ['67_1', '67_2'],
  completedGoalDates: getRecentConsecutiveDates(8),
  goalStreak: 8,
  khatamSync: buildKhatamSyncSnapshot({}, 5, 'daily', 30, true),
  subTargets: buildSyncedSubTargets({
    dailyNewAyahs: 5,
    reviewFrequency: 'daily',
    dailyMinutes: 30,
    completedAyahCount: 2,
    targetSurahNumber: 67,
    targetSurahName: 'Al-Mulk'
  })
};

const DEFAULT_GAMIFICATION: GamificationState = {
  xp: 340,
  level: 2,
  levelTitle: "Thalib Kota Memori",
  streakDays: 4,
  lastActiveDate: new Date().toISOString().split('T')[0],
  dailyGoalAyahs: 3,
  todayCompletedAyahs: 2,
  badges: [
    { id: 'b1', title: 'Langkah Pertama', description: 'Menghafal ayat pertama dengan metode Kota Memori', unlocked: true, unlockedAt: '2026-10-23', icon: 'Sparkles' },
    { id: 'b2', title: 'Fasahah Al-Lisan', description: 'Mencapai skor tajwid AI di atas 90%', unlocked: true, unlockedAt: '2026-10-25', icon: 'Mic' },
    { id: 'b3', title: 'Penjaga Subuh', description: 'Konsisten setoran ba\'da subuh 3 hari berturut-turut', unlocked: true, unlockedAt: '2026-10-26', icon: 'Sunrise' },
    { id: 'b-streak-7', title: 'Lencana Istiqomah Sepekan', description: 'Konsisten hafalan 7 hari berturut-turut tanpa putus', unlocked: false, icon: 'Flame' },
    { id: 'b-streak-14', title: 'Faris Al-Istiqomah', description: 'Menjaga hafalan 14 hari berturut-turut', unlocked: false, icon: 'Shield' },
    { id: 'b-streak-30', title: 'Penjaga Wahyu Bulanan', description: 'Konsistensi emas 30 hari penuh di Kota Memori', unlocked: false, icon: 'Trophy' },
    { id: 'b4', title: 'Arsitek Kota Mulk', description: 'Menuntaskan pemetaan 10 Loci Surah Al-Mulk', unlocked: false, icon: 'Castle' },
    { id: 'b5', title: 'Khatam Juz 30', description: 'Menyelesaikan seluruh surat di Juz \'Amma', unlocked: false, icon: 'Award' }
  ]
};

const DEFAULT_STUDENTS: StudentProgress[] = [
  {
    id: 'std-1',
    name: 'Ahmad Faisal, S.T.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    level: 'Kelas Pekerja Sibuk (Executive)',
    dailyTargetAyah: 3,
    memorizedAyahs: 28,
    totalAyahsTarget: 30,
    lastSetoranDate: 'Hari ini, 06:15',
    lastSetoranSurah: 'Al-Mulk',
    lastSetoranAyahRange: 'Ayat 7-10',
    tajweedScore: 92,
    status: 'active',
    teacherNotes: 'Makhraj huruf Shad dan Dhad semakin matang. Asosiasi kota memori di perapian sangat kokoh.'
  },
  {
    id: 'std-2',
    name: 'dr. Sarah Nabila',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80',
    level: 'Kelas Dokter & Tenaga Medis',
    dailyTargetAyah: 2,
    memorizedAyahs: 19,
    totalAyahsTarget: 30,
    lastSetoranDate: 'Kemarin, 21:00',
    lastSetoranSurah: 'Al-Mulk',
    lastSetoranAyahRange: 'Ayat 4-6',
    tajweedScore: 88,
    status: 'active',
    teacherNotes: 'Perhatikan kadar mad thabi\'i 2 harakat di kata Al-Bashar. Semangat muraja\'ah saat jadwal jaga.'
  },
  {
    id: 'std-3',
    name: 'Bambang Trianto',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
    level: 'Kelas Senior & Pensiunan',
    dailyTargetAyah: 2,
    memorizedAyahs: 12,
    totalAyahsTarget: 40,
    lastSetoranDate: '2 hari lalu',
    lastSetoranSurah: 'An-Naba',
    lastSetoranAyahRange: 'Ayat 1-5',
    tajweedScore: 85,
    status: 'review_needed',
    teacherNotes: 'Butuh penguatan mental walk dari titik 3 ke 5. Ghunnah sudah jelas.'
  },
  {
    id: 'std-4',
    name: 'Nurul Hidayati',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
    level: 'Ibu Rumah Tangga & Wirausaha',
    dailyTargetAyah: 3,
    memorizedAyahs: 30,
    totalAyahsTarget: 30,
    lastSetoranDate: 'Hari ini, 09:30',
    lastSetoranSurah: 'Al-Mulk',
    lastSetoranAyahRange: 'Ayat 1-30 (Tasmi\')',
    tajweedScore: 96,
    status: 'completed',
    teacherNotes: 'Mumtaz! Khatam tasmi\' 30 ayat Al-Mulk dalam sekali duduk dengan mutqin.'
  }
];

const DEFAULT_FORUM: ForumPost[] = [
  {
    id: 'fp-1',
    author: 'dr. Sarah Nabila',
    authorAvatar: 'SN',
    role: 'Santri',
    surahTag: 'Surah Al-Mulk',
    title: 'Bagaimana cara menaruh jangkar visual untuk ayat yang mirip?',
    content: 'Assalamu\'alaikum ustadz dan rekan-rekan. Saat menghafal ayat 3 dan 4 Al-Mulk yang sama-sama menyebut "Farji\'il-bashar" dan "Tsummarji\'il-bashar", bagaimana trik kota memorinya agar tidak tertukar saat shalat subuh?',
    createdAt: '2 jam yang lalu',
    likes: 14,
    isLiked: false,
    replies: [
      {
        id: 'r1',
        author: 'Ustadz Ridwan Al-Hafidz',
        role: 'Ustadz Pembimbing',
        content: 'Wa\'alaikumsalam dr. Sarah. Di Ayat 3 (Farji\'il-bashar), taruh visual Anda sedang menatap langsung dengan mata telanjang ke langit kubah kaca. Di Ayat 4 (Tsummarji\'), taruh Teropong Bintang Kuningan ganda. "Tsumma" berarti kelanjutan dengan alat pembesar!',
        createdAt: '1 jam yang lalu'
      }
    ]
  },
  {
    id: 'fp-2',
    author: 'Ahmad Faisal, S.T.',
    authorAvatar: 'AF',
    role: 'Santri',
    surahTag: 'Tips Orang Dewasa',
    title: 'Pengalaman 4 hari pertama: 10 menit commute kereta jadi produktif',
    content: 'Dulu saya selalu merasa otak sudah berumur 40-an susah menghafal Al-Quran. Ternyata setelah pakai metode Blueprint Kota Memori, saya tidak lagi menghafal huruf per huruf, tapi membayangkan ruangan rumah. 10 menit di KRL Commuter Line bisa muraja\'ah 5 ayat lancar tanpa buka hp terus-menerus. Barakallahu fiikum!',
    createdAt: '5 jam yang lalu',
    likes: 29,
    isLiked: true,
    replies: []
  }
];

const DEFAULT_REMINDERS: DailyReminderConfig[] = [
  {
    enabled: true,
    timeSlot: '05:15',
    name: 'Ba\'da Subuh Berkah',
    frequency: 'daily',
    soundEnabled: true,
    reminderType: 'subuh',
    message: 'Waktu terbaik saat pikiran masih jernih. Mulai 2 ayat baru di Kota Memori Anda.'
  },
  {
    enabled: true,
    timeSlot: '12:45',
    name: 'Istirahat Siang & Qailulah',
    frequency: 'workdays',
    soundEnabled: true,
    reminderType: 'qailulah',
    message: 'Recharge energi ruhiyah dengan mental walk 5 menit sebelum kembali bekerja.'
  },
  {
    enabled: true,
    timeSlot: '20:30',
    name: 'Muraja\'ah Malam Pengunci LTM',
    frequency: 'daily',
    soundEnabled: true,
    reminderType: 'isya',
    message: 'Kunci hafalan hari ini ke long-term memory sebelum tidur nyenyak.'
  }
];

const DEFAULT_SAVED_REFLECTIONS: UserPersonalReflection[] = [
  {
    id: 'ref-default-1',
    ayahRef: 'Al-Insyirah: 5',
    surahNumber: 94,
    ayahNumber: 5,
    userLifeSituation: 'Merasa kelelahan dengan target kerjaan akhir bulan dan waktu untuk keluarga yang berkurang.',
    reflectionNote: 'Allah mengingatkan bahwa jalan keluar diciptakan berdampingan dengan masalah ini. Saya tidak boleh merasa buntu. Bersyukur atas pekerjaan ini, dan mengatur ritme dengan lebih tenang.',
    actionCommitment: 'Mematikan laptop tepat pukul 18:00 untuk shalat Maghrib berjamaah dan mendengarkan cerita anak.',
    createdAt: '2026-10-31',
    moodTag: 'tenang',
    isFavorite: true
  },
  {
    id: 'ref-default-2',
    ayahRef: 'Al-Mulk: 2',
    surahNumber: 67,
    ayahNumber: 2,
    userLifeSituation: 'Sering membandingkan diri dengan pencapaian teman di media sosial dan merasa tertinggal.',
    reflectionNote: 'Allah menguji siapa yang "terbaik mutunya" (Ahsanu \'amala), bukan yang terbanyak pameran dunianya. Ketenangan hadir saat fokus pada keikhlasan diri sendiri.',
    actionCommitment: 'Mengurangi buka sosmed sebelum tidur dan menggantinya dengan 5 menit muraja\'ah Al-Mulk.',
    createdAt: '2026-10-29',
    moodTag: 'insyaf',
    isFavorite: true
  }
];

const DEFAULT_MEMORIZATION_JOURNALS: MemorizationVoiceJournal[] = [
  {
    id: 'vj-default-1',
    date: new Date().toISOString().split('T')[0],
    surahNumber: 55,
    surahName: 'Ar-Rahman',
    ayahNumber: 4,
    targetProgressSummary: 'Target: 5 Ayat (Selesai 4 Ayat / 80%)',
    streakDays: 8,
    transcript: 'Alhamdulillah, setoran hafalan Surah Ar-Rahman ayat 1 sampai 4 berjalan lancar ba\'da Subuh tadi. Mad thabi\'i di ayat 3 dan 4 sudah mulai stabil, tapi perlu lebih teliti saat waqaf di ayat berikutnya.',
    mood: 'lancar',
    tags: ['Ar-Rahman', 'Ba\'da Subuh', 'Target Harian'],
    createdAt: new Date().toISOString().split('T')[0]
  },
  {
    id: 'vj-default-2',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    surahNumber: 67,
    surahName: 'Al-Mulk',
    ayahNumber: 2,
    targetProgressSummary: 'Target: 5 Ayat (Selesai 5 Ayat / 100%)',
    streakDays: 7,
    transcript: 'Hari ini sempat overthinking pekerjaan kantor, tapi setelah mental walk 5 menit membayangkan rute Kota Memori Al-Mulk ayat 2, pikiran jadi jauh lebih tenang. Target 5 ayat tuntas 100%.',
    mood: 'syukur',
    tags: ['Al-Mulk', 'Kota Memori', 'Ketenangan Jiwa'],
    createdAt: new Date(Date.now() - 86400000).toISOString().split('T')[0]
  }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<'thinkquran' | 'tracker' | 'palace' | 'tajweed' | 'khatam' | 'sakosha' | 'pwa' | 'teacher' | 'gamification' | 'community'>('tracker');
  const [selectedSurah, setSelectedSurah] = useState<number>(67); // Default to Al-Mulk
  const [selectedAyah, setSelectedAyah] = useState<number>(1);
  const [activeReflectionAyah, setActiveReflectionAyah] = useState<{ surahNumber: number; ayahNumber: number } | null>(null);
  const [savedReflections, setSavedReflections] = useState<UserPersonalReflection[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REFLECTIONS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return DEFAULT_SAVED_REFLECTIONS;
  });
  const [memorizationJournals, setMemorizationJournals] = useState<MemorizationVoiceJournal[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MEMORIZATION_JOURNALS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return DEFAULT_MEMORIZATION_JOURNALS;
  });
  const [theme, setTheme] = useState<AppTheme>('light');
  const [language, setLanguage] = useState<AppLanguage>('id');
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'huge'>('normal');
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'synced' | 'syncing' | 'offline' | 'pending'>('synced');
  const [lastSyncedTime, setLastSyncedTime] = useState<string>('Baru saja');
  const [syncToken, setSyncToken] = useState<string>('HQ-ISLAMICITY-SYNC-' + Math.random().toString(36).substring(2, 8).toUpperCase());
  
  // Modals state
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [showSyncModal, setShowSyncModal] = useState<boolean>(false);
  const [showReminderModal, setShowReminderModal] = useState<boolean>(false);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [notificationBanner, setNotificationBanner] = useState<string | null>(null);

  // User Ayah Progress Map
  const [userProgress, setUserProgress] = useState<Record<string, UserAyahProgress>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROGRESS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    // Pre-populate with inspiring starter progress for Al-Mulk
    const initial: Record<string, UserAyahProgress> = {
      '67_1': { surahNumber: 67, ayahNumber: 1, status: 'mutqin', lastReviewedAt: '2026-10-26', reviewCount: 4, nextSpacedReview: '2026-10-28', tajweedScore: 95 },
      '67_2': { surahNumber: 67, ayahNumber: 2, status: 'mutqin', lastReviewedAt: '2026-10-26', reviewCount: 3, nextSpacedReview: '2026-10-27', tajweedScore: 92 },
      '67_3': { surahNumber: 67, ayahNumber: 3, status: 'reviewing', lastReviewedAt: '2026-10-25', reviewCount: 2, nextSpacedReview: '2026-10-26', tajweedScore: 89 },
      '67_4': { surahNumber: 67, ayahNumber: 4, status: 'memorizing', lastReviewedAt: '2026-10-26', reviewCount: 1, nextSpacedReview: '2026-10-27', tajweedScore: 86 },
      '1_1': { surahNumber: 1, ayahNumber: 1, status: 'mutqin', lastReviewedAt: '2026-10-26', reviewCount: 15, nextSpacedReview: '2026-11-01', tajweedScore: 98 },
      '1_2': { surahNumber: 1, ayahNumber: 2, status: 'mutqin', lastReviewedAt: '2026-10-26', reviewCount: 15, nextSpacedReview: '2026-11-01', tajweedScore: 97 },
      '1_3': { surahNumber: 1, ayahNumber: 3, status: 'mutqin', lastReviewedAt: '2026-10-26', reviewCount: 15, nextSpacedReview: '2026-11-01', tajweedScore: 98 },
      '1_4': { surahNumber: 1, ayahNumber: 4, status: 'mutqin', lastReviewedAt: '2026-10-26', reviewCount: 15, nextSpacedReview: '2026-11-01', tajweedScore: 96 },
      '1_5': { surahNumber: 1, ayahNumber: 5, status: 'mutqin', lastReviewedAt: '2026-10-26', reviewCount: 15, nextSpacedReview: '2026-11-01', tajweedScore: 95 },
      '1_6': { surahNumber: 1, ayahNumber: 6, status: 'mutqin', lastReviewedAt: '2026-10-26', reviewCount: 15, nextSpacedReview: '2026-11-01', tajweedScore: 94 },
      '1_7': { surahNumber: 1, ayahNumber: 7, status: 'mutqin', lastReviewedAt: '2026-10-26', reviewCount: 15, nextSpacedReview: '2026-11-01', tajweedScore: 94 }
    };
    return initial;
  });

  // Gamification state
  const [gamification, setGamification] = useState<GamificationState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.GAMIFICATION);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return DEFAULT_GAMIFICATION;
  });

  // Daily Memorization Target state
  const [dailyTarget, setDailyTarget] = useState<DailyMemorizationTarget>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DAILY_TARGET);
      if (saved) {
        const parsed: DailyMemorizationTarget = JSON.parse(saved);
        const today = new Date().toISOString().split('T')[0];
        if (!parsed.completedGoalDates || parsed.completedGoalDates.length === 0) {
          parsed.completedGoalDates = getRecentConsecutiveDates(8);
          parsed.goalStreak = 8;
        }
        const isNewDay = parsed.lastTargetDate !== today;
        const activeKeys = isNewDay ? [] : (parsed.completedAyahKeys || []);
        const syncFreq: ReviewFrequencyLevel = parsed.khatamSync?.reviewFrequency || 'daily';
        const syncMins: number = parsed.khatamSync?.dailyMinutes || 30;
        const syncEnabled: boolean = parsed.khatamSync?.enabled ?? true;
        const ayahCount = Math.max(1, parsed.targetAyahCount || 5);

        const syncedSnapshot = parsed.khatamSync
          ? {
              ...buildKhatamSyncSnapshot(userProgress, ayahCount, syncFreq, syncMins, syncEnabled),
              ...parsed.khatamSync,
              enabled: syncEnabled
            }
          : buildKhatamSyncSnapshot(userProgress, ayahCount, syncFreq, syncMins, true);

        const hydratedSubTargets = buildSyncedSubTargets({
          dailyNewAyahs: ayahCount,
          reviewFrequency: syncFreq,
          dailyMinutes: syncMins,
          completedAyahCount: activeKeys.length,
          existingSubTargets: parsed.subTargets,
          targetSurahNumber: parsed.targetSurahNumber,
          targetSurahName: parsed.targetSurahName,
          resetCompletion: isNewDay
        });

        return {
          ...parsed,
          lastTargetDate: today,
          completedAyahKeys: activeKeys,
          khatamSync: syncedSnapshot,
          subTargets: hydratedSubTargets
        };
      }
    } catch (e) {
      console.warn(e);
    }
    return {
      ...DEFAULT_DAILY_TARGET,
      khatamSync: buildKhatamSyncSnapshot(userProgress, 5, 'daily', 30, true)
    };
  });

  // Students roster
  const [students, setStudents] = useState<StudentProgress[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STUDENTS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return DEFAULT_STUDENTS;
  });

  // Forum posts
  const [forumPosts, setForumPosts] = useState<ForumPost[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FORUM);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return DEFAULT_FORUM;
  });

  // Reminders
  const [reminders, setReminders] = useState<DailyReminderConfig[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REMINDERS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return DEFAULT_REMINDERS;
  });

  // Network offline listener
  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      setCloudSyncStatus('synced');
      setLastSyncedTime('Baru saja (Otomatis)');
    };
    const handleOffline = () => {
      setIsOffline(true);
      setCloudSyncStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(userProgress));
    } catch (e) {
      console.warn(e);
    }
  }, [userProgress]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.GAMIFICATION, JSON.stringify(gamification));
    } catch (e) {
      console.warn(e);
    }
  }, [gamification]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    } catch (e) {
      console.warn(e);
    }
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FORUM, JSON.stringify(forumPosts));
    } catch (e) {
      console.warn(e);
    }
  }, [forumPosts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
    } catch (e) {
      console.warn(e);
    }
  }, [reminders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.REFLECTIONS, JSON.stringify(savedReflections));
    } catch (e) {
      console.warn(e);
    }
  }, [savedReflections]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MEMORIZATION_JOURNALS, JSON.stringify(memorizationJournals));
    } catch (e) {
      console.warn(e);
    }
  }, [memorizationJournals]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DAILY_TARGET, JSON.stringify(dailyTarget));
    } catch (e) {
      console.warn(e);
    }
  }, [dailyTarget]);

  // Apply dark mode class to html element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (isSystemDark) root.classList.add('dark');
      else root.classList.remove('dark');
    }
  }, [theme]);

  // Add XP and level-up logic
  const addXP = (amount: number, reason?: string) => {
    setGamification(prev => {
      const newXP = prev.xp + amount;
      const newLevel = Math.floor(newXP / 200) + 1;
      let newLevelTitle = prev.levelTitle;
      if (newLevel === 1) newLevelTitle = "Thalib Pemula";
      else if (newLevel === 2) newLevelTitle = "Thalib Kota Memori";
      else if (newLevel === 3) newLevelTitle = "Mutsaqqaf Al-Quran";
      else if (newLevel === 4) newLevelTitle = "Faris At-Tartil";
      else newLevelTitle = "Hafidz Berdaya";

      if (newLevel > prev.level) {
        // Trigger celebratory confetti on level up!
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
        if (!isFocusMode) {
          setNotificationBanner(`Mabruk! Anda naik ke Level ${newLevel}: ${newLevelTitle}! (+${amount} XP)`);
        }
      } else if (reason && !isFocusMode) {
        setNotificationBanner(`+${amount} XP: ${reason}`);
      }

      return {
        ...prev,
        xp: newXP,
        level: newLevel,
        levelTitle: newLevelTitle
      };
    });
  };

  // Check in daily streak to record consecutive memorization days
  const checkInDailyStreak = () => {
    setGamification(prev => {
      const newStreak = prev.streakDays + 1;
      const today = new Date().toISOString().split('T')[0];

      // Auto unlock consistency streak badges
      const updatedBadges = prev.badges.map(b => {
        if (b.id === 'b3' && newStreak >= 3 && !b.unlocked) {
          return { ...b, unlocked: true, unlockedAt: today };
        }
        if (b.id === 'b-streak-7' && newStreak >= 7 && !b.unlocked) {
          return { ...b, unlocked: true, unlockedAt: today };
        }
        if (b.id === 'b-streak-14' && newStreak >= 14 && !b.unlocked) {
          return { ...b, unlocked: true, unlockedAt: today };
        }
        if (b.id === 'b-streak-30' && newStreak >= 30 && !b.unlocked) {
          return { ...b, unlocked: true, unlockedAt: today };
        }
        return b;
      });

      confetti({
        particleCount: 75,
        spread: 70,
        origin: { y: 0.6 }
      });

      if (!isFocusMode) {
        setNotificationBanner(`Barakallah! Streak bertambah menjadi ${newStreak} Hari Berturut-turut! (+50 XP)`);
      }

      return {
        ...prev,
        streakDays: newStreak,
        lastActiveDate: today,
        badges: updatedBadges
      };
    });
    addXP(50, 'Check-in Konsistensi Menghafal');
  };

  // Update Daily Target configuration (automatically rebuilds synced sub-targets & Khatam projection)
  const updateDailyTarget = (newTarget: Partial<DailyMemorizationTarget>) => {
    setDailyTarget(prev => {
      const updated = { ...prev, ...newTarget };
      if (newTarget.targetAyahCount !== undefined) {
        setGamification(g => ({ ...g, dailyGoalAyahs: newTarget.targetAyahCount! }));
      }

      const syncEnabled = updated.khatamSync?.enabled ?? true;
      const syncFreq = updated.khatamSync?.reviewFrequency || 'daily';
      const syncMins = updated.khatamSync?.dailyMinutes || 30;
      const effectiveAyahs = Math.max(1, updated.targetAyahCount || 5);

      if (syncEnabled || newTarget.khatamSync || newTarget.targetAyahCount !== undefined || newTarget.targetSurahNumber !== undefined) {
        const nextKhatamSync = buildKhatamSyncSnapshot(
          userProgress,
          effectiveAyahs,
          syncFreq,
          syncMins,
          syncEnabled
        );
        const nextSubTargets = newTarget.subTargets ?? buildSyncedSubTargets({
          dailyNewAyahs: effectiveAyahs,
          reviewFrequency: syncFreq,
          dailyMinutes: syncMins,
          completedAyahCount: (updated.completedAyahKeys || []).length,
          existingSubTargets: updated.subTargets,
          targetSurahNumber: updated.targetSurahNumber,
          targetSurahName: updated.targetSurahName
        });

        return {
          ...updated,
          khatamSync: nextKhatamSync,
          subTargets: nextSubTargets
        };
      }

      return updated;
    });
  };

  // Sync changes directly from Khatam Planner calculator to Daily Target & Sub-Targets
  const syncKhatamPlannerToTarget = (params: {
    dailyNewAyahs?: number;
    reviewFrequency?: ReviewFrequencyLevel;
    dailyMinutes?: number;
    enabled?: boolean;
  }) => {
    const nextEnabled = params.enabled ?? dailyTarget.khatamSync?.enabled ?? true;
    const nextAyahs = Math.max(1, params.dailyNewAyahs ?? dailyTarget.targetAyahCount ?? 5);

    if (nextEnabled && nextAyahs !== dailyTarget.targetAyahCount) {
      setGamification(g => ({ ...g, dailyGoalAyahs: nextAyahs }));
    }

    setDailyTarget(prev => {
      const resolvedEnabled = params.enabled ?? prev.khatamSync?.enabled ?? true;
      const resolvedAyahs = Math.max(1, params.dailyNewAyahs ?? prev.targetAyahCount ?? 5);
      const resolvedFreq = params.reviewFrequency ?? prev.khatamSync?.reviewFrequency ?? 'daily';
      const resolvedMinutes = Math.max(15, params.dailyMinutes ?? prev.khatamSync?.dailyMinutes ?? 30);

      if (!resolvedEnabled) {
        return {
          ...prev,
          khatamSync: {
            ...(prev.khatamSync || buildKhatamSyncSnapshot(userProgress, resolvedAyahs, resolvedFreq, resolvedMinutes, false)),
            enabled: false,
            reviewFrequency: resolvedFreq,
            dailyMinutes: resolvedMinutes
          }
        };
      }

      const nextPageCount = +(resolvedAyahs / 15).toFixed(1);
      const nextKhatamSync = buildKhatamSyncSnapshot(
        userProgress,
        resolvedAyahs,
        resolvedFreq,
        resolvedMinutes,
        true
      );
      const nextSubTargets = buildSyncedSubTargets({
        dailyNewAyahs: resolvedAyahs,
        reviewFrequency: resolvedFreq,
        dailyMinutes: resolvedMinutes,
        completedAyahCount: (prev.completedAyahKeys || []).length,
        existingSubTargets: prev.subTargets,
        targetSurahNumber: prev.targetSurahNumber,
        targetSurahName: prev.targetSurahName
      });

      return {
        ...prev,
        targetAyahCount: resolvedAyahs,
        targetPageCount: nextPageCount,
        khatamSync: nextKhatamSync,
        subTargets: nextSubTargets
      };
    });
  };

  // Toggle completion of an individual daily sub-target
  const toggleSubTargetComplete = (subTargetId: string) => {
    const existingTarget = (dailyTarget.subTargets || []).find(s => s.id === subTargetId);
    const willComplete = existingTarget ? !existingTarget.isCompleted : false;

    setDailyTarget(prev => {
      const currentSubs = prev.subTargets || buildSyncedSubTargets({
        dailyNewAyahs: prev.targetAyahCount || 5,
        reviewFrequency: prev.khatamSync?.reviewFrequency || 'daily',
        dailyMinutes: prev.khatamSync?.dailyMinutes || 30,
        completedAyahCount: (prev.completedAyahKeys || []).length,
        targetSurahNumber: prev.targetSurahNumber,
        targetSurahName: prev.targetSurahName
      });

      const updatedSubs = currentSubs.map(sub => {
        if (sub.id !== subTargetId) return sub;
        const nextCompleted = !sub.isCompleted;
        return {
          ...sub,
          isCompleted: nextCompleted,
          completedCount: nextCompleted ? sub.targetCount : 0
        };
      });

      return {
        ...prev,
        subTargets: updatedSubs
      };
    });

    if (willComplete && existingTarget) {
      addXP(20, `Sub-target selesai: ${existingTarget.title}`);
    }
  };

  // Increment/decrement progress of a daily sub-target
  const incrementSubTargetProgress = (subTargetId: string, delta: number) => {
    const existingTarget = (dailyTarget.subTargets || []).find(s => s.id === subTargetId);
    const nextSimulatedCount = existingTarget
      ? Math.max(0, Math.min(existingTarget.targetCount, existingTarget.completedCount + delta))
      : 0;
    const willJustComplete = existingTarget
      ? !existingTarget.isCompleted && nextSimulatedCount >= existingTarget.targetCount
      : false;

    setDailyTarget(prev => {
      const currentSubs = prev.subTargets || buildSyncedSubTargets({
        dailyNewAyahs: prev.targetAyahCount || 5,
        reviewFrequency: prev.khatamSync?.reviewFrequency || 'daily',
        dailyMinutes: prev.khatamSync?.dailyMinutes || 30,
        completedAyahCount: (prev.completedAyahKeys || []).length,
        targetSurahNumber: prev.targetSurahNumber,
        targetSurahName: prev.targetSurahName
      });

      const updatedSubs = currentSubs.map(sub => {
        if (sub.id !== subTargetId) return sub;
        const nextCount = Math.max(0, Math.min(sub.targetCount, sub.completedCount + delta));
        const nextDone = nextCount >= sub.targetCount;
        return {
          ...sub,
          completedCount: nextCount,
          isCompleted: nextDone
        };
      });

      return {
        ...prev,
        subTargets: updatedSubs
      };
    });

    if (willJustComplete && existingTarget) {
      addXP(20, `Sub-target selesai: ${existingTarget.title}`);
    }
  };

  // Reset today's target progress
  const resetDailyTargetProgress = () => {
    const today = new Date().toISOString().split('T')[0];
    setDailyTarget(prev => ({
      ...prev,
      completedAyahKeys: [],
      completedGoalDates: (prev.completedGoalDates || []).filter(d => d !== today),
      subTargets: buildSyncedSubTargets({
        dailyNewAyahs: prev.targetAyahCount || 5,
        reviewFrequency: prev.khatamSync?.reviewFrequency || 'daily',
        dailyMinutes: prev.khatamSync?.dailyMinutes || 30,
        completedAyahCount: 0,
        targetSurahNumber: prev.targetSurahNumber,
        targetSurahName: prev.targetSurahName,
        resetCompletion: true
      })
    }));
    setGamification(g => ({
      ...g,
      todayCompletedAyahs: 0
    }));
    setNotificationBanner('Progres target dan sub-target hari ini telah direset.');
  };

  // Simulate or manually adjust consecutive goal completion streak
  const simulateGoalStreak = (days: number) => {
    const targetDays = Math.max(0, days);
    const newDates = getRecentConsecutiveDates(targetDays);
    setDailyTarget(prev => ({
      ...prev,
      completedGoalDates: newDates,
      goalStreak: targetDays
    }));
    setGamification(g => ({
      ...g,
      streakDays: targetDays
    }));
    if (targetDays > 7) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
      setNotificationBanner(`🏆 Streak melampaui 7 hari (${targetDays} hari berturut-turut). Trofi Istiqomah Emas Terbuka!`);
    } else {
      setNotificationBanner(`Streak target diatur menjadi ${targetDays} hari berturut-turut.`);
    }
  };

  // Update Ayah memorization status
  const updateAyahStatus = (surah: number, ayah: number, status: MemorizationStatus, tajweedScore?: number) => {
    const key = `${surah}_${ayah}`;
    setUserProgress(prev => {
      const current = prev[key] || {
        surahNumber: surah,
        ayahNumber: ayah,
        status: 'unlearned',
        lastReviewedAt: new Date().toISOString().split('T')[0],
        reviewCount: 0,
        nextSpacedReview: new Date().toISOString().split('T')[0]
      };

      const updatedReviewCount = status === 'mutqin' ? current.reviewCount + 1 : current.reviewCount;
      const today = new Date();
      // Calculate next spaced review according to Ebbinghaus protocol
      const intervals = [1, 3, 7, 14, 30];
      const daysToAdd = intervals[Math.min(updatedReviewCount, intervals.length - 1)];
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + daysToAdd);

      return {
        ...prev,
        [key]: {
          ...current,
          status,
          lastReviewedAt: today.toISOString().split('T')[0],
          reviewCount: updatedReviewCount,
          nextSpacedReview: nextDate.toISOString().split('T')[0],
          tajweedScore: tajweedScore !== undefined ? tajweedScore : current.tajweedScore
        }
      };
    });

    // Register into daily target progress if not 'unlearned'
    if (status !== 'unlearned') {
      setDailyTarget(prev => {
        const today = new Date().toISOString().split('T')[0];
        const isNewDay = prev.lastTargetDate !== today;
        const currentKeys = isNewDay ? [] : prev.completedAyahKeys;
        const currentGoalDates = prev.completedGoalDates || [];

        // Check if surah matches when in surah target mode
        const matchesSurah = prev.targetType !== 'surah' || (prev.targetSurahNumber === undefined || prev.targetSurahNumber === surah);

        // Check if status matches dailyGoalMode
        const matchesMode = prev.dailyGoalMode === 'all' || 
          (prev.dailyGoalMode === 'mutqin' && status === 'mutqin') ||
          (prev.dailyGoalMode === 'memorizing' && (status === 'memorizing' || status === 'mutqin'));

        if (matchesSurah && matchesMode && !currentKeys.includes(key)) {
          const updatedKeys = [...currentKeys, key];
          const targetCount = prev.targetAyahCount;
          let updatedGoalDates = currentGoalDates;

          setGamification(g => ({
            ...g,
            todayCompletedAyahs: updatedKeys.length
          }));

          // Trigger target completed celebration if just reached
          if (updatedKeys.length >= targetCount) {
            if (!updatedGoalDates.includes(today)) {
              updatedGoalDates = [...updatedGoalDates, today];
            }
            confetti({
              particleCount: 100,
              spread: 80,
              origin: { y: 0.55 }
            });
            addXP(60, `Target Harian ${targetCount} Ayat Tercapai!`);
            if (!isFocusMode) {
              setNotificationBanner(`🎉 Alhamdulillah! Target harian ${targetCount} ayat hari ini tercapai dengan istiqomah! (+60 XP Bonus)`);
            }
          }

          const syncFreq = prev.khatamSync?.reviewFrequency || 'daily';
          const syncMins = prev.khatamSync?.dailyMinutes || 30;
          const nextSubs = buildSyncedSubTargets({
            dailyNewAyahs: prev.targetAyahCount || 5,
            reviewFrequency: syncFreq,
            dailyMinutes: syncMins,
            completedAyahCount: updatedKeys.length,
            existingSubTargets: prev.subTargets,
            targetSurahNumber: prev.targetSurahNumber,
            targetSurahName: prev.targetSurahName
          });

          return {
            ...prev,
            lastTargetDate: today,
            completedAyahKeys: updatedKeys,
            completedGoalDates: updatedGoalDates,
            subTargets: nextSubs
          };
        }
        return isNewDay
          ? {
              ...prev,
              lastTargetDate: today,
              completedAyahKeys: [],
              subTargets: buildSyncedSubTargets({
                dailyNewAyahs: prev.targetAyahCount || 5,
                reviewFrequency: prev.khatamSync?.reviewFrequency || 'daily',
                dailyMinutes: prev.khatamSync?.dailyMinutes || 30,
                completedAyahCount: 0,
                targetSurahNumber: prev.targetSurahNumber,
                targetSurahName: prev.targetSurahName,
                resetCompletion: true
              })
            }
          : prev;
      });
    }

    // Reward XP
    if (status === 'mutqin') {
      addXP(50, `Ayat ${ayah} ditandai Mutqin`);
    } else if (status === 'memorizing') {
      addXP(20, `Memulai hafalan Ayat ${ayah}`);
    } else if (status === 'reviewing') {
      addXP(30, `Muraja'ah Ayat ${ayah}`);
    }
  };

  const getAyahStatus = (surah: number, ayah: number): MemorizationStatus => {
    const key = `${surah}_${ayah}`;
    return userProgress[key]?.status || 'unlearned';
  };

  // Cloud sync trigger
  const triggerManualSync = async () => {
    setCloudSyncStatus('syncing');
    await new Promise(res => setTimeout(res, 1200));
    setCloudSyncStatus('synced');
    setLastSyncedTime(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
    setNotificationBanner('Sinkronisasi cloud berhasil: Semua progres tersimpan aman.');
  };

  const updateReminders = (newReminders: DailyReminderConfig[]) => {
    setReminders(newReminders);
  };

  const updateStudentNote = (studentId: string, note: string, newStatus?: StudentProgress['status']) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          teacherNotes: note,
          status: newStatus || s.status
        };
      }
      return s;
    }));
    setNotificationBanner('Catatan pembimbing & evaluasi santri berhasil diperbarui.');
  };

  const addForumPost = (title: string, content: string, surahTag: string) => {
    const newPost: ForumPost = {
      id: 'fp-' + Date.now(),
      author: 'Anda (Santri)',
      authorAvatar: 'ME',
      role: 'Santri',
      surahTag,
      title,
      content,
      createdAt: 'Baru saja',
      likes: 1,
      isLiked: true,
      replies: []
    };
    setForumPosts(prev => [newPost, ...prev]);
    addXP(25, 'Berbagi di Forum Komunitas');
    setNotificationBanner('Diskusi baru berhasil diterbitkan di komunitas.');
  };

  const likeForumPost = (postId: string) => {
    setForumPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const isLiked = !p.isLiked;
        return {
          ...p,
          isLiked,
          likes: isLiked ? p.likes + 1 : Math.max(0, p.likes - 1)
        };
      }
      return p;
    }));
  };

  const addForumReply = (postId: string, content: string) => {
    setForumPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          replies: [
            ...p.replies,
            {
              id: 'rep-' + Date.now(),
              author: 'Anda (Santri)',
              role: 'Santri',
              content,
              createdAt: 'Baru saja'
            }
          ]
        };
      }
      return p;
    }));
    addXP(15, 'Menjawab diskusi santri');
  };

  const dismissNotificationBanner = () => {
    setNotificationBanner(null);
  };

  const saveUserReflection = (reflectionData: Omit<UserPersonalReflection, 'id' | 'createdAt'>) => {
    const newReflection: UserPersonalReflection = {
      ...reflectionData,
      id: 'ref-' + Date.now(),
      createdAt: new Date().toISOString().split('T')[0]
    };
    setSavedReflections(prev => [newReflection, ...prev]);
    addXP(40, 'Mencatat Jurnal Refleksi Think Quran');
    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.7 }
    });
    if (!isFocusMode) {
      setNotificationBanner('Refleksi hati Anda telah tersimpan dengan aman ke Jurnal Pribadi.');
    }
  };

  const updateUserReflection = (id: string, updatedData: Partial<UserPersonalReflection>) => {
    setSavedReflections(prev => prev.map(r => r.id === id ? { ...r, ...updatedData } : r));
    if (!isFocusMode) {
      setNotificationBanner('Catatan tadabbur berhasil diperbarui.');
    }
  };

  const deleteUserReflection = (id: string) => {
    setSavedReflections(prev => prev.filter(r => r.id !== id));
    if (!isFocusMode) {
      setNotificationBanner('Catatan refleksi dihapus.');
    }
  };

  const toggleFavoriteReflection = (id: string) => {
    setSavedReflections(prev => prev.map(r => r.id === id ? { ...r, isFavorite: !r.isFavorite } : r));
  };

  const openReflectionForAyah = (surahNumber: number, ayahNumber: number) => {
    setActiveReflectionAyah({ surahNumber, ayahNumber });
    setSelectedSurah(surahNumber);
    setSelectedAyah(ayahNumber);
    setActiveTab('thinkquran');
    if (isFocusMode) setIsFocusMode(false);
  };

  const saveMemorizationJournal = (journalData: Omit<MemorizationVoiceJournal, 'id' | 'createdAt'>) => {
    const newJournal: MemorizationVoiceJournal = {
      ...journalData,
      id: 'vj-' + Date.now(),
      createdAt: new Date().toISOString().split('T')[0]
    };
    setMemorizationJournals(prev => [newJournal, ...prev]);
    addXP(35, 'Merekam Jurnal Suara Progres Hafalan');
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 }
    });
    if (!isFocusMode) {
      setNotificationBanner('🎙️ Catatan suara progres hafalan Anda berhasil disimpan (+35 XP).');
    }
  };

  const updateMemorizationJournal = (id: string, updatedData: Partial<MemorizationVoiceJournal>) => {
    setMemorizationJournals(prev => prev.map(j => j.id === id ? { ...j, ...updatedData, updatedAt: new Date().toISOString().split('T')[0] } : j));
    if (!isFocusMode) {
      setNotificationBanner('Catatan suara progres hafalan diperbarui.');
    }
  };

  const deleteMemorizationJournal = (id: string) => {
    setMemorizationJournals(prev => prev.filter(j => j.id !== id));
    if (!isFocusMode) {
      setNotificationBanner('Catatan suara progres dihapus.');
    }
  };

  return (
    <AppContext.Provider value={{
      activeTab,
      setActiveTab,
      selectedSurah,
      setSelectedSurah,
      selectedAyah,
      setSelectedAyah,
      userProgress,
      updateAyahStatus,
      getAyahStatus,
      dailyTarget,
      updateDailyTarget,
      resetDailyTargetProgress,
      toggleSubTargetComplete,
      incrementSubTargetProgress,
      syncKhatamPlannerToTarget,
      gamification,
      addXP,
      theme,
      setTheme,
      language,
      setLanguage,
      fontSize,
      setFontSize,
      highContrast,
      setHighContrast,
      isOffline,
      cloudSyncStatus,
      lastSyncedTime,
      syncToken,
      triggerManualSync,
      reminders,
      updateReminders,
      students,
      updateStudentNote,
      forumPosts,
      addForumPost,
      likeForumPost,
      addForumReply,
      notificationBanner,
      dismissNotificationBanner,
      showExportModal,
      setShowExportModal,
      showSyncModal,
      setShowSyncModal,
      showReminderModal,
      setShowReminderModal,
      isFocusMode,
      setIsFocusMode,
      checkInDailyStreak,
      savedReflections,
      saveUserReflection,
      updateUserReflection,
      deleteUserReflection,
      toggleFavoriteReflection,
      activeReflectionAyah,
      setActiveReflectionAyah,
      openReflectionForAyah,
      simulateGoalStreak,
      memorizationJournals,
      saveMemorizationJournal,
      updateMemorizationJournal,
      deleteMemorizationJournal
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
