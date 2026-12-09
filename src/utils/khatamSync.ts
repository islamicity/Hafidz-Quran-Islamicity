import {
  DailySubTargetItem,
  KhatamMilestone,
  KhatamPlanEstimate,
  KhatamPlannerSyncConfig,
  ReviewFrequencyLevel,
  UserAyahProgress,
} from '../types';

export const TOTAL_QURAN_AYAHS = 6236;

export interface DeterministicKhatamMetrics {
  currentMutqinAyahs: number;
  currentMemorizingAyahs: number;
  currentProgressPct: number;
  currentJuzEquivalent: number;
  retentionFactor: number;
  retentionHealthScore: number;
  ziyadahTimePct: number;
  murajaahTimePct: number;
  daysRealistic: number;
  daysOptimistic: number;
  daysConservative: number;
  monthsRemaining: number;
  yearsRemaining: number;
  hijriEstimatedYear: string;
  realisticDate: string;
  optimisticDate: string;
  conservativeDate: string;
  milestones: KhatamMilestone[];
  compoundingReviewLoadPerMonth: string;
}

export function formatIndonesianDateShort(date: Date): string {
  const months = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

export function getReviewFrequencyLabel(freq: ReviewFrequencyLevel): string {
  switch (freq) {
    case 'daily':
      return 'Harian';
    case 'frequent':
      return '4–5x/Minggu';
    case 'weekly':
      return '1–2x/Minggu';
    case 'occasional':
      return 'Sesekali';
    default:
      return 'Harian';
  }
}

export function getRetentionParams(reviewFrequency: ReviewFrequencyLevel): {
  retentionFactor: number;
  retentionScore: number;
  ziyadahPct: number;
  murajaahPct: number;
} {
  if (reviewFrequency === 'frequent') {
    return { retentionFactor: 0.82, retentionScore: 82, ziyadahPct: 40, murajaahPct: 60 };
  }
  if (reviewFrequency === 'weekly') {
    return { retentionFactor: 0.65, retentionScore: 65, ziyadahPct: 50, murajaahPct: 50 };
  }
  if (reviewFrequency === 'occasional') {
    return { retentionFactor: 0.48, retentionScore: 48, ziyadahPct: 60, murajaahPct: 40 };
  }
  return { retentionFactor: 0.94, retentionScore: 95, ziyadahPct: 30, murajaahPct: 70 };
}

export function computeKhatamProgressCounts(userProgress: Record<string, UserAyahProgress>): {
  mutqin: number;
  memorizing: number;
  reviewing: number;
} {
  let mutqinCount = 0;
  let memorizingCount = 0;
  let reviewingCount = 0;

  Object.values(userProgress).forEach((p) => {
    if (p.status === 'mutqin') mutqinCount++;
    else if (p.status === 'memorizing') memorizingCount++;
    else if (p.status === 'reviewing') reviewingCount++;
  });

  return {
    mutqin: Math.max(mutqinCount, 35),
    memorizing: Math.max(memorizingCount, 15),
    reviewing: reviewingCount,
  };
}

export function computeDeterministicKhatamMetrics(
  userProgress: Record<string, UserAyahProgress>,
  dailyNewAyahs: number,
  reviewFrequency: ReviewFrequencyLevel,
  dailyMinutes: number
): DeterministicKhatamMetrics {
  const counts = computeKhatamProgressCounts(userProgress);
  const currentMutqinAyahs = counts.mutqin;
  const currentMemorizingAyahs = counts.memorizing;
  const safeDailyNew = Math.max(1, dailyNewAyahs);
  const remainingAyahs = Math.max(0, TOTAL_QURAN_AYAHS - currentMutqinAyahs);

  const currentProgressPct = Math.min(
    100,
    Math.round((currentMutqinAyahs / TOTAL_QURAN_AYAHS) * 1000) / 10
  );
  const currentJuzEquivalent = Math.round((currentMutqinAyahs / (TOTAL_QURAN_AYAHS / 30)) * 10) / 10;

  const { retentionFactor, retentionScore, ziyadahPct, murajaahPct } =
    getRetentionParams(reviewFrequency);

  const effectiveDailyVelocity = safeDailyNew * retentionFactor;
  const daysRealistic = Math.max(14, Math.ceil(remainingAyahs / effectiveDailyVelocity));
  const daysOptimistic = Math.max(10, Math.ceil(remainingAyahs / safeDailyNew));
  const daysConservative = Math.max(20, Math.ceil(daysRealistic * 1.32));

  const now = new Date();
  const realisticDateObj = new Date(now.getTime() + daysRealistic * 86400000);
  const optimisticDateObj = new Date(now.getTime() + daysOptimistic * 86400000);
  const conservativeDateObj = new Date(now.getTime() + daysConservative * 86400000);

  const monthsRemaining = Math.round((daysRealistic / 30.4) * 10) / 10;
  const yearsRemaining = Math.round((daysRealistic / 365) * 10) / 10;
  const hijriYear = 1448 + Math.floor(yearsRemaining);

  const milestoneDefinitions = [
    { targetJuz: 30, targetAyahs: 564, targetPages: 23, title: "Juz 30 (Juz 'Amma)", rewardTitle: "Mahkota Juz 'Amma" },
    { targetJuz: 29, targetAyahs: 995, targetPages: 43, title: 'Juz 29 & 30 (2 Juz)', rewardTitle: 'Pondasi Awal Mutqin' },
    { targetJuz: 25, targetAyahs: 1559, targetPages: 100, title: "Khatam 1/4 Al-Qur'an (5-7.5 Juz)", rewardTitle: "Bintang Seperempat Qur'an" },
    { targetJuz: 15, targetAyahs: 3118, targetPages: 302, title: 'Nisfu Khatam (Separuh 15 Juz)', rewardTitle: 'Pedang Cahaya Nisfu Khatam' },
    { targetJuz: 7, targetAyahs: 4677, targetPages: 450, title: "Khatam 3/4 Al-Qur'an (22.5 Juz)", rewardTitle: "Benteng Tiga Perempat Qur'an" },
    { targetJuz: 1, targetAyahs: 6236, targetPages: 604, title: 'Khatam Kubra 30 Juz Lengkap', rewardTitle: 'Jubah Kemuliaan & Mahkota Surga' },
  ];

  const milestones: KhatamMilestone[] = milestoneDefinitions.map((m, idx) => {
    const isCompleted = currentMutqinAyahs >= m.targetAyahs;
    const isNext =
      !isCompleted && (idx === 0 || currentMutqinAyahs >= milestoneDefinitions[idx - 1].targetAyahs);

    const neededAyahs = Math.max(0, m.targetAyahs - currentMutqinAyahs);
    const milestoneDays = isCompleted ? 0 : Math.ceil(neededAyahs / effectiveDailyVelocity);
    const milestoneDateObj = new Date(now.getTime() + milestoneDays * 86400000);

    return {
      id: `milestone-${m.targetJuz}`,
      title: m.title,
      targetJuz: m.targetJuz,
      targetAyahs: m.targetAyahs,
      targetPages: m.targetPages,
      estimatedDate: isCompleted ? 'Telah Tercapai ✓' : formatIndonesianDateShort(milestoneDateObj),
      daysFromNow: milestoneDays,
      status: isCompleted ? 'completed' : isNext ? 'in_progress' : 'upcoming',
      rewardTitle: m.rewardTitle,
    };
  });

  const compoundingReviewLoadPerMonth = `Ketika mencapai ${Math.min(
    30,
    Math.round(currentJuzEquivalent + 5)
  )} Juz, Anda membutuhkan minimal ${Math.min(
    60,
    Math.round(dailyMinutes * (murajaahPct / 100))
  )} menit muraja'ah per hari agar ayat yang lama tetap mutqin.`;

  return {
    currentMutqinAyahs,
    currentMemorizingAyahs,
    currentProgressPct,
    currentJuzEquivalent,
    retentionFactor,
    retentionHealthScore: retentionScore,
    ziyadahTimePct: ziyadahPct,
    murajaahTimePct: murajaahPct,
    daysRealistic,
    daysOptimistic,
    daysConservative,
    monthsRemaining,
    yearsRemaining,
    hijriEstimatedYear: `${hijriYear} H`,
    realisticDate: formatIndonesianDateShort(realisticDateObj),
    optimisticDate: formatIndonesianDateShort(optimisticDateObj),
    conservativeDate: formatIndonesianDateShort(conservativeDateObj),
    milestones,
    compoundingReviewLoadPerMonth,
  };
}

export function buildSyncedSubTargets(params: {
  dailyNewAyahs: number;
  reviewFrequency: ReviewFrequencyLevel;
  dailyMinutes: number;
  completedAyahCount: number;
  existingSubTargets?: DailySubTargetItem[];
  targetSurahNumber?: number;
  targetSurahName?: string;
  resetCompletion?: boolean;
}): DailySubTargetItem[] {
  const {
    dailyNewAyahs,
    reviewFrequency,
    dailyMinutes,
    completedAyahCount,
    existingSubTargets = [],
    targetSurahNumber,
    targetSurahName,
    resetCompletion = false,
  } = params;

  const safeNew = Math.max(1, dailyNewAyahs);
  const safeMinutes = Math.max(15, dailyMinutes);
  const { retentionScore, ziyadahPct, murajaahPct } = getRetentionParams(reviewFrequency);

  const existingById = new Map<string, DailySubTargetItem>();
  existingSubTargets.forEach((item) => existingById.set(item.id, item));

  const ziyadahMinutes = Math.max(5, Math.round(safeMinutes * (ziyadahPct / 100)));
  const sabakMinutes = Math.max(5, Math.round(safeMinutes * 0.25));
  const tasmikMinutes = Math.max(5, Math.round(safeMinutes * 0.15));
  const manzilMinutes = Math.max(
    5,
    safeMinutes - ziyadahMinutes - sabakMinutes - tasmikMinutes
  );

  // Sabak target: 2x daily new ayahs (minimum 4 ayahs), scales slightly with review discipline
  const sabakTargetAyahs = Math.max(
    4,
    Math.round(safeNew * (reviewFrequency === 'daily' ? 2 : 1.5))
  );

  // Manzil target: halaman equivalent of manzil review time (~4 min per page review)
  const manzilTargetPages = Math.max(
    1,
    Math.round((safeMinutes * (murajaahPct / 100) * 0.55) / 4)
  );

  const prevSabak = existingById.get('sub-sabak');
  const prevManzil = existingById.get('sub-manzil');
  const prevTasmik = existingById.get('sub-tasmik');

  const resolveState = (
    prev: DailySubTargetItem | undefined,
    newTarget: number
  ): { completedCount: number; isCompleted: boolean } => {
    if (resetCompletion || !prev) {
      return { completedCount: 0, isCompleted: false };
    }
    const clamped = Math.min(newTarget, Math.max(0, prev.completedCount));
    const wasDone = prev.isCompleted && prev.completedCount >= prev.targetCount;
    const isCompleted = wasDone ? true : clamped >= newTarget;
    return {
      completedCount: isCompleted && clamped < newTarget ? newTarget : clamped,
      isCompleted,
    };
  };

  const ziyadahCompleted = resetCompletion ? 0 : Math.min(safeNew, Math.max(0, completedAyahCount));
  const sabakState = resolveState(prevSabak, sabakTargetAyahs);
  const manzilState = resolveState(prevManzil, manzilTargetPages);
  const tasmikState = resolveState(prevTasmik, tasmikMinutes);

  const surahLabel = targetSurahName ? ` (${targetSurahName})` : '';

  return [
    {
      id: 'sub-ziyadah',
      type: 'ziyadah',
      title: 'Ziyadah Hafalan Baru',
      description: `Setor ${safeNew} ayat baru${surahLabel} dengan metode Kota Memori & repetisi murottal`,
      targetCount: safeNew,
      unit: 'ayat',
      completedCount: ziyadahCompleted,
      isCompleted: ziyadahCompleted >= safeNew,
      timeSlot: "Ba'da Subuh",
      durationMinutes: ziyadahMinutes,
      linkedSurahNumber: targetSurahNumber,
      linkedSurahName: targetSurahName,
    },
    {
      id: 'sub-sabak',
      type: 'murajaah_sabak',
      title: "Muraja'ah Sabak (Hafalan Baru)",
      description: `Ulangi ${sabakTargetAyahs} ayat dari setoran 1–3 hari terakhir tanpa melihat mushaf`,
      targetCount: sabakTargetAyahs,
      unit: 'ayat',
      completedCount: sabakState.completedCount,
      isCompleted: sabakState.isCompleted,
      timeSlot: "Ba'da Ashar",
      durationMinutes: sabakMinutes,
    },
    {
      id: 'sub-manzil',
      type: 'murajaah_manzil',
      title: "Muraja'ah Manzil (Hafalan Lama)",
      description: `Jaga hafalan lama ${manzilTargetPages} halaman agar retensi bertahan di ${retentionScore}%`,
      targetCount: manzilTargetPages,
      unit: 'halaman',
      completedCount: manzilState.completedCount,
      isCompleted: manzilState.isCompleted,
      timeSlot: "Ba'da Maghrib",
      durationMinutes: manzilMinutes,
    },
    {
      id: 'sub-tasmik',
      type: 'tasmik_audit',
      title: 'Tasmik & Evaluasi Tajwid',
      description: `Uji sambung ayat atau rekam setoran lisan selama ${tasmikMinutes} menit`,
      targetCount: tasmikMinutes,
      unit: 'menit',
      completedCount: tasmikState.completedCount,
      isCompleted: tasmikState.isCompleted,
      timeSlot: 'Malam / Isya',
      durationMinutes: tasmikMinutes,
    },
  ];
}

export function buildKhatamSyncSnapshot(
  userProgress: Record<string, UserAyahProgress>,
  dailyNewAyahs: number,
  reviewFrequency: ReviewFrequencyLevel,
  dailyMinutes: number,
  enabled: boolean = true
): KhatamPlannerSyncConfig {
  const metrics = computeDeterministicKhatamMetrics(
    userProgress,
    dailyNewAyahs,
    reviewFrequency,
    dailyMinutes
  );

  return {
    enabled,
    reviewFrequency,
    dailyMinutes,
    estimatedKhatamDate: metrics.realisticDate,
    estimatedDaysRemaining: metrics.daysRealistic,
    estimatedMonthsRemaining: metrics.monthsRemaining,
    retentionHealthScore: metrics.retentionHealthScore,
    ziyadahTimePct: metrics.ziyadahTimePct,
    murajaahTimePct: metrics.murajaahTimePct,
    lastSyncedAt: new Date().toISOString(),
  };
}

export function patchPlanEstimateWithMetrics(
  prev: KhatamPlanEstimate,
  metrics: DeterministicKhatamMetrics,
  dailyNewAyahs: number,
  reviewFrequency: ReviewFrequencyLevel,
  dailyMinutes: number
): KhatamPlanEstimate {
  const safeDailyNew = Math.max(1, dailyNewAyahs);
  const remainingAyahs = Math.max(0, TOTAL_QURAN_AYAHS - metrics.currentMutqinAyahs);

  return {
    ...prev,
    calculatedAt: new Date().toISOString(),
    currentMutqinAyahs: metrics.currentMutqinAyahs,
    currentMemorizingAyahs: metrics.currentMemorizingAyahs,
    currentProgressPct: metrics.currentProgressPct,
    currentJuzEquivalent: metrics.currentJuzEquivalent,
    dailyNewAyahs: safeDailyNew,
    reviewFrequency,
    dailyMinutes,
    realisticDate: metrics.realisticDate,
    optimisticDate: metrics.optimisticDate,
    conservativeDate: metrics.conservativeDate,
    daysRemaining: metrics.daysRealistic,
    monthsRemaining: metrics.monthsRemaining,
    yearsRemaining: metrics.yearsRemaining,
    hijriEstimatedYear: metrics.hijriEstimatedYear,
    retentionHealthScore: metrics.retentionHealthScore,
    ziyadahTimePct: metrics.ziyadahTimePct,
    murajaahTimePct: metrics.murajaahTimePct,
    compoundingReviewLoadPerMonth: metrics.compoundingReviewLoadPerMonth,
    milestones: metrics.milestones,
    aiAdvice: {
      ...prev.aiAdvice,
      overviewTitle:
        safeDailyNew >= 7
          ? 'Program Akselerasi Intensif Tahfidz 30 Juz'
          : 'Program Istiqamah Berkah (Khairul A’mali Adwamuha)',
      methodName:
        dailyMinutes >= 45
          ? 'Metode Sabak, Para-Sabak & Manzil (Sistem Sanad Pesantren)'
          : 'Metode Tikrar 3-Tahap (Micro-Habit Harian Terstruktur)',
      strategySummary: `Dengan komitmen ${safeDailyNew} ayat baru per hari dan frekuensi muraja'ah ${getReviewFrequencyLabel(
        reviewFrequency
      ).toLowerCase()}, Anda diproyeksikan khatam dalam ${metrics.monthsRemaining} bulan (${metrics.yearsRemaining} tahun) dengan sisa ${remainingAyahs.toLocaleString(
        'id-ID'
      )} ayat. Rasio ${metrics.murajaahTimePct}% waktu difokuskan untuk menjaga hafalan lama.`,
      forgettingCurveWarning:
        reviewFrequency === 'daily'
          ? 'Luar biasa! Muraja’ah harian menjaga retensi memori di atas 90%, mencegah penumpukan ayat lupa saat jumlah juz bertambah.'
          : reviewFrequency === 'frequent'
          ? 'Perhatian: Ada jeda 2-3 hari tanpa muraja’ah. Pastikan akhir pekan dialokasikan khusus untuk tasmik 1-2 maqtha’ penuh.'
          : 'Peringatan Kurva Lupa (Ebbinghaus): Tanpa muraja’ah harian, hafalan baru rentan luntur hingga 50% dalam 14 hari. Disarankan menaikkan porsi mengulang.',
      recommendedSchedule: [
        {
          timeSlot: "Ba'da Subuh (05:00 - 05:25)",
          focusType: 'ziyadah',
          title: 'Ziyadah Hafalan Baru',
          description: `Hafalkan ${safeDailyNew} ayat baru saat pikiran paling segar dengan metode Kota Memori & audio murottal 5x repetisi.`,
          durationMinutes: Math.max(5, Math.round(dailyMinutes * (metrics.ziyadahTimePct / 100))),
        },
        {
          timeSlot: "Ba'da Ashar / Menjelang Maghrib",
          focusType: 'murajaah_sabak',
          title: "Muraja'ah Sabak (Hafalan Kemarin)",
          description: `Ulangi ${Math.max(
            4,
            Math.round(safeDailyNew * (reviewFrequency === 'daily' ? 2 : 1.5))
          )} ayat setoran 1–3 hari terakhir minimal 3x tanpa melihat mushaf.`,
          durationMinutes: Math.max(5, Math.round(dailyMinutes * 0.25)),
        },
        {
          timeSlot: "Ba'da Maghrib atau Isya",
          focusType: 'murajaah_manzil',
          title: "Muraja'ah Manzil (Juz Lama)",
          description: `Lafalkan ${Math.max(
            1,
            Math.round((dailyMinutes * (metrics.murajaahTimePct / 100) * 0.55) / 4)
          )} halaman hafalan lama secara berputar agar tetap melekat di luar kepala.`,
          durationMinutes: Math.max(
            5,
            dailyMinutes -
              Math.max(5, Math.round(dailyMinutes * (metrics.ziyadahTimePct / 100))) -
              Math.max(5, Math.round(dailyMinutes * 0.25)) -
              Math.max(5, Math.round(dailyMinutes * 0.15))
          ),
        },
      ],
    },
  };
}
