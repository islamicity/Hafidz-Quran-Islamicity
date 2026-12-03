/**
 * High-Quality Quran Audio Service
 * Integrates external Quran Audio APIs (EveryAyah CDN, Quran.com Audio API v4, and equran.id CDN)
 * Supports multiple world-renowned Qaris, Ayah-by-Ayah repetition (Tikrar), and Full Surah streaming.
 */
import { QuranReciter, QuranReciterId } from '../types';

export const QURAN_RECITERS: QuranReciter[] = [
  {
    id: 'alafasy',
    name: 'Syaikh Misyari Rasyid Al-Afasi',
    arabicName: 'مشاري بن راشد العفاسي',
    style: 'Murattal Merdu & Stabil',
    bitrate: '128 kbps HQ',
    description: 'Qari terpopuler di dunia Islam, lantunan sangat jelas, cocok untuk semua tingkat hafalan.',
    tag: 'Populer & Andal',
    avatarColor: 'from-emerald-600 to-teal-700'
  },
  {
    id: 'husary_muallim',
    name: 'Syaikh Mahmud Khalil Al-Hussary (Muallim)',
    arabicName: 'محمود خليل الحصري (المعلّم)',
    style: 'Edisi Guru & Murid (Listen & Repeat)',
    bitrate: '128 kbps HQ',
    description: 'Format khusus pendidikan tahfidz dengan artikulasi makhraj sempurna untuk ditirukan.',
    tag: 'Rekomendasi Hafalan',
    avatarColor: 'from-amber-600 to-orange-700'
  },
  {
    id: 'husary',
    name: 'Syaikh Mahmud Khalil Al-Hussary',
    arabicName: 'محمود خليل الحصري',
    style: 'Standar Emas Tajwid Dunia',
    bitrate: '128 kbps HQ',
    description: 'Rujukan sanad tahfidz Al-Azhar Mesir dengan kaidah tajwid paling presisi dan murni.',
    tag: 'Master Tajwid',
    avatarColor: 'from-blue-600 to-indigo-700'
  },
  {
    id: 'sudais',
    name: 'Syaikh Abdurrahman As-Sudais',
    arabicName: 'عبد الرحمن السديس',
    style: 'Imam Besar Masjidil Haram',
    bitrate: '192 kbps Ultra HQ',
    description: 'Suara jernih berwibawa langsung dari mihrab Ka’bah, memacu kekhusyukan tinggi.',
    tag: 'Masjidil Haram',
    avatarColor: 'from-purple-600 to-violet-700'
  },
  {
    id: 'minshawi',
    name: 'Syaikh Mohamed Siddiq Al-Minshawi',
    arabicName: 'محمد صديق المنشاوي',
    style: 'Murattal Sangat Menyentuh Qalbu',
    bitrate: '128 kbps HQ',
    description: 'Lantunan penuh penghayatan mendalam (Al-Bāki / yang menangis karena keagungan Al-Qur’an).',
    tag: 'Tadabbur Qalbu',
    avatarColor: 'from-rose-600 to-pink-700'
  },
  {
    id: 'abdulbasit',
    name: 'Syaikh Abdul Basit Abdul Samad',
    arabicName: 'عبد الباسط عبد الصمد',
    style: 'Murattal Klasik Berwibawa',
    bitrate: '192 kbps Ultra HQ',
    description: 'Legenda qari dunia dengan nafas panjang nan agung serta vokal emas tak tertandingi.',
    tag: 'Legendaris',
    avatarColor: 'from-yellow-600 to-amber-700'
  },
  {
    id: 'ghamadi',
    name: 'Syaikh Saad Al-Ghamdi',
    arabicName: 'سعد الغامدي',
    style: 'Murattal Tenang & Berirama',
    bitrate: '128 kbps HQ',
    description: 'Tempo tartil yang stabil dan ritmis, sangat nyaman untuk didengarkan berulang-ulang saat muraja’ah.',
    tag: 'Muraja’ah Nyaman',
    avatarColor: 'from-teal-600 to-cyan-700'
  },
  {
    id: 'hudhaify',
    name: 'Syaikh Ali Al-Hudhaify',
    arabicName: 'علي بن عبد الرحمن الحذيفي',
    style: 'Imam Masjid Nabawi Madinah',
    bitrate: '128 kbps HQ',
    description: 'Bacaan tenang dan lambat dengan ketukan makharijul huruf yang sangat terang dan teliti.',
    tag: 'Masjid Nabawi',
    avatarColor: 'from-emerald-700 to-green-800'
  },
  {
    id: 'dosari',
    name: 'Syaikh Yasser Al-Dosari',
    arabicName: 'ياسر الدوسري',
    style: 'Imam Masjidil Haram (Modern & Dinamis)',
    bitrate: '128 kbps HQ',
    description: 'Suara melodius bertenaga dengan getaran emosi dan tarikan nafas yang memukau.',
    tag: 'Vokal Dinamis',
    avatarColor: 'from-red-600 to-rose-700'
  },
  {
    id: 'juhany',
    name: 'Syaikh Abdullah Al-Juhany',
    arabicName: 'عبد الله الجهني',
    style: 'Imam Masjidil Haram (Fasih & Lembut)',
    bitrate: '128 kbps HQ',
    description: 'Lantunan lembut berenergi tinggi yang sering terdengar saat shalat tarawih Makkah.',
    tag: 'Fasih & Lembut',
    avatarColor: 'from-indigo-600 to-sky-700'
  }
];

export function getReciterById(id: QuranReciterId): QuranReciter {
  return QURAN_RECITERS.find(r => r.id === id) || QURAN_RECITERS[0];
}

/**
 * Returns the high quality individual Ayah audio URL for a chosen reciter.
 */
export function getAyahAudioUrl(
  reciterId: QuranReciterId,
  surahNumber: number,
  ayahNumber: number
): string {
  const formattedSurah = String(surahNumber).padStart(3, '0');
  const formattedAyah = String(ayahNumber).padStart(3, '0');
  const fileKey = `${formattedSurah}${formattedAyah}`;

  switch (reciterId) {
    case 'alafasy':
      return `https://everyayah.com/data/Alafasy_128kbps/${fileKey}.mp3`;
    case 'husary_muallim':
      return `https://everyayah.com/data/Husary_Muallim_128kbps/${fileKey}.mp3`;
    case 'husary':
      return `https://everyayah.com/data/Husary_128kbps/${fileKey}.mp3`;
    case 'sudais':
      return `https://everyayah.com/data/Abdurrahmaan_As-Sudais_192kbps/${fileKey}.mp3`;
    case 'minshawi':
      return `https://everyayah.com/data/Minshawy_Murattal_128kbps/${fileKey}.mp3`;
    case 'abdulbasit':
      return `https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/${fileKey}.mp3`;
    case 'ghamadi':
      return `https://everyayah.com/data/Ghamadi_40kbps/${fileKey}.mp3`;
    case 'hudhaify':
      return `https://everyayah.com/data/Hudhaify_128kbps/${fileKey}.mp3`;
    case 'dosari':
      return `https://cdn.equran.id/audio-partial/Yasser-Al-Dosari/${fileKey}.mp3`;
    case 'juhany':
      return `https://cdn.equran.id/audio-partial/Abdullah-Al-Juhany/${fileKey}.mp3`;
    default:
      return `https://everyayah.com/data/Alafasy_128kbps/${fileKey}.mp3`;
  }
}

/**
 * Returns the full-surah continuous recitation audio URL.
 */
export function getFullSurahAudioUrl(
  reciterId: QuranReciterId,
  surahNumber: number
): string {
  const formattedSurah = String(surahNumber).padStart(3, '0');

  switch (reciterId) {
    case 'sudais':
      return `https://cdn.equran.id/audio-full/Abdurrahman-as-Sudais/${formattedSurah}.mp3`;
    case 'dosari':
      return `https://cdn.equran.id/audio-full/Yasser-Al-Dosari/${formattedSurah}.mp3`;
    case 'juhany':
      return `https://cdn.equran.id/audio-full/Abdullah-Al-Juhany/${formattedSurah}.mp3`;
    case 'husary':
    case 'husary_muallim':
      return `https://download.quranicaudio.com/qdc/khalil_al_husary/murattal/${surahNumber}.mp3`;
    case 'minshawi':
      return `https://download.quranicaudio.com/qdc/siddiq_minshawi/murattal/${surahNumber}.mp3`;
    case 'abdulbasit':
      return `https://download.quranicaudio.com/qdc/abdul_baset/murattal/${surahNumber}.mp3`;
    case 'alafasy':
    default:
      return `https://cdn.equran.id/audio-full/Misyari-Rasyid-Al-Afasi/${formattedSurah}.mp3`;
  }
}
