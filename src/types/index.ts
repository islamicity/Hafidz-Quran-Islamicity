/**
 * Types and interfaces for Hafidz Quran Islamicity
 */

export type MemorizationStatus = 'unlearned' | 'memorizing' | 'reviewing' | 'mutqin';

export interface Ayah {
  numberInSurah: number;
  juz: number;
  textArabic: string;
  transliteration: string;
  translationId: string;
  translationEn: string;
  audioUrl?: string;
  tajweedRule?: string;
  memoryHint?: string;
}

export interface Surah {
  number: number;
  nameArabic: string;
  nameLatin: string;
  englishNameTranslation: string;
  indonesianNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
  juzStart: number;
  juzEnd: number;
  ayahs?: Ayah[];
}

export interface UserAyahProgress {
  surahNumber: number;
  ayahNumber: number;
  status: MemorizationStatus;
  lastReviewedAt: string;
  reviewCount: number;
  nextSpacedReview: string;
  tajweedScore?: number;
  notes?: string;
}

export interface LocusPoint {
  id: string;
  locusNumber: number;
  title: string;
  description: string;
  ayahTarget: number;
  visualAnchor: string;
  mnemonicStory: string;
  coordinates?: { x: number; y: number };
}

export interface MemoryPalaceRoom {
  id: string;
  surahNumber: number;
  surahName: string;
  roomName: string;
  theme: string;
  description: string;
  loci: LocusPoint[];
}

export interface WordPronunciationGuide {
  wordArabic: string;
  transliteration: string;
  translation: string;
  makhraj: string;
  tajweedRule: string;
  commonMistakes: string;
  pronunciationTip: string;
}

export interface TajweedAnalysisResult {
  score: number;
  accuracy: number;
  fluency: number;
  makhrajScore: number;
  feedback: string;
  detectedRules: {
    rule: string;
    status: 'good' | 'needs_improvement' | 'warning';
    detail: string;
  }[];
  recommendation: string;
  timestamp: string;
}

export interface StudentProgress {
  id: string;
  name: string;
  avatar: string;
  level: string;
  dailyTargetAyah: number;
  memorizedAyahs: number;
  totalAyahsTarget: number;
  lastSetoranDate: string;
  lastSetoranSurah: string;
  lastSetoranAyahRange: string;
  tajweedScore: number;
  status: 'active' | 'review_needed' | 'completed';
  teacherNotes: string;
}

export interface ForumPost {
  id: string;
  author: string;
  authorAvatar: string;
  role: 'Santri' | 'Ustadz' | 'Alumni' | 'Wali Murid';
  surahTag: string;
  title: string;
  content: string;
  createdAt: string;
  likes: number;
  isLiked?: boolean;
  replies: {
    id: string;
    author: string;
    role: string;
    content: string;
    createdAt: string;
  }[];
}

export interface DailyReminderConfig {
  enabled: boolean;
  timeSlot: string; // e.g. "05:15"
  name: string;
  frequency: 'daily' | 'workdays' | 'custom';
  soundEnabled: boolean;
  reminderType: 'subuh' | 'qailulah' | 'maghrib' | 'isya' | 'custom';
  message: string;
}

export interface GamificationState {
  xp: number;
  level: number;
  levelTitle: string;
  streakDays: number;
  lastActiveDate: string;
  dailyGoalAyahs: number;
  todayCompletedAyahs: number;
  badges: {
    id: string;
    title: string;
    description: string;
    unlocked: boolean;
    unlockedAt?: string;
    icon: string;
  }[];
}

export interface QuranReflectionItem {
  id: string;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  ayahArabic: string;
  transliteration: string;
  translation: string;
  theme: 'Ketenangan & Kecemasan' | 'Tujuan Hidup & Karir' | 'Keluarga & Relasi' | 'Kesulitan & Ujian' | 'Syukur & Berkah' | 'Dosa & Harapan';
  divineMessage: string;
  dailyLifeContext: string;
  soulReflectionPrompt: string;
  actionableStep: string;
  heartfeltPrayer: string;
  tags: string[];
}

export interface UserPersonalReflection {
  id: string;
  ayahRef: string;
  surahNumber: number;
  ayahNumber: number;
  userLifeSituation: string;
  reflectionNote: string;
  actionCommitment: string;
  createdAt: string;
  moodTag?: 'tenang' | 'tersentuh' | 'bersemangat' | 'insyaf' | 'bersyukur';
  isFavorite?: boolean;
}

export type DailyTargetType = 'ayah_count' | 'page' | 'surah';
export type DailyTargetUnit = 'ayat' | 'page';
export type DailySubTargetType = 'ziyadah' | 'murajaah_sabak' | 'murajaah_manzil' | 'tasmik_audit';
export type DailySubTargetUnit = 'ayat' | 'halaman' | 'menit';

export interface DailySubTargetItem {
  id: string;
  type: DailySubTargetType;
  title: string;
  description: string;
  targetCount: number;
  unit: DailySubTargetUnit;
  completedCount: number;
  isCompleted: boolean;
  timeSlot: string;
  durationMinutes: number;
  linkedSurahNumber?: number;
  linkedSurahName?: string;
}

export interface KhatamPlannerSyncConfig {
  enabled: boolean;
  reviewFrequency: ReviewFrequencyLevel;
  dailyMinutes: number;
  estimatedKhatamDate?: string;
  estimatedDaysRemaining?: number;
  estimatedMonthsRemaining?: number;
  retentionHealthScore?: number;
  ziyadahTimePct?: number;
  murajaahTimePct?: number;
  lastSyncedAt?: string;
}

export interface DailyMemorizationTarget {
  targetType: DailyTargetType;
  targetUnit: DailyTargetUnit;
  targetAyahCount: number;
  targetPageCount?: number;
  targetSurahNumber?: number;
  targetSurahName?: string;
  targetSurahAyahRange?: { from: number; to: number };
  dailyGoalMode: 'all' | 'memorizing' | 'mutqin';
  lastTargetDate: string; // YYYY-MM-DD
  completedAyahKeys: string[]; // format "surah_ayah", e.g. ["67_1", "67_2"]
  completedGoalDates?: string[]; // Array of YYYY-MM-DD when daily target was 100% completed
  goalStreak?: number; // Current calculated consecutive days completing the daily goal
  subTargets?: DailySubTargetItem[];
  khatamSync?: KhatamPlannerSyncConfig;
}

export type AppLanguage = 'id' | 'en' | 'ar';
export type AppTheme = 'light' | 'dark' | 'system';

export type MemorizationMood = 'lancar' | 'berjuang' | 'khusyuk' | 'syukur' | 'evaluasi';

export interface MemorizationVoiceJournal {
  id: string;
  date: string; // YYYY-MM-DD
  surahNumber: number;
  surahName: string;
  ayahNumber?: number;
  targetProgressSummary: string;
  streakDays: number;
  transcript: string;
  mood: MemorizationMood;
  tags: string[];
  createdAt: string;
  updatedAt?: string;
}

export type QuranReciterId = 
  | 'alafasy'
  | 'husary'
  | 'husary_muallim'
  | 'sudais'
  | 'ghamadi'
  | 'abdulbasit'
  | 'hudhaify'
  | 'minshawi'
  | 'juhany'
  | 'dosari';

export interface QuranReciter {
  id: QuranReciterId;
  name: string;
  arabicName: string;
  style: string;
  bitrate: string;
  description: string;
  tag: string;
  avatarColor: string;
}

export type AudioPlaybackMode = 'repeat_ayah' | 'repeat_range' | 'continuous_surah' | 'full_surah_stream';

export interface AudioRepeatConfig {
  reciterId: QuranReciterId;
  mode: AudioPlaybackMode;
  repeatLimit: number | 'infinite';
  echoPauseDuration: number; // in seconds (0 = none, -1 = auto match ayah duration)
  rangeStartAyah: number;
  rangeEndAyah: number;
  playbackRate: number;
  autoAdvance: boolean;
  autoScrollToAyah: boolean;
}

export type ReviewFrequencyLevel = 'daily' | 'frequent' | 'weekly' | 'occasional';

export interface KhatamMilestone {
  id: string;
  title: string;
  targetJuz: number;
  targetAyahs: number;
  targetPages: number;
  estimatedDate: string;
  daysFromNow: number;
  status: 'completed' | 'in_progress' | 'upcoming';
  rewardTitle: string;
}

export interface KhatamScheduleSlot {
  timeSlot: string; // e.g. "Ba'da Subuh (05:00 - 05:30)"
  focusType: 'ziyadah' | 'murajaah_sabak' | 'murajaah_manzil' | 'tasmik';
  title: string;
  description: string;
  durationMinutes: number;
}

export interface KhatamPlanEstimate {
  calculatedAt: string;
  currentMutqinAyahs: number;
  currentMemorizingAyahs: number;
  totalQuranAyahs: number;
  currentProgressPct: number;
  currentJuzEquivalent: number;
  
  // User simulated pace
  dailyNewAyahs: number;
  reviewFrequency: ReviewFrequencyLevel;
  dailyMinutes: number;

  // Completion Estimates
  realisticDate: string;
  optimisticDate: string;
  conservativeDate: string;
  daysRemaining: number;
  monthsRemaining: number;
  yearsRemaining: number;
  hijriEstimatedYear: string;

  // Scientific & Islamic Tahfidz Metrics
  retentionHealthScore: number; // 0 - 100%
  ziyadahTimePct: number; // e.g. 30%
  murajaahTimePct: number; // e.g. 70%
  compoundingReviewLoadPerMonth: string; // analysis of how review burden grows
  
  // Milestones & Roadmap
  milestones: KhatamMilestone[];

  // AI Strategic Advisor
  aiAdvice: {
    overviewTitle: string;
    methodName: string; // e.g. "Metode Sabak, Para-Sabak & Manzil (Klasik Pesantren)"
    strategySummary: string;
    forgettingCurveWarning: string;
    recommendedSchedule: KhatamScheduleSlot[];
    motivationalHadith: string;
    personalEncouragement: string;
  };
}

export type SakoshaDeliverableTab = 'blueprint' | 'map' | 'overview' | 'proposal' | 'institutional' | 'infographic';

export type BlueprintFlowLayer = 'all' | 'quality' | 'collaboration' | 'resources';

export type BlueprintNodeId =
  | 'kota-hub'
  | 'mitra-ekonomi'
  | 'kecamatan-a'
  | 'koridor-lintas'
  | 'kecamatan-b'
  | 'kelurahan-1'
  | 'kelurahan-2'
  | 'kelurahan-3';

export type QualityTierId = 'hafidz' | 'halaqah' | 'simpul';

export interface SakoshaSimpul {
  id: string;
  kecamatan: string;
  kelurahanDesa: string;
  rumahTahfidzMasjid: string;
  activeHafidz: number;
  santriBinaan: number;
  mitraFilantropi: string;
  status: 'aktif' | 'perintisan' | 'pemetaan';
  coordinates?: { x: number; y: number };
}

export type PwaSubTab = 'overview' | 'pledges' | 'distribution' | 'governance';

export type WaqafCategory =
  | 'mushaf_tikrar'
  | 'mushaf_terjemah'
  | 'wakaf_produktif'
  | 'sarana_halaqah';

export type WaqafPledgeStatus = 'tercatat' | 'terverifikasi' | 'tersalurkan';

export interface WaqafPledge {
  id: string;
  donorName: string;
  behalfOf?: string;
  category: WaqafCategory;
  mushafCount: number;
  amountIdr: number;
  targetNode: string;
  doaNote?: string;
  status: WaqafPledgeStatus;
  createdAt: string;
}

export type WaqafDistributionStatus = 'menunggu' | 'pengiriman' | 'diterima';

export interface WaqafDistributionNode {
  id: string;
  masjidOrTahfidz: string;
  kecamatanKota: string;
  mushafType: string;
  requestedCount: number;
  deliveredCount: number;
  picName: string;
  status: WaqafDistributionStatus;
  updatedAt: string;
}

