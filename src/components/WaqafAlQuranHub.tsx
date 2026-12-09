import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  HeartHandshake,
  Building2,
  Truck,
  FileCheck2,
  Download,
  Copy,
  Check,
  Plus,
  Trash2,
  ArrowRight,
  ExternalLink,
  Printer,
  ShieldCheck,
  Calculator,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  PwaSubTab,
  WaqafCategory,
  WaqafDistributionNode,
  WaqafDistributionStatus,
  WaqafPledge,
  WaqafPledgeStatus
} from '../types';
import {
  exportPwaPledgesCSV,
  exportPwaSummaryReportPDF,
  exportWaqafCertificatePDF,
  formatRupiah,
  getWaqafCategoryLabel
} from '../services/pwaWaqafExport';

const STORAGE_PWA_PLEDGES = 'pwa_waqaf_pledges_v1';
const STORAGE_PWA_DISTRIBUTION = 'pwa_distribution_v1';

const INITIAL_PLEDGES: WaqafPledge[] = [
  {
    id: 'pwa-101',
    donorName: 'Keluarga H. Ahmad Sulaiman',
    behalfOf: 'Alm. H. Sulaiman bin Yusuf',
    category: 'mushaf_tikrar',
    mushafCount: 50,
    amountIdr: 4250000,
    targetNode: 'Masjid Al-Ikhlas & Rumah Tahfidz Dago (SaDeSHa)',
    doaNote: 'Semoga menjadi penerang alam kubur dan melahirkan para penjaga Al-Qur’an.',
    status: 'tersalurkan',
    createdAt: '2026-11-18'
  },
  {
    id: 'pwa-102',
    donorName: 'Komunitas Pekerja Muslim SantriCity',
    behalfOf: 'Jamaah Halaqah Perkantoran',
    category: 'wakaf_produktif',
    mushafCount: 25,
    amountIdr: 7500000,
    targetNode: 'Pusat Tahfidz Rujukan Kec. Buahbatu & Antapani',
    doaNote: 'Dukungan kafalah muhaffidz serta mushaf bagi santri perintis.',
    status: 'terverifikasi',
    createdAt: '2026-12-01'
  },
  {
    id: 'pwa-103',
    donorName: 'Hj. Siti Rahmawati',
    behalfOf: 'Keluarga Besar Rahmawati',
    category: 'mushaf_terjemah',
    mushafCount: 20,
    amountIdr: 2200000,
    targetNode: 'Majelis Taklim RW 04 Antapani Wetan',
    doaNote: 'Untuk jamaah ibu-ibu dan lansia yang rutin mengaji ba’da Subuh.',
    status: 'tercatat',
    createdAt: '2026-12-05'
  }
];

const INITIAL_DISTRIBUTIONS: WaqafDistributionNode[] = [
  {
    id: 'dist-1',
    masjidOrTahfidz: 'Masjid Al-Ikhlas & Rumah Tahfidz Dago',
    kecamatanKota: 'Kec. Coblong · Bandung Raya',
    mushafType: 'Mushaf Hafalan & Tikrar (15 Baris Pojok)',
    requestedCount: 50,
    deliveredCount: 50,
    picName: 'Ustadz Farhan (Hafidz Pembina)',
    status: 'diterima',
    updatedAt: '2026-11-24'
  },
  {
    id: 'dist-2',
    masjidOrTahfidz: 'Rumah Qur’an SantriCity Antapani',
    kecamatanKota: 'Kec. Antapani · Bandung Raya',
    mushafType: 'Mushaf Tikrar & Terjemah Pemuda',
    requestedCount: 40,
    deliveredCount: 20,
    picName: 'Ustadzah Nadia (Koordinator Simpul)',
    status: 'pengiriman',
    updatedAt: '2026-12-04'
  },
  {
    id: 'dist-3',
    masjidOrTahfidz: 'Masjid Jami Al-Hidayah Margasari',
    kecamatanKota: 'Kec. Buahbatu · Bandung Raya',
    mushafType: 'Mushaf Lansia Ukuran Jumbo & Tajwid',
    requestedCount: 30,
    deliveredCount: 0,
    picName: 'Bapak Hendra (Ketua DKM)',
    status: 'menunggu',
    updatedAt: '2026-12-07'
  }
];

const WAQAF_PROGRAMS = [
  {
    number: '01',
    title: 'Waqaf Mushaf Hafalan & Tikrar',
    subtitle: 'Standar 15 Baris Pojok · Untuk Santri Tahfidz',
    unitCost: 85000,
    unitLabel: 'Rp 85.000 / mushaf',
    description:
      'Menyediakan mushaf Al-Qur’an khusus hafalan (pojok 15 baris dan panduan blok tikrar) bagi santri serta calon hafidz binaan di rumah tahfidz dan masjid simpul SaDeSHa.',
    icon: BookOpen
  },
  {
    number: '02',
    title: 'Waqaf Mushaf Terjemah & Lansia',
    subtitle: 'Ukuran Jumbo & Tadabbur Makna',
    unitCost: 110000,
    unitLabel: 'Rp 110.000 / mushaf',
    description:
      'Memastikan jamaah majelis taklim, keluarga pekerja, dan orang tua lanjut usia mendapatkan mushaf khat jelas lengkap dengan terjemah tadabbur yang nyaman dibaca.',
    icon: HeartHandshake
  },
  {
    number: '03',
    title: 'Wakaf Produktif & Kafalah Hafidz',
    subtitle: 'Menopang Kemandirian Pembina Lapangan',
    unitCost: 500000,
    unitLabel: 'Mulai Rp 500.000 / slot',
    description:
      'Mengelola dana wakaf produktif yang hasilnya disalurkan sebagai kafalah rutin bagi para hafidz penggerak kota/desa agar tetap kokoh membina tanpa terbebani ekonomi.',
    icon: Building2
  },
  {
    number: '04',
    title: 'Wakaf Sarana Digital & Halaqah',
    subtitle: 'Audio Murattal, Papan Tajwid & Pelacakan',
    unitCost: 350000,
    unitLabel: 'Mulai Rp 350.000 / paket',
    description:
      'Menunjang titik perintisan dengan perangkat audio tikrar, papan pembelajaran makhraj/tajwid, serta akses pencatatan perkembangan santri terintegrasi.',
    icon: ShieldCheck
  }
];

const AKAD_WAKAF_TEXT = `BISMILLAHIRRAHMANIRRAHIM
NASKAH AKAD & IKRAR WAKAF AL-QUR’AN
PERKUMPULAN WAQAF ALQURAN (PWA)

Dengan memohon pertolongan dan rida Allah Subhanahu wa Ta’ala, saya yang bertanda tangan di bawah ini sebagai Muwakif menyatakan berwakaf melalui Perkumpulan Waqaf AlQuran (PWA) berupa Mushaf Al-Qur’an dan/atau Dana Wakaf Produktif Penopang Kafalah Hafidz.

Saya mengamanahkan kepada Pengurus/Nazhir Perkumpulan Waqaf AlQuran (PWA) untuk menyalurkan mushaf dan mengelola manfaat wakaf ini secara amanah, transparan, dan tepat sasaran kepada Masjid, Rumah Tahfidz, dan Simpul SaDeSHa – SaKoSHa yang membutuhkan.

Semoga Allah menerima amal jariyah ini, melipatgandakan keberkahan harta keluarga yang ditinggalkan, serta mengalirkan pahalanya tanpa putus selama Al-Qur’an terus dibaca, dihafal, dan diamalkan.`;

export const WaqafAlQuranHub: React.FC = () => {
  const { setActiveTab, addXP } = useApp();
  const [subTab, setSubTab] = useState<PwaSubTab>('overview');

  // Persistent Pledges
  const [pledges, setPledges] = useState<WaqafPledge[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PWA_PLEDGES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return INITIAL_PLEDGES;
  });

  // Persistent Distribution Nodes
  const [distributions, setDistributions] = useState<WaqafDistributionNode[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PWA_DISTRIBUTION);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return INITIAL_DISTRIBUTIONS;
  });

  // Interactive Calculator State
  const [calcMushafCount, setCalcMushafCount] = useState<number>(25);
  const [calcCategory, setCalcCategory] = useState<WaqafCategory>('mushaf_tikrar');
  const [calcAddKafalah, setCalcAddKafalah] = useState<boolean>(true);

  // Pledge Form State
  const [donorName, setDonorName] = useState('');
  const [behalfOf, setBehalfOf] = useState('');
  const [pledgeCategory, setPledgeCategory] = useState<WaqafCategory>('mushaf_tikrar');
  const [pledgeMushafCount, setPledgeMushafCount] = useState('10');
  const [pledgeAmountIdr, setPledgeAmountIdr] = useState('850000');
  const [pledgeTargetNode, setPledgeTargetNode] = useState('Simpul SaKoSHa / Rumah Tahfidz Perintis');
  const [pledgeDoa, setPledgeDoa] = useState('');
  const [pledgeFilter, setPledgeFilter] = useState<'all' | WaqafCategory>('all');

  // Distribution Request Form State
  const [reqMasjid, setReqMasjid] = useState('');
  const [reqKecamatan, setReqKecamatan] = useState('');
  const [reqMushafType, setReqMushafType] = useState('Mushaf Hafalan & Tikrar (15 Baris Pojok)');
  const [reqCount, setReqCount] = useState('25');
  const [reqPic, setReqPic] = useState('');

  // Clipboard state
  const [copiedAkad, setCopiedAkad] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PWA_PLEDGES, JSON.stringify(pledges));
    } catch (e) {
      console.warn(e);
    }
  }, [pledges]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PWA_DISTRIBUTION, JSON.stringify(distributions));
    } catch (e) {
      console.warn(e);
    }
  }, [distributions]);

  const metrics = useMemo(() => {
    const totalMushafPledged = pledges.reduce((acc, p) => acc + p.mushafCount, 0);
    const totalFundsIdr = pledges.reduce((acc, p) => acc + p.amountIdr, 0);
    const totalDeliveredMushaf = distributions.reduce((acc, d) => acc + d.deliveredCount, 0);
    const totalRequestedMushaf = distributions.reduce((acc, d) => acc + d.requestedCount, 0);
    const fulfillmentPct =
      totalRequestedMushaf > 0
        ? Math.min(100, Math.round((totalDeliveredMushaf / totalRequestedMushaf) * 100))
        : 0;
    const recipientNodesCount = distributions.length;

    return {
      totalMushafPledged,
      totalFundsIdr,
      totalDeliveredMushaf,
      totalRequestedMushaf,
      fulfillmentPct,
      recipientNodesCount
    };
  }, [pledges, distributions]);

  const calcEstimate = useMemo(() => {
    const unitPrice =
      calcCategory === 'mushaf_tikrar'
        ? 85000
        : calcCategory === 'mushaf_terjemah'
          ? 110000
          : calcCategory === 'sarana_halaqah'
            ? 125000
            : 150000;
    const mushafSubtotal = calcMushafCount * unitPrice;
    const kafalahAddon = calcAddKafalah ? 500000 : 0;
    const totalIdr = mushafSubtotal + kafalahAddon;
    const beneficiaryEstimate = Math.max(calcMushafCount, Math.round(calcMushafCount * 2.5));
    return { unitPrice, mushafSubtotal, kafalahAddon, totalIdr, beneficiaryEstimate };
  }, [calcMushafCount, calcCategory, calcAddKafalah]);

  const applyCalcToPledgeForm = () => {
    setPledgeCategory(calcCategory);
    setPledgeMushafCount(String(calcMushafCount));
    setPledgeAmountIdr(String(calcEstimate.totalIdr));
    setSubTab('pledges');
  };

  const handleAddPledge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!donorName.trim()) return;

    const item: WaqafPledge = {
      id: `pwa-${Date.now().toString().slice(-5)}`,
      donorName: donorName.trim(),
      behalfOf: behalfOf.trim() || undefined,
      category: pledgeCategory,
      mushafCount: Math.max(0, parseInt(pledgeMushafCount, 10) || 0),
      amountIdr: Math.max(0, parseInt(pledgeAmountIdr, 10) || 0),
      targetNode: pledgeTargetNode.trim() || 'Simpul SaKoSHa Prioritas',
      doaNote: pledgeDoa.trim() || undefined,
      status: 'tercatat',
      createdAt: new Date().toISOString().split('T')[0]
    };

    setPledges((prev) => [item, ...prev]);
    setDonorName('');
    setBehalfOf('');
    setPledgeDoa('');
    addXP(30, 'Mencatat Ikrar Waqaf AlQuran (PWA)');
  };

  const cyclePledgeStatus = (id: string) => {
    const order: WaqafPledgeStatus[] = ['tercatat', 'terverifikasi', 'tersalurkan'];
    setPledges((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextIdx = (order.indexOf(p.status) + 1) % order.length;
        return { ...p, status: order[nextIdx] };
      })
    );
  };

  const handleRemovePledge = (id: string) => {
    setPledges((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAddDistribution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqMasjid.trim() || !reqKecamatan.trim() || !reqPic.trim()) return;

    const countNum = Math.max(1, parseInt(reqCount, 10) || 10);
    const node: WaqafDistributionNode = {
      id: `dist-${Date.now().toString().slice(-5)}`,
      masjidOrTahfidz: reqMasjid.trim(),
      kecamatanKota: reqKecamatan.trim(),
      mushafType: reqMushafType.trim(),
      requestedCount: countNum,
      deliveredCount: 0,
      picName: reqPic.trim(),
      status: 'menunggu',
      updatedAt: new Date().toISOString().split('T')[0]
    };

    setDistributions((prev) => [node, ...prev]);
    setReqMasjid('');
    setReqKecamatan('');
    setReqPic('');
    addXP(20, 'Mengajukan Distribusi Mushaf Simpul PWA');
  };

  const advanceDistributionStatus = (id: string) => {
    const order: WaqafDistributionStatus[] = ['menunggu', 'pengiriman', 'diterima'];
    setDistributions((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const nextStatus = order[Math.min(order.length - 1, order.indexOf(d.status) + 1)];
        const nextDelivered =
          nextStatus === 'diterima'
            ? d.requestedCount
            : nextStatus === 'pengiriman'
              ? Math.max(d.deliveredCount, Math.round(d.requestedCount / 2))
              : d.deliveredCount;
        return {
          ...d,
          status: nextStatus,
          deliveredCount: nextDelivered,
          updatedAt: new Date().toISOString().split('T')[0]
        };
      })
    );
    addXP(15, 'Memperbarui Status Penyaluran Mushaf PWA');
  };

  const filteredPledges = useMemo(() => {
    if (pledgeFilter === 'all') return pledges;
    return pledges.filter((p) => p.category === pledgeFilter);
  }, [pledges, pledgeFilter]);

  const handleCopyAkad = () => {
    navigator.clipboard.writeText(AKAD_WAKAF_TEXT);
    setCopiedAkad(true);
    setTimeout(() => setCopiedAkad(false), 2200);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Institutional Header */}
      <section className="no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-3 max-w-3xl">
            <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 flex flex-wrap items-center gap-2">
              <span>Bismillahirrahmanirrahim</span>
              <span aria-hidden="true">·</span>
              <span>Jihad Harta &amp; Amal Jariyah</span>
              <span aria-hidden="true">·</span>
              <span>Mitra Finansial Ekosistem SaKoSHa &amp; SaDeSHa</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance leading-tight">
              Perkumpulan Waqaf AlQuran (PWA)
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Wadah penghimpunan, pengelolaan amanah, dan penyaluran wakaf mushaf Al-Qur’an serta wakaf produktif penopang kafalah para hafidz di masjid, rumah tahfidz, dan simpul kota/desa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSubTab('pledges')}
              className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Catat Ikrar Waqaf</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('sakosha')}
              className="px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Sinergi SaKoSHa</span>
            </button>

            <a
              href="https://t.me/SantriCity313/8128/13425"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>Telegram</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* 4-Metric Operational Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Mushaf Terwakafkan</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
              {metrics.totalMushafPledged}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Eksemplar tercatat dari {pledges.length} muwakif
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Tersalurkan ke Simpul</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {metrics.totalDeliveredMushaf}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {metrics.fulfillmentPct}% dari {metrics.totalRequestedMushaf} kebutuhan
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Nilai Wakaf &amp; Kafalah</div>
            <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400 mt-1">
              {formatRupiah(metrics.totalFundsIdr)}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Mushaf, produktif &amp; sarana
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Titik Masjid &amp; Tahfidz</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {metrics.recipientNodesCount}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Simpul penerima aktif &amp; antrian
            </div>
          </div>
        </div>
      </section>

      {/* Segmented Navigation */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          {[
            { id: 'overview', label: 'Program & Kalkulator Waqaf', icon: Calculator },
            { id: 'pledges', label: 'Ikrar & Catatan Muwakif', icon: HeartHandshake },
            { id: 'distribution', label: 'Distribusi & Simpul Penerima', icon: Truck },
            { id: 'governance', label: 'Akad & Laporan PWA', icon: FileCheck2 }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id as PwaSubTab)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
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
          Catatan lokal tersimpan otomatis · Piagam &amp; laporan PDF tersedia
        </div>
      </div>

      {/* TAB 1: PROGRAM & KALKULATOR WAQAF */}
      {subTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols: 4 Core Waqaf Programs */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Portofolio Amal Jariyah PWA
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Empat Pilar Program Perkumpulan Waqaf AlQuran
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Setiap wakaf yang dihimpun langsung diarahkan untuk memenuhi kebutuhan mushaf dan keberlanjutan para hafidz pembina di lapangan.
              </p>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {WAQAF_PROGRAMS.map((prog) => {
                const Icon = prog.icon;
                return (
                  <div key={prog.number} className="py-4 first:pt-1 last:pb-1 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                          <span className="font-mono text-emerald-700 dark:text-emerald-400 mr-1.5">
                            {prog.number}.
                          </span>
                          {prog.title}
                        </h3>
                        <span className="text-xs font-mono tabular-nums font-semibold text-amber-700 dark:text-amber-400">
                          {prog.unitLabel}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{prog.subtitle}</div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-0.5">
                        {prog.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 5 Cols: Interactive Waqaf Calculator */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-xs font-medium text-amber-700 dark:text-amber-400">
                Simulasi &amp; Perencanaan Ikrar
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Kalkulator Paket Waqaf Mushaf &amp; Kafalah
              </h2>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Jenis Program Waqaf
                </label>
                <select
                  value={calcCategory}
                  onChange={(e) => setCalcCategory(e.target.value as WaqafCategory)}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                >
                  <option value="mushaf_tikrar">Mushaf Hafalan &amp; Tikrar (Rp 85.000/eks)</option>
                  <option value="mushaf_terjemah">Mushaf Terjemah &amp; Lansia (Rp 110.000/eks)</option>
                  <option value="sarana_halaqah">Paket Mushaf + Sarana Halaqah (Rp 125.000/eks)</option>
                  <option value="wakaf_produktif">Mushaf + Slot Wakaf Produktif (Rp 150.000/eks)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="mushaf-slider" className="font-semibold text-slate-700 dark:text-slate-300">
                    Jumlah Mushaf Diwakafkan
                  </label>
                  <span className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                    {calcMushafCount} Eksemplar
                  </span>
                </div>
                <input
                  id="mushaf-slider"
                  type="range"
                  min={5}
                  max={200}
                  step={5}
                  value={calcMushafCount}
                  onChange={(e) => setCalcMushafCount(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums">
                  <span>5 eks</span>
                  <span>50 eks (1 Masjid)</span>
                  <span>200 eks (1 Kec.)</span>
                </div>
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={calcAddKafalah}
                  onChange={(e) => setCalcAddKafalah(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 dark:border-slate-700 accent-emerald-600 w-4 h-4 cursor-pointer"
                />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Sertakan Kafalah Hafidz Pembina (+Rp 500.000)
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Membantu tunjangan dakwah 1 hafidz penggerak di simpul SaDeSHa penerima mushaf.
                  </div>
                </div>
              </label>

              {/* Computed Summary */}
              <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">Subtotal Mushaf</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {formatRupiah(calcEstimate.mushafSubtotal)}
                  </span>
                </div>
                {calcAddKafalah && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-300">Kafalah Hafidz Pembina</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      {formatRupiah(calcEstimate.kafalahAddon)}
                    </span>
                  </div>
                )}
                <div className="pt-2 border-t border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">Total Estimasi Ikrar</span>
                  <span className="text-lg font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    {formatRupiah(calcEstimate.totalIdr)}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                  Estimasi penerima manfaat aktif: <strong className="font-mono tabular-nums">~{calcEstimate.beneficiaryEstimate}</strong> santri &amp; jamaah rutin.
                </div>
              </div>

              <button
                type="button"
                onClick={applyCalcToPledgeForm}
                className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Jadikan Ikrar Waqaf Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: IKRAR & CATATAN MUWAKIF */}
      {subTab === 'pledges' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 4 Cols: Add Pledge Form */}
          <form
            onSubmit={handleAddPledge}
            className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-3.5 text-xs"
          >
            <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Pencatatan Amanah Muwakif
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                Form Ikrar Waqaf Al-Qur’an
              </h2>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Nama Muwakif / Pewakaf *
              </label>
              <input
                type="text"
                required
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="mis. Bpk. H. Abdullah / Komunitas"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Atas Nama / Niat Pahala (Opsional)
              </label>
              <input
                type="text"
                value={behalfOf}
                onChange={(e) => setBehalfOf(e.target.value)}
                placeholder="mis. Kedua Orang Tua / Alm."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Kategori Program
              </label>
              <select
                value={pledgeCategory}
                onChange={(e) => setPledgeCategory(e.target.value as WaqafCategory)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              >
                <option value="mushaf_tikrar">Mushaf Hafalan &amp; Tikrar</option>
                <option value="mushaf_terjemah">Mushaf Terjemah &amp; Lansia</option>
                <option value="wakaf_produktif">Wakaf Produktif &amp; Kafalah Hafidz</option>
                <option value="sarana_halaqah">Sarana Digital &amp; Halaqah</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Jml Mushaf (eks)
                </label>
                <input
                  type="number"
                  min={0}
                  value={pledgeMushafCount}
                  onChange={(e) => setPledgeMushafCount(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nilai Wakaf (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  step={50000}
                  value={pledgeAmountIdr}
                  onChange={(e) => setPledgeAmountIdr(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Simpul / Masjid Tujuan Penyaluran
              </label>
              <input
                type="text"
                value={pledgeTargetNode}
                onChange={(e) => setPledgeTargetNode(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Doa / Pesan Muwakif (Opsional)
              </label>
              <textarea
                rows={2}
                value={pledgeDoa}
                onChange={(e) => setPledgeDoa(e.target.value)}
                placeholder="Tuliskan doa kebaikan untuk penerima mushaf..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Simpan Catatan Ikrar Waqaf</span>
            </button>
          </form>

          {/* Right 8 Cols: Pledge Registry & Certificate Printer */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Buku Catatan Muwakif &amp; Piagam PDF
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Klik status untuk memperbarui progres penyaluran, atau unduh piagam tanda terima wakaf resmi.
                </p>
              </div>

              <select
                value={pledgeFilter}
                onChange={(e) => setPledgeFilter(e.target.value as 'all' | WaqafCategory)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <option value="all">Semua Program ({pledges.length})</option>
                <option value="mushaf_tikrar">Mushaf Tikrar</option>
                <option value="mushaf_terjemah">Mushaf Terjemah &amp; Lansia</option>
                <option value="wakaf_produktif">Wakaf Produktif &amp; Kafalah</option>
                <option value="sarana_halaqah">Sarana Halaqah</option>
              </select>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredPledges.map((p) => (
                <div key={p.id} className="py-4 first:pt-1 last:pb-1 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono">{p.createdAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{getWaqafCategoryLabel(p.category)}</span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        {p.donorName}
                      </h3>
                      {p.behalfOf && (
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Atas nama: <em>{p.behalfOf}</em>
                        </div>
                      )}
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Tujuan: <span className="text-slate-700 dark:text-slate-200 font-medium">{p.targetNode}</span>
                      </div>
                      {p.doaNote && (
                        <p className="text-xs italic text-slate-500 dark:text-slate-400">
                          “{p.doaNote}”
                        </p>
                      )}
                    </div>

                    <div className="sm:text-right shrink-0 space-y-1">
                      <div className="text-sm font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                        {p.mushafCount} Mushaf · {formatRupiah(p.amountIdr)}
                      </div>
                      <div className="flex flex-wrap sm:justify-end items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => cyclePledgeStatus(p.id)}
                          title="Klik untuk ubah status"
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors inline-flex items-center gap-1 cursor-pointer ${
                            p.status === 'tersalurkan'
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                              : p.status === 'terverifikasi'
                                ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-500/40 text-sky-700 dark:text-sky-300'
                                : 'bg-amber-50 dark:bg-amber-950/50 border-amber-500/40 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {p.status === 'tersalurkan' ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          <span>
                            {p.status === 'tersalurkan'
                              ? 'Tersalurkan'
                              : p.status === 'terverifikasi'
                                ? 'Terverifikasi'
                                : 'Tercatat'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => exportWaqafCertificatePDF(p)}
                          className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          <span>Piagam PDF</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRemovePledge(p.id)}
                          title="Hapus catatan"
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DISTRIBUSI & PERMINTAAN SIMPUL */}
      {subTab === 'distribution' && (
        <div className="space-y-6">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
            <div>
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Pengajuan &amp; Penyaluran Lapangan
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                Distribusi Mushaf ke Masjid, Rumah Tahfidz &amp; Simpul SaDeSHa
              </h2>
            </div>

            <form
              onSubmit={handleAddDistribution}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs"
            >
              <input
                type="text"
                required
                value={reqMasjid}
                onChange={(e) => setReqMasjid(e.target.value)}
                placeholder="Nama Masjid / Rumah Tahfidz"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white lg:col-span-2"
              />
              <input
                type="text"
                required
                value={reqKecamatan}
                onChange={(e) => setReqKecamatan(e.target.value)}
                placeholder="Kecamatan · Kota"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={reqMushafType}
                onChange={(e) => setReqMushafType(e.target.value)}
                placeholder="Jenis Mushaf"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
              <input
                type="number"
                min={1}
                value={reqCount}
                onChange={(e) => setReqCount(e.target.value)}
                placeholder="Jml"
                title="Jumlah Kebutuhan Mushaf"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono tabular-nums"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={reqPic}
                  onChange={(e) => setReqPic(e.target.value)}
                  placeholder="PIC / Takmir"
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ajukan</span>
                </button>
              </div>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-3 pr-3 font-semibold">Simpul Masjid / Rumah Tahfidz</th>
                    <th className="py-3 px-3 font-semibold">Jenis Kebutuhan Mushaf</th>
                    <th className="py-3 px-3 font-semibold text-right">Kebutuhan</th>
                    <th className="py-3 px-3 font-semibold text-right">Tersalurkan</th>
                    <th className="py-3 px-3 font-semibold">Penanggung Jawab</th>
                    <th className="py-3 pl-3 text-right font-semibold">Status &amp; Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {distributions.map((d) => (
                    <tr key={d.id} className="align-middle">
                      <td className="py-3.5 pr-3">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {d.masjidOrTahfidz}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400">{d.kecamatanKota}</div>
                      </td>
                      <td className="py-3.5 px-3 text-slate-700 dark:text-slate-300">
                        {d.mushafType}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {d.requestedCount}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                        {d.deliveredCount}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300">
                        {d.picName}
                      </td>
                      <td className="py-3.5 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => advanceDistributionStatus(d.id)}
                          disabled={d.status === 'diterima'}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border inline-flex items-center gap-1 whitespace-nowrap ${
                            d.status === 'diterima'
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 cursor-default'
                              : d.status === 'pengiriman'
                                ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-500/40 text-sky-700 dark:text-sky-300 hover:bg-sky-100 cursor-pointer'
                                : 'bg-amber-50 dark:bg-amber-950/50 border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-100 cursor-pointer'
                          }`}
                        >
                          {d.status === 'diterima' ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <Truck className="w-3 h-3" />
                          )}
                          <span>
                            {d.status === 'diterima'
                              ? 'Diterima Simpul'
                              : d.status === 'pengiriman'
                                ? 'Dikirim -> Tandai Diterima'
                                : 'Menunggu -> Kirim Mushaf'}
                          </span>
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

      {/* TAB 4: AKAD, TATA KELOLA & LAPORAN PWA */}
      {subTab === 'governance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols: Akad Ikrar Wakaf */}
          <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Dokumen Legalitas &amp; Syariah
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Naskah Akad Ikrar Wakaf Al-Qur’an (PWA)
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyAkad}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {copiedAkad ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedAkad ? 'Akad Disalin' : 'Salin Naskah Akad'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak</span>
                </button>
              </div>
            </div>

            <pre className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed font-sans">
              {AKAD_WAKAF_TEXT}
            </pre>
          </section>

          {/* Right 5 Cols: Accountability Export & Principles */}
          <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Akuntabilitas Nazhir &amp; Pelaporan
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                Ekspor Laporan Perkumpulan Waqaf AlQuran
              </h2>
            </div>

            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>
                Unduh laporan rekapitulasi resmi yang memuat daftar seluruh muwakif, nilai dana wakaf produktif &amp; kafalah, serta status distribusi mushaf ke titik masjid/rumah tahfidz untuk dipresentasikan dalam rapat pengurus atau mitra.
              </p>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => exportPwaSummaryReportPDF(pledges, distributions)}
                  className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Laporan Rekapitulasi PWA (.PDF)</span>
                </button>

                <button
                  type="button"
                  onClick={() => exportPwaPledgesCSV(pledges)}
                  className="w-full py-2.5 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Dataset Muwakif (.CSV)</span>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="font-semibold text-slate-900 dark:text-white">
                Prinsip Pengelolaan Amanah PWA
              </div>
              <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>Pokok wakaf produktif dijaga keutuhannya dan manfaatnya menguatkan kader hafidz.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>Prioritas distribusi diarahkan ke simpul SaDeSHa perintis yang minim mushaf layak.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>Terintegrasi langsung dengan peta kebutuhan wilayah SaKoSHa &amp; forum SantriCity.</span>
                </li>
              </ul>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
