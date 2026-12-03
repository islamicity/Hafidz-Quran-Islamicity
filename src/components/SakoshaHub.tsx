import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Landmark,
  Briefcase,
  Megaphone,
  BarChart3,
  FileText,
  Network,
  Presentation,
  Copy,
  Check,
  Printer,
  Plus,
  Trash2,
  ExternalLink,
  CheckSquare,
  Square,
  ArrowRight,
  Compass
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SakoshaDeliverableTab, SakoshaSimpul } from '../types';
import { SakoshaBlueprint } from './SakoshaBlueprint';
import { SakoshaBlueprintVisualizer } from './SakoshaBlueprintVisualizer';

const STORAGE_SIMPUL_KEY = 'sakosha_simpul_map_v1';
const STORAGE_STEPS_KEY = 'sakosha_steps_done_v1';

const INITIAL_SIMPULS: SakoshaSimpul[] = [
  {
    id: 'smp-1',
    kecamatan: 'Kecamatan Coblong',
    kelurahanDesa: 'Kelurahan Dago (SaDeSHa)',
    rumahTahfidzMasjid: 'Masjid Al-Ikhlas & Rumah Tahfidz Dago',
    activeHafidz: 3,
    santriBinaan: 48,
    mitraFilantropi: 'Baitul Mal & Wakaf Warga',
    status: 'aktif'
  },
  {
    id: 'smp-2',
    kecamatan: 'Kecamatan Buahbatu',
    kelurahanDesa: 'Kelurahan Margasari (SaDeSHa)',
    rumahTahfidzMasjid: 'Masjid Agung Margasari',
    activeHafidz: 2,
    santriBinaan: 35,
    mitraFilantropi: 'LAZ Daerah & Komunitas',
    status: 'aktif'
  },
  {
    id: 'smp-3',
    kecamatan: 'Kecamatan Antapani',
    kelurahanDesa: 'Kelurahan Antapani Wetan (SaDeSHa)',
    rumahTahfidzMasjid: 'Rumah Qur’an SantriCity',
    activeHafidz: 1,
    santriBinaan: 22,
    mitraFilantropi: 'Swadaya Jamaah & Zakat Profesi',
    status: 'perintisan'
  }
];

const COMPARISON_ROWS = [
  {
    aspek: 'Basis Wilayah',
    sadesha: 'Desa / Kelurahan / Komunitas RW–RT',
    sakosha: 'Kota / Kecamatan / Kabupaten / Kawasan Metropolitan'
  },
  {
    aspek: 'Fokus Utama',
    sadesha: 'Pendampingan ibadah harian, majelis taklim, pembinaan anak & keluarga',
    sakosha: 'Integrasi program, pusat tahfidz rujukan, kolaborasi lintas lembaga & kebijakan publik'
  },
  {
    aspek: 'Kekuatan Khas',
    sadesha: 'Kedekatan emosional dan relasi personal langsung dengan warga',
    sakosha: 'Daya jangkau sistemik, standar mutu terkelola, serta jejaring sumber daya luas'
  },
  {
    aspek: 'Keterkaitan',
    sadesha: 'Fondasi & simpul mikro di lapangan',
    sakosha: 'Kerangka koordinasi & penguat ekosistem makro'
  }
];

const FIVE_PILLARS = [
  {
    number: '01',
    title: 'Pilar Pembinaan & Mutu Hafalan',
    subtitle: 'Itqan, Pemahaman Makna & Keteladanan Adab',
    description:
      'Menjaga kualitas hafalan (itqan), pemahaman makna Al-Qur’an, serta adab para hafidz agar menjadi teladan yang membumi di tengah dinamika kota.',
    indicators: [
      'Uji itqan berkala dengan sanad tajwid terstandar',
      'Kajian tadabbur & penerapan akhlak Qur’ani warga kota',
      'Halaqah muraja’ah lintas simpul kecamatan'
    ],
    icon: BookOpen
  },
  {
    number: '02',
    title: 'Pilar Ekosistem & Kelembagaan',
    subtitle: 'Jejaring Masjid, Rumah Tahfidz & Sekolah',
    description:
      'Menghubungkan rumah tahfidz, masjid, sekolah, komunitas, dan pemangku kepentingan daerah dalam satu jejaring pembinaan yang saling menguatkan.',
    indicators: [
      'Integrasi simpul SaDeSHa kelurahan ke koordinator kota',
      'Pusat tahfidz rujukan di setiap kecamatan',
      'Sinergi aktif dengan DKM masjid, sekolah, dan majelis taklim'
    ],
    icon: Landmark
  },
  {
    number: '03',
    title: 'Pilar Pemberdayaan Sosial-Ekonomi',
    subtitle: 'Kemandirian & Keterampilan Abad Digital',
    description:
      'Membekali para hafidz dan pengelola program dengan keterampilan hidup, literasi digital/manajerial, serta skema dukungan berkelanjutan agar peran mereka kokoh secara mandiri.',
    indicators: [
      'Pelatihan literasi digital, manajemen dakwah, dan kewirausahaan',
      'Skema kafalah berbasis wakaf produktif, zakat, dan filantropi',
      'Inkubasi kemandirian ekonomi pengelola rumah tahfidz'
    ],
    icon: Briefcase
  },
  {
    number: '04',
    title: 'Pilar Literasi & Syiar Perkotaan',
    subtitle: 'Dakwah Urban bagi Pemuda & Keluarga Pekerja',
    description:
      'Mengemas dakwah dan pendidikan Al-Qur’an secara relevan bagi masyarakat urban—termasuk generasi muda, keluarga pekerja, dan ruang publik.',
    indicators: [
      'Kelas tahfidz & tahsin fleksibel bagi profesional dan mahasiswa',
      'Majelis Al-Qur’an di ruang publik, perkantoran, dan komunitas pemuda',
      'Pemanfaatan media digital & sistem pelacakan hafalan terpadu'
    ],
    icon: Megaphone
  },
  {
    number: '05',
    title: 'Pilar Tata Kelola & Dampak',
    subtitle: 'Pemetaan Wilayah, Indikator & Pelaporan Berkala',
    description:
      'Menyusun pemetaan wilayah, indikator pembinaan, dan pelaporan berkala sehingga setiap titik kota memiliki kesinambungan kader dan kejelasan manfaat.',
    indicators: [
      'Peta sebaran kelurahan, masjid, dan rasio hafidz binaan',
      'Kurikulum dan rubrik evaluasi capaian hafalan bersama',
      'Laporan dampak berkala yang transparan bagi mitra dan umat'
    ],
    icon: BarChart3
  }
];

const HIKMAH_FADHILAH = [
  {
    number: '01',
    title: 'Keseimbangan Spiritual & Kemakmuran',
    detail:
      'Kemajuan kota dan desa diarahkan agar tidak tercerabut dari nilai tauhid, kejujuran, dan amanah, sehingga kesejahteraan material berjalan seiring dengan ketenangan batin.'
  },
  {
    number: '02',
    title: 'Ketahanan Sosial Komunitas',
    detail:
      'Kehadiran para penjaga Al-Qur’an di tengah warga membantu merawat kohesi sosial, kepedulian terhadap yang lemah, serta penyelesaian persoalan keluarga dan masyarakat secara bijak.'
  },
  {
    number: '03',
    title: 'Kaderisasi Berkelanjutan',
    detail:
      'Terbentuknya mata rantai pembina dari tingkat kelurahan/desa hingga kecamatan dan kota membuat estafet pendidikan Al-Qur’an tidak bergantung pada satu tokoh semata.'
  },
  {
    number: '04',
    title: 'Keberkahan Lingkungan & Aktivitas',
    detail:
      'Menghidupkan bacaan, kajian, dan pengamalan Al-Qur’an di ruang-ruang kehidupan menumbuhkan suasana yang meneduhkan dan menguatkan budaya saling menasihati dalam kebaikan dan kesabaran.'
  }
];

const INITIAL_IMPLEMENTATION_STEPS = [
  {
    id: 'step-1',
    number: '01',
    title: 'Pemetaan Kebutuhan & Potensi',
    description:
      'Mendata jumlah kelurahan/kecamatan, rumah tahfidz/masjid yang ada, serta kebutuhan pendampingan di tiap wilayah kota.'
  },
  {
    id: 'step-2',
    number: '02',
    title: 'Penetapan Standar & Kurikulum Bersama',
    description:
      'Menyepakati standar pembinaan hafalan (itqan & tajwid), akhlak, dan peran sosial para hafidz di lapangan.'
  },
  {
    id: 'step-3',
    number: '03',
    title: 'Kemitraan Lintas Simpul',
    description:
      'Menjalin sinergi antara pengelola tahfidz, pengurus masjid/komunitas, lembaga filantropi/wakaf/zakat, dan institusi pendidikan.'
  },
  {
    id: 'step-4',
    number: '04',
    title: 'Pendampingan & Evaluasi Berkala',
    description:
      'Mengadakan halaqah pembinaan berkala bagi para hafidz sekaligus memantau perkembangan penerima manfaat di tiap titik.'
  }
];

export const SakoshaHub: React.FC = () => {
  const { setActiveTab, addXP } = useApp();

  const [activeDeliverable, setActiveDeliverable] = useState<SakoshaDeliverableTab>('blueprint');
  const [selectedPillarIdx, setSelectedPillarIdx] = useState<number>(0);

  // Persistent Implementation Steps Checklist
  const [completedStepIds, setCompletedStepIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_STEPS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return ['step-1'];
  });

  // Persistent Simpul Mapping
  const [simpuls, setSimpuls] = useState<SakoshaSimpul[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SIMPUL_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return INITIAL_SIMPULS;
  });

  // Add New Simpul Form
  const [newKecamatan, setNewKecamatan] = useState('');
  const [newKelurahan, setNewKelurahan] = useState('');
  const [newMasjid, setNewMasjid] = useState('');
  const [newHafidzCount, setNewHafidzCount] = useState('1');
  const [newSantriCount, setNewSantriCount] = useState('20');
  const [newMitra, setNewMitra] = useState('Wakaf & Jamaah Masjid');

  // Proposal Customizer State
  const [cityName, setCityName] = useState('Kota SantriCity / Bandung Raya');
  const [districtCount, setDistrictCount] = useState(30);
  const [villageCount, setVillageCount] = useState(151);
  const [targetHafidzPerNode, setTargetHafidzPerNode] = useState(1);
  const [fundingScheme, setFundingScheme] = useState('Sinergi Wakaf Produktif, Zakat, Infaq Komunitas & CSR');
  const [leadOrganization, setLeadOrganization] = useState('Koalisi Simpul SaKoSHa & Majelis SantriCity');

  // Copy states
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SIMPUL_KEY, JSON.stringify(simpuls));
    } catch (e) {
      console.warn(e);
    }
  }, [simpuls]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_STEPS_KEY, JSON.stringify(completedStepIds));
    } catch (e) {
      console.warn(e);
    }
  }, [completedStepIds]);

  const toggleStep = (stepId: string) => {
    setCompletedStepIds(prev => {
      const exists = prev.includes(stepId);
      if (!exists) {
        addXP(20, 'Menandai Kemajuan Implementasi SaKoSHa');
        return [...prev, stepId];
      }
      return prev.filter(id => id !== stepId);
    });
  };

  const handleAddSimpul = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKecamatan.trim() || !newKelurahan.trim() || !newMasjid.trim()) return;

    const item: SakoshaSimpul = {
      id: `smp-${Date.now()}`,
      kecamatan: newKecamatan.trim(),
      kelurahanDesa: newKelurahan.trim(),
      rumahTahfidzMasjid: newMasjid.trim(),
      activeHafidz: Math.max(0, parseInt(newHafidzCount, 10) || 0),
      santriBinaan: Math.max(0, parseInt(newSantriCount, 10) || 0),
      mitraFilantropi: newMitra.trim() || 'Swadaya Jamaah',
      status: 'perintisan'
    };

    setSimpuls(prev => [item, ...prev]);
    setNewKecamatan('');
    setNewKelurahan('');
    setNewMasjid('');
    addXP(25, 'Menambahkan Simpul Wilayah SaKoSHa');
  };

  const handleRemoveSimpul = (id: string) => {
    setSimpuls(prev => prev.filter(s => s.id !== id));
  };

  const summaryStats = useMemo(() => {
    const totalSimpul = simpuls.length;
    const totalHafidz = simpuls.reduce((acc, s) => acc + s.activeHafidz, 0);
    const totalSantri = simpuls.reduce((acc, s) => acc + s.santriBinaan, 0);
    const activeNodes = simpuls.filter(s => s.status === 'aktif').length;
    return { totalSimpul, totalHafidz, totalSantri, activeNodes };
  }, [simpuls]);

  const totalTargetHafidz = villageCount * targetHafidzPerNode;

  const proposalText = useMemo(() => {
    return `BISMILLAHIRRAHMANIRRAHIM
KERANGKA PROPOSAL PROGRAM GERAKAN SATU KOTA SATU HAFIDZ (SaKoSHa)
Integrasi Ekosistem SaDeSHa (Satu Desa Satu Hafidz) Menuju Baldatun Thayyibatun wa Rabbun Ghafur

Pengusul / Inisiator: ${leadOrganization}
Wilayah Target: ${cityName} (${districtCount} Kecamatan · ${villageCount} Kelurahan/Desa)
Komunitas Koordinasi: https://t.me/SantriCity313/8128/13425

1. LATAR BELAKANG & KONSEP DASAR
Satu Kota Satu Hafidz (SaKoSHa) adalah perluasan skala dan strategi kelembagaan dari gerakan Satu Desa Satu Hafidz (SaDeSHa). SaKoSHa tidak menggantikan SaDeSHa, melainkan menyatukan simpul-simpul desa/kelurahan di bawah satu arah pembinaan kota agar penjagaan hafalan Al-Qur'an, pembinaan akhlak, dan keteladanan keilmuan tumbuh terstruktur, terukur, dan berkelanjutan.

2. TARGET KEBUTUHAN WILAYAH (${cityName})
- Cakupan Kecamatan: ${districtCount} Kecamatan
- Cakupan Simpul Kelurahan/Desa (SaDeSHa): ${villageCount} Titik
- Target Minimal Hafidz Pembina: ${totalTargetHafidz} Hafidz (${targetHafidzPerNode} Hafidz per simpul kelurahan/desa)
- Skema Dukungan Harta & Jiwaraga: ${fundingScheme}

3. LIMA PILAR UTAMA GERAKAN SaKoSHa
01. Pilar Pembinaan & Mutu Hafalan: Penjagaan itqan, pemahaman makna, dan adab para hafidz.
02. Pilar Ekosistem & Kelembagaan: Sinergi rumah tahfidz, masjid, sekolah, komunitas, dan pemangku daerah.
03. Pilar Pemberdayaan Sosial-Ekonomi: Keterampilan hidup, literasi digital/manajerial, dan kafalah berkelanjutan.
04. Pilar Literasi & Syiar Perkotaan: Dakwah Al-Qur'an urban bagi pemuda, keluarga pekerja, dan ruang publik.
05. Pilar Tata Kelola & Dampak: Pemetaan wilayah, indikator pembinaan, dan pelaporan berkala.

4. EMPAT LANGKAH IMPLEMENTASI AWAL
1) Pemetaan kebutuhan & potensi masjid/rumah tahfidz di ${districtCount} kecamatan.
2) Penetapan standar, kurikulum itqan, dan peran sosial hafidz bersama.
3) Kemitraan lintas simpul (DKM masjid, komunitas, lembaga zakat/wakaf, institusi pendidikan).
4) Halaqah pendampingan & evaluasi dampak berkala di tiap titik kota.`;
  }, [leadOrganization, cityName, districtCount, villageCount, totalTargetHafidz, targetHafidzPerNode, fundingScheme]);

  const infographicShareText = useMemo(() => {
    return `*INFOGRAFIS GERAKAN SaKoSHa & SaDeSHa*
Bismillahirrahmanirrahim

*SaDeSHa (Satu Desa Satu Hafidz)* -> Fondasi & simpul mikro di tingkat Desa/Kelurahan/RW-RT.
*SaKoSHa (Satu Kota Satu Hafidz)* -> Kerangka koordinasi, pusat tahfidz rujukan, & penguat ekosistem Kota/Kabupaten.

*5 PILAR UTAMA SaKoSHa:*
1. Pembinaan & Mutu Hafalan (Itqan, Makna, Adab)
2. Ekosistem & Kelembagaan (Masjid, Rumah Tahfidz, Sekolah)
3. Pemberdayaan Sosial-Ekonomi (Literasi Digital & Kafalah Mandiri)
4. Literasi & Syiar Perkotaan (Pemuda, Pekerja, Ruang Publik)
5. Tata Kelola & Dampak (Pemetaan Wilayah & Pelaporan Berkala)

*4 LANGKAH AWAL TERUKUR:*
- Pemetaan Kecamatan/Kelurahan & Masjid/Rumah Tahfidz
- Penetapan Standar & Kurikulum Bersama
- Kemitraan Lintas Simpul (Masjid, Zakat, Wakaf, Pendidikan)
- Halaqah Pendampingan & Evaluasi Berkala

Mari berjihad di jalan Allah dengan harta dan jiwa raga menuju *Baldatun Thayyibatun wa Rabbun Ghafur*.
Bergabung & berdiskusi di Telegram: https://t.me/SantriCity313/8128/13425`;
  }, []);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  const activePillar = FIVE_PILLARS[selectedPillarIdx];
  const ActivePillarIcon = activePillar.icon;

  return (
    <div className="space-y-8 pb-12">
      {/* Institutional Editorial Hero */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-3 max-w-3xl">
            <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 flex flex-wrap items-center gap-2">
              <span>Bismillahirrahmanirrahim</span>
              <span aria-hidden="true">·</span>
              <span>Gerakan Peradaban Qur’ani Perkotaan</span>
              <span aria-hidden="true">·</span>
              <span>Integrasi SaDeSHa – SaKoSHa</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance leading-tight">
              Satu Kota Satu Hafidz (SaKoSHa) sebagaimana SaDeSHa
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Perluasan skala dan strategi kelembagaan dari akar rumput desa/kelurahan menuju ekosistem perkotaan yang terstruktur, terukur, dan berkelanjutan menuju <em>Baldatun Thayyibatun wa Rabbun Ghafur</em>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="https://t.me/SantriCity313/8128/13425"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>Diskusi Telegram SantriCity</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              onClick={() => setActiveDeliverable('proposal')}
              className="px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Susun Proposal Mitra</span>
            </button>
          </div>
        </div>

        {/* Clean 4-Metric Operational Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Simpul Wilayah Terdata</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {summaryStats.totalSimpul}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {summaryStats.activeNodes} titik aktif membina
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Hafidz Pembina Aktif</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
              {summaryStats.totalHafidz}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Penjaga mutu & adab warga
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Warga & Santri Binaan</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {summaryStats.totalSantri}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Lintas usia di masjid & rumah tahfidz
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Kesiapan Implementasi</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400 mt-1">
              {completedStepIds.length}/4
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Langkah awal terukur selesai
            </div>
          </div>
        </div>
      </section>

      {/* Segmented Control: Choose Deliverable / View */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          {[
            { id: 'blueprint', label: 'Visualisasi Blueprint', icon: Compass },
            { id: 'overview', label: 'Konsep & 5 Pilar', icon: BookOpen },
            { id: 'proposal', label: 'Kerangka Proposal', icon: FileText },
            { id: 'institutional', label: 'Kelembagaan & Pemetaan', icon: Network },
            { id: 'infographic', label: 'Infografis Ringkas', icon: Presentation }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeDeliverable === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveDeliverable(tab.id as SakoshaDeliverableTab)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400">
          Siap dipresentasikan kepada mitra, DKM masjid, lembaga wakaf, dan komunitas
        </div>
      </div>

      {/* TAB 0: VISUALISASI BLUEPRINT SISTEMIK */}
      {activeDeliverable === 'blueprint' && (
        <div className="space-y-8">
          <SakoshaBlueprint
            cityName={cityName}
            onNavigateDeliverable={setActiveDeliverable}
            onNavigateAppTab={(tab) => setActiveTab(tab)}
          />
          <SakoshaBlueprintVisualizer
            simpuls={simpuls}
            cityName={cityName}
            districtCount={districtCount}
            villageCount={villageCount}
            targetHafidzPerNode={targetHafidzPerNode}
            completedStepsCount={completedStepIds.length}
            onNavigateTab={setActiveDeliverable}
          />
        </div>
      )}

      {/* TAB 1: KONSEP, PERBANDINGAN, 5 PILAR, HIKMAH */}
      {activeDeliverable === 'overview' && (
        <div className="space-y-8">
          {/* 1. Perbandingan Skala & Peran: SaDeSHa vs SaKoSHa */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="space-y-1">
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                01. Perbandingan Skala & Peran
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                SaDeSHa (Satu Desa Satu Hafidz) vs. SaKoSHa (Satu Kota Satu Hafidz)
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
                Dalam praktiknya, SaKoSHa tidak menggantikan SaDeSHa, melainkan menyatukan simpul-simpul desa/kelurahan di bawah satu arah pembinaan kota agar tidak berjalan terpisah-pisah.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-3 pr-4 font-semibold w-1/5">Aspek</th>
                    <th className="py-3 px-4 font-semibold w-2/5 text-slate-800 dark:text-slate-200">
                      SaDeSHa (Satu Desa Satu Hafidz)
                    </th>
                    <th className="py-3 pl-4 font-semibold w-2/5 text-emerald-700 dark:text-emerald-400">
                      SaKoSHa (Satu Kota Satu Hafidz)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.aspek} className="align-top">
                      <td className="py-4 pr-4 font-semibold text-slate-900 dark:text-white">
                        {row.aspek}
                      </td>
                      <td className="py-4 px-4 text-slate-600 dark:text-slate-300 leading-relaxed">
                        {row.sadesha}
                      </td>
                      <td className="py-4 pl-4 text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
                        {row.sakosha}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 2. Lima Pilar Utama Gerakan SaKoSHa */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="space-y-1">
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                02. Arsitektur Gerakan Perkotaan
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Lima Pilar Utama Gerakan SaKoSHa
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
                Pilih masing-masing pilar untuk meninjau arah pembinaan dan indikator operasionalnya di perkotaan.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Pillar Selector List (5 cols) */}
              <div className="lg:col-span-5 divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {FIVE_PILLARS.map((pillar, idx) => {
                  const Icon = pillar.icon;
                  const isSelected = idx === selectedPillarIdx;
                  return (
                    <button
                      key={pillar.number}
                      onClick={() => setSelectedPillarIdx(idx)}
                      className={`w-full text-left p-4 transition-colors flex items-start gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/40'
                          : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span className={`font-mono text-xs font-bold tabular-nums mt-0.5 ${
                        isSelected ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'
                      }`}>
                        {pillar.number}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm font-bold ${
                          isSelected ? 'text-emerald-900 dark:text-emerald-200' : 'text-slate-900 dark:text-slate-100'
                        }`}>
                          {pillar.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          {pillar.subtitle}
                        </div>
                      </div>
                      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isSelected ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                      }`} />
                    </button>
                  );
                })}
              </div>

              {/* Selected Pillar Detail Canvas (7 cols) */}
              <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-700/70">
                  <div>
                    <div className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                      Pilar {activePillar.number} · {activePillar.subtitle}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                      {activePillar.title}
                    </h3>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <ActivePillarIcon className="w-5 h-5" />
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activePillar.description}
                </p>

                <div className="space-y-2.5 pt-2">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Indikator & Wujud Nyata di Lapangan:
                  </div>
                  <ul className="space-y-2">
                    {activePillar.indicators.map((ind, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{ind}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Contextual link to app tools */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-700/70 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Dukung pilar ini dengan infrastruktur digital Hafidz Quran Islamicity:
                  </span>
                  <div className="flex items-center gap-2">
                    {selectedPillarIdx === 0 && (
                      <button
                        onClick={() => setActiveTab('tajweed')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Buka Uji Tajwid AI</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {(selectedPillarIdx === 1 || selectedPillarIdx === 4) && (
                      <button
                        onClick={() => setActiveTab('teacher')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Buka Dashboard Pembina</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {selectedPillarIdx === 2 && (
                      <button
                        onClick={() => setActiveDeliverable('proposal')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Skema Wakaf & Mitra</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {selectedPillarIdx === 3 && (
                      <button
                        onClick={() => setActiveTab('thinkquran')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Buka Think Quran Urban</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Hikmah & Fadhilah Menuju Baldatun Thayyibatun wa Rabbun Ghafur */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="space-y-1">
              <div className="text-xs font-medium text-amber-700 dark:text-amber-400">
                03. Hikmah & Fadhilah Peradaban
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Menuju Baldatun Thayyibatun wa Rabbun Ghafur
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
                Menghubungkan SaKoSHa dan SaDeSHa dengan cita-cita negeri yang baik, makmur, dan berada dalam ampunan serta rida Allah menempatkan Al-Qur’an bukan sekadar simbol seremonial, melainkan kompas nilai kehidupan bermasyarakat.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {HIKMAH_FADHILAH.map((item) => (
                <div key={item.number} className="pb-4 border-b border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    {item.number}.
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: KERANGKA PROPOSAL PROGRAM */}
      {activeDeliverable === 'proposal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Customizer Inputs (5 Cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Kustomisasi Dokumen Mitra
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                Parameter Kerangka Proposal SaKoSHa
              </h2>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Kota / Kabupaten Sasaran
                </label>
                <input
                  type="text"
                  value={cityName}
                  onChange={(e) => setCityName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Lembaga / Koalisi Pengusul
                </label>
                <input
                  type="text"
                  value={leadOrganization}
                  onChange={(e) => setLeadOrganization(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kecamatan
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={districtCount}
                    onChange={(e) => setDistrictCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Desa/Kel.
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={villageCount}
                    onChange={(e) => setVillageCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Hafidz/Titik
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={targetHafidzPerNode}
                    onChange={(e) => setTargetHafidzPerNode(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Skema Jihad Harta & Dukungan Mitra
                </label>
                <input
                  type="text"
                  value={fundingScheme}
                  onChange={(e) => setFundingScheme(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
              <button
                onClick={() => handleCopy('proposal', proposalText)}
                className="flex-1 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {copiedId === 'proposal' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedId === 'proposal' ? 'Naskah Disalin' : 'Salin Naskah Proposal'}</span>
              </button>

              <button
                onClick={() => window.print()}
                className="py-2.5 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak PDF</span>
              </button>
            </div>
          </div>

          {/* Right: Live Formatted Proposal Preview (7 Cols) */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                DOKUMEN KERANGKA PROPOSAL PROGRAM · SaKoSHa
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Gerakan Satu Kota Satu Hafidz ({cityName})
              </h3>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Pengusul: {leadOrganization} · Target: <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">{totalTargetHafidz} Hafidz</span> pada {villageCount} Simpul SaDeSHa
              </div>
            </div>

            <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">
                  I. Ringkasan Eksekutif & Sinergi SaDeSHa
                </h4>
                <p>
                  Program SaKoSHa di <strong>{cityName}</strong> mengorkestrasi seluruh simpul desa/kelurahan (SaDeSHa) di {districtCount} kecamatan agar pembinaan hafidz memiliki standar itqan yang seragam, pusat rujukan tahfidz tingkat kecamatan, serta skema pemberdayaan yang berkelanjutan.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">
                  II. Struktur Dukungan Harta & Jiwaraga
                </h4>
                <p>
                  Dukungan dijalankan melalui pola <strong>{fundingScheme}</strong> dengan prinsip jihad harta (wakaf produktif, kafalah guru tahfidz, fasilitas mushaf & digital) dan jihad jiwaraga (kaderisasi {totalTargetHafidz} hafidz aktif sebagai pembina akhlak warga di {villageCount} titik).
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-2">
                  III. Matriks Deliverables 5 Pilar
                </h4>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                  {FIVE_PILLARS.map((p) => (
                    <div key={p.number} className="p-3 flex items-start gap-3 text-xs">
                      <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">{p.number}</span>
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">{p.title}: </span>
                        <span className="text-slate-600 dark:text-slate-300">{p.description}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DESAIN KELEMBAGAAN & PEMETAAN TERUKUR */}
      {activeDeliverable === 'institutional' && (
        <div className="space-y-8">
          {/* Institutional Governance Flow */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
            <div>
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Desain Kelembagaan & Operasional
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                Mata Rantai Pembinaan dari Tingkat Kota hingga RW–RT
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  TINGKAT 1 · KOTA / KABUPATEN
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Sekretariat & Dewan Mutu SaKoSHa
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Menetapkan kurikulum itqan bersama, mengoordinasikan lembaga wakaf/zakat & kebijakan publik, serta menyelenggarakan pelaporan dampak lintas kota.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  TINGKAT 2 · KECAMATAN
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Pusat Tahfidz Rujukan & Halaqah Pembina
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Menjadi pusat tasmik, pelatihan metodologi muraja’ah & digital bagi para hafidz penggerak desa/kelurahan, serta pendampingan evaluasi bulanan.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <div className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400">
                  TINGKAT 3 · DESA / KELURAHAN (SaDeSHa)
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Masjid, Rumah Tahfidz & Komunitas RW–RT
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Garda terdepan pendampingan ibadah harian, majelis taklim keluarga, pembinaan anak/remaja, dan penjagaan kohesi sosial warga secara langsung.
                </p>
              </div>
            </div>
          </section>

          {/* 4 Langkah Awal Implementasi Checklist */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  04. Langkah Awal Implementasi yang Terukur
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Checklist Kesiapan Operasional Lapangan
                </h3>
              </div>
              <span className="text-xs font-mono tabular-nums font-bold text-slate-700 dark:text-slate-300">
                {completedStepIds.length} / 4 Tahap Selesai
              </span>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {INITIAL_IMPLEMENTATION_STEPS.map((step) => {
                const isDone = completedStepIds.includes(step.id);
                return (
                  <button
                    key={step.id}
                    onClick={() => toggleStep(step.id)}
                    className="w-full py-3.5 text-left flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded-lg transition-colors cursor-pointer"
                  >
                    {isDone ? (
                      <CheckSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className={`text-sm font-bold ${isDone ? 'text-emerald-800 dark:text-emerald-300 line-through' : 'text-slate-900 dark:text-white'}`}>
                        {step.number}. {step.title}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Pemetaan Simpul Wilayah (Rumah Tahfidz & Masjid) */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
            <div>
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Basis Data Wilayah Aktif
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Pemetaan Simpul Kelurahan/Desa, Masjid & Rumah Tahfidz
              </h3>
            </div>

            {/* Add Simpul Form */}
            <form onSubmit={handleAddSimpul} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs">
              <input
                type="text"
                required
                value={newKecamatan}
                onChange={(e) => setNewKecamatan(e.target.value)}
                placeholder="Kecamatan (mis. Sukajadi)"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
              <input
                type="text"
                required
                value={newKelurahan}
                onChange={(e) => setNewKelurahan(e.target.value)}
                placeholder="Desa/Kelurahan SaDeSHa"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
              <input
                type="text"
                required
                value={newMasjid}
                onChange={(e) => setNewMasjid(e.target.value)}
                placeholder="Nama Masjid / Rumah Tahfidz"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white lg:col-span-2"
              />
              <input
                type="number"
                min={0}
                value={newHafidzCount}
                onChange={(e) => setNewHafidzCount(e.target.value)}
                placeholder="Jml Hafidz"
                title="Jumlah Hafidz Pembina"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono tabular-nums"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Simpul</span>
              </button>
            </form>

            {/* Simpuls Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3 font-semibold">Kecamatan & Simpul SaDeSHa</th>
                    <th className="py-2.5 px-3 font-semibold">Masjid / Rumah Tahfidz</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Hafidz</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Santri Binaan</th>
                    <th className="py-2.5 px-3 font-semibold">Mitra Dukungan</th>
                    <th className="py-2.5 pl-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {simpuls.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 pr-3">
                        <div className="font-bold text-slate-900 dark:text-white">{s.kelurahanDesa}</div>
                        <div className="text-slate-500 dark:text-slate-400">{s.kecamatan}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                        {s.rumahTahfidzMasjid}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                        {s.activeHafidz}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                        {s.santriBinaan}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                        {s.mitraFilantropi}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          onClick={() => handleRemoveSimpul(s.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-md transition-colors cursor-pointer"
                          title="Hapus simpul"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: INFOGRAFIS RINGKAS SIAP PRESENTASI */}
      {activeDeliverable === 'infographic' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Infografis Ringkas SaKoSHa & SaDeSHa
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Format satu layar siap presentasi atau dibagikan ke WhatsApp & Telegram mitra.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleCopy('infographic', infographicShareText)}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {copiedId === 'infographic' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedId === 'infographic' ? 'Ringkasan Disalin!' : 'Salin Ringkasan Telegram/WA'}</span>
              </button>

              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Infografis</span>
              </button>
            </div>
          </div>

          {/* Presentation Canvas */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2 pb-6 border-b border-slate-200 dark:border-slate-800">
              <div className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                BISMILLAHIRRAHMANIRRAHIM · PETA EKOSISTEM PERADABAN QUR’ANI
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                SaDeSHa + SaKoSHa: Menuju Baldatun Thayyibatun wa Rabbun Ghafur
              </h3>
            </div>

            {/* Dual Bridge Visual */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <div className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                  SIMPUL MIKRO LAPANGAN
                </div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">
                  SaDeSHa · Satu Desa Satu Hafidz
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Desa / Kelurahan / RW–RT · Kedekatan emosional warga, pendampingan ibadah harian, majelis taklim, serta pembinaan anak & keluarga.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-emerald-500/40 bg-emerald-50/50 dark:bg-emerald-950/30 space-y-2">
                <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  EKOSISTEM MAKRO KOTA
                </div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">
                  SaKoSHa · Satu Kota Satu Hafidz
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  Kota / Kecamatan / Kawasan Metropolitan · Standar mutu terkelola, pusat tahfidz rujukan, kolaborasi lintas lembaga, dan jejaring sumber daya luas.
                </p>
              </div>
            </div>

            {/* 5 Pillars Grid */}
            <div className="space-y-3">
              <div className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                5 PILAR UTAMA GERAKAN SaKoSHa
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {FIVE_PILLARS.map((p) => (
                  <div key={p.number} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      {p.number}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {p.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {p.subtitle}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4 Steps Strip */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                4 LANGKAH AWAL TERUKUR
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {INITIAL_IMPLEMENTATION_STEPS.map((st) => (
                  <div key={st.id} className="space-y-1">
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {st.number}. {st.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {st.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
