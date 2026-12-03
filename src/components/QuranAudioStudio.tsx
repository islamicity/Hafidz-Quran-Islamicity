import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  SkipBack, 
  SkipForward, 
  Repeat, 
  Headphones, 
  Volume2, 
  VolumeX, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  Mic, 
  Sliders, 
  Radio, 
  Sparkles,
  Info,
  Maximize2
} from 'lucide-react';
import { Ayah, Surah, QuranReciterId, AudioPlaybackMode } from '../types';
import { 
  QURAN_RECITERS, 
  getReciterById, 
  getAyahAudioUrl, 
  getFullSurahAudioUrl 
} from '../services/quranAudioService';

interface QuranAudioStudioProps {
  surah: Surah;
  ayahs: Ayah[];
  currentAyahNumber: number;
  onSelectAyah: (ayahNumber: number) => void;
  onEnterFocusMode?: () => void;
  playingAudioUrl: string | null;
  setPlayingAudioUrl: (url: string | null) => void;
  externalActiveAyah?: number | null;
  onActiveAyahChange?: (ayahNumber: number | null) => void;
  isEchoPausing?: boolean;
  setIsEchoPausing?: (isPausing: boolean) => void;
}

export const QuranAudioStudio: React.FC<QuranAudioStudioProps> = ({
  surah,
  ayahs,
  currentAyahNumber,
  onSelectAyah,
  onEnterFocusMode,
  playingAudioUrl,
  setPlayingAudioUrl,
  onActiveAyahChange,
  isEchoPausing: parentIsEchoPausing,
  setIsEchoPausing: parentSetIsEchoPausing
}) => {
  // Audio state persistence
  const [reciterId, setReciterId] = useState<QuranReciterId>(() => {
    return (localStorage.getItem('quran_reciter_id') as QuranReciterId) || 'husary_muallim';
  });

  const [playbackMode, setPlaybackMode] = useState<AudioPlaybackMode>('repeat_ayah');
  const [repeatLimit, setRepeatLimit] = useState<number | 'infinite'>(3);
  const [currentLoop, setCurrentLoop] = useState<number>(1);
  const [echoGapDuration, setEchoGapDuration] = useState<number>(3); // 0, 2, 3, 5, 8, -1 (match verse duration)
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);
  const [autoScroll, setAutoScroll] = useState<boolean>(true);

  // Range repeat mode states (A-B Repeat)
  const [rangeStart, setRangeStart] = useState<number>(1);
  const [rangeEnd, setRangeEnd] = useState<number>(Math.min(5, ayahs.length));
  const [rangeCycles, setRangeCycles] = useState<number | 'infinite'>(3);
  const [currentRangeCycle, setCurrentRangeCycle] = useState<number>(1);

  // UI state
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [showReciterModal, setShowReciterModal] = useState<boolean>(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState<boolean>(false);

  // Audio player internals
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [activePlayingAyah, setActivePlayingAyah] = useState<number>(currentAyahNumber);
  const [echoCountdown, setEchoCountdown] = useState<number>(0);
  const [localIsEchoPausing, setLocalIsEchoPausing] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const echoTimerRef = useRef<any>(null);
  const countdownIntervalRef = useRef<any>(null);
  const lastVerseDurationRef = useRef<number>(4);

  const selectedReciter = useMemo(() => getReciterById(reciterId), [reciterId]);

  // Sync active ayah changes with parent
  useEffect(() => {
    if (onActiveAyahChange) {
      onActiveAyahChange(isPlaying ? activePlayingAyah : null);
    }
  }, [isPlaying, activePlayingAyah, onActiveAyahChange]);

  // Sync echo pausing state with parent
  const isEchoPausing = parentIsEchoPausing !== undefined ? parentIsEchoPausing : localIsEchoPausing;
  const updateEchoPausing = useCallback((pausing: boolean) => {
    setLocalIsEchoPausing(pausing);
    if (parentSetIsEchoPausing) {
      parentSetIsEchoPausing(pausing);
    }
  }, [parentSetIsEchoPausing]);

  // Save reciter preference
  useEffect(() => {
    localStorage.setItem('quran_reciter_id', reciterId);
  }, [reciterId]);

  // When surah changes, reset audio state safely
  useEffect(() => {
    stopPlayback();
    setActivePlayingAyah(1);
    setCurrentLoop(1);
    setRangeStart(1);
    setRangeEnd(Math.min(5, ayahs.length));
    setCurrentRangeCycle(1);
  }, [surah.number]);

  // Keep rangeEnd bounded to current surah's ayahs count
  useEffect(() => {
    if (rangeEnd > ayahs.length) {
      setRangeEnd(ayahs.length);
    }
  }, [ayahs.length, rangeEnd]);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      clearEchoTimers();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const clearEchoTimers = () => {
    if (echoTimerRef.current) clearTimeout(echoTimerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    updateEchoPausing(false);
    setEchoCountdown(0);
  };

  // Build audio URL based on current mode and reciter
  const currentAudioSourceUrl = useMemo(() => {
    if (playbackMode === 'full_surah_stream') {
      return getFullSurahAudioUrl(reciterId, surah.number);
    }
    return getAyahAudioUrl(reciterId, surah.number, activePlayingAyah);
  }, [reciterId, surah.number, activePlayingAyah, playbackMode]);

  // Play a specific Ayah
  const playAyah = useCallback((ayahNum: number, startFromBeginning: boolean = true) => {
    clearEchoTimers();
    setActivePlayingAyah(ayahNum);
    onSelectAyah(ayahNum);

    const url = playbackMode === 'full_surah_stream'
      ? getFullSurahAudioUrl(reciterId, surah.number)
      : getAyahAudioUrl(reciterId, surah.number, ayahNum);

    setPlayingAudioUrl(url);

    if (!audioRef.current) {
      audioRef.current = new Audio();
    }

    const audio = audioRef.current;
    audio.src = url;
    audio.playbackRate = playbackRate;
    audio.muted = isMuted;

    if (startFromBeginning) {
      audio.currentTime = 0;
    }

    audio.play()
      .then(() => {
        setIsPlaying(true);
        if (autoScroll) {
          const el = document.getElementById(`ayah-card-${ayahNum}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      })
      .catch(err => {
        console.warn('Playback error:', err);
        setIsPlaying(false);
      });
  }, [reciterId, surah.number, playbackMode, playbackRate, isMuted, onSelectAyah, setPlayingAudioUrl, autoScroll]);

  // Toggle Play / Pause
  const togglePlay = () => {
    if (isEchoPausing) {
      // User pressed pause during echo pause
      clearEchoTimers();
      setIsPlaying(false);
      return;
    }

    if (isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
      setPlayingAudioUrl(null);
    } else {
      playAyah(activePlayingAyah, false);
    }
  };

  const stopPlayback = () => {
    clearEchoTimers();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setPlayingAudioUrl(null);
    setCurrentLoop(1);
    setCurrentRangeCycle(1);
  };

  // Next Ayah handler
  const handleNextAyah = () => {
    clearEchoTimers();
    setCurrentLoop(1);
    if (playbackMode === 'repeat_range') {
      if (activePlayingAyah < rangeEnd) {
        const next = activePlayingAyah + 1;
        playAyah(next, true);
      } else {
        // Loop back to start of range
        playAyah(rangeStart, true);
      }
    } else {
      if (activePlayingAyah < ayahs.length) {
        const next = activePlayingAyah + 1;
        playAyah(next, true);
      } else {
        stopPlayback();
      }
    }
  };

  // Previous Ayah handler
  const handlePrevAyah = () => {
    clearEchoTimers();
    setCurrentLoop(1);
    if (playbackMode === 'repeat_range') {
      if (activePlayingAyah > rangeStart) {
        const prev = activePlayingAyah - 1;
        playAyah(prev, true);
      } else {
        playAyah(rangeEnd, true);
      }
    } else {
      if (activePlayingAyah > 1) {
        const prev = activePlayingAyah - 1;
        playAyah(prev, true);
      }
    }
  };

  // Echo Pause and Repetition Engine
  const startEchoPause = (onComplete: () => void) => {
    let delaySec = echoGapDuration;
    if (echoGapDuration === -1) {
      // Match verse duration (min 2.5s, max 12s)
      delaySec = Math.max(2.5, Math.min(12, Math.round(lastVerseDurationRef.current)));
    }

    if (delaySec <= 0) {
      onComplete();
      return;
    }

    updateEchoPausing(true);
    setEchoCountdown(delaySec);

    // Countdown interval
    let remaining = delaySec;
    countdownIntervalRef.current = setInterval(() => {
      remaining -= 1;
      setEchoCountdown(remaining);
      if (remaining <= 0) {
        clearInterval(countdownIntervalRef.current);
      }
    }, 1000);

    // Completion timeout
    echoTimerRef.current = setTimeout(() => {
      clearInterval(countdownIntervalRef.current);
      updateEchoPausing(false);
      setEchoCountdown(0);
      onComplete();
    }, delaySec * 1000);
  };

  // Handle Ayah Audio Ended event with Tikrar logic
  const handleAudioEnded = () => {
    lastVerseDurationRef.current = audioRef.current?.duration || 4;

    if (playbackMode === 'full_surah_stream') {
      stopPlayback();
      return;
    }

    if (playbackMode === 'repeat_range') {
      // Range Repeat Mode (A-B)
      const isLastInRange = activePlayingAyah >= rangeEnd;

      startEchoPause(() => {
        if (!isLastInRange) {
          // Play next in range
          playAyah(activePlayingAyah + 1, true);
        } else {
          // Reached end of range
          if (rangeCycles === 'infinite' || currentRangeCycle < (rangeCycles as number)) {
            setCurrentRangeCycle(prev => prev + 1);
            playAyah(rangeStart, true);
          } else {
            // Completed all range cycles
            stopPlayback();
          }
        }
      });
      return;
    }

    // Default: 'repeat_ayah' or 'continuous_surah'
    if (repeatLimit === 'infinite') {
      startEchoPause(() => {
        setCurrentLoop(prev => prev + 1);
        playAyah(activePlayingAyah, true);
      });
      return;
    }

    if (currentLoop < (repeatLimit as number)) {
      // Repeat the same ayah again
      startEchoPause(() => {
        setCurrentLoop(prev => prev + 1);
        playAyah(activePlayingAyah, true);
      });
    } else {
      // Completed repeat target for this ayah
      setCurrentLoop(1);

      if (autoAdvance && activePlayingAyah < ayahs.length) {
        // Echo pause before advancing to next ayah
        startEchoPause(() => {
          const nextAyah = activePlayingAyah + 1;
          playAyah(nextAyah, true);
        });
      } else {
        stopPlayback();
      }
    }
  };

  // Attach audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const onLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const onEnded = () => {
      handleAudioEnded();
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
    };
  });

  const handleSpeedChange = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  };

  const toggleMute = () => {
    setIsMuted(prev => !prev);
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setCurrentTime(val);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  // Format time mm:ss
  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Active ayah metadata
  const currentAyahData = ayahs.find(a => a.numberInSurah === activePlayingAyah) || ayahs[0];

  return (
    <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 text-white shadow-xl mb-6 relative overflow-hidden backdrop-blur-md">
      {/* Decorative background glow */}
      <div className="absolute -top-16 -right-16 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white shrink-0">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm sm:text-base text-slate-100 flex items-center gap-1.5">
                Studio Murottal & Tikrar Hafalan
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                HQ Audio API
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Dengarkan tilawah & ulangi untuk mempercepat dan memperkuat mutqin hafalan.
            </p>
          </div>
        </div>

        {/* Quick action buttons */}
        <div className="flex items-center gap-2">
          {/* Reciter Selector Trigger */}
          <button
            onClick={() => setShowReciterModal(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-xs text-slate-200 transition-colors shadow-sm"
            title="Ganti Qari Pilihan"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="max-w-[130px] sm:max-w-[170px] truncate font-medium">
              {selectedReciter.name.split(' (')[0]}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Toggle Expand/Collapse */}
          <button
            onClick={() => setIsExpanded(prev => !prev)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title={isExpanded ? 'Sembunyikan Panel' : 'Perluas Panel'}
            aria-label={isExpanded ? 'Sembunyikan Panel' : 'Perluas Panel'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Studio Controls */}
      {isExpanded && (
        <div className="pt-4 space-y-4">
          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-950/70 rounded-xl border border-slate-800 text-xs font-medium">
            <button
              onClick={() => {
                setPlaybackMode('repeat_ayah');
                stopPlayback();
              }}
              className={`py-2 px-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                playbackMode === 'repeat_ayah'
                  ? 'bg-emerald-600 text-white font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>Tikrar Ayat</span>
            </button>

            <button
              onClick={() => {
                setPlaybackMode('repeat_range');
                stopPlayback();
              }}
              className={`py-2 px-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                playbackMode === 'repeat_range'
                  ? 'bg-emerald-600 text-white font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Penggalan A-B</span>
            </button>

            <button
              onClick={() => {
                setPlaybackMode('full_surah_stream');
                stopPlayback();
              }}
              className={`py-2 px-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                playbackMode === 'full_surah_stream'
                  ? 'bg-emerald-600 text-white font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Surat Penuh</span>
            </button>
          </div>

          {/* Currently Active Track Preview Card */}
          <div className="bg-slate-950/50 rounded-xl p-3.5 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                  {playbackMode === 'full_surah_stream' ? (
                    <>Murottal Penuh: {surah.nameLatin}</>
                  ) : playbackMode === 'repeat_range' ? (
                    <>Penggalan Ayat {rangeStart} – {rangeEnd}</>
                  ) : (
                    <>Sedang Dipelajari: Surat {surah.nameLatin} · Ayat {activePlayingAyah}</>
                  )}
                </span>
                {isPlaying && !isEchoPausing && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Audio Aktif
                  </span>
                )}
                {isEchoPausing && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-bounce">
                    <Mic className="w-3 h-3" />
                    Giliran Anda Menirukan ({echoCountdown}s)
                  </span>
                )}
              </div>

              {/* Arabic Snippet or Info */}
              {playbackMode !== 'full_surah_stream' ? (
                <div className="font-quran text-right text-lg sm:text-xl text-emerald-100 dir-rtl line-clamp-1">
                  {currentAyahData?.textArabic || surah.nameArabic}
                </div>
              ) : (
                <div className="text-xs text-slate-300">
                  {surah.nameArabic} · {surah.numberOfAyahs} Ayat · Qari: {selectedReciter.name}
                </div>
              )}
            </div>

            {/* Repetition Status Badge */}
            {playbackMode === 'repeat_ayah' && (
              <div className="flex items-center gap-2 shrink-0 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
                <div className="text-right">
                  <div className="text-[10px] text-slate-400">Putaran Tikrar</div>
                  <div className="text-xs font-bold text-emerald-300">
                    {repeatLimit === 'infinite' ? (
                      `Ke-${currentLoop} (Loop ∞)`
                    ) : (
                      `Ke-${currentLoop} dari ${repeatLimit}`
                    )}
                  </div>
                </div>
                {repeatLimit !== 'infinite' && (
                  <div className="w-8 h-8 rounded-full bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-[11px] font-bold text-emerald-400">
                    {Math.round((currentLoop / (repeatLimit as number)) * 100)}%
                  </div>
                )}
              </div>
            )}

            {playbackMode === 'repeat_range' && (
              <div className="flex items-center gap-2 shrink-0 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
                <div className="text-right">
                  <div className="text-[10px] text-slate-400">Siklus Penggalan</div>
                  <div className="text-xs font-bold text-emerald-300">
                    {rangeCycles === 'infinite' ? `Ke-${currentRangeCycle} (Loop ∞)` : `Ke-${currentRangeCycle} dari ${rangeCycles}`}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Special Visual: Echo Pause Banner (When user repeats) */}
          {isEchoPausing && (
            <div className="bg-gradient-to-r from-amber-950/60 to-emerald-950/60 border border-amber-500/40 rounded-xl p-3 flex items-center justify-between gap-3 animate-pulse shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0 border border-amber-500/30">
                  <Mic className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="text-xs font-bold text-amber-200">
                    Giliran Anda Menirukan & Melafalkan Ayat Ini!
                  </div>
                  <div className="text-[11px] text-amber-300/80">
                    Ucapkan dengan tartil dari ingatan Anda sebelum tilawah diulang.
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-2xl font-black text-amber-400 font-mono">
                  {echoCountdown}s
                </div>
                <div className="text-[10px] text-amber-300/70">Waktu Jeda</div>
              </div>
            </div>
          )}

          {/* Mode Configuration Bar */}
          {playbackMode === 'repeat_ayah' && (
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/60 flex flex-wrap items-center justify-between gap-3 text-xs">
              {/* Repeat Count */}
              <div className="flex items-center gap-2">
                <span className="text-slate-400 font-medium shrink-0">Ulangi Ayat:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 5, 7, 10, 'infinite'].map((val) => {
                    const isSelected = repeatLimit === val;
                    return (
                      <button
                        key={String(val)}
                        onClick={() => {
                          setRepeatLimit(val as any);
                          setCurrentLoop(1);
                        }}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                          isSelected
                            ? 'bg-emerald-500 text-slate-950 font-bold'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        }`}
                      >
                        {val === 'infinite' ? '∞' : `${val}x`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Echo Pause / Gap duration */}
              <div className="flex items-center gap-2">
                <span className="text-slate-400 font-medium shrink-0 flex items-center gap-1">
                  <Mic className="w-3 h-3 text-amber-400" />
                  Jeda Menirukan:
                </span>
                <div className="flex items-center gap-1">
                  {[
                    { val: 0, label: '0s' },
                    { val: 2, label: '2s' },
                    { val: 3, label: '3s (Rekomendasi)' },
                    { val: 5, label: '5s' },
                    { val: -1, label: 'Durasi Ayat' }
                  ].map(opt => (
                    <button
                      key={opt.val}
                      onClick={() => setEchoGapDuration(opt.val)}
                      className={`px-2 py-1 rounded-md text-[11px] transition-colors ${
                        echoGapDuration === opt.val
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Range A-B Repeat Configuration */}
          {playbackMode === 'repeat_range' && (
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/60 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-medium">Dari Ayat:</span>
                  <select
                    value={rangeStart}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setRangeStart(val);
                      if (val > rangeEnd) setRangeEnd(val);
                    }}
                    className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-200 text-xs font-semibold focus:outline-none focus:border-emerald-500"
                  >
                    {ayahs.map(a => (
                      <option key={a.numberInSurah} value={a.numberInSurah}>
                        Ayat {a.numberInSurah}
                      </option>
                    ))}
                  </select>

                  <span className="text-slate-400 font-medium ml-2">Sampai Ayat:</span>
                  <select
                    value={rangeEnd}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setRangeEnd(val);
                      if (val < rangeStart) setRangeStart(val);
                    }}
                    className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-200 text-xs font-semibold focus:outline-none focus:border-emerald-500"
                  >
                    {ayahs.map(a => (
                      <option key={a.numberInSurah} value={a.numberInSurah}>
                        Ayat {a.numberInSurah}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-medium">Ulangi Siklus:</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 5, 'infinite'].map((val) => (
                      <button
                        key={String(val)}
                        onClick={() => {
                          setRangeCycles(val as any);
                          setCurrentRangeCycle(1);
                        }}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                          rangeCycles === val
                            ? 'bg-emerald-500 text-slate-950 font-bold'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        }`}
                      >
                        {val === 'infinite' ? '∞' : `${val}x`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>
                  Audio akan memutar Ayat {rangeStart} hingga {rangeEnd} secara berurutan, lalu mengulanginya untuk memperkuat hubungan antar-ayat.
                </span>
              </div>
            </div>
          )}

          {/* Full Surah Stream Info Bar */}
          {playbackMode === 'full_surah_stream' && (
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/60 flex items-center justify-between text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Memutar seluruh 1 surat tanpa jeda langsung dari master tilawah HQ.</span>
              </div>
              <span className="text-[11px] text-slate-400">
                Format: 1 File Utuh ({selectedReciter.name})
              </span>
            </div>
          )}

          {/* Audio Seekbar */}
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono text-slate-400 w-9 text-right">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min="0"
                max={duration || 100}
                step="0.1"
                value={currentTime}
                onChange={handleSeek}
                className="flex-1 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <span className="text-[11px] font-mono text-slate-400 w-9">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Main Controls & Actions Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {/* Speed & Audio Toggles */}
            <div className="flex items-center gap-2">
              {/* Playback speed buttons */}
              <div className="flex items-center bg-slate-950/80 p-0.5 rounded-lg border border-slate-800 text-xs font-semibold">
                {[0.75, 1, 1.25, 1.5].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => handleSpeedChange(rate)}
                    className={`px-2 py-1 rounded-md text-[11px] transition-colors ${
                      playbackRate === rate
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>

              {/* Mute button */}
              <button
                onClick={toggleMute}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                title={isMuted ? 'Nyalakan Suara' : 'Bisukan Suara'}
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>

            {/* Core Play / Navigation Buttons */}
            <div className="flex items-center gap-2">
              {/* Previous Ayah */}
              <button
                onClick={handlePrevAyah}
                disabled={activePlayingAyah <= 1}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-30 disabled:hover:bg-slate-800 transition-colors"
                title="Ayat Sebelumnya"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              {/* Main Play / Pause Button */}
              <button
                onClick={togglePlay}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-lg ${
                  isPlaying || isEchoPausing
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/25 hover:scale-[1.02]'
                }`}
              >
                {isPlaying || isEchoPausing ? (
                  <>
                    <Pause className="w-4 h-4 fill-current" />
                    <span>Jeda</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                    <span>Putar Audio</span>
                  </>
                )}
              </button>

              {/* Next Ayah */}
              <button
                onClick={handleNextAyah}
                disabled={activePlayingAyah >= ayahs.length}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-30 disabled:hover:bg-slate-800 transition-colors"
                title="Ayat Selanjutnya"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              {/* Reset / Stop */}
              <button
                onClick={stopPlayback}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                title="Hentikan & Reset Ulang"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Smart options & Focus Mode Launcher */}
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoAdvance}
                  onChange={(e) => setAutoAdvance(e.target.checked)}
                  className="rounded bg-slate-800 border-slate-700 text-emerald-500 focus:ring-emerald-500 w-3.5 h-3.5"
                />
                <span>Lanjut Otomatis</span>
              </label>

              {onEnterFocusMode && (
                <button
                  onClick={onEnterFocusMode}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-1 transition-colors"
                  title="Fokus Menghafal Satu Ayat"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Mode Fokus</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reciter Selector Modal */}
      {showReciterModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowReciterModal(false)}
        >
          <div 
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-base text-slate-100 flex items-center gap-2">
                  <Headphones className="w-5 h-5 text-emerald-400" />
                  Pilih Qari Tilawah Al-Qur'an (HQ Audio API)
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tersedia 10 qari pilihan bersanad dengan kualitas rekaman jernih (EveryAyah & equran.id CDN).
                </p>
              </div>
              <button
                onClick={() => setShowReciterModal(false)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            {/* Reciters List */}
            <div className="p-4 overflow-y-auto space-y-2.5 divide-y divide-slate-800/60">
              {QURAN_RECITERS.map((r) => {
                const isSelected = r.id === reciterId;
                return (
                  <button
                    key={r.id}
                    onClick={() => {
                      setReciterId(r.id);
                      setShowReciterModal(false);
                      // If playing, switch immediately to new reciter
                      if (isPlaying) {
                        setTimeout(() => playAyah(activePlayingAyah, false), 100);
                      }
                    }}
                    className={`w-full pt-2.5 pb-2 text-left rounded-xl px-3 transition-all flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'bg-emerald-500/15 border border-emerald-500/40'
                        : 'hover:bg-slate-800/60 border border-transparent'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${r.avatarColor} flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-md`}>
                        {r.name.split(' ')[1]?.[0] || 'Q'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-100">
                            {r.name}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                            {r.bitrate}
                          </span>
                        </div>
                        <div className="font-quran text-emerald-300 text-xs mt-0.5">
                          {r.arabicName}
                        </div>
                        <div className="text-xs text-emerald-400/90 font-medium mt-1">
                          {r.style}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                          {r.description}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 mt-1">
                      {isSelected ? (
                        <div className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow-md">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full border border-slate-700 hover:border-slate-500" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="p-3 bg-slate-950/70 border-t border-slate-800 text-center text-xs text-slate-400">
              Tips: Untuk pemula dan setoran hafalan, kami merekomendasikan <strong>Syaikh Al-Hussary (Mu'allim)</strong> karena artikulasi makhrajnya lambat dan sangat jelas untuk ditirukan.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
