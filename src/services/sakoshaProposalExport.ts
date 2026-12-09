import { jsPDF } from 'jspdf';
import { SakoshaSimpul } from '../types';

export type ProposalAudienceType = 'pemda' | 'mitra' | 'umum';

export interface ProposalPillarItem {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  indicators: string[];
}

export interface ProposalComparisonRow {
  aspek: string;
  sadesha: string;
  sakosha: string;
}

export interface ProposalImplementationStep {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface ProposalHikmahItem {
  number: string;
  title: string;
  detail: string;
}

export interface SakoshaProposalPayload {
  audience: ProposalAudienceType;
  cityName: string;
  leadOrganization: string;
  recipientTitle: string;
  documentNumber: string;
  documentDate: string;
  contactInfo: string;
  districtCount: number;
  villageCount: number;
  targetHafidzPerNode: number;
  targetRatioPerHafidz: number;
  fundingScheme: string;
  includeSimpulData: boolean;
  simpuls: SakoshaSimpul[];
  completedStepsCount: number;
  pillars: ProposalPillarItem[];
  comparisonRows: ProposalComparisonRow[];
  implementationSteps: ProposalImplementationStep[];
  hikmahList: ProposalHikmahItem[];
}

export function getAudienceFraming(audience: ProposalAudienceType, cityName: string) {
  if (audience === 'pemda') {
    return {
      label: 'Pemerintah Daerah & OPD Terkait',
      defaultRecipient: `Yth. Bapak/Ibu Kepala Daerah (${cityName}), Bappeda, Dinas Pendidikan & Kemenag Kab/Kota`,
      executiveFocus:
        `Kerangka kolaborasi strategis antara Pemerintah Daerah ${cityName}, LPTQ, Kantor Kemenag, serta simpul masjid dan rumah tahfidz masyarakat untuk memperkuat pembangunan karakter, indeks kesalehan sosial, dan ketahanan keluarga di tingkat RW–RT hingga kota.`,
      partnershipTitle: 'Sinergi Kebijakan Publik & Dukungan Pemerintah Daerah',
      partnershipPoints: [
        'Pengintegrasian pendataan simpul SaDeSHa kelurahan/desa dengan program pembinaan keagamaan daerah.',
        'Fasilitasi pemanfaatan ruang publik, masjid kecamatan, dan satuan pendidikan sebagai pusat tahfidz rujukan.',
        'Penguatan muatan akhlak Qur’ani dan ketahanan keluarga berbasis komunitas warga tanpa tumpang tindih anggaran.',
        'Pelaporan capaian pembinaan dan sebaran kader secara berkala kepada pemangku kepentingan daerah.'
      ]
    };
  }

  if (audience === 'mitra') {
    return {
      label: 'Mitra Strategis, Lembaga Wakaf, Zakat & CSR',
      defaultRecipient: 'Yth. Pimpinan Lembaga Amil Zakat, Nazhir Wakaf, Pengelola CSR Perusahaan & DKM Masjid',
      executiveFocus:
        `Skema kemitraan terukur bagi lembaga filantropi Islam, wakaf produktif, CSR, dan DKM masjid untuk mendukung lahirnya ekosistem penjaga Al-Qur’an yang mandiri, akuntabel, dan berdampak langsung bagi warga di ${cityName}.`,
      partnershipTitle: 'Skema Jihad Harta, Wakaf Produktif & Akuntabilitas Mitra',
      partnershipPoints: [
        'Skema kafalah hafidz pembina berbasis wakaf produktif, zakat asnaf fi sabilillah, dan program CSR pendidikan.',
        'Transparansi pemetaan titik binaan: setiap mitra dapat mengadopsi 1 simpul kelurahan/desa atau pusat rujukan kecamatan.',
        'Pemberdayaan literasi digital dan kemandirian ekonomi pengelola rumah tahfidz agar manfaat bertahan jangka panjang.',
        'Laporan dampak triwulanan berisi jumlah hafidz aktif, rasio binaan warga, dan capaian uji mutu itqan.'
      ]
    };
  }

  return {
    label: 'Dokumen Lengkap Umum (Mitra & Pemda)',
    defaultRecipient: `Yth. Pimpinan Pemerintah Daerah, Pengurus Masjid, Lembaga Filantropi & Komunitas di ${cityName}`,
    executiveFocus:
      `Dokumen rancangan induk gerakan Satu Kota Satu Hafidz (SaKoSHa) sebagai perluasan skala kelembagaan dari Satu Desa Satu Hafidz (SaDeSHa) di ${cityName} menuju masyarakat Baldatun Thayyibatun wa Rabbun Ghafur.`,
    partnershipTitle: 'Struktur Dukungan Harta, Jiwaraga & Kemitraan Lintas Simpul',
    partnershipPoints: [
      'Sinergi multi-pihak antara pengelola rumah tahfidz, pengurus DKM masjid, lembaga zakat/wakaf, institusi pendidikan, dan pemerintah daerah.',
      'Penyatuan standar mutu itqan, pembinaan adab, dan literasi digital bagi seluruh hafidz penggerak di lapangan.',
      'Pembagian peran berjenjang dari Dewan Mutu Kota, Pusat Tahfidz Rujukan Kecamatan, hingga Simpul SaDeSHa Kelurahan/Desa.',
      'Evaluasi dan halaqah pendampingan berkala guna memastikan estafet kader berjalan berkelanjutan.'
    ]
  };
}

function sanitizeFileSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48) || 'kota';
}

export function buildSakoshaProposalPlainText(payload: SakoshaProposalPayload): string {
  const totalTargetHafidz = payload.villageCount * payload.targetHafidzPerNode;
  const totalWargaCapacity = totalTargetHafidz * payload.targetRatioPerHafidz;
  const framing = getAudienceFraming(payload.audience, payload.cityName);

  const lines: string[] = [
    'BISMILLAHIRRAHMANIRRAHIM',
    'PROPOSAL PROGRAM GERAKAN SATU KOTA SATU HAFIDZ (SaKoSHa)',
    'Integrasi Ekosistem SaDeSHa (Satu Desa Satu Hafidz) Menuju Baldatun Thayyibatun wa Rabbun Ghafur',
    '',
    `Nomor Dokumen : ${payload.documentNumber}`,
    `Tanggal       : ${payload.documentDate}`,
    `Kepada Yth.   : ${payload.recipientTitle}`,
    `Pengusul      : ${payload.leadOrganization}`,
    `Wilayah       : ${payload.cityName} (${payload.districtCount} Kecamatan · ${payload.villageCount} Kelurahan/Desa)`,
    `Kontak        : ${payload.contactInfo}`,
    '',
    '====================================================================',
    'I. RINGKASAN EKSEKUTIF & LATAR BELAKANG',
    '====================================================================',
    framing.executiveFocus,
    '',
    'Satu Kota Satu Hafidz (SaKoSHa) merupakan perluasan skala dan strategi kelembagaan dari gerakan Satu Desa Satu Hafidz (SaDeSHa). Dalam praktiknya, SaKoSHa tidak menggantikan SaDeSHa, melainkan menyatukan simpul-simpul desa/kelurahan di bawah satu arah pembinaan kota agar penjagaan hafalan Al-Qur’an, pembinaan akhlak, dan keteladanan keilmuan tumbuh terstruktur, terukur, dan berkelanjutan.',
    '',
    '====================================================================',
    'II. PERBANDINGAN SKALA & PERAN: SaDeSHa vs. SaKoSHa',
    '====================================================================',
    ...payload.comparisonRows.map(
      (r) => `- ${r.aspek}\n  • SaDeSHa: ${r.sadesha}\n  • SaKoSHa: ${r.sakosha}`
    ),
    '',
    '====================================================================',
    'III. TARGET CAKUPAN WILAYAH & PROYEKSI KAPASITAS',
    '====================================================================',
    `- Cakupan Kecamatan          : ${payload.districtCount} Kecamatan (1 Pusat Rujukan per Kecamatan)`,
    `- Simpul Kelurahan/Desa      : ${payload.villageCount} Titik SaDeSHa`,
    `- Kebutuhan Hafidz Pembina   : ${totalTargetHafidz} Hafidz (${payload.targetHafidzPerNode} Hafidz per titik)`,
    `- Proyeksi Kapasitas Binaan  : ${totalWargaCapacity.toLocaleString('id-ID')} Warga/Santri (rasio ideal 1:${payload.targetRatioPerHafidz})`,
    `- Skema Dukungan Utama       : ${payload.fundingScheme}`,
    '',
    '====================================================================',
    'IV. LIMA PILAR UTAMA & STANDAR KUALITAS PEMBINAAN',
    '====================================================================',
    ...payload.pillars.map(
      (p) =>
        `${p.number}. ${p.title} (${p.subtitle})\n   ${p.description}\n   Indikator: ${p.indicators.join('; ')}`
    ),
    '',
    '====================================================================',
    'V. EMPAT LANGKAH IMPLEMENTASI AWAL YANG TERUKUR',
    '====================================================================',
    ...payload.implementationSteps.map(
      (s) => `${s.number}. ${s.title}\n   ${s.description}`
    ),
    '',
    '====================================================================',
    `VI. ${framing.partnershipTitle.toUpperCase()}`,
    '====================================================================',
    ...framing.partnershipPoints.map((pt, idx) => `${idx + 1}. ${pt}`)
  ];

  if (payload.includeSimpulData && payload.simpuls.length > 0) {
    lines.push(
      '',
      '====================================================================',
      'LAMPIRAN: PEMETAAN SIMPUL WILAYAH TERDATA SAAT INI',
      '====================================================================',
      ...payload.simpuls.map(
        (s, idx) =>
          `${idx + 1}. ${s.kelurahanDesa} (${s.kecamatan}) — ${s.rumahTahfidzMasjid} | ${s.activeHafidz} Hafidz, ${s.santriBinaan} Binaan | Mitra: ${s.mitraFilantropi}`
      )
    );
  }

  lines.push(
    '',
    '====================================================================',
    'VII. PENUTUP',
    '====================================================================',
    'Demikian kerangka proposal program Gerakan Satu Kota Satu Hafidz (SaKoSHa) ini kami sampaikan sebagai pijakan sinergi amal shalih dengan harta dan jiwa raga menuju negeri yang baik, makmur, dan berada dalam ampunan serta rida Allah (Baldatun Thayyibatun wa Rabbun Ghafur).',
    '',
    `Koordinasi & Forum Diskusi: https://t.me/SantriCity313/8128/13425`
  );

  return lines.join('\n');
}

export function exportSakoshaProposalPDF(payload: SakoshaProposalPayload): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 18;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 20;
  let y = 18;

  const framing = getAudienceFraming(payload.audience, payload.cityName);
  const totalTargetHafidz = payload.villageCount * payload.targetHafidzPerNode;
  const totalWargaCapacity = totalTargetHafidz * payload.targetRatioPerHafidz;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimit) {
      doc.addPage();
      y = 20;
    }
  };

  const addSectionHeading = (numeral: string, title: string) => {
    ensureSpace(14);
    y += 3;
    doc.setDrawColor(5, 150, 105);
    doc.setLineWidth(0.6);
    doc.line(marginX, y, marginX + 14, y);
    y += 4.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(`${numeral}. ${title}`, marginX, y);
    y += 5.5;
  };

  const addParagraph = (text: string, fontSize = 9.5, color: [number, number, number] = [51, 65, 85]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const wrapped = doc.splitTextToSize(text, contentWidth);
    const lineHeight = fontSize * 0.45;
    for (const line of wrapped) {
      ensureSpace(lineHeight + 2);
      doc.text(line, marginX, y);
      y += lineHeight;
    }
    y += 2;
  };

  // Letterhead Banner
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(marginX, y, contentWidth, 28, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(4, 120, 87);
  doc.text('BISMILLAHIRRAHMANIRRAHIM · KERANGKA PROPOSAL PROGRAM RESMI', marginX + 5, y + 6.5);

  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  doc.text('Gerakan Satu Kota Satu Hafidz (SaKoSHa)', marginX + 5, y + 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `Integrasi Ekosistem SaDeSHa · ${payload.cityName}`,
    marginX + 5,
    y + 20.5
  );

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`No: ${payload.documentNumber}  |  Tanggal: ${payload.documentDate}`, marginX + 5, y + 25.2);

  y += 34;

  // Document Metadata Table
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(marginX, y, contentWidth, 24, 1.5, 1.5, 'FD');
  doc.setFontSize(8.5);

  const metaLeft = marginX + 4;
  const metaValueX = marginX + 36;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Kepada Yth.', metaLeft, y + 6);
  doc.text('Pengusul', metaLeft, y + 12);
  doc.text('Fokus Sasaran', metaLeft, y + 18);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(doc.splitTextToSize(payload.recipientTitle, contentWidth - 40)[0] || '', metaValueX, y + 6);
  doc.text(doc.splitTextToSize(payload.leadOrganization, contentWidth - 40)[0] || '', metaValueX, y + 12);
  doc.text(`${framing.label} · ${payload.contactInfo}`, metaValueX, y + 18);

  y += 30;

  // 4 Key Target Metrics Strip
  const boxW = (contentWidth - 9) / 4;
  const metrics = [
    { label: 'Cakupan Kecamatan', val: `${payload.districtCount} Kec.` },
    { label: 'Simpul SaDeSHa', val: `${payload.villageCount} Titik` },
    { label: 'Target Hafidz', val: `${totalTargetHafidz} Kader` },
    { label: 'Kapasitas Binaan', val: `${totalWargaCapacity.toLocaleString('id-ID')} Warga` }
  ];

  metrics.forEach((m, i) => {
    const bx = marginX + i * (boxW + 3);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(bx, y, boxW, 15, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(m.label, bx + 3, y + 5.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(4, 120, 87);
    doc.text(m.val, bx + 3, y + 11.8);
  });

  y += 20;

  // Section I
  addSectionHeading('I', 'Ringkasan Eksekutif & Latar Belakang');
  addParagraph(framing.executiveFocus);
  addParagraph(
    'Satu Kota Satu Hafidz (SaKoSHa) adalah perluasan skala dan strategi kelembagaan dari gerakan Satu Desa Satu Hafidz (SaDeSHa). SaKoSHa tidak menggantikan SaDeSHa, melainkan menyatukan simpul-simpul desa/kelurahan di bawah satu arah pembinaan kota agar penjagaan hafalan Al-Qur’an, pembinaan akhlak, dan keteladanan keilmuan berjalan terstruktur, terukur, dan berkelanjutan menuju Baldatun Thayyibatun wa Rabbun Ghafur.'
  );

  // Section II: Comparison Table
  addSectionHeading('II', 'Perbandingan Skala & Sinergi: SaDeSHa vs. SaKoSHa');
  const col1 = 34;
  const col2 = (contentWidth - col1) / 2;
  const col3 = col2;

  ensureSpace(12);
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.rect(marginX, y, contentWidth, 8, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Aspek', marginX + 2.5, y + 5.3);
  doc.text('SaDeSHa (Simpul Mikro)', marginX + col1 + 2.5, y + 5.3);
  doc.setTextColor(4, 120, 87);
  doc.text('SaKoSHa (Ekosistem Kota)', marginX + col1 + col2 + 2.5, y + 5.3);
  y += 8;

  payload.comparisonRows.forEach((row) => {
    const sLines = doc.splitTextToSize(row.sadesha, col2 - 5);
    const kLines = doc.splitTextToSize(row.sakosha, col3 - 5);
    const maxLines = Math.max(sLines.length, kLines.length, 1);
    const rowH = maxLines * 4.2 + 5;
    ensureSpace(rowH);

    doc.setDrawColor(226, 232, 240);
    doc.rect(marginX, y, col1, rowH);
    doc.rect(marginX + col1, y, col2, rowH);
    doc.rect(marginX + col1 + col2, y, col3, rowH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(row.aspek, marginX + 2.5, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(sLines, marginX + col1 + 2.5, y + 5);

    doc.setTextColor(15, 23, 42);
    doc.text(kLines, marginX + col1 + col2 + 2.5, y + 5);

    y += rowH;
  });
  y += 4;

  // Section III: Five Pillars
  addSectionHeading('III', 'Lima Pilar Utama & Standar Kualitas Pembinaan');
  payload.pillars.forEach((pillar) => {
    const descLines = doc.splitTextToSize(pillar.description, contentWidth - 8);
    const indText = `Standar & Indikator: ${pillar.indicators.join(' · ')}`;
    const indLines = doc.splitTextToSize(indText, contentWidth - 8);
    const cardH = 8 + descLines.length * 4 + indLines.length * 3.8 + 5;
    ensureSpace(cardH);

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(marginX, y, contentWidth, cardH, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(4, 120, 87);
    doc.text(`${pillar.number}. ${pillar.title}`, marginX + 4, y + 5.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(descLines, marginX + 4, y + 10.8);

    const indY = y + 10.8 + descLines.length * 4 + 1.5;
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(indLines, marginX + 4, indY);

    y += cardH + 3;
  });

  // Section IV: Institutional & Implementation Steps
  addSectionHeading('IV', 'Struktur Kelembagaan & 4 Langkah Implementasi Terukur');
  addParagraph(
    'Tata kelola program dijalankan secara berjenjang: (1) Tingkat Kota melalui Sekretariat & Dewan Mutu SaKoSHa; (2) Tingkat Kecamatan melalui Pusat Tahfidz Rujukan dan koridor penguji silang antar-kecamatan; serta (3) Tingkat Desa/Kelurahan melalui Masjid, Rumah Tahfidz, dan komunitas RW–RT (SaDeSHa).'
  );

  payload.implementationSteps.forEach((step) => {
    const lines = doc.splitTextToSize(step.description, contentWidth - 6);
    ensureSpace(lines.length * 4 + 8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(`${step.number}. ${step.title}`, marginX + 2, y);
    y += 4.3;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(lines, marginX + 6, y);
    y += lines.length * 4 + 2;
  });

  // Section V: Audience-Specific Partnership & Funding Scheme
  addSectionHeading('V', framing.partnershipTitle);
  addParagraph(`Skema Dukungan Program: ${payload.fundingScheme}.`, 9.5, [15, 23, 42]);
  framing.partnershipPoints.forEach((pt, idx) => {
    const lines = doc.splitTextToSize(`${idx + 1}. ${pt}`, contentWidth - 4);
    ensureSpace(lines.length * 4.2 + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    doc.text(lines, marginX + 2, y);
    y += lines.length * 4.2 + 1.5;
  });

  // Optional Active Simpul Attachment
  if (payload.includeSimpulData && payload.simpuls.length > 0) {
    addSectionHeading('VI', `Lampiran Data Simpul Wilayah Terdata (${payload.simpuls.length} Titik)`);
    payload.simpuls.forEach((s, idx) => {
      const rowText = `${idx + 1}. ${s.kelurahanDesa} (${s.kecamatan}) — ${s.rumahTahfidzMasjid} · ${s.activeHafidz} Hafidz, ${s.santriBinaan} Binaan · Mitra: ${s.mitraFilantropi}`;
      addParagraph(rowText, 8.5, [51, 65, 85]);
    });
  }

  // Signature & Closing Block
  const closingNum = payload.includeSimpulData && payload.simpuls.length > 0 ? 'VII' : 'VI';
  addSectionHeading(closingNum, 'Penutup & Lembar Konfirmasi Kemitraan');
  addParagraph(
    'Demikian proposal Gerakan Satu Kota Satu Hafidz (SaKoSHa) ini disusun untuk menjadi landasan kolaborasi antara pengelola tahfidz, pengurus masjid, mitra wakaf/CSR, dan pemerintah daerah. Koordinasi lanjutan tersedia melalui forum SantriCity (https://t.me/SantriCity313/8128/13425).'
  );

  ensureSpace(34);
  y += 4;
  const sigW = (contentWidth - 12) / 2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Diajukan oleh Inisiator / Koordinator,', marginX, y);
  doc.text('Mengetahui / Pihak Mitra & Pemerintah Daerah,', marginX + sigW + 12, y);

  y += 18;
  doc.setDrawColor(148, 163, 184);
  doc.line(marginX, y, marginX + sigW - 8, y);
  doc.line(marginX + sigW + 12, y, marginX + contentWidth, y);

  y += 4.5;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(doc.splitTextToSize(payload.leadOrganization, sigW - 4)[0] || '', marginX, y);
  doc.text('Pejabat Berwenang / Pimpinan Mitra', marginX + sigW + 12, y);

  // Add Page Footers across all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(marginX, pageHeight - 13, pageWidth - marginX, pageHeight - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Proposal SaKoSHa · ${payload.cityName} (${payload.documentNumber})`,
      marginX,
      pageHeight - 8.5
    );
    doc.text(
      `Halaman ${p} dari ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 8.5,
      { align: 'right' }
    );
  }

  doc.save(`Proposal_SaKoSHa_${sanitizeFileSlug(payload.cityName)}.pdf`);
}

export function exportSakoshaProposalDoc(payload: SakoshaProposalPayload): void {
  const framing = getAudienceFraming(payload.audience, payload.cityName);
  const totalTargetHafidz = payload.villageCount * payload.targetHafidzPerNode;
  const totalWargaCapacity = totalTargetHafidz * payload.targetRatioPerHafidz;

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const simpulSection =
    payload.includeSimpulData && payload.simpuls.length > 0
      ? `
      <h2>Lampiran: Pemetaan Simpul Wilayah Aktif</h2>
      <table>
        <thead>
          <tr>
            <th>No</th>
            <th>Desa / Kelurahan & Kecamatan</th>
            <th>Masjid / Rumah Tahfidz</th>
            <th>Hafidz</th>
            <th>Binaan</th>
            <th>Mitra Dukungan</th>
          </tr>
        </thead>
        <tbody>
          ${payload.simpuls
            .map(
              (s, i) => `
            <tr>
              <td>${i + 1}</td>
              <td><strong>${escapeHtml(s.kelurahanDesa)}</strong><br/><span style="color:#64748b">${escapeHtml(s.kecamatan)}</span></td>
              <td>${escapeHtml(s.rumahTahfidzMasjid)}</td>
              <td style="text-align:right">${s.activeHafidz}</td>
              <td style="text-align:right">${s.santriBinaan}</td>
              <td>${escapeHtml(s.mitraFilantropi)}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    `
      : '';

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="id">
<head>
  <meta charset="utf-8" />
  <title>Proposal Program SaKoSHa - ${escapeHtml(payload.cityName)}</title>
  <style>
    @page { size: A4; margin: 2cm; }
    body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; color: #0f172a; line-height: 1.55; font-size: 11pt; }
    .header-box { border-bottom: 2px solid #059669; padding-bottom: 12px; margin-bottom: 18px; }
    .kicker { font-size: 9pt; font-weight: bold; color: #047857; letter-spacing: 0.04em; }
    h1 { font-size: 18pt; margin: 4px 0; color: #0f172a; }
    h2 { font-size: 12.5pt; color: #047857; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-top: 20px; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0 16px; font-size: 10pt; }
    th, td { border: 1px solid #cbd5e1; padding: 7px 9px; text-align: left; vertical-align: top; }
    th { background-color: #f1f5f9; font-weight: bold; }
    .meta-table td { border: none; padding: 3px 6px; }
    .sig-table td { border: none; width: 50%; padding-top: 18px; }
    .sig-line { margin-top: 52px; border-top: 1px solid #475569; width: 80%; padding-top: 4px; font-weight: bold; }
  </style>
</head>
<body>
  <div class="header-box">
    <div class="kicker">BISMILLAHIRRAHMANIRRAHIM · KERANGKA PROPOSAL PROGRAM RESMI</div>
    <h1>Gerakan Satu Kota Satu Hafidz (SaKoSHa)</h1>
    <div>Integrasi Ekosistem SaDeSHa Menuju <em>Baldatun Thayyibatun wa Rabbun Ghafur</em></div>
  </div>

  <table class="meta-table">
    <tr><td style="width:140px"><strong>Nomor Dokumen</strong></td><td>: ${escapeHtml(payload.documentNumber)}</td></tr>
    <tr><td><strong>Tanggal</strong></td><td>: ${escapeHtml(payload.documentDate)}</td></tr>
    <tr><td><strong>Kepada Yth.</strong></td><td>: ${escapeHtml(payload.recipientTitle)}</td></tr>
    <tr><td><strong>Pengusul</strong></td><td>: ${escapeHtml(payload.leadOrganization)}</td></tr>
    <tr><td><strong>Wilayah Sasaran</strong></td><td>: ${escapeHtml(payload.cityName)} (${payload.districtCount} Kecamatan, ${payload.villageCount} Kelurahan/Desa)</td></tr>
    <tr><td><strong>Kontak Koordinasi</strong></td><td>: ${escapeHtml(payload.contactInfo)}</td></tr>
  </table>

  <h2>I. Ringkasan Eksekutif &amp; Latar Belakang</h2>
  <p>${escapeHtml(framing.executiveFocus)}</p>
  <p>Satu Kota Satu Hafidz (SaKoSHa) merupakan perluasan skala dan strategi kelembagaan dari gerakan Satu Desa Satu Hafidz (SaDeSHa). SaKoSHa tidak menggantikan SaDeSHa, melainkan menyatukan simpul-simpul desa/kelurahan di bawah satu arah pembinaan kota agar penjagaan hafalan Al-Qur’an, pembinaan akhlak, dan keteladanan keilmuan berjalan terstruktur, terukur, dan berkelanjutan.</p>

  <h2>II. Perbandingan Skala &amp; Peran: SaDeSHa vs. SaKoSHa</h2>
  <table>
    <thead>
      <tr>
        <th style="width:20%">Aspek</th>
        <th style="width:40%">SaDeSHa (Satu Desa Satu Hafidz)</th>
        <th style="width:40%">SaKoSHa (Satu Kota Satu Hafidz)</th>
      </tr>
    </thead>
    <tbody>
      ${payload.comparisonRows
        .map(
          (r) => `
        <tr>
          <td><strong>${escapeHtml(r.aspek)}</strong></td>
          <td>${escapeHtml(r.sadesha)}</td>
          <td>${escapeHtml(r.sakosha)}</td>
        </tr>
      `
        )
        .join('')}
    </tbody>
  </table>

  <h2>III. Target Cakupan Wilayah &amp; Proyeksi Kapasitas</h2>
  <table>
    <thead>
      <tr>
        <th>Cakupan Kecamatan</th>
        <th>Simpul Kelurahan/Desa</th>
        <th>Target Hafidz Pembina</th>
        <th>Proyeksi Warga Terbina (1:${payload.targetRatioPerHafidz})</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>${payload.districtCount} Kecamatan</td>
        <td>${payload.villageCount} Titik SaDeSHa</td>
        <td>${totalTargetHafidz} Hafidz (${payload.targetHafidzPerNode}/titik)</td>
        <td>${totalWargaCapacity.toLocaleString('id-ID')} Warga/Santri</td>
      </tr>
    </tbody>
  </table>

  <h2>IV. Lima Pilar Utama &amp; Standar Mutu Gerakan SaKoSHa</h2>
  <ol>
    ${payload.pillars
      .map(
        (p) => `
      <li style="margin-bottom:8px">
        <strong>${escapeHtml(p.title)}</strong> (${escapeHtml(p.subtitle)})<br/>
        ${escapeHtml(p.description)}<br/>
        <em>Indikator:</em> ${p.indicators.map(escapeHtml).join('; ')}
      </li>
    `
      )
      .join('')}
  </ol>

  <h2>V. Empat Langkah Implementasi Awal yang Terukur</h2>
  <ol>
    ${payload.implementationSteps
      .map(
        (s) => `
      <li style="margin-bottom:6px">
        <strong>${escapeHtml(s.title)}</strong>: ${escapeHtml(s.description)}
      </li>
    `
      )
      .join('')}
  </ol>

  <h2>VI. ${escapeHtml(framing.partnershipTitle)}</h2>
  <p><strong>Skema Dukungan Utama:</strong> ${escapeHtml(payload.fundingScheme)}</p>
  <ul>
    ${framing.partnershipPoints.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}
  </ul>

  ${simpulSection}

  <h2>VII. Penutup &amp; Lembar Pengesahan</h2>
  <p>Demikian kerangka proposal program Gerakan Satu Kota Satu Hafidz (SaKoSHa) ini kami sampaikan sebagai ajakan kolaborasi bersama menuju masyarakat yang sejahtera lahir batin dan berada dalam keberkahan Allah SWT.</p>

  <table class="sig-table">
    <tr>
      <td>
        Diajukan oleh Pengusul / Koordinator,<br/>
        <div class="sig-line">${escapeHtml(payload.leadOrganization)}</div>
      </td>
      <td>
        Mengetahui / Pihak Mitra &amp; Pemerintah Daerah,<br/>
        <div class="sig-line">Pejabat Berwenang / Pimpinan Mitra</div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const blob = new Blob([html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Proposal_SaKoSHa_${sanitizeFileSlug(payload.cityName)}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
