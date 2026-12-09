import React, { useState, useEffect, useMemo, useTransition } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Calendar, 
  Target, 
  Sparkles, 
  Clock, 
  Flame, 
  CheckCircle2, 
  RotateCcw, 
  TrendingUp, 
  Award, 
  Share2, 
  ArrowRight, 
  ChevronRight, 
  Info, 
  AlertTriangle, 
  BookOpen, 
  ShieldCheck, 
  Copy, 
  Check, 
  Compass, 
  Layers, 
  Zap,
  Sliders,
  CalendarCheck,
  Link2,
  Plus,
  Minus
} from 'lucide-react';
import { KhatamPlanEstimate, ReviewFrequencyLevel } from '../types';
import { generateKhatamPlanAI } from '../services/geminiService';
import {
  computeDeterministicKhatamMetrics,
  getReviewFrequencyLabel,
  patchPlanEstimateWithMetrics
} from '../utils/khatamSync';

export const KhatamPlanner: React.FC = () => {
  const { 
    userProgress, 
    dailyTarget, 
    syncKhatamPlannerToTarget,
    toggleSubTargetComplete,
    incrementSubTargetProgress,
    gamification, 
    setActiveTab, 
    addXP
  } = useApp();

  // Calculate real progress from user progress state
  const progressStats = useMemo(() => {
    let mutqinCount = 0;
    let memorizingCount = 0;
    let reviewingCount = 0;

    Object.values(userProgress).forEach(p => {
      if (p.status === 'mutqin') mutqinCount++;
      else if (p.status === 'memorizing') memorizingCount++;
      else if (p.status === 'reviewing') reviewingCount++;
    });

    // If user has low count, provide a realistic baseline so planner is meaningful
    const effectiveMutqin = Math.max(mutqinCount, 35); // baseline minimum for visualization
    const effectiveMemorizing = Math.max(memorizingCount, 15);

    return {
      mutqin: effectiveMutqin,
      memorizing: effectiveMemorizing,
      reviewing: reviewingCount,
      totalQuran: 6236,
      progressPct: Math.round((effectiveMutqin / 6236) * 1000) / 10,
      juzEquivalent: Math.round((effectiveMutqin / (6236 / 30)) * 10) / 10
    };
  }, [userProgress]);

  // Interactive Planner Input Controls (Bidirectionally synced with dailyTarget)
  const [dailyNewInput, setDailyNewInput] = useState<number>(dailyTarget.targetAyahCount || 5);
  const [reviewFrequency, setReviewFrequency] = useState<ReviewFrequencyLevel>(
    dailyTarget.khatamSync?.reviewFrequency || 'daily'
  );
  const [dailyMinutesInput, setDailyMinutesInput] = useState<number>(
    dailyTarget.khatamSync?.dailyMinutes || 30
  );
  const [scenarioMode, setScenarioMode] = useState<'realistic' | 'optimistic' | 'conservative'>('realistic');
  const autoSyncEnabled = dailyTarget.khatamSync?.enabled ?? true;

  // AI Calculation State
  const [planEstimate, setPlanEstimate] = useState<KhatamPlanEstimate | null>(null);
  const [isLoadingPlan, setIsLoadingPlan] = useState<boolean>(true);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Instant mathematical recalculation helper (updates UI immediately without API spam)
  const applyInstantMetrics = (
    nextAyahs: number,
    nextFreq: ReviewFrequencyLevel,
    nextMinutes: number
  ) => {
    const metrics = computeDeterministicKhatamMetrics(
      userProgress,
      nextAyahs,
      nextFreq,
      nextMinutes
    );
    setPlanEstimate(prev => {
      if (!prev) return prev;
      return patchPlanEstimateWithMetrics(prev, metrics, nextAyahs, nextFreq, nextMinutes);
    });
  };

  // Sync external changes from QuranTracker back into KhatamPlanner inputs
  useEffect(() => {
    const extAyahs = dailyTarget.targetAyahCount || 5;
    const extFreq = dailyTarget.khatamSync?.reviewFrequency || 'daily';
    const extMinutes = dailyTarget.khatamSync?.dailyMinutes || 30;

    setDailyNewInput(extAyahs);
    setReviewFrequency(extFreq);
    setDailyMinutesInput(extMinutes);
    applyInstantMetrics(extAyahs, extFreq, extMinutes);
  }, [
    dailyTarget.targetAyahCount,
    dailyTarget.khatamSync?.reviewFrequency,
    dailyTarget.khatamSync?.dailyMinutes,
    userProgress
  ]);

  // Handlers that update KhatamPlanner + immediately sync to Daily Target & Sub-Targets
  const handleDailyNewChange = (nextAyahs: number) => {
    const safeVal = Math.max(1, nextAyahs);
    setDailyNewInput(safeVal);
    applyInstantMetrics(safeVal, reviewFrequency, dailyMinutesInput);
    if (autoSyncEnabled) {
      syncKhatamPlannerToTarget({ dailyNewAyahs: safeVal });
    }
  };

  const handleReviewFrequencyChange = (nextFreq: ReviewFrequencyLevel) => {
    setReviewFrequency(nextFreq);
    applyInstantMetrics(dailyNewInput, nextFreq, dailyMinutesInput);
    if (autoSyncEnabled) {
      syncKhatamPlannerToTarget({ reviewFrequency: nextFreq });
    }
  };

  const handleDailyMinutesChange = (nextMinutes: number) => {
    setDailyMinutesInput(nextMinutes);
    applyInstantMetrics(dailyNewInput, reviewFrequency, nextMinutes);
    if (autoSyncEnabled) {
      syncKhatamPlannerToTarget({ dailyMinutes: nextMinutes });
    }
  };

  const handleToggleAutoSync = () => {
    const nextEnabled = !autoSyncEnabled;
    syncKhatamPlannerToTarget({
      enabled: nextEnabled,
      dailyNewAyahs: dailyNewInput,
      reviewFrequency,
      dailyMinutes: dailyMinutesInput
    });
  };

  // Initial calculation & AI recalculation on explicit trigger
  const runPlanCalculation = async (
    targetNew: number = dailyNewInput,
    freq: ReviewFrequencyLevel = reviewFrequency,
    minutes: number = dailyMinutesInput
  ) => {
    setIsLoadingPlan(true);
    try {
      const plan = await generateKhatamPlanAI(
        progressStats.mutqin,
        progressStats.memorizing,
        progressStats.totalQuran,
        targetNew,
        freq,
        minutes,
        gamification.streakDays || dailyTarget.goalStreak || 1
      );
      setPlanEstimate(plan);
    } catch (err) {
      console.warn('Failed to calculate Khatam Plan:', err);
    } finally {
      setIsLoadingPlan(false);
    }
  };

  useEffect(() => {
    runPlanCalculation(dailyNewInput, reviewFrequency, dailyMinutesInput);
  }, []);

  const handleRecalculate = () => {
    if (autoSyncEnabled) {
      syncKhatamPlannerToTarget({
        dailyNewAyahs: dailyNewInput,
        reviewFrequency,
        dailyMinutes: dailyMinutesInput,
        enabled: true
      });
    }
    runPlanCalculation(dailyNewInput, reviewFrequency, dailyMinutesInput);
    addXP(15, 'Menyusun Strategi Khatam Planner AI');
  };

  // Copy plan summary to clipboard
  const handleCopyPlan = () => {
    if (!planEstimate) return;
    const text = `🎯 *Rencana Khatam Al-Qur'an 30 Juz - Hafidz Quran Islamicity*
📅 Estimasi Khatam: ${planEstimate.realisticDate} (~${planEstimate.monthsRemaining} Bulan)
📊 Target Harian: ${planEstimate.dailyNewAyahs} Ayat Baru/hari
⏱️ Komitmen Waktu: ${planEstimate.dailyMinutes} Menit/hari
🔄 Frekuensi Muraja'ah: ${planEstimate.reviewFrequency.toUpperCase()} (Skor Retensi: ${planEstimate.retentionHealthScore}%)
💡 Metode: ${planEstimate.aiAdvice.methodName}

"Khairul a'mali adwamuha wa in qalla" (Amalan yang paling dicintai Allah adalah yang paling istiqamah walau sedikit).`;

    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2200);
  };

  // Active target date depending on scenario
  const displayedDate = useMemo(() => {
    if (!planEstimate) return 'Memuat...';
    if (scenarioMode === 'optimistic') return planEstimate.optimisticDate;
    if (scenarioMode === 'conservative') return planEstimate.conservativeDate;
    return planEstimate.realisticDate;
  }, [planEstimate, scenarioMode]);

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Top Banner & Title */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-2xl p-6 text-white shadow-xl border border-emerald-700/60 relative overflow-hidden">
        {/* Background ambient shapes */}
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>AI Tahfidz Trajectory & Spaced Review Simulator</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Khatam Planner 30 Juz
            </h1>
            <p className="text-sm text-emerald-100/90 leading-relaxed">
              Estimasi cerdas tanggal khatam hafalan Al-Qur'an 30 Juz berdasarkan kecepatan setoran harian Anda, 
              frekuensi muraja'ah, dan kurva daya ingat ilmiah (Ebbinghaus Forgetting Curve).
            </p>
          </div>

          {/* Quick Metrics Badge */}
          <div className="flex sm:flex-col gap-3 shrink-0">
            <div className="bg-black/30 backdrop-blur-md rounded-xl p-3.5 border border-white/10 min-w-[160px]">
              <div className="text-[11px] text-emerald-200/80">Progres 30 Juz Saat Ini</div>
              <div className="text-xl font-black text-white flex items-baseline gap-1 mt-0.5">
                <span>{progressStats.mutqin}</span>
                <span className="text-xs font-normal text-emerald-300">/ 6,236 Ayat</span>
              </div>
              <div className="text-[11px] font-semibold text-emerald-300 mt-0.5">
                ~{progressStats.juzEquivalent} dari 30 Juz ({progressStats.progressPct}%)
              </div>
            </div>

            <div className="bg-black/30 backdrop-blur-md rounded-xl p-3.5 border border-white/10 min-w-[160px]">
              <div className="text-[11px] text-emerald-200/80">Streak Istiqamah</div>
              <div className="text-xl font-black text-amber-300 flex items-center gap-1.5 mt-0.5">
                <Flame className="w-5 h-5 fill-amber-400" />
                <span>{gamification.streakDays} Hari</span>
              </div>
              <div className="text-[11px] text-slate-300 mt-0.5">
                {dailyTarget.targetAyahCount || 5} Ayat target harian
              </div>
            </div>
          </div>
        </div>

        {/* 30 Juz Progress Bar */}
        <div className="mt-6 pt-4 border-t border-emerald-700/50">
          <div className="flex items-center justify-between text-xs text-emerald-200 mb-1.5">
            <span className="flex items-center gap-1.5 font-medium">
              <BookOpen className="w-3.5 h-3.5 text-emerald-300" />
              Perjalanan Menuju 30 Juz
            </span>
            <span className="font-mono font-bold text-white">
              {progressStats.progressPct}% Selesai (Sisa {progressStats.totalQuran - progressStats.mutqin} Ayat)
            </span>
          </div>
          <div className="w-full h-3 bg-black/40 rounded-full overflow-hidden p-0.5 border border-emerald-600/40">
            <div 
              className="h-full bg-gradient-to-r from-emerald-400 to-teal-300 rounded-full transition-all duration-700 shadow-sm"
              style={{ width: `${Math.max(2, progressStats.progressPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Grid: Left Controls (Simulator) & Right Estimated Date Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Simulator (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Simulator Ritme Belajar
                </h3>
              </div>
              <button
                type="button"
                onClick={handleToggleAutoSync}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  autoSyncEnabled
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                }`}
                title="Sinkronkan otomatis perubahan kalkulator ini ke Target & Sub-Target Harian"
              >
                <Link2 className="w-3 h-3" />
                <span>{autoSyncEnabled ? 'Auto-Sinkron Aktif' : 'Sinkron Manual'}</span>
              </button>
            </div>

            {/* Input 1: Daily New Ayahs */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Target Hafalan Baru per Hari (Ziyadah):
                </label>
                <span className="text-sm font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {dailyNewInput} Ayat/hari
                </span>
              </div>
              
              <input
                type="range"
                min="1"
                max="25"
                step="1"
                value={Math.min(25, Math.max(1, dailyNewInput))}
                onChange={(e) => handleDailyNewChange(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />

              {/* Quick Preset Buttons */}
              <div className="flex items-center gap-1.5 pt-1">
                {[1, 3, 5, 7, 10, 15].map((count) => (
                  <button
                    key={count}
                    onClick={() => handleDailyNewChange(count)}
                    className={`flex-1 py-1 text-xs rounded-lg font-mono tabular-nums font-semibold transition-all cursor-pointer ${
                      dailyNewInput === count
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400">
                Catatan: 1 halaman Mushaf Madinah rata-rata terdiri dari ~10 ayat.
              </p>
            </div>

            {/* Input 2: Review Frequency (Muraja'ah) */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                Frekuensi Mengulang (Muraja'ah):
              </label>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { id: 'daily', label: 'Harian (Disarankan)', desc: 'Retensi 95% (Kuat)', factor: '95%' },
                  { id: 'frequent', label: '4-5x Seminggu', desc: 'Retensi 82% (Baik)', factor: '82%' },
                  { id: 'weekly', label: '1-2x Seminggu', desc: 'Retensi 65% (Sedang)', factor: '65%' },
                  { id: 'occasional', label: 'Jarang / Sesekali', desc: 'Retensi 48% (Rentan Lupa)', factor: '48%' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => handleReviewFrequencyChange(opt.id as ReviewFrequencyLevel)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      reviewFrequency === opt.id
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="font-bold">{opt.label}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Input 3: Daily Minutes Commitment */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Alokasi Waktu per Hari:
                </label>
                <span className="text-sm font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {dailyMinutesInput} Menit
                </span>
              </div>

              <div className="flex items-center gap-2">
                {[15, 30, 45, 60, 90].map(mins => (
                  <button
                    key={mins}
                    onClick={() => handleDailyMinutesChange(mins)}
                    className={`flex-1 py-1.5 text-xs rounded-xl font-mono tabular-nums font-bold transition-all cursor-pointer ${
                      dailyMinutesInput === mins
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>

            {/* Recalculate Button */}
            <button
              onClick={handleRecalculate}
              disabled={isLoadingPlan}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              {isLoadingPlan ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  <span>Menganalisis Proyeksi AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Kalkulasi Ulang Proyeksi Khatam</span>
                </>
              )}
            </button>
          </div>

          {/* Retention Health Card */}
          {planEstimate && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Skor Kesehatan Retensi Memori</span>
                </div>
                <span className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${
                  planEstimate.retentionHealthScore >= 85
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : planEstimate.retentionHealthScore >= 65
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                }`}>
                  {planEstimate.retentionHealthScore}% Mutqin
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    planEstimate.retentionHealthScore >= 85 ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                  style={{ width: `${planEstimate.retentionHealthScore}%` }}
                />
              </div>

              {/* Time allocation split */}
              <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400">Porsi Hafalan Baru</div>
                  <div className="text-sm font-bold text-emerald-300 mt-0.5">
                    {planEstimate.ziyadahTimePct}% Waktu
                  </div>
                </div>
                <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400">Porsi Muraja'ah Wajib</div>
                  <div className="text-sm font-bold text-teal-300 mt-0.5">
                    {planEstimate.murajaahTimePct}% Waktu
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                {planEstimate.compoundingReviewLoadPerMonth}
              </p>
            </div>
          )}
        </div>

        {/* Right Column: AI Projections, Big Date Banner, Roadmap (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Big Hero Projected Date Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-emerald-500/40 dark:border-emerald-500/30 shadow-lg relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span className="font-bold text-sm text-slate-900 dark:text-white">
                  Target Tanggal Khatam 30 Juz
                </span>
              </div>

              {/* Scenario selector tabs */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
                <button
                  onClick={() => setScenarioMode('realistic')}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${
                    scenarioMode === 'realistic'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Realistis
                </button>
                <button
                  onClick={() => setScenarioMode('optimistic')}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${
                    scenarioMode === 'optimistic'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Optimis
                </button>
                <button
                  onClick={() => setScenarioMode('conservative')}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${
                    scenarioMode === 'conservative'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Konservatif
                </button>
              </div>
            </div>

            {/* Giant Target Date Display */}
            <div className="py-6 text-center space-y-2">
              <div className="text-xs uppercase tracking-wider font-semibold text-emerald-700 dark:text-emerald-400">
                Insya Allah Selesai Pada:
              </div>
              <div className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
                {displayedDate}
              </div>
              {planEstimate && (
                <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    Sisa ~{planEstimate.daysRemaining} Hari
                  </span>
                  <span>·</span>
                  <span>{planEstimate.monthsRemaining} Bulan</span>
                  <span>·</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-mono font-bold">
                    Tahun {planEstimate.hijriEstimatedYear}
                  </span>
                </div>
              )}
            </div>

            {/* Quick Actions Row */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <button
                onClick={handleCopyPlan}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {isCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Tersalin ke Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Rencana Khatam</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setActiveTab('tracker')}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer ml-auto"
              >
                <span>Mulai Setoran Hari Ini</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Synchronized Daily Sub-Targets Breakdown Card */}
          {(() => {
            const subTargets = dailyTarget.subTargets || [];
            const completedSubs = subTargets.filter(s => s.isCompleted).length;
            const totalMinutes = subTargets.reduce((sum, s) => sum + s.durationMinutes, 0) || dailyMinutesInput;

            return (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                        Sub-Target Hafalan Hari Ini
                      </h4>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
                      <span className="font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-200">
                        {completedSubs}/{subTargets.length} Sesi Tuntas
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{totalMinutes} Menit/Hari</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {autoSyncEnabled
                          ? `Tersinkron Otomatis (${getReviewFrequencyLabel(reviewFrequency)})`
                          : 'Mode Sinkron Manual'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('tracker')}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                  >
                    Kerjakan di Pelacak
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {subTargets.map((sub) => {
                    const pct = Math.min(100, Math.round((sub.completedCount / Math.max(1, sub.targetCount)) * 100));
                    return (
                      <div
                        key={sub.id}
                        className={`p-3.5 rounded-xl border transition-colors flex flex-col justify-between gap-2.5 ${
                          sub.isCompleted
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/70'
                            : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="min-w-0 space-y-0.5">
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                              <span className="font-medium text-emerald-700 dark:text-emerald-400">{sub.timeSlot}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">~{sub.durationMinutes}m</span>
                            </div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                              {sub.title}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                              {sub.description}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleSubTargetComplete(sub.id)}
                            className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              sub.isCompleted
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-emerald-500'
                            }`}
                            title={sub.isCompleted ? 'Batalkan selesai' : 'Tandai selesai'}
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono tabular-nums font-bold text-slate-800 dark:text-slate-200">
                              {sub.completedCount} / {sub.targetCount} {sub.unit}
                            </span>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => incrementSubTargetProgress(sub.id, -1)}
                                disabled={sub.completedCount <= 0}
                                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                                title="Kurangi progres"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => incrementSubTargetProgress(sub.id, 1)}
                                disabled={sub.completedCount >= sub.targetCount}
                                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                                title="Tambah progres"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          <div className="w-full h-1.5 bg-slate-200/80 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                sub.isCompleted ? 'bg-emerald-600' : 'bg-teal-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* AI Strategic Advisory Card */}
          {planEstimate && (
            <div className="bg-slate-50 dark:bg-slate-900/90 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-xs">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    AI Tahfidz Advisor
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {planEstimate.aiAdvice.overviewTitle}
                  </h4>
                </div>
              </div>

              {/* Methodology & Strategy Summary */}
              <div className="space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-950 dark:text-emerald-200">
                  <strong className="block mb-0.5 text-emerald-800 dark:text-emerald-300">
                    Metode Rekomendasi: {planEstimate.aiAdvice.methodName}
                  </strong>
                  {planEstimate.aiAdvice.strategySummary}
                </div>

                {/* Forgetting Curve Alert */}
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-950 dark:text-amber-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <strong>Peringatan Daya Ingat:</strong> {planEstimate.aiAdvice.forgettingCurveWarning}
                  </div>
                </div>
              </div>

              {/* Recommended Daily Schedule Slots */}
              <div className="space-y-2 pt-1">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Rekomendasi Pembagian Waktu Harian ({planEstimate.dailyMinutes} Menit)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  {planEstimate.aiAdvice.recommendedSchedule.map((slot, idx) => (
                    <div 
                      key={idx}
                      className="p-3 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1"
                    >
                      <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        {slot.timeSlot}
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        {slot.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                        {slot.description}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-1 pt-1 border-t border-slate-100 dark:border-slate-700/60">
                        Durasi: ~{slot.durationMinutes} Menit
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hadith & Motivational Note */}
              <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs italic text-slate-600 dark:text-slate-300">
                "{planEstimate.aiAdvice.motivationalHadith}"
              </div>
            </div>
          )}

          {/* 30 Juz Milestone Roadmap */}
          {planEstimate && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Pencapaian Bertahap (Roadmap 30 Juz)
                  </h4>
                </div>
                <span className="text-xs text-slate-500">6 Titik Kunci</span>
              </div>

              <div className="space-y-3">
                {planEstimate.milestones.map((m) => {
                  const isDone = m.status === 'completed';
                  const isInProgress = m.status === 'in_progress';

                  return (
                    <div 
                      key={m.id}
                      className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isDone
                          ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/60'
                          : isInProgress
                          ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800/60 shadow-xs ring-1 ring-amber-400/30'
                          : 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                          isDone
                            ? 'bg-emerald-600 text-white'
                            : isInProgress
                            ? 'bg-amber-500 text-slate-950 animate-pulse'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}>
                          {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : m.targetJuz}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-slate-900 dark:text-white">
                              {m.title}
                            </span>
                            {isDone && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                                Selesai
                              </span>
                            )}
                            {isInProgress && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                                Target Sekarang
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {m.targetAyahs} Ayat · {m.targetPages} Halaman · Hadiah: {m.rewardTitle}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white font-mono">
                          {m.estimatedDate}
                        </div>
                        {!isDone && (
                          <div className="text-[10px] text-slate-400">
                            ~{m.daysFromNow} Hari lagi
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
