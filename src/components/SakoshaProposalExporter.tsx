import React, { useState, useMemo } from 'react';
import {
  Download,
  Printer,
  FileText,
  Copy,
  Check,
  Building2,
  Landmark,
  Users,
  CheckCircle2
} from 'lucide-react';
import { SakoshaSimpul } from '../types';
import {
  ProposalAudienceType,
  ProposalComparisonRow,
  ProposalHikmahItem,
  ProposalImplementationStep,
  ProposalPillarItem,
  SakoshaProposalPayload,
  buildSakoshaProposalPlainText,
  exportSakoshaProposalDoc,
  exportSakoshaProposalPDF,
  getAudienceFraming
} from '../services/sakoshaProposalExport';

interface SakoshaProposalExporterProps {
  cityName: string;
  onCityNameChange: (val: string) => void;
  leadOrganization: string;
  onLeadOrganizationChange: (val: string) => void;
  districtCount: number;
  onDistrictCountChange: (val: number) => void;
  villageCount: number;
  onVillageCountChange: (val: number) => void;
  targetHafidzPerNode: number;
  onTargetHafidzPerNodeChange: (val: number) => void;
  fundingScheme: string;
  onFundingSchemeChange: (val: string) => void;
  simpuls: SakoshaSimpul[];
  completedStepsCount: number;
  pillars: ProposalPillarItem[];
  comparisonRows: ProposalComparisonRow[];
  implementationSteps: ProposalImplementationStep[];
  hikmahList: ProposalHikmahItem[];
  onExportSuccess?: (label: string) => void;
}

export const SakoshaProposalExporter: React.FC<SakoshaProposalExporterProps> = ({
  cityName,
  onCityNameChange,
  leadOrganization,
  onLeadOrganizationChange,
  districtCount,
  onDistrictCountChange,
  villageCount,
  onVillageCountChange,
  targetHafidzPerNode,
  onTargetHafidzPerNodeChange,
  fundingScheme,
  onFundingSchemeChange,
  simpuls,
  completedStepsCount,
  pillars,
  comparisonRows,
  implementationSteps,
  hikmahList,
  onExportSuccess
}) => {
  const [audience, setAudience] = useState<ProposalAudienceType>('pemda');
  const [recipientTitle, setRecipientTitle] = useState<string>(
    getAudienceFraming('pemda', cityName).defaultRecipient
  );
  const [customRecipientTouched, setCustomRecipientTouched] = useState(false);
  const [documentNumber, setDocumentNumber] = useState('01/PROP-SaKoSHa/XII/2026');
  const [documentDate, setDocumentDate] = useState(() =>
    new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  );
  const [contactInfo, setContactInfo] = useState('t.me/SantriCity313/8128/13425');
  const [targetRatioPerHafidz, setTargetRatioPerHafidz] = useState<number>(20);
  const [includeSimpulData, setIncludeSimpulData] = useState<boolean>(true);

  const [copiedText, setCopiedText] = useState(false);
  const [lastExportedMsg, setLastExportedMsg] = useState<string | null>(null);

  const handleAudienceChange = (nextAudience: ProposalAudienceType) => {
    setAudience(nextAudience);
    if (!customRecipientTouched) {
      setRecipientTitle(getAudienceFraming(nextAudience, cityName).defaultRecipient);
    }
  };

  const resolvedRecipient = customRecipientTouched
    ? recipientTitle
    : getAudienceFraming(audience, cityName).defaultRecipient;

  const framing = useMemo(
    () => getAudienceFraming(audience, cityName),
    [audience, cityName]
  );

  const totalTargetHafidz = villageCount * targetHafidzPerNode;
  const totalWargaCapacity = totalTargetHafidz * targetRatioPerHafidz;

  const payload: SakoshaProposalPayload = useMemo(
    () => ({
      audience,
      cityName,
      leadOrganization,
      recipientTitle: resolvedRecipient,
      documentNumber,
      documentDate,
      contactInfo,
      districtCount,
      villageCount,
      targetHafidzPerNode,
      targetRatioPerHafidz,
      fundingScheme,
      includeSimpulData,
      simpuls,
      completedStepsCount,
      pillars,
      comparisonRows,
      implementationSteps,
      hikmahList
    }),
    [
      audience,
      cityName,
      leadOrganization,
      resolvedRecipient,
      documentNumber,
      documentDate,
      contactInfo,
      districtCount,
      villageCount,
      targetHafidzPerNode,
      targetRatioPerHafidz,
      fundingScheme,
      includeSimpulData,
      simpuls,
      completedStepsCount,
      pillars,
      comparisonRows,
      implementationSteps,
      hikmahList
    ]
  );

  const showStatusFeedback = (msg: string) => {
    setLastExportedMsg(msg);
    if (onExportSuccess) onExportSuccess(msg);
    setTimeout(() => setLastExportedMsg(null), 3500);
  };

  const handleDownloadPDF = () => {
    exportSakoshaProposalPDF(payload);
    showStatusFeedback('File PDF proposal SaKoSHa berhasil diunduh.');
  };

  const handleDownloadDoc = () => {
    exportSakoshaProposalDoc(payload);
    showStatusFeedback('Dokumen .DOC siap edit berhasil diunduh.');
  };

  const handlePrintA4 = () => {
    window.print();
  };

  const handleCopyPlainText = () => {
    const text = buildSakoshaProposalPlainText(payload);
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    showStatusFeedback('Naskah proposal lengkap disalin ke clipboard.');
    setTimeout(() => setCopiedText(false), 2400);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Parameter & Export Controls (Hidden in Print) */}
      <div className="no-print lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="pb-4 border-b border-slate-200 dark:border-slate-800 space-y-1">
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Penyusun &amp; Ekspor Dokumen Resmi
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Proposal Program SaKoSHa Siap Presentasi
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Sesuaikan sasaran penerima (Pemerintah Daerah atau Mitra Wakaf/CSR), lalu unduh sebagai PDF A4, dokumen Word (.doc), atau cetak langsung.
          </p>
        </div>

        {/* Audience Selector */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Sasaran Presentasi Dokumen
          </label>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
            {[
              { id: 'pemda', label: 'Pemda / OPD', icon: Building2 },
              { id: 'mitra', label: 'Mitra / Wakaf', icon: Landmark },
              { id: 'umum', label: 'Umum', icon: Users }
            ].map((item) => {
              const Icon = item.icon;
              const active = audience === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleAudienceChange(item.id as ProposalAudienceType)}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Inputs */}
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Nama Kota / Kabupaten Sasaran
            </label>
            <input
              type="text"
              value={cityName}
              onChange={(e) => onCityNameChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Kepada Yth. (Pihak Penerima Proposal)
            </label>
            <input
              type="text"
              value={resolvedRecipient}
              onChange={(e) => {
                setCustomRecipientTouched(true);
                setRecipientTitle(e.target.value);
              }}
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
              onChange={(e) => onLeadOrganizationChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Nomor Dokumen
              </label>
              <input
                type="text"
                value={documentNumber}
                onChange={(e) => setDocumentNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Tanggal Dokumen
              </label>
              <input
                type="text"
                value={documentDate}
                onChange={(e) => setDocumentDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Kecamatan
              </label>
              <input
                type="number"
                min={1}
                value={districtCount}
                onChange={(e) =>
                  onDistrictCountChange(Math.max(1, parseInt(e.target.value, 10) || 1))
                }
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono tabular-nums"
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
                onChange={(e) =>
                  onVillageCountChange(Math.max(1, parseInt(e.target.value, 10) || 1))
                }
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono tabular-nums"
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
                onChange={(e) =>
                  onTargetHafidzPerNodeChange(Math.max(1, parseInt(e.target.value, 10) || 1))
                }
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Rasio 1:N
              </label>
              <input
                type="number"
                min={5}
                max={60}
                value={targetRatioPerHafidz}
                onChange={(e) =>
                  setTargetRatioPerHafidz(Math.max(5, parseInt(e.target.value, 10) || 20))
                }
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Skema Dukungan &amp; Pembiayaan Program
            </label>
            <input
              type="text"
              value={fundingScheme}
              onChange={(e) => onFundingSchemeChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Kontak &amp; Kanal Koordinasi
            </label>
            <input
              type="text"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
            />
          </div>

          <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeSimpulData}
              onChange={(e) => setIncludeSimpulData(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 accent-emerald-600 w-4 h-4 cursor-pointer"
            />
            <span className="text-slate-700 dark:text-slate-300">
              Lampirkan daftar simpul wilayah terdata (<span className="font-mono tabular-nums font-semibold">{simpuls.length}</span> titik aktif/perintis)
            </span>
          </label>
        </div>

        {/* Export Actions Deck */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Proposal Resmi (.PDF)</span>
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handlePrintA4}
              className="py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak A4</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadDoc}
              className="py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Word (.DOC)</span>
            </button>

            <button
              type="button"
              onClick={handleCopyPlainText}
              className="py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedText ? 'Disalin' : 'Salin Teks'}</span>
            </button>
          </div>

          {lastExportedMsg && (
            <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 pt-1">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{lastExportedMsg}</span>
            </div>
          )}
        </div>
      </div>

      {/* Right: Archival A4 Print-Ready Proposal Preview */}
      <div className="lg:col-span-7 space-y-3">
        <div className="no-print flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
          <span>Pratinjau Dokumen Siap Cetak · Format A4 Portrait</span>
          <span className="font-mono tabular-nums">
            Target: {totalTargetHafidz} Hafidz · {totalWargaCapacity.toLocaleString('id-ID')} Warga
          </span>
        </div>

        <article className="print-proposal-sheet bg-white text-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 sm:p-10 shadow-xs space-y-7">
          {/* Formal Letterhead */}
          <header className="pb-5 border-b-2 border-emerald-700 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-emerald-800">
              <span>BISMILLAHIRRAHMANIRRAHIM · PROPOSAL PROGRAM RESMI</span>
              <span className="tabular-nums">{documentNumber}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Gerakan Satu Kota Satu Hafidz (SaKoSHa)
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Integrasi Ekosistem SaDeSHa (Satu Desa Satu Hafidz) di <strong>{cityName}</strong> menuju <em>Baldatun Thayyibatun wa Rabbun Ghafur</em>
            </p>
          </header>

          {/* Addressee & Document Metadata Grid */}
          <dl className="grid grid-cols-1 sm:grid-cols-12 gap-y-2 gap-x-4 text-xs bg-slate-50 border border-slate-200 rounded-xl p-4">
            <dt className="sm:col-span-3 font-semibold text-slate-500">Kepada Yth.</dt>
            <dd className="sm:col-span-9 font-semibold text-slate-900">{resolvedRecipient}</dd>

            <dt className="sm:col-span-3 font-semibold text-slate-500">Pengusul</dt>
            <dd className="sm:col-span-9 text-slate-800">{leadOrganization}</dd>

            <dt className="sm:col-span-3 font-semibold text-slate-500">Sasaran &amp; Tanggal</dt>
            <dd className="sm:col-span-9 text-slate-700">
              {framing.label} · {documentDate} · {contactInfo}
            </dd>
          </dl>

          {/* Quantitative Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-y border-slate-200 py-4">
            <div>
              <div className="text-[11px] text-slate-500">Kecamatan</div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900">
                {districtCount}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Simpul SaDeSHa</div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900">
                {villageCount} Titik
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Kebutuhan Hafidz</div>
              <div className="text-lg font-bold font-mono tabular-nums text-emerald-700">
                {totalTargetHafidz} Kader
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Proyeksi Binaan (1:{targetRatioPerHafidz})</div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900">
                {totalWargaCapacity.toLocaleString('id-ID')}
              </div>
            </div>
          </div>

          {/* Section I */}
          <section className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <h4 className="text-sm font-bold text-slate-900">
              I. Ringkasan Eksekutif &amp; Sinergi SaDeSHa – SaKoSHa
            </h4>
            <p>{framing.executiveFocus}</p>
            <p>
              Dalam praktiknya, SaKoSHa tidak menggantikan SaDeSHa, melainkan menyatukan simpul-simpul desa/kelurahan di <strong>{cityName}</strong> di bawah satu arah pembinaan kota agar penjagaan hafalan Al-Qur’an, pembinaan akhlak, dan keteladanan keilmuan berjalan terstruktur, terukur, dan berkelanjutan.
            </p>
          </section>

          {/* Section II: Comparison Table */}
          <section className="space-y-2.5">
            <h4 className="text-sm font-bold text-slate-900">
              II. Perbandingan Skala &amp; Peran
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs border border-slate-200">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                    <th className="p-2.5 font-semibold w-1/5 border-r border-slate-200">Aspek</th>
                    <th className="p-2.5 font-semibold w-2/5 border-r border-slate-200">SaDeSHa (Simpul Mikro)</th>
                    <th className="p-2.5 font-semibold w-2/5 text-emerald-800">SaKoSHa (Ekosistem Kota)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {comparisonRows.map((row) => (
                    <tr key={row.aspek} className="align-top">
                      <td className="p-2.5 font-semibold text-slate-900 border-r border-slate-200">
                        {row.aspek}
                      </td>
                      <td className="p-2.5 text-slate-600 border-r border-slate-200">
                        {row.sadesha}
                      </td>
                      <td className="p-2.5 text-slate-800 font-medium">
                        {row.sakosha}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section III: Five Pillars */}
          <section className="space-y-2.5">
            <h4 className="text-sm font-bold text-slate-900">
              III. Lima Pilar Utama &amp; Standar Mutu Gerakan SaKoSHa
            </h4>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
              {pillars.map((p) => (
                <div key={p.number} className="p-3 space-y-1 text-xs">
                  <div className="font-bold text-slate-900">
                    <span className="font-mono text-emerald-700 mr-1.5">{p.number}.</span>
                    {p.title}
                  </div>
                  <p className="text-slate-600 leading-relaxed">{p.description}</p>
                  <div className="text-[11px] text-slate-500">
                    Indikator: {p.indicators.join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section IV: 4 Steps & Audience Partnership */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-slate-900">
                IV. Empat Langkah Implementasi
              </h4>
              <ol className="space-y-2 text-slate-600">
                {implementationSteps.map((st) => (
                  <li key={st.id} className="leading-relaxed">
                    <strong className="text-slate-900">
                      {st.number}. {st.title}:
                    </strong>{' '}
                    {st.description}
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-slate-900">
                V. {framing.partnershipTitle}
              </h4>
              <p className="text-slate-700 font-medium">
                Skema: {fundingScheme}
              </p>
              <ul className="space-y-1.5 text-slate-600 list-disc pl-4">
                {framing.partnershipPoints.map((pt, i) => (
                  <li key={i} className="leading-relaxed">
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Optional Active Simpul Data Table */}
          {includeSimpulData && simpuls.length > 0 && (
            <section className="space-y-2">
              <h4 className="text-sm font-bold text-slate-900">
                VI. Lampiran Simpul Wilayah Terdata ({simpuls.length} Titik)
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[11px] border border-slate-200">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                      <th className="p-2 font-semibold border-r border-slate-200">Kelurahan &amp; Kecamatan</th>
                      <th className="p-2 font-semibold border-r border-slate-200">Masjid / Rumah Tahfidz</th>
                      <th className="p-2 font-semibold text-right border-r border-slate-200">Hafidz</th>
                      <th className="p-2 font-semibold text-right border-r border-slate-200">Binaan</th>
                      <th className="p-2 font-semibold">Mitra</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {simpuls.map((s) => (
                      <tr key={s.id}>
                        <td className="p-2 border-r border-slate-200">
                          <div className="font-semibold text-slate-900">{s.kelurahanDesa}</div>
                          <div className="text-slate-500">{s.kecamatan}</div>
                        </td>
                        <td className="p-2 text-slate-700 border-r border-slate-200">
                          {s.rumahTahfidzMasjid}
                        </td>
                        <td className="p-2 text-right font-mono tabular-nums font-semibold text-emerald-700 border-r border-slate-200">
                          {s.activeHafidz}
                        </td>
                        <td className="p-2 text-right font-mono tabular-nums text-slate-800 border-r border-slate-200">
                          {s.santriBinaan}
                        </td>
                        <td className="p-2 text-slate-600">{s.mitraFilantropi}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Formal Closing & Signature Block */}
          <footer className="pt-4 border-t border-slate-200 space-y-5 text-xs">
            <p className="text-slate-600 leading-relaxed">
              Demikian proposal program Gerakan Satu Kota Satu Hafidz (SaKoSHa) ini disusun sebagai acuan kemitraan strategis bersama pemerintah daerah, lembaga wakaf/zakat, masjid, dan masyarakat. Semoga Allah memberkahi ikhtiar menuju <em>Baldatun Thayyibatun wa Rabbun Ghafur</em>.
            </p>

            <div className="grid grid-cols-2 gap-8 pt-2">
              <div>
                <div className="text-slate-500">Diajukan oleh Inisiator / Pengusul,</div>
                <div className="h-14" />
                <div className="border-t border-slate-400 pt-1.5 font-bold text-slate-900">
                  {leadOrganization}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Mengetahui / Pihak Mitra &amp; Pemda,</div>
                <div className="h-14" />
                <div className="border-t border-slate-400 pt-1.5 font-bold text-slate-900">
                  Pejabat Berwenang / Pimpinan Mitra
                </div>
              </div>
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
};
