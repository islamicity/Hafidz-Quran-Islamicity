import React, { useState, useMemo } from 'react';
import {
  Layers,
  ShieldCheck,
  GitBranch,
  Award,
  BookOpen,
  Landmark,
  Briefcase,
  Megaphone,
  BarChart3,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  CheckCircle2,
  SlidersHorizontal,
  Compass
} from 'lucide-react';
import {
  BlueprintFlowLayer,
  BlueprintNodeId,
  QualityTierId,
  SakoshaDeliverableTab,
  SakoshaSimpul
} from '../types';

interface SakoshaBlueprintVisualizerProps {
  simpuls: SakoshaSimpul[];
  cityName: string;
  districtCount: number;
  villageCount: number;
  targetHafidzPerNode: number;
  completedStepsCount: number;
  onNavigateTab?: (tab: SakoshaDeliverableTab) => void;
}

interface BlueprintNodeSpec {
  id: BlueprintNodeId;
  tierLabel: string;
  tierKey: 'makro' | 'meso' | 'mikro' | 'mitra';
  title: string;
  shortTitle: string;
  subtitle: string;
  roleSummary: string;
  qualityGates: string[];
  upstreamExchange: string;
  peerExchange: string;
  downstreamExchange: string;
  pillarIndices: number[];
  x: number;
  y: number;
  w: number;
  h: number;
}

interface BlueprintEdgeSpec {
  id: string;
  from: BlueprintNodeId;
  to: BlueprintNodeId;
  layer: Exclude<BlueprintFlowLayer, 'all'>;
  bidirectional?: boolean;
  label: string;
  d: string;
}

const FLOW_LAYERS: { id: BlueprintFlowLayer; label: string; description: string }[] = [
  {
    id: 'all',
    label: 'Semua Aliran Sistem',
    description: 'Menampilkan seluruh jalur komando mutu, kolaborasi lintas wilayah, dan aliran sumber daya.'
  },
  {
    id: 'quality',
    label: 'Standar Mutu & Kurikulum',
    description: 'Alur penetapan kurikulum itqan, akreditasi tajwid, dan evaluasi tasmik berjenjang.'
  },
  {
    id: 'collaboration',
    label: 'Kolaborasi Antar-Wilayah',
    description: 'Pertukaran penguji sanad, perbantuan hafidz lintas kecamatan, dan halaqah gabungan.'
  },
  {
    id: 'resources',
    label: 'Wakaf, Kafalah & Digital',
    description: 'Distribusi wakaf produktif, zakat, CSR, dan sinkronisasi data pelaporan wilayah.'
  }
];

const PILLAR_SYSTEM_SPECS = [
  {
    idx: 0,
    number: '01',
    title: 'Pembinaan & Mutu Hafalan',
    icon: BookOpen,
    input: 'Kader hafidz kota & kurikulum sanad tajwid terpadu',
    process: 'Tasmik 30 juz berkala, kajian tadabbur & pembinaan adab',
    output: 'Hafidz mutqin (tajwid >= 90%) yang membumi sebagai teladan',
    impact: 'Terjaganya otentisitas bacaan & keteladanan akhlak warga kota',
    nodes: ['kota-hub', 'kecamatan-a', 'koridor-lintas', 'kecamatan-b', 'kelurahan-1'] as BlueprintNodeId[]
  },
  {
    idx: 1,
    number: '02',
    title: 'Ekosistem & Kelembagaan',
    icon: Landmark,
    input: 'DKM masjid, rumah tahfidz, sekolah & simpul SaDeSHa RW-RT',
    process: 'Integrasi pusat tahfidz rujukan kecamatan & koordinator kota',
    output: 'Jejaring kelembagaan berlapis tanpa tumpang tindih program',
    impact: 'Estafet pembinaan tidak bertumpu pada satu figur semata',
    nodes: ['kota-hub', 'kecamatan-a', 'kecamatan-b', 'kelurahan-1', 'kelurahan-2', 'kelurahan-3'] as BlueprintNodeId[]
  },
  {
    idx: 2,
    number: '03',
    title: 'Pemberdayaan Sosial-Ekonomi',
    icon: Briefcase,
    input: 'Lembaga zakat/wakaf, CSR mitra & potensi ekonomi pengelola',
    process: 'Pelatihan literasi digital, manajemen & skema wakaf produktif',
    output: 'Kafalah hafidz berkelanjutan & kemandirian rumah tahfidz',
    impact: 'Hafidz kokoh berkhidmat penuh tanpa kerentanan ekonomi',
    nodes: ['mitra-ekonomi', 'kota-hub', 'koridor-lintas', 'kelurahan-1'] as BlueprintNodeId[]
  },
  {
    idx: 3,
    number: '04',
    title: 'Literasi & Syiar Perkotaan',
    icon: Megaphone,
    input: 'Pemuda urban, keluarga pekerja, kampus & ruang publik kota',
    process: 'Kelas tahsin/tahfidz fleksibel & majelis Al-Qur’an perkotaan',
    output: 'Partisipasi lintas segmen masyarakat urban dalam halaqah',
    impact: 'Al-Qur’an hadir sebagai kompas nilai di tengah dinamika kota',
    nodes: ['kecamatan-b', 'kelurahan-2', 'kelurahan-3', 'koridor-lintas'] as BlueprintNodeId[]
  },
  {
    idx: 4,
    number: '05',
    title: 'Tata Kelola & Dampak',
    icon: BarChart3,
    input: 'Data kelurahan/kecamatan, rasio binaan & log capaian santri',
    process: 'Pemetaan simpul aktif, audit mutu & pelaporan bulanan terpadu',
    output: 'Dasbor ketercapaian target 1 desa/kelurahan minimal 1 hafidz',
    impact: 'Transparansi dampak bagi mitra wakaf & pemerataan kader kota',
    nodes: ['kota-hub', 'mitra-ekonomi', 'koridor-lintas', 'kelurahan-3'] as BlueprintNodeId[]
  }
];

const QUALITY_TIERS: {
  id: QualityTierId;
  label: string;
  subtitle: string;
  metrics: {
    code: string;
    indicator: string;
    threshold: string;
    verification: string;
    pillarRef: string;
  }[];
}[] = [
  {
    id: 'hafidz',
    label: 'Standar Hafidz Pembina',
    subtitle: 'Kompetensi hafalan, sanad tajwid, adab sosial & literasi digital pembina',
    metrics: [
      {
        code: 'HQ-01',
        indicator: 'Akurasi Tajwid, Makhraj & Kelancaran (Itqan)',
        threshold: '>= 90% skor uji tasmik',
        verification: 'Ujian lisan Dewan Mutu Kecamatan & analisis Uji Tajwid AI',
        pillarRef: 'Pilar 01'
      },
      {
        code: 'HQ-02',
        indicator: 'Kedisiplinan Muraja’ah Manzil Mandiri',
        threshold: '>= 1 juz / hari (30 hari khatam)',
        verification: 'Log setoran sesama hafidz pada halaqah pekanan',
        pillarRef: 'Pilar 01'
      },
      {
        code: 'HQ-03',
        indicator: 'Pemahaman Makna & Keteladanan Adab Sosial',
        threshold: 'Tadabbur tematik + aktif mediasi warga',
        verification: 'Evaluasi DKM masjid & keterlibatan majelis keluarga',
        pillarRef: 'Pilar 01 & 04'
      },
      {
        code: 'HQ-04',
        indicator: 'Literasi Digital & Manajerial Program',
        threshold: 'Menguasai pelaporan digital & audio tikrar',
        verification: 'Pelatihan kompetensi abad digital tingkat kota',
        pillarRef: 'Pilar 03 & 05'
      }
    ]
  },
  {
    id: 'halaqah',
    label: 'Standar Halaqah & Kurikulum',
    subtitle: 'Tata laksana pembinaan di masjid, rumah tahfidz, sekolah & ruang kerja',
    metrics: [
      {
        code: 'HL-01',
        indicator: 'Rasio Ideal Hafidz Pembina terhadap Warga/Santri',
        threshold: '1 Hafidz : 15 – 25 Binaan',
        verification: 'Rekapitulasi absensi & jadwal setoran halaqah',
        pillarRef: 'Pilar 02 & 05'
      },
      {
        code: 'HL-02',
        indicator: 'Frekuensi Pertemuan Halaqah & Tahsin Warga',
        threshold: '>= 3x / pekan (tatap muka / hybrid)',
        verification: 'Jurnal kehadiran masjid & rumah tahfidz',
        pillarRef: 'Pilar 04'
      },
      {
        code: 'HL-03',
        indicator: 'Siklus Tasmik Lintas Simpul Kecamatan',
        threshold: '1x / bulan di Pusat Tahfidz Rujukan',
        verification: 'Berita acara tasmik bersama penguji silang kecamatan',
        pillarRef: 'Pilar 01 & 02'
      },
      {
        code: 'HL-04',
        indicator: 'Integrasi Kurikulum SaDeSHa – SaKoSHa',
        threshold: '100% memakai rubrik sabak & manzil bersama',
        verification: 'Audit semesteran Dewan Mutu Kota',
        pillarRef: 'Pilar 05'
      }
    ]
  },
  {
    id: 'simpul',
    label: 'Standar Simpul Wilayah',
    subtitle: 'Kesiapan kelembagaan desa/kelurahan, rujukan kecamatan & kemandirian dana',
    metrics: [
      {
        code: 'SW-01',
        indicator: 'Cakupan Minimal Kader per Kelurahan/Desa',
        threshold: '>= 1 Hafidz aktif per simpul SaDeSHa',
        verification: 'Peta sebaran wilayah & SK penugasan DKM/simpul',
        pillarRef: 'Pilar 02 & 05'
      },
      {
        code: 'SW-02',
        indicator: 'Pusat Tahfidz Rujukan Tingkat Kecamatan',
        threshold: '1 Pusat Rujukan aktif per kecamatan',
        verification: 'Kelengkapan ruang tasmik, pembina senior & jadwal pelatihan',
        pillarRef: 'Pilar 02'
      },
      {
        code: 'SW-03',
        indicator: 'Keberlanjutan Kafalah & Wakaf Produktif',
        threshold: '>= 80% pembiayaan simpul tertopang mitra/swadaya',
        verification: 'Laporan kas wakaf, zakat, infaq & CSR triwulanan',
        pillarRef: 'Pilar 03'
      },
      {
        code: 'SW-04',
        indicator: 'Ketertiban Pelaporan Dampak Berkala',
        threshold: '100% laporan bulanan terkirim ke Sekretariat Kota',
        verification: 'Dasbor pemetaan simpul wilayah & evaluasi kuartalan',
        pillarRef: 'Pilar 05'
      }
    ]
  }
];

const EDGES: BlueprintEdgeSpec[] = [
  {
    id: 'e-kota-mitra',
    from: 'kota-hub',
    to: 'mitra-ekonomi',
    layer: 'resources',
    bidirectional: true,
    label: 'Audit Dampak & Skema Wakaf/CSR',
    d: 'M 420 85 L 480 85'
  },
  {
    id: 'e-kota-keca',
    from: 'kota-hub',
    to: 'kecamatan-a',
    layer: 'quality',
    label: 'Kurikulum Itqan & Standar Mutu',
    d: 'M 185 128 C 185 162, 155 165, 155 198'
  },
  {
    id: 'e-kota-koridor',
    from: 'kota-hub',
    to: 'koridor-lintas',
    layer: 'quality',
    label: 'Kalibrasi Penguji Silang',
    d: 'M 295 128 C 325 162, 395 165, 420 198'
  },
  {
    id: 'e-kota-kecb',
    from: 'kota-hub',
    to: 'kecamatan-b',
    layer: 'quality',
    label: 'Kurikulum & Syiar Urban',
    d: 'M 370 128 C 460 165, 650 162, 705 198'
  },
  {
    id: 'e-mitra-koridor',
    from: 'mitra-ekonomi',
    to: 'koridor-lintas',
    layer: 'resources',
    label: 'Alokasi Kafalah & Beasiswa Kader',
    d: 'M 580 128 C 545 162, 485 165, 462 198'
  },
  {
    id: 'e-mitra-kecb',
    from: 'mitra-ekonomi',
    to: 'kecamatan-b',
    layer: 'resources',
    label: 'Dukungan Infrastruktur & Digital',
    d: 'M 695 128 C 705 160, 725 165, 725 198'
  },
  {
    id: 'e-keca-koridor',
    from: 'kecamatan-a',
    to: 'koridor-lintas',
    layer: 'collaboration',
    bidirectional: true,
    label: 'Pertukaran Muhaffidz & Tasmik Silang',
    d: 'M 270 244 L 315 244'
  },
  {
    id: 'e-koridor-kecb',
    from: 'koridor-lintas',
    to: 'kecamatan-b',
    layer: 'collaboration',
    bidirectional: true,
    label: 'Pemerataan Kader Surplus -> Defisit',
    d: 'M 565 244 L 610 244'
  },
  {
    id: 'e-keca-kel1',
    from: 'kecamatan-a',
    to: 'kelurahan-1',
    layer: 'quality',
    label: 'Supervisi Mutu Halaqah',
    d: 'M 155 288 L 155 378'
  },
  {
    id: 'e-keca-kel2',
    from: 'kecamatan-a',
    to: 'kelurahan-2',
    layer: 'collaboration',
    label: 'Pembinaan Sekolah & Kampus',
    d: 'M 225 288 C 255 332, 330 340, 385 378'
  },
  {
    id: 'e-koridor-kel2',
    from: 'koridor-lintas',
    to: 'kelurahan-2',
    layer: 'resources',
    label: 'Program Urban & Pelaporan',
    d: 'M 440 288 L 440 378'
  },
  {
    id: 'e-koridor-kel3',
    from: 'koridor-lintas',
    to: 'kelurahan-3',
    layer: 'collaboration',
    label: 'Penerjunan Kader Perintis',
    d: 'M 495 288 C 540 332, 620 340, 675 378'
  },
  {
    id: 'e-kecb-kel3',
    from: 'kecamatan-b',
    to: 'kelurahan-3',
    layer: 'quality',
    label: 'Pendampingan Titik Baru',
    d: 'M 725 288 L 725 378'
  },
  {
    id: 'e-kel1-kel2',
    from: 'kelurahan-1',
    to: 'kelurahan-2',
    layer: 'collaboration',
    bidirectional: true,
    label: 'Sinergi Masjid & Pemuda',
    d: 'M 280 428 L 320 428'
  },
  {
    id: 'e-kel2-kel3',
    from: 'kelurahan-2',
    to: 'kelurahan-3',
    layer: 'collaboration',
    bidirectional: true,
    label: 'Mentoring Simpul Perintis',
    d: 'M 560 428 L 600 428'
  }
];

export const SakoshaBlueprintVisualizer: React.FC<SakoshaBlueprintVisualizerProps> = ({
  simpuls,
  cityName,
  districtCount,
  villageCount,
  targetHafidzPerNode,
  completedStepsCount,
  onNavigateTab
}) => {
  const [activeFlowLayer, setActiveFlowLayer] = useState<BlueprintFlowLayer>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<BlueprintNodeId>('koridor-lintas');
  const [selectedPillarFilter, setSelectedPillarFilter] = useState<number | null>(null);
  const [activeQualityTier, setActiveQualityTier] = useState<QualityTierId>('hafidz');

  // Interactive systemic collaboration simulator controls
  const [targetRatioPerHafidz, setTargetRatioPerHafidz] = useState<number>(20);
  const [crossDistrictSharePct, setCrossDistrictSharePct] = useState<number>(25);

  const liveCounts = useMemo(() => {
    const aktifCount = simpuls.filter((s) => s.status === 'aktif').length;
    const rintisCount = simpuls.filter((s) => s.status !== 'aktif').length;
    const totalHafidz = simpuls.reduce((acc, s) => acc + s.activeHafidz, 0);
    const totalSantri = simpuls.reduce((acc, s) => acc + s.santriBinaan, 0);
    return { aktifCount, rintisCount, totalHafidz, totalSantri };
  }, [simpuls]);

  const nodes: Record<BlueprintNodeId, BlueprintNodeSpec> = useMemo(
    () => ({
      'kota-hub': {
        id: 'kota-hub',
        tierLabel: 'MAKRO · LEVEL KOTA',
        tierKey: 'makro',
        title: `Sekretariat & Dewan Mutu SaKoSHa (${cityName})`,
        shortTitle: 'Dewan Mutu & Sekretariat Kota',
        subtitle: `Koordinasi ${districtCount} Kecamatan · Kurikulum & Kebijakan Publik`,
        roleSummary:
          'Otoritas koordinasi makro yang menyatukan standar pembinaan Al-Qur’an, akreditasi itqan, dan kebijakan dukungan lintas instansi se-kota tanpa mematikan inisiatif lokal SaDeSHa.',
        qualityGates: [
          'Penetapan kurikulum & rubrik tasmik bersama se-kota',
          'Audit ketercapaian target minimal 1 hafidz per kelurahan/desa',
          'Pelaporan dampak berkala bagi mitra wakaf dan masyarakat'
        ],
        upstreamExchange: 'Sinergi regulasi daerah, MUI/Ormas Islam, dan Dewan Masyayikh',
        peerExchange: 'Pertukaran strategi bersama konsorsium wakaf & platform digital',
        downstreamExchange: `Mandat kurikulum & sertifikasi penguji ke ${districtCount} Pusat Rujukan Kecamatan`,
        pillarIndices: [0, 1, 4],
        x: 60,
        y: 42,
        w: 360,
        h: 86
      },
      'mitra-ekonomi': {
        id: 'mitra-ekonomi',
        tierLabel: 'MITRA EKOSISTEM · JIHAD HARTA',
        tierKey: 'mitra',
        title: 'Konsorsium Wakaf, Zakat, CSR & Ekosistem Digital',
        shortTitle: 'Konsorsium Wakaf, Zakat & Digital',
        subtitle: 'Kafalah Berkelanjutan · Kemandirian Ekonomi · Pelacakan',
        roleSummary:
          'Menghimpun dan menyalurkan dukungan harta secara produktif serta memfasilitasi literasi digital/manajerial agar hafidz dan rumah tahfidz kokoh mandiri.',
        qualityGates: [
          'Skema kafalah transparan berbasis akad wakaf produktif & ZIS',
          'Pelatihan kewirausahaan & manajemen lembaga untuk pengelola',
          'Integrasi pelacakan hafalan & Uji Tajwid AI berbasis aplikasi'
        ],
        upstreamExchange: 'Pelaporan akuntabilitas dampak kepada muwakif, muzakki, dan CSR',
        peerExchange: 'Sinkronisasi kebutuhan titik prioritas bersama Sekretariat Kota',
        downstreamExchange: 'Penyaluran beasiswa kader, fasilitas mushaf, dan dukungan simpul perintis',
        pillarIndices: [2, 4],
        x: 480,
        y: 42,
        w: 340,
        h: 86
      },
      'kecamatan-a': {
        id: 'kecamatan-a',
        tierLabel: 'MESO · ZONA KECAMATAN MAPAN',
        tierKey: 'meso',
        title: 'Pusat Tahfidz Rujukan Kecamatan (Zona Inti)',
        shortTitle: 'Pusat Rujukan Kec. (Zona Inti)',
        subtitle: 'Tasmik Bulanan · Pembinaan Muhaffidz · Surplus Kader',
        roleSummary:
          'Simpul meso di kecamatan dengan kesiapan lembaga tinggi; bertindak sebagai pusat tasmik resmi, pelatihan metodologi pengajaran, dan inkubator kader hafidz.',
        qualityGates: [
          'Menyelenggarakan halaqah muraja’ah pembina minimal 1x/bulan',
          'Menjamin rasio pembina terhadap santri sesuai ambang batas mutu',
          'Menyiapkan penguji sanad untuk simpul desa/kelurahan binaan'
        ],
        upstreamExchange: 'Laporan capaian itqan bulanan ke Dewan Mutu Kota',
        peerExchange: 'Mengirim pembina senior & penguji ke Koridor Lintas Kecamatan',
        downstreamExchange: 'Supervisi langsung masjid & rumah tahfidz SaDeSHa di kelurahan',
        pillarIndices: [0, 1],
        x: 40,
        y: 200,
        w: 230,
        h: 88
      },
      'koridor-lintas': {
        id: 'koridor-lintas',
        tierLabel: 'MESO · KOLABORASI ANTAR WILAYAH',
        tierKey: 'meso',
        title: 'Koridor Kolaborasi & Pemerataan Antar-Kecamatan',
        shortTitle: 'Koridor Kolaborasi Lintas Wilayah',
        subtitle: 'Penguji Silang · Rotasi Kader · Halaqah Gabungan Kota',
        roleSummary:
          'Mekanisme sistemik yang mencegah ketimpangan antar wilayah kota: kecamatan dengan surplus hafidz menopang kecamatan perintis melalui uji silang, kaderisasi bersama, dan subsidi sumber daya.',
        qualityGates: [
          'Pemeriksaan silang (cross-examiner) tasmik antar-kecamatan agar objektif',
          'Alokasi penugasan kader muda ke kelurahan yang belum memiliki hafidz',
          'Sinkronisasi kalender syiar dan halaqah akbar lintas zona kota'
        ],
        upstreamExchange: 'Rekomendasi pemerataan anggaran kafalah ke Konsorsium & Kota',
        peerExchange: 'Pertukaran dua arah antara Kecamatan Mapan dan Kecamatan Berkembang',
        downstreamExchange: 'Mengirim tim asistensi & pendampingan ke titik perintisan SaDeSHa',
        pillarIndices: [0, 2, 3, 4],
        x: 315,
        y: 200,
        w: 250,
        h: 88
      },
      'kecamatan-b': {
        id: 'kecamatan-b',
        tierLabel: 'MESO · ZONA KECAMATAN PERKOTAAN',
        tierKey: 'meso',
        title: 'Pusat Tahfidz Rujukan Kecamatan (Zona Urban/Baru)',
        shortTitle: 'Pusat Rujukan Kec. (Zona Urban)',
        subtitle: 'Ekspansi Titik Baru · Syiar Pekerja & Pemuda Kota',
        roleSummary:
          'Pusat rujukan di kawasan urban padat aktivitas atau kecamatan berkembang yang memadukan kelas tahsin pekerja, pembinaan keluarga muda, dan perluasan simpul baru.',
        qualityGates: [
          'Ketersediaan jadwal kelas fleksibel pagi/malam bagi pekerja & mahasiswa',
          'Pemetaan RW–RT dan perkantoran yang belum tersentuh halaqah',
          'Kemitraan aktif dengan sekolah dan DKM masjid kawasan padat'
        ],
        upstreamExchange: 'Pelaporan kebutuhan kader & lokasi prioritas ke Kota & Mitra',
        peerExchange: 'Menerima penguji silang & asistensi kurikulum dari Koridor Lintas Wilayah',
        downstreamExchange: 'Membina simpul SaDeSHa perintisan hingga mencapai status aktif mandiri',
        pillarIndices: [0, 1, 3],
        x: 610,
        y: 200,
        w: 230,
        h: 88
      },
      'kelurahan-1': {
        id: 'kelurahan-1',
        tierLabel: 'MIKRO · SIMPUL SaDeSHa AKTIF',
        tierKey: 'mikro',
        title: 'Simpul Masjid & Rumah Tahfidz (SaDeSHa Aktif)',
        shortTitle: 'Masjid & Rumah Tahfidz Aktif',
        subtitle: `${liveCounts.aktifCount} Titik Aktif · ${liveCounts.totalHafidz} Hafidz · ${liveCounts.totalSantri} Binaan`,
        roleSummary:
          'Ujung tombak pembinaan berbasis kelurahan/desa dan RW–RT. Menghadirkan kedekatan emosional, pendampingan ibadah harian, majelis taklim keluarga, dan ketahanan sosial warga.',
        qualityGates: [
          'Minimal 1 hafidz pembina aktif menetap/berkhidmat di wilayah kelurahan',
          'Halaqah rutin anak, remaja, dan majelis keluarga minimal 3x/pekan',
          'Berperan dalam kepedulian sosial & ketenteraman lingkungan warga'
        ],
        upstreamExchange: 'Setor data binaan & mengikuti tasmik di Pusat Rujukan Kecamatan',
        peerExchange: 'Membimbing simpul pemuda dan berbagi praktik baik ke titik perintis',
        downstreamExchange: 'Pendampingan langsung keluarga, anak-anak, dan jamaah RW–RT',
        pillarIndices: [0, 1, 2],
        x: 40,
        y: 380,
        w: 240,
        h: 96
      },
      'kelurahan-2': {
        id: 'kelurahan-2',
        tierLabel: 'MIKRO · LITERASI URBAN',
        tierKey: 'mikro',
        title: 'Simpul Pendidikan, Kampus & Komunitas Pekerja',
        shortTitle: 'Sekolah, Kampus & Syiar Urban',
        subtitle: 'Kaderisasi Pemuda · Ruang Publik · Think Quran',
        roleSummary:
          'Mengarusutamakan literasi Al-Qur’an di sekolah, kampus, komunitas profesional, dan ruang publik perkotaan agar dakwah relevan dengan ritme generasi muda.',
        qualityGates: [
          'Kurikulum tadabbur & hafalan tematik yang kontekstual bagi pemuda',
          'Pemanfaatan fitur audio murattal & refleksi digital harian',
          'Terhubung ke halaqah pekanan di simpul masjid kelurahan terdekat'
        ],
        upstreamExchange: 'Sinergi program syiar dengan Pusat Kecamatan & Koridor Kota',
        peerExchange: 'Menjadi jembatan rekrutmen kader muda bagi masjid & simpul perintisan',
        downstreamExchange: 'Menjangkau siswa, mahasiswa, dan keluarga pekerja perkotaan',
        pillarIndices: [1, 3],
        x: 320,
        y: 380,
        w: 240,
        h: 96
      },
      'kelurahan-3': {
        id: 'kelurahan-3',
        tierLabel: 'MIKRO · PERINTISAN & PEMETAAN',
        tierKey: 'mikro',
        title: 'Simpul SaDeSHa Perintisan & Pemetaan Baru',
        shortTitle: 'Titik Perintisan & Pemetaan Baru',
        subtitle: `${liveCounts.rintisCount} Titik Perintis · Target ${villageCount} Kelurahan/Desa`,
        roleSummary:
          'Wilayah kelurahan/desa yang baru dipetakan atau sedang dirintis. Menerima dukungan kader lintas kecamatan, skema kafalah awal, dan pendampingan tata kelola hingga mandiri.',
        qualityGates: [
          'Verifikasi data potensi DKM, tempat halaqah, dan calon santri warga',
          'Pendampingan intensif 90 hari pertama oleh pembina koridor lintas wilayah',
          'Target peningkatan status menjadi Simpul SaDeSHa Aktif terverifikasi'
        ],
        upstreamExchange: 'Mengirim pemetaan kebutuhan ke Kecamatan Urban & Koridor Lintas',
        peerExchange: 'Pendampingan operasional dari simpul aktif & simpul pendidikan terdekat',
        downstreamExchange: 'Membuka akses pembinaan Al-Qur’an perdana bagi warga sekitar',
        pillarIndices: [1, 3, 4],
        x: 600,
        y: 380,
        w: 240,
        h: 96
      }
    }),
    [cityName, districtCount, villageCount, liveCounts]
  );

  const selectedNode = nodes[selectedNodeId];

  // Determine which nodes/edges are emphasized based on activeFlowLayer and selectedPillarFilter
  const isNodeHighlighted = (nodeId: BlueprintNodeId): boolean => {
    if (selectedPillarFilter !== null) {
      return PILLAR_SYSTEM_SPECS[selectedPillarFilter].nodes.includes(nodeId);
    }
    if (activeFlowLayer === 'all') return true;
    return EDGES.some(
      (e) => e.layer === activeFlowLayer && (e.from === nodeId || e.to === nodeId)
    );
  };

  const isEdgeHighlighted = (edge: BlueprintEdgeSpec): boolean => {
    if (selectedPillarFilter !== null) {
      const pNodes = PILLAR_SYSTEM_SPECS[selectedPillarFilter].nodes;
      return pNodes.includes(edge.from) && pNodes.includes(edge.to);
    }
    if (activeFlowLayer === 'all') return true;
    return edge.layer === activeFlowLayer;
  };

  // Systemic Capacity Simulator calculations
  const simMetrics = useMemo(() => {
    const requiredHafidz = villageCount * targetHafidzPerNode;
    const totalBinaanCapacity = requiredHafidz * targetRatioPerHafidz;
    const mobileCrossTeam = Math.max(1, Math.round((requiredHafidz * crossDistrictSharePct) / 100));
    const currentCoveragePct = Math.min(100, Math.round((simpuls.length / Math.max(1, villageCount)) * 100));
    const hafidzFulfillmentPct = Math.min(
      100,
      Math.round((liveCounts.totalHafidz / Math.max(1, requiredHafidz)) * 100)
    );
    const currentRatio =
      liveCounts.totalHafidz > 0
        ? Math.round(liveCounts.totalSantri / liveCounts.totalHafidz)
        : 0;

    return {
      requiredHafidz,
      totalBinaanCapacity,
      mobileCrossTeam,
      currentCoveragePct,
      hafidzFulfillmentPct,
      currentRatio
    };
  }, [villageCount, targetHafidzPerNode, targetRatioPerHafidz, crossDistrictSharePct, simpuls.length, liveCounts]);

  const activeQualitySpec = QUALITY_TIERS.find((t) => t.id === activeQualityTier) || QUALITY_TIERS[0];

  const getEdgeStrokeColor = (layer: EdgeLayerType) => {
    switch (layer) {
      case 'quality':
        return '#059669'; // emerald-600
      case 'collaboration':
        return '#0284c7'; // sky-600
      case 'resources':
        return '#d97706'; // amber-600
    }
  };

  return (
    <div className="space-y-8">
      {/* SECTION 1: SYSTEMIC ARCHITECTURE BLUEPRINT (2-ZONE SANDBOX) */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
        {/* Header & Layer Filter Controls */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1 max-w-2xl">
            <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>Blueprint Arsitektur Sistemik · SaKoSHa &amp; SaDeSHa</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Struktur Kolaborasi Antar Wilayah, Pilar &amp; Aliran Mutu
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Klik simpul pada diagram blueprint atau filter lapisan aliran untuk menelusuri mekanisme koordinasi Makro Kota, Meso Kecamatan, hingga Mikro Desa/Kelurahan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
            {FLOW_LAYERS.map((layer) => {
              const active = activeFlowLayer === layer.id && selectedPillarFilter === null;
              return (
                <button
                  key={layer.id}
                  onClick={() => {
                    setSelectedPillarFilter(null);
                    setActiveFlowLayer(layer.id);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {layer.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Filter Context Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            {selectedPillarFilter !== null ? (
              <span>
                Menyoroti integrasi <strong>Pilar {PILLAR_SYSTEM_SPECS[selectedPillarFilter].number}: {PILLAR_SYSTEM_SPECS[selectedPillarFilter].title}</strong> pada arsitektur sistem.
              </span>
            ) : (
              <span>{FLOW_LAYERS.find((f) => f.id === activeFlowLayer)?.description}</span>
            )}
          </div>
          {selectedPillarFilter !== null && (
            <button
              onClick={() => setSelectedPillarFilter(null)}
              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer shrink-0"
            >
              Reset Sorotan Pilar
            </button>
          )}
        </div>

        {/* Two-Zone Sandbox: SVG Stage (7 cols) + Inspector Deck (5 cols) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Interactive SVG Blueprint Stage */}
          <div className="xl:col-span-7 space-y-3">
            <div className="relative rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden">
              <svg
                viewBox="0 0 880 515"
                className="w-full h-auto block select-none"
                role="img"
                aria-label="Diagram Blueprint Sistemik Program Satu Kota Satu Hafidz (SaKoSHa)"
              >
                <defs>
                  {/* Subtle Architectural Grid Pattern */}
                  <pattern id="sakosha-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path
                      d="M 24 0 L 0 0 0 24"
                      fill="none"
                      stroke="currentColor"
                      className="text-slate-200/70 dark:text-slate-800/60"
                      strokeWidth="0.75"
                    />
                  </pattern>

                  {/* Arrow Markers per Layer */}
                  <marker id="arrow-quality" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#059669" />
                  </marker>
                  <marker id="arrow-collaboration" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#0284c7" />
                  </marker>
                  <marker id="arrow-resources" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#d97706" />
                  </marker>
                </defs>

                {/* Background Blueprint Grid */}
                <rect width="880" height="515" fill="url(#sakosha-grid)" />

                {/* Tier Horizontal Zone Bands */}
                <g>
                  <rect
                    x="18"
                    y="14"
                    width="844"
                    height="130"
                    rx="12"
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-300/80 dark:text-slate-800"
                    strokeDasharray="4 4"
                  />
                  <text
                    x="32"
                    y="30"
                    className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono font-semibold tracking-wider"
                  >
                    TINGKAT 1 · MAKRO KOTA &amp; EKOSISTEM SUMBER DAYA
                  </text>

                  <rect
                    x="18"
                    y="168"
                    width="844"
                    height="138"
                    rx="12"
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-300/80 dark:text-slate-800"
                    strokeDasharray="4 4"
                  />
                  <text
                    x="32"
                    y="185"
                    className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono font-semibold tracking-wider"
                  >
                    TINGKAT 2 · MESO KECAMATAN &amp; KORIDOR KOLABORASI ANTAR-WILAYAH
                  </text>

                  <rect
                    x="18"
                    y="344"
                    width="844"
                    height="152"
                    rx="12"
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-300/80 dark:text-slate-800"
                    strokeDasharray="4 4"
                  />
                  <text
                    x="32"
                    y="362"
                    className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono font-semibold tracking-wider"
                  >
                    TINGKAT 3 · MIKRO SIMPUL SaDeSHa (DESA / KELURAHAN / RW–RT)
                  </text>
                </g>

                {/* Systemic Edges */}
                <g>
                  {EDGES.map((edge) => {
                    const active = isEdgeHighlighted(edge);
                    const strokeColor = getEdgeStrokeColor(edge.layer);
                    const markerId = `url(#arrow-${edge.layer})`;
                    const touchesSelected =
                      edge.from === selectedNodeId || edge.to === selectedNodeId;

                    return (
                      <path
                        key={edge.id}
                        d={edge.d}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={touchesSelected && active ? 2.6 : 1.75}
                        strokeOpacity={active ? (touchesSelected ? 0.95 : 0.65) : 0.14}
                        strokeDasharray={edge.layer === 'collaboration' ? '5 3' : undefined}
                        markerEnd={markerId}
                        markerStart={edge.bidirectional ? markerId : undefined}
                        className="transition-all duration-200"
                      />
                    );
                  })}
                </g>

                {/* Systemic Nodes */}
                {(Object.values(nodes) as BlueprintNodeSpec[]).map((node) => {
                  const isSelected = node.id === selectedNodeId;
                  const highlighted = isNodeHighlighted(node.id);

                  const accentHex =
                    node.tierKey === 'makro'
                      ? '#059669'
                      : node.tierKey === 'mitra'
                        ? '#d97706'
                        : node.tierKey === 'meso'
                          ? node.id === 'koridor-lintas'
                            ? '#0284c7'
                            : '#0d9488'
                          : '#10b981';

                  return (
                    <g
                      key={node.id}
                      onClick={() => setSelectedNodeId(node.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedNodeId(node.id);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-pressed={isSelected}
                      aria-label={node.title}
                      className="cursor-pointer focus:outline-none"
                      style={{ opacity: highlighted ? 1 : 0.35, transition: 'opacity 200ms ease' }}
                    >
                      {/* Outer Selection Halo */}
                      {isSelected && (
                        <rect
                          x={node.x - 4}
                          y={node.y - 4}
                          width={node.w + 8}
                          height={node.h + 8}
                          rx="13"
                          fill="none"
                          stroke={accentHex}
                          strokeWidth="2"
                        />
                      )}

                      {/* Card Surface */}
                      <rect
                        x={node.x}
                        y={node.y}
                        width={node.w}
                        height={node.h}
                        rx="10"
                        className={
                          isSelected
                            ? 'fill-white dark:fill-slate-900'
                            : 'fill-white/95 dark:fill-slate-900/95 hover:fill-emerald-50/40 dark:hover:fill-slate-800'
                        }
                        stroke={isSelected ? accentHex : 'currentColor'}
                        strokeWidth={isSelected ? 1.8 : 1}
                        style={
                          isSelected
                            ? undefined
                            : { color: 'rgb(203 213 225 / 0.85)' }
                        }
                      />

                      {/* Subtle Top Color Key Line inside Card */}
                      <line
                        x1={node.x + 12}
                        y1={node.y + 10}
                        x2={node.x + 44}
                        y2={node.y + 10}
                        stroke={accentHex}
                        strokeWidth="3"
                        strokeLinecap="round"
                      />

                      {/* Tier Tag */}
                      <text
                        x={node.x + 52}
                        y={node.y + 14}
                        className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono font-semibold"
                      >
                        {node.tierLabel}
                      </text>

                      {/* Node Short Title */}
                      <text
                        x={node.x + 12}
                        y={node.y + 38}
                        className="fill-slate-900 dark:fill-white text-[13px] font-bold"
                      >
                        {node.shortTitle}
                      </text>

                      {/* Node Subtitle */}
                      <text
                        x={node.x + 12}
                        y={node.y + 57}
                        className="fill-slate-600 dark:fill-slate-300 text-[10.5px]"
                      >
                        {node.subtitle.length > 44
                          ? `${node.subtitle.slice(0, 42)}…`
                          : node.subtitle}
                      </text>

                      {/* Bottom Pillar Reference Strip */}
                      <text
                        x={node.x + 12}
                        y={node.y + node.h - 12}
                        className="fill-emerald-700 dark:fill-emerald-400 text-[9.5px] font-mono font-semibold"
                      >
                        {node.pillarIndices.map((p) => `P0${p + 1}`).join(' · ')}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Dual-coded Legend below SVG */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400 px-1">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-5 h-0.5 bg-emerald-600 inline-block" />
                  <span>Garis Tegas: Standar Mutu &amp; Kurikulum</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-5 h-0.5 border-t-2 border-dashed border-sky-600 inline-block" />
                  <span>Garis Putus: Kolaborasi Antar-Wilayah</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-5 h-0.5 bg-amber-600 inline-block" />
                  <span>Garis Sumber Daya: Wakaf, Kafalah &amp; Data</span>
                </span>
              </div>
              <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                Kesiapan Awal: {completedStepsCount}/4 Tahap
              </span>
            </div>
          </div>

          {/* Right Inspector Deck */}
          <aside className="xl:col-span-5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                {selectedNode.tierLabel}
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                {selectedNode.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedNode.roleSummary}
              </p>
            </div>

            {/* Systemic Cross-Regional Protocol */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Protokol Kolaborasi Antar-Wilayah</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-2">
                  <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Ke Atas (Upstream): </span>
                    <span className="text-slate-600 dark:text-slate-400">{selectedNode.upstreamExchange}</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-2">
                  <ArrowLeftRight className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Antar Simpul (Peer): </span>
                    <span className="text-slate-600 dark:text-slate-400">{selectedNode.peerExchange}</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-2">
                  <ArrowDownRight className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Ke Bawah (Downstream): </span>
                    <span className="text-slate-600 dark:text-slate-400">{selectedNode.downstreamExchange}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quality Gates */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Gerbang Standar Kualitas Simpul</span>
              </div>
              <ul className="space-y-1.5">
                {selectedNode.qualityGates.map((gate, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{gate}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Linked Pillars Quick Jump */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {selectedNode.pillarIndices.map((pIdx) => {
                  const spec = PILLAR_SYSTEM_SPECS[pIdx];
                  const isHighlighted = selectedPillarFilter === pIdx;
                  return (
                    <button
                      key={spec.number}
                      onClick={() =>
                        setSelectedPillarFilter(isHighlighted ? null : pIdx)
                      }
                      className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                        isHighlighted
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500'
                      }`}
                    >
                      Pilar {spec.number}
                    </button>
                  );
                })}
              </div>

              {onNavigateTab && (
                <button
                  onClick={() => onNavigateTab('institutional')}
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <span>Kelola Simpul Wilayah</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* SECTION 2: 5 PILAR PEMBINAAN DALAM ALUR SISTEMIK (INPUT -> PROSES -> LUARAN -> DAMPAK) */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Peta Operasi 5 Pilar Pembinaan
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              Rantai Nilai Sistemik Lima Pilar SaKoSHa
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
            Klik baris pilar untuk menyorot simpul dan jalur kolaborasi yang mengeksekusinya pada diagram blueprint di atas.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-3 pr-4 font-semibold w-[22%]">Pilar Pembinaan</th>
                <th className="py-3 px-3 font-semibold w-[19%]">Input &amp; Aktor</th>
                <th className="py-3 px-3 font-semibold w-[20%]">Proses Sistemik</th>
                <th className="py-3 px-3 font-semibold w-[20%]">Standar Luaran</th>
                <th className="py-3 pl-3 font-semibold w-[19%]">Dampak Peradaban</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {PILLAR_SYSTEM_SPECS.map((pillar) => {
                const Icon = pillar.icon;
                const isActive = selectedPillarFilter === pillar.idx;
                return (
                  <tr
                    key={pillar.number}
                    onClick={() => setSelectedPillarFilter(isActive ? null : pillar.idx)}
                    className={`align-top cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/40'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-3.5 pr-4">
                      <div className="flex items-start gap-2.5">
                        <Icon
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isActive
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400'
                          }`}
                        />
                        <div>
                          <div className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                            PILAR {pillar.number}
                          </div>
                          <div className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">
                            {pillar.title}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300 leading-relaxed">
                      {pillar.input}
                    </td>
                    <td className="py-3.5 px-3 text-slate-700 dark:text-slate-200 leading-relaxed">
                      {pillar.process}
                    </td>
                    <td className="py-3.5 px-3 text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                      {pillar.output}
                    </td>
                    <td className="py-3.5 pl-3 text-slate-600 dark:text-slate-300 leading-relaxed">
                      {pillar.impact}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 3: STANDAR KUALITAS & SIMULATOR KAPASITAS KOLABORASI WILAYAH */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Quality Standards Rubric (7 cols) */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>Standar Mutu Terkelola</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                Matriks Standar Kualitas SaKoSHa
              </h2>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
              {QUALITY_TIERS.map((tier) => {
                const active = activeQualityTier === tier.id;
                return (
                  <button
                    key={tier.id}
                    onClick={() => setActiveQualityTier(tier.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {tier.label.replace('Standar ', '')}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300">
            {activeQualitySpec.subtitle}
          </p>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {activeQualitySpec.metrics.map((m) => (
              <div
                key={m.code}
                className="p-4 bg-white dark:bg-slate-900 grid grid-cols-1 sm:grid-cols-12 gap-3 items-start text-xs"
              >
                <div className="sm:col-span-5 space-y-0.5">
                  <div className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    {m.code} · {m.pillarRef}
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white text-sm">
                    {m.indicator}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Ambang Batas</div>
                  <div className="font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    {m.threshold}
                  </div>
                </div>

                <div className="sm:col-span-4">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Mekanisme Uji</div>
                  <div className="text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                    {m.verification}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Systemic Capacity & Collaboration Simulator (5 cols) */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
          <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="text-xs font-medium text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Kalibrasi Skala Kota ({cityName})</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              Simulasi Kapasitas &amp; Kolaborasi Wilayah
            </h2>
          </div>

          {/* Sliders */}
          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="ratio-slider" className="font-semibold text-slate-700 dark:text-slate-300">
                  Rasio Binaan Ideal per Hafidz
                </label>
                <span className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                  1 : {targetRatioPerHafidz} Warga
                </span>
              </div>
              <input
                id="ratio-slider"
                type="range"
                min={10}
                max={35}
                step={5}
                value={targetRatioPerHafidz}
                onChange={(e) => setTargetRatioPerHafidz(parseInt(e.target.value, 10))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums">
                <span>1:10 (Intensif)</span>
                <span>1:20 (Standar)</span>
                <span>1:35 (Massal)</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="cross-slider" className="font-semibold text-slate-700 dark:text-slate-300">
                  Alokasi Tim Kolaborasi Lintas Kecamatan
                </label>
                <span className="font-mono tabular-nums font-bold text-sky-700 dark:text-sky-400">
                  {crossDistrictSharePct}% Kader
                </span>
              </div>
              <input
                id="cross-slider"
                type="range"
                min={10}
                max={50}
                step={5}
                value={crossDistrictSharePct}
                onChange={(e) => setCrossDistrictSharePct(parseInt(e.target.value, 10))}
                className="w-full accent-sky-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums">
                <span>10% (Minimal)</span>
                <span>25% (Seimbang)</span>
                <span>50% (Ekspansi Cepat)</span>
              </div>
            </div>
          </div>

          {/* Computed Metrics Readout */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Kebutuhan Hafidz Kota</div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                {simMetrics.requiredHafidz}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {villageCount} titik × {targetHafidzPerNode} kader
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Kapasitas Warga Terbina</div>
              <div className="text-xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
                {simMetrics.totalBinaanCapacity.toLocaleString('id-ID')}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Santri &amp; jamaah rutin
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Kader Koridor Lintas Kec.</div>
              <div className="text-xl font-bold font-mono tabular-nums text-sky-700 dark:text-sky-400 mt-0.5">
                {simMetrics.mobileCrossTeam}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Penguji silang &amp; perintis
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Pusat Rujukan Kecamatan</div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                {districtCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                1 titik rujukan / kecamatan
              </div>
            </div>
          </div>

          {/* Live Baseline vs Target Progress */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Realisasi Pemetaan Simpul Saat Ini
              </span>
              <span className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                {simpuls.length} / {villageCount} Titik ({simMetrics.currentCoveragePct}%)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                style={{ width: `${Math.max(3, simMetrics.currentCoveragePct)}%` }}
              />
            </div>

            <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span>
                Pemenuhan Kader: <strong className="font-mono tabular-nums text-slate-700 dark:text-slate-200">{liveCounts.totalHafidz}/{simMetrics.requiredHafidz}</strong> ({simMetrics.hafidzFulfillmentPct}%)
              </span>
              <span>
                Rasio Aktual: <strong className="font-mono tabular-nums text-slate-700 dark:text-slate-200">1:{simMetrics.currentRatio}</strong>
              </span>
            </div>
          </div>

          {onNavigateTab && (
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                onClick={() => onNavigateTab('proposal')}
                className="flex-1 py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>Gunakan di Proposal Mitra</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onNavigateTab('institutional')}
                className="py-2.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Tambah Simpul
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

type EdgeLayerType = Exclude<BlueprintFlowLayer, 'all'>;
