import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Landmark,
  Briefcase,
  Megaphone,
  BarChart3,
  ArrowRight,
  Compass,
  CheckCircle2,
  Layers,
  LayoutGrid,
  Orbit
} from 'lucide-react';
import { SakoshaDeliverableTab } from '../types';

export interface SakoshaPillarBlueprintItem {
  id: string;
  number: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  description: string;
  fieldIndicators: string[];
  sadeshaLink: string;
  sakoshaRole: string;
  synergyWith: string[];
  accentHex: string;
  darkAccentHex: string;
  icon: React.ComponentType<{ className?: string }>;
  angleDeg: number;
}

export const SAKOSHA_FIVE_PILLARS: SakoshaPillarBlueprintItem[] = [
  {
    id: 'pilar-1',
    number: '01',
    title: 'Pilar Pembinaan & Mutu Hafalan',
    shortLabel: 'Mutu Hafalan',
    subtitle: 'Itqan, Pemahaman Makna & Keteladanan Adab',
    description:
      'Menjaga kualitas hafalan (itqan), pemahaman makna Al-Qur’an, serta adab para hafidz agar menjadi teladan yang membumi dan menghadirkan ketenangan di tengah dinamika kota.',
    fieldIndicators: [
      'Uji tasmik berkala dengan sanad tajwid terstandar (>= 90%)',
      'Kajian tadabbur tematik & pembinaan akhlak Qur’ani warga',
      'Halaqah muraja’ah lintas simpul kecamatan se-kota'
    ],
    sadeshaLink: 'Pendampingan bacaan, tahsin & ibadah harian jamaah RW–RT',
    sakoshaRole: 'Dewan Mutu menetapkan kurikulum itqan & penguji silang kota',
    synergyWith: ['02. Ekosistem & Kelembagaan', '05. Tata Kelola & Dampak'],
    accentHex: '#059669',
    darkAccentHex: '#34d399',
    icon: BookOpen,
    angleDeg: -90
  },
  {
    id: 'pilar-2',
    number: '02',
    title: 'Pilar Ekosistem & Kelembagaan',
    shortLabel: 'Kelembagaan',
    subtitle: 'Jejaring Masjid, Rumah Tahfidz & Sekolah',
    description:
      'Menghubungkan rumah tahfidz, masjid, sekolah, komunitas, dan pemangku kepentingan daerah dalam satu jejaring pembinaan yang saling menguatkan tanpa berjalan terpisah-pisah.',
    fieldIndicators: [
      'Integrasi simpul SaDeSHa kelurahan ke koordinator kota',
      'Pusat tahfidz rujukan resmi di setiap kecamatan',
      'Sinergi operasional dengan DKM masjid, sekolah & majelis taklim'
    ],
    sadeshaLink: 'Masjid & rumah tahfidz lokal sebagai simpul mikro terdepan',
    sakoshaRole: 'Mengorkestrasi kolaborasi lintas instansi & rujukan kecamatan',
    synergyWith: ['01. Pembinaan & Mutu', '03. Pemberdayaan Sosial-Ekonomi'],
    accentHex: '#0d9488',
    darkAccentHex: '#2dd4bf',
    icon: Landmark,
    angleDeg: -18
  },
  {
    id: 'pilar-3',
    number: '03',
    title: 'Pilar Pemberdayaan Sosial-Ekonomi',
    shortLabel: 'Sosial-Ekonomi',
    subtitle: 'Kemandirian, Literasi Digital & Kafalah Berkelanjutan',
    description:
      'Membekali para hafidz dan pengelola program dengan keterampilan hidup, literasi digital/manajerial, serta skema dukungan berkelanjutan agar peran mereka kokoh secara mandiri.',
    fieldIndicators: [
      'Pelatihan literasi digital, manajemen dakwah & kewirausahaan',
      'Skema kafalah berbasis wakaf produktif, zakat & CSR mitra',
      'Inkubasi kemandirian ekonomi pengelola rumah tahfidz'
    ],
    sadeshaLink: 'Penguatan daya tahan pengajar Al-Qur’an di tengah warga desa',
    sakoshaRole: 'Menghimpun konsorsium wakaf, zakat & mitra lintas kota',
    synergyWith: ['02. Ekosistem & Kelembagaan', '04. Literasi & Syiar'],
    accentHex: '#d97706',
    darkAccentHex: '#fbbf24',
    icon: Briefcase,
    angleDeg: 54
  },
  {
    id: 'pilar-4',
    number: '04',
    title: 'Pilar Literasi & Syiar Perkotaan',
    shortLabel: 'Syiar Perkotaan',
    subtitle: 'Dakwah Urban bagi Pemuda & Keluarga Pekerja',
    description:
      'Mengemas dakwah dan pendidikan Al-Qur’an secara relevan bagi masyarakat urban—termasuk generasi muda, keluarga pekerja, kampus, dan ruang publik perkotaan.',
    fieldIndicators: [
      'Kelas tahfidz & tahsin fleksibel bagi profesional dan mahasiswa',
      'Majelis Al-Qur’an di ruang publik, perkantoran & komunitas pemuda',
      'Pemanfaatan media digital & pelacakan hafalan terpadu'
    ],
    sadeshaLink: 'Menghidupkan suasana Qur’ani di keluarga & lingkungan warga',
    sakoshaRole: 'Merancang kampanye literasi urban & ruang publik se-kota',
    synergyWith: ['03. Sosial-Ekonomi', '05. Tata Kelola & Dampak'],
    accentHex: '#0284c7',
    darkAccentHex: '#38bdf8',
    icon: Megaphone,
    angleDeg: 126
  },
  {
    id: 'pilar-5',
    number: '05',
    title: 'Pilar Tata Kelola & Dampak',
    shortLabel: 'Tata Kelola',
    subtitle: 'Pemetaan Wilayah, Indikator & Pelaporan Berkala',
    description:
      'Menyusun pemetaan wilayah, indikator pembinaan, dan pelaporan berkala sehingga setiap titik kota memiliki kesinambungan kader, pemerataan sebaran, dan kejelasan manfaat.',
    fieldIndicators: [
      'Peta sebaran kelurahan, masjid & rasio hafidz binaan',
      'Kurikulum dan rubrik evaluasi capaian hafalan bersama',
      'Laporan dampak berkala yang transparan bagi mitra dan umat'
    ],
    sadeshaLink: 'Pendataan potensi warga, santri & kebutuhan tiap kelurahan',
    sakoshaRole: 'Dasbor evaluasi terukur & pemerataan kader antar-kecamatan',
    synergyWith: ['04. Literasi & Syiar', '01. Pembinaan & Mutu'],
    accentHex: '#4f46e5',
    darkAccentHex: '#818cf8',
    icon: BarChart3,
    angleDeg: 198
  }
];

interface SakoshaBlueprintProps {
  cityName?: string;
  onNavigateDeliverable?: (tab: SakoshaDeliverableTab) => void;
  onNavigateAppTab?: (tab: 'tajweed' | 'teacher' | 'thinkquran' | 'tracker') => void;
}

type BlueprintVisualMode = 'diagram' | 'tailwind-grid';

export const SakoshaBlueprint: React.FC<SakoshaBlueprintProps> = ({
  cityName = 'Ekosistem Perkotaan',
  onNavigateDeliverable,
  onNavigateAppTab
}) => {
  const [visualMode, setVisualMode] = useState<BlueprintVisualMode>('diagram');
  const [hoveredPillarId, setHoveredPillarId] = useState<string | null>(null);
  const [pinnedPillarId, setPinnedPillarId] = useState<string>('pilar-1');

  const activePillarId = hoveredPillarId ?? pinnedPillarId;
  const activePillar =
    SAKOSHA_FIVE_PILLARS.find((p) => p.id === activePillarId) ?? SAKOSHA_FIVE_PILLARS[0];
  const isHovering = hoveredPillarId !== null;
  const ActiveIcon = activePillar.icon;

  // Compute radial coordinates in SVG space (viewBox 640 x 500)
  const centerX = 320;
  const centerY = 248;
  const orbitRadius = 162;

  const nodePositions = useMemo(() => {
    return SAKOSHA_FIVE_PILLARS.map((pillar) => {
      const rad = (pillar.angleDeg * Math.PI) / 180;
      return {
        ...pillar,
        cx: Math.round(centerX + orbitRadius * Math.cos(rad)),
        cy: Math.round(centerY + orbitRadius * Math.sin(rad))
      };
    });
  }, []);

  // Polygon path linking the 5 pillars into a closed pentagonal synergy ring
  const pentagonPoints = useMemo(
    () => nodePositions.map((n) => `${n.cx},${n.cy}`).join(' '),
    [nodePositions]
  );

  const handleActionJump = (pillarId: string) => {
    if (pillarId === 'pilar-1' && onNavigateAppTab) {
      onNavigateAppTab('tajweed');
    } else if (pillarId === 'pilar-2' && onNavigateAppTab) {
      onNavigateAppTab('teacher');
    } else if (pillarId === 'pilar-3' && onNavigateDeliverable) {
      onNavigateDeliverable('proposal');
    } else if (pillarId === 'pilar-4' && onNavigateAppTab) {
      onNavigateAppTab('thinkquran');
    } else if (pillarId === 'pilar-5' && onNavigateDeliverable) {
      onNavigateDeliverable('institutional');
    }
  };

  const getActionLabel = (pillarId: string) => {
    switch (pillarId) {
      case 'pilar-1':
        return 'Buka Uji Tajwid AI';
      case 'pilar-2':
        return 'Buka Dashboard Pembina';
      case 'pilar-3':
        return 'Susun Skema Wakaf & Proposal';
      case 'pilar-4':
        return 'Buka Think Quran Urban';
      case 'pilar-5':
        return 'Lihat Pemetaan Simpul';
      default:
        return 'Lihat Detail';
    }
  };

  return (
    <section
      aria-label="Diagram Interaktif 5 Pilar SaKoSHa"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-6"
    >
      {/* Header & Mode Switch */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1 max-w-2xl">
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            <span>Diagram Blueprint 5 Pilar · {cityName}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight text-balance">
            Visualisasi Interaktif Lima Pilar Gerakan SaKoSHa
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Arahkan kursor (hover) atau pilih salah satu pilar pada diagram untuk melihat deskripsi lengkap, indikator lapangan, serta perannya dalam menghubungkan SaDeSHa dan SaKoSHa.
          </p>
        </div>

        {/* View Mode Segmented Toggle */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl self-start lg:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setVisualMode('diagram')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              visualMode === 'diagram'
                ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Orbit className="w-3.5 h-3.5" />
            <span>Diagram Konstelasi</span>
          </button>
          <button
            type="button"
            onClick={() => setVisualMode('tailwind-grid')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              visualMode === 'tailwind-grid'
                ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Kartu Blueprint</span>
          </button>
        </div>
      </div>

      {/* Quick Hover / Keyboard Access Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {SAKOSHA_FIVE_PILLARS.map((pillar) => {
          const isSelected = activePillarId === pillar.id;
          const isPinned = pinnedPillarId === pillar.id;
          const Icon = pillar.icon;

          return (
            <button
              key={pillar.id}
              type="button"
              onMouseEnter={() => setHoveredPillarId(pillar.id)}
              onMouseLeave={() => setHoveredPillarId(null)}
              onFocus={() => setHoveredPillarId(pillar.id)}
              onBlur={() => setHoveredPillarId(null)}
              onClick={() => setPinnedPillarId(pillar.id)}
              className={`text-left px-3 py-2.5 rounded-xl border transition-all duration-150 cursor-pointer flex items-center gap-2.5 ${
                isSelected
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-500/60 dark:border-emerald-500/50'
                  : 'bg-slate-50/70 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isSelected
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-400'
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400 flex items-center justify-between">
                  <span>{pillar.number}</span>
                  {isPinned && (
                    <span className="text-[10px] font-sans font-medium text-slate-500 dark:text-slate-400">
                      Terpilih
                    </span>
                  )}
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {pillar.shortLabel}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Two-Zone Interactive Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* LEFT ZONE: Interactive Visual Stage (7 cols) */}
        <div className="xl:col-span-7 flex flex-col justify-between gap-3">
          {visualMode === 'diagram' ? (
            <div className="relative rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden flex-1 flex flex-col justify-between">
              <svg
                viewBox="0 0 640 500"
                className="w-full h-auto block select-none"
                role="img"
                aria-label="Diagram Konstelasi Lima Pilar SaKoSHa"
              >
                <defs>
                  <pattern id="pilar-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path
                      d="M 24 0 L 0 0 0 24"
                      fill="none"
                      stroke="currentColor"
                      className="text-slate-200/70 dark:text-slate-800/50"
                      strokeWidth="0.75"
                    />
                  </pattern>
                </defs>

                {/* Architectural Grid Canvas */}
                <rect width="640" height="500" fill="url(#pilar-grid)" />

                {/* Concentric System Orbit Rings */}
                <circle
                  cx={centerX}
                  cy={centerY}
                  r={orbitRadius + 46}
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeDasharray="4 6"
                  strokeWidth="1"
                />
                <circle
                  cx={centerX}
                  cy={centerY}
                  r={orbitRadius}
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-300/90 dark:text-slate-700/70"
                  strokeWidth="1.2"
                />
                <circle
                  cx={centerX}
                  cy={centerY}
                  r={92}
                  fill="none"
                  stroke="currentColor"
                  className="text-emerald-500/20 dark:text-emerald-400/20"
                  strokeDasharray="3 4"
                  strokeWidth="1"
                />

                {/* Outer Pentagon Synergy Ring */}
                <polygon
                  points={pentagonPoints}
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-300 dark:text-slate-700"
                  strokeWidth="1.5"
                />

                {/* Radial Spokes from Center SaKoSHa Hub to Each Pillar */}
                {nodePositions.map((node) => {
                  const isActive = activePillarId === node.id;
                  return (
                    <line
                      key={`spoke-${node.id}`}
                      x1={centerX}
                      y1={centerY}
                      x2={node.cx}
                      y2={node.cy}
                      stroke={isActive ? node.accentHex : 'currentColor'}
                      className={
                        isActive
                          ? 'transition-all duration-200'
                          : 'text-slate-300 dark:text-slate-700 transition-all duration-200'
                      }
                      strokeWidth={isActive ? 2.75 : 1.25}
                      strokeOpacity={isActive ? 0.95 : 0.65}
                      strokeDasharray={isActive ? undefined : '4 3'}
                    />
                  );
                })}

                {/* Central SaKoSHa Hub */}
                <g>
                  <circle
                    cx={centerX}
                    cy={centerY}
                    r={62}
                    className="fill-white dark:fill-slate-900"
                    stroke={activePillar.accentHex}
                    strokeWidth="2.2"
                  />
                  <circle
                    cx={centerX}
                    cy={centerY}
                    r={54}
                    fill="none"
                    stroke={activePillar.accentHex}
                    strokeOpacity="0.22"
                    strokeWidth="1"
                  />
                  <text
                    x={centerX}
                    y={centerY - 22}
                    textAnchor="middle"
                    className="fill-emerald-700 dark:fill-emerald-400 text-[9.5px] font-mono font-bold tracking-wider"
                  >
                    EKOSISTEM KOTA
                  </text>
                  <text
                    x={centerX}
                    y={centerY - 3}
                    textAnchor="middle"
                    className="fill-slate-900 dark:fill-white text-[15px] font-bold"
                  >
                    SaKoSHa
                  </text>
                  <text
                    x={centerX}
                    y={centerY + 13}
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[9.5px]"
                  >
                    Satu Kota Satu Hafidz
                  </text>
                  <text
                    x={centerX}
                    y={centerY + 32}
                    textAnchor="middle"
                    className="fill-slate-700 dark:fill-slate-300 text-[9px] font-mono font-semibold"
                  >
                    Fokus: Pilar {activePillar.number}
                  </text>
                </g>

                {/* 5 Interactive Pillar Nodes */}
                {nodePositions.map((node) => {
                  const isActive = activePillarId === node.id;
                  const boxW = 148;
                  const boxH = 68;
                  const boxX = node.cx - boxW / 2;
                  const boxY = node.cy - boxH / 2;

                  return (
                    <g
                      key={node.id}
                      onMouseEnter={() => setHoveredPillarId(node.id)}
                      onMouseLeave={() => setHoveredPillarId(null)}
                      onFocus={() => setHoveredPillarId(node.id)}
                      onBlur={() => setHoveredPillarId(null)}
                      onClick={() => setPinnedPillarId(node.id)}
                      tabIndex={0}
                      role="button"
                      aria-pressed={pinnedPillarId === node.id}
                      aria-label={`${node.number}. ${node.title}`}
                      className="cursor-pointer focus:outline-none"
                      style={{
                        transform: isActive ? 'scale(1.03)' : 'scale(1)',
                        transformOrigin: `${node.cx}px ${node.cy}px`,
                        transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)'
                      }}
                    >
                      {/* Active Focus Halo */}
                      {isActive && (
                        <rect
                          x={boxX - 4}
                          y={boxY - 4}
                          width={boxW + 8}
                          height={boxH + 8}
                          rx="14"
                          fill="none"
                          stroke={node.accentHex}
                          strokeWidth="2"
                          strokeOpacity="0.85"
                        />
                      )}

                      {/* Node Card */}
                      <rect
                        x={boxX}
                        y={boxY}
                        width={boxW}
                        height={boxH}
                        rx="11"
                        className={
                          isActive
                            ? 'fill-white dark:fill-slate-900'
                            : 'fill-white/95 dark:fill-slate-900/95'
                        }
                        stroke={isActive ? node.accentHex : 'currentColor'}
                        strokeWidth={isActive ? 1.8 : 1}
                        style={
                          isActive
                            ? undefined
                            : { color: 'rgb(203 213 225 / 0.9)' }
                        }
                      />

                      {/* Accent Key Bar */}
                      <line
                        x1={boxX + 12}
                        y1={boxY + 11}
                        x2={boxX + 36}
                        y2={boxY + 11}
                        stroke={node.accentHex}
                        strokeWidth="3"
                        strokeLinecap="round"
                      />

                      <text
                        x={boxX + 44}
                        y={boxY + 15}
                        className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono font-bold tabular-nums"
                      >
                        PILAR {node.number}
                      </text>

                      <text
                        x={node.cx}
                        y={boxY + 36}
                        textAnchor="middle"
                        className="fill-slate-900 dark:fill-white text-[12px] font-bold"
                      >
                        {node.shortLabel}
                      </text>

                      <text
                        x={node.cx}
                        y={boxY + 53}
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[9.5px]"
                      >
                        {node.subtitle.split('&')[0].trim().slice(0, 22)}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Live Hover Description Callout Bar docked cleanly inside Diagram Frame */}
              <div
                aria-live="polite"
                className="border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-4 py-3.5 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                    <ActiveIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                      {activePillar.number}.
                    </span>
                    <span>{activePillar.title}</span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isHovering ? 'Pratinjau Hover Aktif' : 'Pilar Terpilih (Hover pilar lain untuk meninjau)'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activePillar.description}
                </p>
              </div>
            </div>
          ) : (
            /* Alternative Tailwind Architectural Grid View */
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 sm:p-5 space-y-4 flex-1 flex flex-col justify-between">
              {/* Top Foundation Banner */}
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    ARAHAN EKOSISTEM MAKRO
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    SaKoSHa · Satu Kota Satu Hafidz
                  </div>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Menyatukan simpul SaDeSHa menuju <em>Baldatun Thayyibatun wa Rabbun Ghafur</em>
                </div>
              </div>

              {/* 5 Tailwind Interactive Pillar Columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 flex-1">
                {SAKOSHA_FIVE_PILLARS.map((pillar) => {
                  const isActive = activePillarId === pillar.id;
                  const Icon = pillar.icon;

                  return (
                    <div
                      key={pillar.id}
                      onMouseEnter={() => setHoveredPillarId(pillar.id)}
                      onMouseLeave={() => setHoveredPillarId(null)}
                      onFocus={() => setHoveredPillarId(pillar.id)}
                      onBlur={() => setHoveredPillarId(null)}
                      onClick={() => setPinnedPillarId(pillar.id)}
                      tabIndex={0}
                      role="button"
                      aria-pressed={pinnedPillarId === pillar.id}
                      className={`p-4 rounded-xl border transition-all duration-150 cursor-pointer flex flex-col justify-between gap-3 ${
                        isActive
                          ? 'bg-white dark:bg-slate-900 border-emerald-500 dark:border-emerald-400 shadow-xs'
                          : 'bg-white/80 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                            PILAR {pillar.number}
                          </span>
                          <Icon
                            className={`w-4 h-4 ${
                              isActive
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-400'
                            }`}
                          />
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          {pillar.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {pillar.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {pillar.subtitle}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT ZONE: Detailed Pillar Inspector Deck (5 cols) */}
        <aside className="xl:col-span-5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="space-y-1">
                <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  Pilar {activePillar.number} · {activePillar.subtitle}
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                  {activePillar.title}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0">
                <ActiveIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {activePillar.description}
            </p>

            {/* Concrete Indicators */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Indikator &amp; Wujud Nyata di Lapangan
              </div>
              <ul className="space-y-2">
                {activePillar.fieldIndicators.map((ind, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{ind}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Dual-Scale Bridge (SaDeSHa <-> SaKoSHa) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400">
                  SIMPUL SaDeSHa (MIKRO)
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activePillar.sadeshaLink}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  PERAN SaKoSHa (MAKRO)
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activePillar.sakoshaRole}
                </p>
              </div>
            </div>

            {/* Inter-Pillar Synergy */}
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Sinergi Langsung dengan Pilar Lain</span>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-2">
                {activePillar.synergyWith.map((item, idx) => (
                  <React.Fragment key={item}>
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {item}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* Contextual Action Footer */}
          {(onNavigateAppTab || onNavigateDeliverable) && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Terhubung ke infrastruktur aplikasi
              </span>
              <button
                type="button"
                onClick={() => handleActionJump(activePillar.id)}
                className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{getActionLabel(activePillar.id)}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
};

export default SakoshaBlueprint;
