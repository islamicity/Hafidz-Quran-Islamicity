import { jsPDF } from 'jspdf';
import { WaqafCategory, WaqafDistributionNode, WaqafPledge } from '../types';

export function getWaqafCategoryLabel(category: WaqafCategory): string {
  switch (category) {
    case 'mushaf_tikrar':
      return 'Mushaf Hafalan & Tikrar';
    case 'mushaf_terjemah':
      return 'Mushaf Terjemah & Lansia';
    case 'wakaf_produktif':
      return 'Wakaf Produktif & Kafalah Hafidz';
    case 'sarana_halaqah':
      return 'Sarana Digital & Halaqah';
  }
}

export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export function exportWaqafCertificatePDF(pledge: WaqafPledge): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Outer institutional frame
  doc.setDrawColor(5, 150, 105);
  doc.setLineWidth(1.2);
  doc.rect(12, 12, w - 24, h - 24);
  doc.setDrawColor(217, 119, 6);
  doc.setLineWidth(0.4);
  doc.rect(15, 15, w - 30, h - 30);

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(4, 120, 87);
  doc.text('BISMILLAHIRRAHMANIRRAHIM · PERKUMPULAN WAQAF ALQURAN (PWA)', w / 2, 30, {
    align: 'center'
  });

  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42);
  doc.text('PIAGAM IKRAR & TANDA TERIMA WAKAF AL-QUR’AN', w / 2, 43, {
    align: 'center'
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Nomor Registrasi: ${pledge.id.toUpperCase()}  ·  Tanggal: ${pledge.createdAt}`, w / 2, 51, {
    align: 'center'
  });

  doc.setDrawColor(203, 213, 225);
  doc.line(35, 58, w - 35, 58);

  // Body
  doc.setFontSize(11);
  doc.setTextColor(51, 65, 85);
  doc.text('Dengan memohon rida dan ampunan Allah SWT, telah dicatat amanah ikrar wakaf dari:', w / 2, 70, {
    align: 'center'
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(4, 120, 87);
  doc.text(pledge.donorName, w / 2, 82, { align: 'center' });

  if (pledge.behalfOf && pledge.behalfOf.trim()) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105);
    doc.text(`Atas nama / Niat Pahala Jariyah untuk: ${pledge.behalfOf}`, w / 2, 90, {
      align: 'center'
    });
  }

  // Details Box
  const boxX = 36;
  const boxY = 98;
  const boxW = w - 72;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(boxX, boxY, boxW, 44, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text('Program Wakaf', boxX + 8, boxY + 10);
  doc.text('Jumlah Mushaf', boxX + 8, boxY + 19);
  doc.text('Nilai Wakaf / Kafalah', boxX + 8, boxY + 28);
  doc.text('Simpul Penyaluran', boxX + 8, boxY + 37);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(`: ${getWaqafCategoryLabel(pledge.category)}`, boxX + 56, boxY + 10);
  doc.text(`: ${pledge.mushafCount} Eksemplar Mushaf`, boxX + 56, boxY + 19);
  doc.text(`: ${formatRupiah(pledge.amountIdr)}`, boxX + 56, boxY + 28);
  doc.text(`: ${pledge.targetNode}`, boxX + 56, boxY + 37);

  if (pledge.doaNote && pledge.doaNote.trim()) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    const wrappedDoa = doc.splitTextToSize(`Doa & Harapan: "${pledge.doaNote}"`, w - 72);
    doc.text(wrappedDoa[0] || '', w / 2, 152, { align: 'center' });
  }

  // Footer signature
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Semoga Allah menjadikan wakaf ini sebagai amal jariyah yang terus mengalir hingga yaumul hisab.', w / 2, 162, {
    align: 'center'
  });

  doc.text('Nazhir / Pengurus Perkumpulan Waqaf AlQuran (PWA)', w - 82, 174);
  doc.setDrawColor(148, 163, 184);
  doc.line(w - 86, 188, w - 28, 188);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Sekretariat PWA · Sinergi SaKoSHa', w - 84, 193);

  doc.save(`Piagam_Waqaf_${pledge.donorName.replace(/[^a-zA-Z0-9]+/g, '_')}.pdf`);
}

export function exportPwaSummaryReportPDF(
  pledges: WaqafPledge[],
  distributions: WaqafDistributionNode[]
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 18;
  const contentWidth = pageWidth - marginX * 2;
  let y = 18;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 18) {
      doc.addPage();
      y = 20;
    }
  };

  const totalMushaf = pledges.reduce((acc, p) => acc + p.mushafCount, 0);
  const totalAmount = pledges.reduce((acc, p) => acc + p.amountIdr, 0);
  const totalDelivered = distributions.reduce((acc, d) => acc + d.deliveredCount, 0);

  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(marginX, y, contentWidth, 24, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(4, 120, 87);
  doc.text('BISMILLAHIRRAHMANIRRAHIM · LAPORAN AKUNTABILITAS NAZHIR', marginX + 5, y + 6.5);

  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text('Perkumpulan Waqaf AlQuran (PWA)', marginX + 5, y + 13.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Rekapitulasi Penghimpunan Ikrar & Penyaluran Mushaf · Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')}`,
    marginX + 5,
    y + 19.5
  );
  y += 30;

  // Summary metrics
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('I. Ringkasan Capaian Penghimpunan & Penyaluran', marginX, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text(`- Total Ikrar Muwakif Tercatat : ${pledges.length} Muwakif`, marginX + 2, y);
  y += 5.5;
  doc.text(`- Total Mushaf Terwakafkan     : ${totalMushaf} Eksemplar`, marginX + 2, y);
  y += 5.5;
  doc.text(`- Total Dana Wakaf & Kafalah   : ${formatRupiah(totalAmount)}`, marginX + 2, y);
  y += 5.5;
  doc.text(`- Mushaf Tersalurkan ke Simpul : ${totalDelivered} Eksemplar (${distributions.length} Titik Masjid/Tahfidz)`, marginX + 2, y);
  y += 10;

  // Pledges Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('II. Daftar Catatan Muwakif', marginX, y);
  y += 6;

  pledges.forEach((p, idx) => {
    ensureSpace(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`${idx + 1}. ${p.donorName} (${getWaqafCategoryLabel(p.category)})`, marginX + 2, y);
    y += 4.3;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(
      `   ${p.mushafCount} Mushaf · ${formatRupiah(p.amountIdr)} · Tujuan: ${p.targetNode} · Status: ${p.status.toUpperCase()}`,
      marginX + 2,
      y
    );
    y += 5.5;
  });

  y += 4;
  ensureSpace(14);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('III. Realisasi & Antrian Distribusi Simpul Masjid / Rumah Tahfidz', marginX, y);
  y += 6;

  distributions.forEach((d, idx) => {
    ensureSpace(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`${idx + 1}. ${d.masjidOrTahfidz} (${d.kecamatanKota})`, marginX + 2, y);
    y += 4.3;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(
      `   Kebutuhan: ${d.requestedCount} eks · Tersalurkan: ${d.deliveredCount} eks · PIC: ${d.picName} · Status: ${d.status.toUpperCase()}`,
      marginX + 2,
      y
    );
    y += 5.5;
  });

  doc.save(`Laporan_PWA_Waqaf_AlQuran_${new Date().toISOString().split('T')[0]}.pdf`);
}

export function exportPwaPledgesCSV(pledges: WaqafPledge[]): void {
  const headers = [
    'ID',
    'Tanggal',
    'Nama Muwakif',
    'Atas Nama',
    'Kategori',
    'Jumlah Mushaf',
    'Nilai (IDR)',
    'Simpul Tujuan',
    'Status'
  ];

  const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;

  const rows = pledges.map((p) =>
    [
      p.id,
      p.createdAt,
      p.donorName,
      p.behalfOf || '-',
      getWaqafCategoryLabel(p.category),
      p.mushafCount,
      p.amountIdr,
      p.targetNode,
      p.status
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Data_Muwakif_PWA_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
