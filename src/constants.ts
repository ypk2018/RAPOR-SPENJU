import {
  AppState,
  FieldTripItem,
  KokurikulerCustomItem,
  KokurikulerStudentConfig,
  Mapel,
  P5Item,
  ResolvedKokurikulerEntry,
  Sekolah,
} from './types';

export const LS_KEY = 'raportSMPN7Sentani_v1';

export const SEKOLAH_FIELDS: [keyof Sekolah, string][] = [
  ['nama', 'Nama Sekolah'],
  ['npsn', 'NPSN'],
  ['alamat', 'Alamat Sekolah'],
  ['kel', 'Desa / Kelurahan'],
  ['kec', 'Kecamatan'],
  ['kab', 'Kabupaten / Kota'],
  ['prov', 'Provinsi'],
  ['telp', 'Telepon Sekolah'],
  ['email', 'Email Sekolah'],
  ['web', 'Website Sekolah'],
  ['kepsek', 'Nama Kepala Sekolah'],
  ['nipk', 'NIP Kepala Sekolah'],
  ['wali', 'Nama Wali Kelas'],
  ['nipw', 'NIP Wali Kelas'],
  ['kelas', 'Kelas (mis. VII A)'],
  ['fase', 'Fase (mis. D)'],
  ['sem', 'Semester (Ganjil / Genap)'],
  ['ta', 'Tahun Ajaran (mis. 2025/2026)'],
  ['ttg', 'Tempat & Tanggal Rapor'],
];

export const DEFAULT_SEKOLAH: Sekolah = {
  nama: 'SMP NEGERI 7 SENTANI',
  npsn: '60300163',
  alamat: 'Jl. Sosial BPD Gunung Polomo',
  kel: 'Hinekombe',
  kec: 'Sentani',
  kab: 'Jayapura',
  prov: 'Papua',
  telp: '',
  email: '',
  web: '',
  kepsek: '',
  nipk: '',
  wali: '',
  nipw: '',
  kelas: 'VII A',
  fase: 'D',
  sem: 'Ganjil',
  ta: '2025/2026',
  ttg: 'Sentani, 13 Desember 2025',
  logo: '',
  logoPemda: '',
};

export const DEFAULT_MAPEL: Mapel[] = [
  {
    kode: 'MP01',
    inisial: 'PABP',
    nama: 'Pendidikan Agama dan Budi Pekerti',
    tp: [
      'memahami makna ajaran agama dan keyakinan dalam kehidupan sehari-hari',
      'membiasakan perilaku taat beribadah dan berakhlak mulia',
      'menerapkan nilai-nilai toleransi dan kerukunan antarumat beragama',
      'meneladani sifat-sifat mulia para tokoh dalam kehidupan',
      'mempraktikkan ajaran agama dalam sikap dan perilaku sehari-hari',
    ],
  },
  {
    kode: 'MP02',
    inisial: 'PP',
    nama: 'Pendidikan Pancasila',
    tp: [
      'menganalisis kedudukan Pancasila sebagai dasar negara dan pandangan hidup',
      'menerapkan nilai-nilai Pancasila dalam kehidupan bermasyarakat, berbangsa, dan bernegara',
      'memahami makna dan fungsi konstitusi serta peraturan perundang-undangan',
      'menunjukkan sikap cinta tanah air dan semangat kebangsaan',
      'menerapkan semangat gotong royong dan musyawarah dalam kehidupan sehari-hari',
    ],
  },
  {
    kode: 'MP03',
    inisial: 'BIND',
    nama: 'Bahasa Indonesia',
    tp: [
      'memahami isi dan unsur teks laporan, teks narasi, serta teks fiksi yang dibaca dan didengar',
      'menyusun teks dengan memperhatikan struktur, kaidah kebahasaan, dan ejaan',
      'mengidentifikasi gagasan dan menyimpulkan isi teks berita maupun nonberita',
      'mempresentasikan gagasan secara lisan dengan bahasa yang efektif dan santun',
      'mengapresiasi karya sastra serta menanggapi isi buku fiksi dan nonfiksi',
    ],
  },
  {
    kode: 'MP04',
    inisial: 'MTK',
    nama: 'Matematika',
    tp: [
      'menyelesaikan masalah yang berkaitan dengan bilangan bulat dan bilangan pecahan',
      'menerapkan konsep aljabar dalam persamaan dan pertidaksamaan linear satu variabel',
      'menganalisis perbandingan senilai dan berbalik nilai untuk menyelesaikan masalah',
      'menentukan sifat-sifat bangun datar dan mengonstruksinya',
      'menyajikan dan menganalisis data dalam bentuk tabel serta diagram',
    ],
  },
  {
    kode: 'MP05',
    inisial: 'IPA',
    nama: 'Ilmu Pengetahuan Alam',
    tp: [
      'melakukan pengukuran besaran dan mengklasifikasikan makhluk hidup',
      'menganalisis karakteristik zat dan perubahannya',
      'menjelaskan konsep suhu, kalor, energi, dan perpindahannya',
      'mengidentifikasi sistem organisasi kehidupan dari sel hingga organisme',
      'menerapkan konsep ekosistem dan interaksi makhluk hidup dengan lingkungan',
    ],
  },
  {
    kode: 'MP06',
    inisial: 'IPS',
    nama: 'Ilmu Pengetahuan Sosial',
    tp: [
      'menganalisis kondisi geografis Indonesia dan pengaruhnya terhadap kehidupan',
      'memahami interaksi sosial dan dinamika kehidupan masyarakat',
      'menjelaskan kegiatan ekonomi serta perilaku produsen dan konsumen',
      'menguraikan masa praaksara hingga perkembangan kerajaan di Indonesia',
      'memahami potensi sumber daya alam dan upaya pelestarian lingkungan',
    ],
  },
  {
    kode: 'MP07',
    inisial: 'BING',
    nama: 'Bahasa Inggris',
    tp: [
      'memahami ungkapan sapaan, perkenalan, dan interaksi sosial dalam bahasa Inggris',
      'mengidentifikasi informasi dari teks deskriptif dan recount sederhana',
      'menyusun teks lisan dan tulis sederhana dengan struktur dan unsur kebahasaan yang tepat',
      'merespons makna lagu, puisi, dan karya sastra sederhana dalam bahasa Inggris',
      'menggunakan kosakata dan tata bahasa dalam komunikasi sehari-hari',
    ],
  },
  {
    kode: 'MP08',
    inisial: 'PJOK',
    nama: 'PJOK',
    tp: [
      'mempraktikkan variasi gerak dasar permainan bola besar dan bola kecil',
      'melakukan aktivitas gerak berirama dan senam dengan koordinasi yang baik',
      'menerapkan pola hidup bersih dan sehat dalam kehidupan sehari-hari',
      'memahami konsep kebugaran jasmani dan melatihnya secara mandiri',
      'menunjukkan sportivitas, kerja sama, dan tanggung jawab dalam aktivitas olahraga',
    ],
  },
  {
    kode: 'MP09',
    inisial: 'SBDP',
    nama: 'Seni Budaya dan Prakarya',
    tp: [
      'mengidentifikasi unsur dan prinsip seni rupa, musik, teater, dan tari',
      'mengeksplorasi teknik berkarya seni dan prakarya sesuai tema serta media',
      'menciptakan karya seni dan produk prakarya secara individu maupun kelompok',
      'mengapresiasi seni budaya daerah dan Nusantara',
      'mempresentasikan serta menanggapi karya seni dengan bahasa yang tepat',
    ],
  },
  {
    kode: 'MP10',
    inisial: 'TIK',
    nama: 'Teknologi Informasi dan Komunikasi (TIK)',
    tp: [
      'memahami konsep dasar perangkat keras, perangkat lunak, dan sistem komputer',
      'mengoperasikan aplikasi perkantoran untuk mengolah dokumen, data, dan presentasi',
      'menerapkan prinsip berpikir komputasional dalam pemecahan masalah',
      'memanfaatkan internet secara aman, etis, dan produktif',
      'menciptakan karya digital sederhana secara mandiri dan kreatif',
    ],
  },
];

export function getMapelInisial(m: Pick<Mapel, 'kode' | 'nama' | 'inisial'>): string {
  const custom = (m.inisial || '').trim();
  if (custom) return custom.toUpperCase();

  const nama = (m.nama || '').trim();
  if (!nama) return m.kode;

  const lower = nama.toLowerCase();
  if (lower.includes('agama') && lower.includes('budi pekerti')) return 'PABP';
  if (lower.includes('agama')) return 'PAI';
  if (lower.includes('pancasila') && lower.includes('kewarganegaraan')) return 'PPKN';
  if (lower.includes('pancasila')) return 'PP';
  if (lower.includes('bahasa indonesia')) return 'BIND';
  if (lower.includes('matematika')) return 'MTK';
  if (lower.includes('ilmu pengetahuan alam')) return 'IPA';
  if (lower.includes('ilmu pengetahuan sosial')) return 'IPS';
  if (lower.includes('bahasa inggris')) return 'BING';
  if (lower.includes('pjok') || lower.includes('jasmani')) return 'PJOK';
  if (lower.includes('seni budaya') && lower.includes('prakarya')) return 'SBDP';
  if (lower.includes('seni budaya')) return 'SBK';
  if (lower.includes('prakarya')) return 'PKY';
  if (lower.includes('teknologi informasi') || /\(tik\)/i.test(nama)) return 'TIK';
  if (lower.includes('informatika')) return 'INF';
  if (lower.includes('muatan lokal') || lower.includes('mulok')) return 'MLK';
  if (lower.includes('bimbingan') && lower.includes('konseling')) return 'BK';
  if (lower.includes('bahasa daerah')) return 'BDA';

  const parenMatch = nama.match(/\(([A-Za-z0-9]{2,6})\)/);
  if (parenMatch) return parenMatch[1].toUpperCase();

  const stopWords = new Set([
    'dan',
    'atau',
    'yang',
    'di',
    'ke',
    'dari',
    'untuk',
    'dalam',
    'pada',
    'serta',
  ]);
  const words = nama
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w && !stopWords.has(w.toLowerCase()));

  if (words.length >= 2) {
    return words
      .map((w) => w.charAt(0).toUpperCase())
      .join('')
      .slice(0, 5);
  }
  if (words.length === 1) {
    return words[0].slice(0, 4).toUpperCase();
  }
  return m.kode;
}

export function blankState(): AppState {
  return {
    sekolah: { ...DEFAULT_SEKOLAH },
    mapel: JSON.parse(JSON.stringify(DEFAULT_MAPEL)),
    siswa: [],
    nilai: {},
    ekskul: {},
    hadir: {},
    p5: {},
    fieldTrip: {},
    kokurikuler: {},
    ui: {
      tab: 'dashboard',
      amode: 'siswa',
      asis: '',
      amapel: 'MP01',
      eknis: '',
      hdnis: '',
      p5nis: '',
      cdok: 'rapor',
      csis: '__ALL__',
    },
  };
}

export function hitungNA(nilaiArr?: string[]): number | null {
  if (!nilaiArr || !Array.isArray(nilaiArr)) return null;
  const v = nilaiArr
    .map((x) => String(x).trim())
    .filter((x) => x !== '' && !isNaN(Number(x)))
    .map(Number);
  if (!v.length) return null;
  return Math.round(v.reduce((s, x) => s + x, 0) / v.length);
}

export type CapaianKategori = 'Sangat Baik' | 'Baik' | 'Cukup' | 'Perlu Bimbingan';

export interface TPAnalysisItem {
  index: number;
  kodeTP: string;
  deskripsiTP: string;
  nilai: number;
  kategori: CapaianKategori;
  selisihRata: number;
  peringkat: number;
  keteranganPembeda: string;
}

export interface HalPentingItem {
  kodes: string;
  ringkas: string;
}

export interface HalPentingCapaian {
  keunggulan: HalPentingItem | null;
  penguasaanLain: HalPentingItem | null;
  perluPenguatan: (HalPentingItem & { status: 'bimbingan' | 'penguatan' | 'optimal' }) | null;
  belumDinilai: HalPentingItem | null;
  catatanSingkat: string;
}

export interface CapaianAnalysis {
  na: number | null;
  kategoriUmum: CapaianKategori | '';
  items: TPAnalysisItem[];
  unggul: TPAnalysisItem[];
  cakap: TPAnalysisItem[];
  cukup: TPAnalysisItem[];
  bimbingan: TPAnalysisItem[];
  maxScore: number | null;
  minScore: number | null;
  selisihMinMax: number;
  kesimpulan: string;
  halPenting: HalPentingCapaian;
  ringkasan: string;
}

export function getKategoriNilai(nilai: number): CapaianKategori {
  if (nilai >= 85) return 'Sangat Baik';
  if (nilai >= 75) return 'Baik';
  if (nilai >= 70) return 'Cukup';
  return 'Perlu Bimbingan';
}

function cleanTPText(tp: string): string {
  return String(tp || '').trim().replace(/[.;]+$/, '');
}

function ringkasDeskripsiTP(tp: string): string {
  let text = cleanTPText(tp);
  if (!text) return '';
  if (/^[A-Z][a-z]/.test(text)) {
    text = text.charAt(0).toLowerCase() + text.slice(1);
  }
  if (text.length > 48) {
    text = text
      .replace(/\s+dalam kehidupan sehari-hari(\s+di lingkungan sekolah dan masyarakat)?/gi, '')
      .replace(/\s+dalam kehidupan bermasyarakat,\s*berbangsa,\s*dan bernegara/gi, ' dalam kehidupan berbangsa')
      .replace(/\s+yang berkaitan dengan\s+/gi, ' ')
      .replace(/\s+yang dibaca dan didengar/gi, '')
      .replace(/\s+secara individu maupun kelompok/gi, '')
      .replace(/\s+sesuai tema serta media/gi, '')
      .replace(/\s+untuk menyelesaikan masalah/gi, '')
      .replace(/\s+dengan bahasa yang efektif dan santun/gi, '')
      .replace(/\s+dengan bahasa yang tepat/gi, '')
      .replace(/\s+dengan koordinasi yang baik/gi, '')
      .replace(/\s+secara mandiri dan kreatif/gi, '')
      .replace(/\s+secara aman,\s*etis,\s*dan produktif/gi, ' secara aman dan produktif')
      .replace(/\s+dalam aktivitas olahraga/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim()
      .replace(/[,;]+$/, '');
  }
  return text;
}

function formatTPListClause(items: Array<{ deskripsiTP: string }>): string {
  const parts = items.map((it) => ringkasDeskripsiTP(it.deskripsiTP)).filter(Boolean);
  if (!parts.length) return '';
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} serta ${parts[1]}`;
  return `${parts.slice(0, -1).join(', ')}, serta ${parts[parts.length - 1]}`;
}

function formatKodeList(items: Array<{ kodeTP: string }>): string {
  const parts = items.map((it) => it.kodeTP);
  if (!parts.length) return '';
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} dan ${parts[1]}`;
  return `${parts.slice(0, -1).join(', ')}, dan ${parts[parts.length - 1]}`;
}

export function analisisCapaian(
  tpList: string[],
  nilaiArr?: string[],
  namaSiswa?: string
): CapaianAnalysis {
  const empty: CapaianAnalysis = {
    na: null,
    kategoriUmum: '',
    items: [],
    unggul: [],
    cakap: [],
    cukup: [],
    bimbingan: [],
    maxScore: null,
    minScore: null,
    selisihMinMax: 0,
    kesimpulan: '',
    halPenting: {
      keunggulan: null,
      penguasaanLain: null,
      perluPenguatan: null,
      belumDinilai: null,
      catatanSingkat: '',
    },
    ringkasan: '',
  };

  if (!nilaiArr || !Array.isArray(nilaiArr) || !tpList || !tpList.length) {
    return empty;
  }

  const rawItems: Omit<TPAnalysisItem, 'selisihRata' | 'peringkat' | 'keteranganPembeda'>[] = [];
  const unscoredItems: Array<{ kodeTP: string; deskripsiTP: string }> = [];

  tpList.forEach((tpRaw, i) => {
    const tpText = cleanTPText(tpRaw || '');
    if (!tpText) return;
    const s = String(nilaiArr[i] ?? '').trim();
    if (s !== '' && !isNaN(Number(s))) {
      const nilai = Number(s);
      rawItems.push({
        index: i,
        kodeTP: `TP ${i + 1}`,
        deskripsiTP: tpText,
        nilai,
        kategori: getKategoriNilai(nilai),
      });
    } else {
      unscoredItems.push({
        kodeTP: `TP ${i + 1}`,
        deskripsiTP: tpText,
      });
    }
  });

  if (!rawItems.length) return empty;

  const na = Math.round(rawItems.reduce((sum, it) => sum + it.nilai, 0) / rawItems.length);
  const kategoriUmum = getKategoriNilai(na);

  const sortedScores = rawItems.map((it) => it.nilai).sort((a, b) => b - a);
  const maxScore = sortedScores[0];
  const minScore = sortedScores[sortedScores.length - 1];
  const selisihMinMax = maxScore - minScore;

  const items: TPAnalysisItem[] = rawItems.map((it) => {
    const selisihRata = it.nilai - na;
    const peringkat = sortedScores.indexOf(it.nilai) + 1;
    let keteranganPembeda = '';

    if (rawItems.length === 1) {
      keteranganPembeda = `Capaian Tunggal (${it.kategori})`;
    } else if (maxScore === minScore) {
      keteranganPembeda =
        it.nilai < 70 ? 'Belum Tuntas (Merata)' : 'Merata / Konsisten';
    } else if (it.nilai < 70 && it.nilai === minScore) {
      keteranganPembeda = 'Terendah & Belum Tuntas';
    } else if (it.nilai < 70) {
      keteranganPembeda = 'Belum Tuntas (Perlu Bimbingan)';
    } else if (it.nilai === maxScore) {
      keteranganPembeda = 'Tertinggi / Paling Menonjol';
    } else if (it.nilai === minScore) {
      keteranganPembeda = 'Terendah (Perlu Penguatan)';
    } else if (it.nilai > na) {
      keteranganPembeda = 'Di Atas Rata-rata TP';
    } else if (it.nilai === na) {
      keteranganPembeda = 'Setara Rata-rata TP';
    } else {
      keteranganPembeda = 'Di Bawah Rata-rata TP';
    }

    return {
      ...it,
      selisihRata,
      peringkat,
      keteranganPembeda,
    };
  });

  const byScoreDesc = (a: TPAnalysisItem, b: TPAnalysisItem) => b.nilai - a.nilai || a.index - b.index;
  const byScoreAsc = (a: TPAnalysisItem, b: TPAnalysisItem) => a.nilai - b.nilai || a.index - b.index;

  const unggul = items.filter((it) => it.kategori === 'Sangat Baik').sort(byScoreDesc);
  const cakap = items.filter((it) => it.kategori === 'Baik').sort(byScoreDesc);
  const cukup = items.filter((it) => it.kategori === 'Cukup').sort(byScoreDesc);
  const bimbingan = items.filter((it) => it.kategori === 'Perlu Bimbingan').sort(byScoreAsc);

  const belumDinilaiItem: HalPentingItem | null =
    unscoredItems.length > 0
      ? { kodes: formatKodeList(unscoredItems), ringkas: formatTPListClause(unscoredItems) }
      : null;
  const belumDinilaiClause =
    unscoredItems.length > 0 ? `; serta belum dinilai dalam ${formatTPListClause(unscoredItems)}` : '';

  const sebutan = namaSiswa && namaSiswa.trim() ? `Anak ${namaSiswa.trim()}` : 'Anak';
  let kesimpulan = '';
  let ringkasan = '';
  let halPenting: HalPentingCapaian = {
    keunggulan: null,
    penguasaanLain: null,
    perluPenguatan: null,
    belumDinilai: belumDinilaiItem,
    catatanSingkat: '',
  };

  if (items.length === 1) {
    const only = items[0];
    const onlyRingkas = ringkasDeskripsiTP(only.deskripsiTP);
    kesimpulan = `Baru ${only.kodeTP} yang dinilai sehingga perbandingan antar-TP belum terbentuk; capaian saat ini berada pada kategori ${only.kategori}.`;

    halPenting = {
      keunggulan: only.nilai >= 70 ? { kodes: only.kodeTP, ringkas: onlyRingkas } : null,
      penguasaanLain: null,
      perluPenguatan:
        only.nilai < 75
          ? {
              kodes: only.kodeTP,
              ringkas: onlyRingkas,
              status: only.nilai < 70 ? 'bimbingan' : 'penguatan',
            }
          : null,
      belumDinilai: belumDinilaiItem,
      catatanSingkat: `Baru ${only.kodeTP} dinilai (${only.kategori}).`,
    };

    if (only.kategori === 'Sangat Baik') {
      ringkasan = `${sebutan} sangat menguasai dalam ${onlyRingkas}${belumDinilaiClause}.`;
    } else if (only.kategori === 'Baik') {
      ringkasan = `${sebutan} menguasai dengan baik dalam ${onlyRingkas}${belumDinilaiClause}.`;
    } else if (only.kategori === 'Cukup') {
      ringkasan = `${sebutan} cukup menguasai dalam ${onlyRingkas} dan perlu penguatan${belumDinilaiClause}.`;
    } else {
      ringkasan = `${sebutan} perlu bimbingan dalam ${onlyRingkas}${belumDinilaiClause}.`;
    }
  } else if (maxScore === minScore) {
    kesimpulan = `Perolehan nilai pada seluruh TP (${formatKodeList(items)}) seragam dan konsisten dalam kategori ${kategoriUmum} tanpa selisih capaian antar-TP.`;

    if (minScore < 70) {
      halPenting = {
        keunggulan: null,
        penguasaanLain: null,
        perluPenguatan: {
          kodes: formatKodeList(items),
          ringkas: formatTPListClause(items),
          status: 'bimbingan',
        },
        belumDinilai: belumDinilaiItem,
        catatanSingkat: `Seluruh TP dinilai (${formatKodeList(items)}) belum tuntas secara merata.`,
      };
      ringkasan = `${sebutan} perlu bimbingan menyeluruh pada ${formatTPListClause(items)}${belumDinilaiClause}.`;
    } else {
      halPenting = {
        keunggulan: {
          kodes: formatKodeList(items),
          ringkas: formatTPListClause(items),
        },
        penguasaanLain: null,
        perluPenguatan:
          minScore < 75
            ? {
                kodes: formatKodeList(items),
                ringkas: 'Perlu penguatan lanjutan agar meningkat dari kategori cukup.',
                status: 'penguatan',
              }
            : null,
        belumDinilai: belumDinilaiItem,
        catatanSingkat: `Seluruh TP dinilai (${formatKodeList(items)}) merata pada kategori ${kategoriUmum}.`,
      };
      ringkasan = `${sebutan} menguasai secara merata dengan kategori ${kategoriUmum.toLowerCase()} pada ${formatTPListClause(items)}${belumDinilaiClause}.`;
    }
  } else {
    const topTPs = items.filter((it) => it.nilai === maxScore);
    const lowTPs = items.filter((it) => it.nilai === minScore);
    const midTPs = items.filter((it) => it.nilai < maxScore && it.nilai > minScore).sort(byScoreDesc);

    const midSolid = midTPs.filter((it) => it.nilai >= 70);
    const midStrong = midSolid.filter((it) => it.nilai >= 75);
    const midFair = midSolid.filter((it) => it.nilai >= 70 && it.nilai < 75);
    const lowFocus = bimbingan.length > 0 ? bimbingan : lowTPs;

    const clauses: string[] = [];
    if (maxScore >= 85) {
      clauses.push(`paling menonjol dalam ${formatTPListClause(topTPs)}`);
    } else if (maxScore >= 75) {
      clauses.push(`paling baik dalam ${formatTPListClause(topTPs)}`);
    } else if (maxScore >= 70) {
      clauses.push(`cukup baik dalam ${formatTPListClause(topTPs)}`);
    } else {
      clauses.push(`relatif lebih baik dalam ${formatTPListClause(topTPs)} meski tetap perlu bimbingan`);
    }

    if (midStrong.length) {
      clauses.push(`menguasai ${formatTPListClause(midStrong)}`);
    }
    if (midFair.length) {
      clauses.push(`cukup pada ${formatTPListClause(midFair)}`);
    }

    let lowClause = '';
    if (bimbingan.length > 0) {
      lowClause = `namun perlu bimbingan pada ${formatTPListClause(lowFocus)}`;
    } else if (minScore < 75) {
      lowClause = `serta perlu penguatan pada ${formatTPListClause(lowTPs)}`;
    } else {
      lowClause = `serta masih dapat dioptimalkan pada ${formatTPListClause(lowTPs)}`;
    }

    ringkasan = `${sebutan} ${clauses.join('; ')}; ${lowClause}${belumDinilaiClause}.`;

    halPenting = {
      keunggulan:
        maxScore >= 70
          ? { kodes: formatKodeList(topTPs), ringkas: formatTPListClause(topTPs) }
          : null,
      penguasaanLain:
        midSolid.length > 0
          ? { kodes: formatKodeList(midSolid), ringkas: formatTPListClause(midSolid) }
          : null,
      perluPenguatan: {
        kodes: formatKodeList(lowFocus),
        ringkas: formatTPListClause(lowFocus),
        status: bimbingan.length > 0 ? 'bimbingan' : minScore < 75 ? 'penguatan' : 'optimal',
      },
      belumDinilai: belumDinilaiItem,
      catatanSingkat:
        bimbingan.length > 0
          ? `${formatKodeList(topTPs)} unggul, ${formatKodeList(lowFocus)} perlu bimbingan (selisih ${selisihMinMax} poin).`
          : selisihMinMax >= 10
          ? `${formatKodeList(topTPs)} menonjol, ${formatKodeList(lowTPs)} perlu penguatan (selisih ${selisihMinMax} poin).`
          : `Capaian relatif seimbang (selisih ${selisihMinMax} poin); ${formatKodeList(topTPs)} terbaik.`,
    };

    if (bimbingan.length > 0) {
      kesimpulan = `Hasil perbandingan TP menunjukkan keunggulan pada ${formatKodeList(topTPs)} dan kelemahan utama pada ${formatKodeList(lowTPs)} (rentang selisih ${selisihMinMax} poin). Diperlukan pendampingan terarah agar seluruh TP mencapai ketuntasan.`;
    } else if (selisihMinMax >= 10) {
      kesimpulan = `Hasil perbandingan antar-TP menunjukkan variasi yang cukup jelas (selisih ${selisihMinMax} poin), dengan ${formatKodeList(topTPs)} sebagai capaian paling menonjol dan ${formatKodeList(lowTPs)} sebagai bagian yang paling perlu penguatan.`;
    } else {
      kesimpulan = `Perbandingan antar-TP menunjukkan hasil yang relatif seimbang (selisih ${selisihMinMax} poin) dalam kategori ${kategoriUmum}, dengan keunggulan terbaik pada ${formatKodeList(topTPs)} dibanding ${formatKodeList(lowTPs)}.`;
    }
  }

  return {
    na,
    kategoriUmum,
    items,
    unggul,
    cakap,
    cukup,
    bimbingan,
    maxScore,
    minScore,
    selisihMinMax,
    kesimpulan,
    halPenting,
    ringkasan,
  };
}

export function hitungCapaian(tpList: string[], nilaiArr?: string[], namaSiswa?: string): string {
  return analisisCapaian(tpList, nilaiArr, namaSiswa).ringkasan;
}

export function hasP5Content(item?: Partial<P5Item> | null): boolean {
  if (!item) return false;
  return Boolean(
    (item.projek || '').trim() ||
      (item.desk || '').trim() ||
      (item.pred || '').trim()
  );
}

export function hasFieldTripContent(item?: Partial<FieldTripItem> | null): boolean {
  if (!item) return false;
  return Boolean(
    (item.kegiatan || '').trim() ||
      (item.lokasi || '').trim() ||
      (item.desk || '').trim() ||
      (item.pred || '').trim()
  );
}

export function hasCustomKokurikulerContent(
  item?: Partial<KokurikulerCustomItem> | null
): boolean {
  if (!item) return false;
  return Boolean(
    (item.nama || '').trim() ||
      (item.kegiatan || '').trim() ||
      (item.lokasi || '').trim() ||
      (item.desk || '').trim() ||
      (item.pred || '').trim()
  );
}

export function defaultKokurikulerConfig(
  p5Ganjil?: Partial<P5Item> | null,
  ftGanjil?: Partial<FieldTripItem> | null
): KokurikulerStudentConfig {
  const p5Ada = hasP5Content(p5Ganjil);
  const ftAda = hasFieldTripContent(ftGanjil);
  return {
    ganjil: {
      p5Aktif: p5Ada,
      fieldTripAktif: ftAda,
      tambahanAktif: false,
      tambahan: [],
    },
    genap: {
      p5Aktif: p5Ada,
      p5SamaGanjil: p5Ada,
      p5: { projek: '', desk: '', pred: '' },
      fieldTripAktif: ftAda,
      fieldTripSamaGanjil: ftAda,
      fieldTrip: { kegiatan: '', lokasi: '', desk: '', pred: '' },
      tambahanAktif: false,
      tambahan: [],
    },
  };
}

export function normalizeKokurikulerConfig(
  raw?: Partial<KokurikulerStudentConfig> | null,
  p5Ganjil?: Partial<P5Item> | null,
  ftGanjil?: Partial<FieldTripItem> | null
): KokurikulerStudentConfig {
  const def = defaultKokurikulerConfig(p5Ganjil, ftGanjil);
  if (!raw) return def;

  const ganjilTambahan = Array.isArray(raw.ganjil?.tambahan) ? raw.ganjil.tambahan : [];
  const ganjilP5Aktif =
    typeof raw.ganjil?.p5Aktif === 'boolean' ? raw.ganjil.p5Aktif : def.ganjil.p5Aktif;
  const ganjilFTAktif =
    typeof raw.ganjil?.fieldTripAktif === 'boolean'
      ? raw.ganjil.fieldTripAktif
      : def.ganjil.fieldTripAktif;
  const ganjilTambahanAktif =
    typeof raw.ganjil?.tambahanAktif === 'boolean'
      ? raw.ganjil.tambahanAktif
      : ganjilTambahan.some((it) => hasCustomKokurikulerContent(it));

  const genapP5Data = {
    projek: raw.genap?.p5?.projek || '',
    desk: raw.genap?.p5?.desk || '',
    pred: raw.genap?.p5?.pred || '',
  };
  const genapFTData = {
    kegiatan: raw.genap?.fieldTrip?.kegiatan || '',
    lokasi: raw.genap?.fieldTrip?.lokasi || '',
    desk: raw.genap?.fieldTrip?.desk || '',
    pred: raw.genap?.fieldTrip?.pred || '',
  };
  const genapTambahan = Array.isArray(raw.genap?.tambahan) ? raw.genap.tambahan : [];

  const genapP5Sama =
    typeof raw.genap?.p5SamaGanjil === 'boolean'
      ? raw.genap.p5SamaGanjil
      : ganjilP5Aktif && hasP5Content(p5Ganjil);
  const genapFTSama =
    typeof raw.genap?.fieldTripSamaGanjil === 'boolean'
      ? raw.genap.fieldTripSamaGanjil
      : ganjilFTAktif && hasFieldTripContent(ftGanjil);

  const genapP5Aktif =
    typeof raw.genap?.p5Aktif === 'boolean'
      ? raw.genap.p5Aktif
      : genapP5Sama
      ? ganjilP5Aktif && hasP5Content(p5Ganjil)
      : hasP5Content(genapP5Data);

  const genapFTAktif =
    typeof raw.genap?.fieldTripAktif === 'boolean'
      ? raw.genap.fieldTripAktif
      : genapFTSama
      ? ganjilFTAktif && hasFieldTripContent(ftGanjil)
      : hasFieldTripContent(genapFTData);

  const genapTambahanAktif =
    typeof raw.genap?.tambahanAktif === 'boolean'
      ? raw.genap.tambahanAktif
      : genapTambahan.some((it) => hasCustomKokurikulerContent(it));

  return {
    ganjil: {
      p5Aktif: ganjilP5Aktif,
      fieldTripAktif: ganjilFTAktif,
      tambahanAktif: ganjilTambahanAktif,
      tambahan: ganjilTambahan,
    },
    genap: {
      p5Aktif: genapP5Aktif,
      p5SamaGanjil: genapP5Sama,
      p5: genapP5Data,
      fieldTripAktif: genapFTAktif,
      fieldTripSamaGanjil: genapFTSama,
      fieldTrip: genapFTData,
      tambahanAktif: genapTambahanAktif,
      tambahan: genapTambahan,
    },
  };
}

export function resolveKokurikulerRapor(
  nis: string,
  semester: string,
  p5State: Record<string, any> = {},
  fieldTripState: Record<string, any> = {},
  kokurikulerState: Record<string, KokurikulerStudentConfig> = {}
): ResolvedKokurikulerEntry[] {
  const isGenap = semester === 'Genap';
  const p5Ganjil = p5State?.[nis] || { projek: '', desk: '', pred: '' };
  const ftGanjil = fieldTripState?.[nis] || { kegiatan: '', lokasi: '', desk: '', pred: '' };
  const cfg = normalizeKokurikulerConfig(kokurikulerState?.[nis], p5Ganjil, ftGanjil);

  const entries: ResolvedKokurikulerEntry[] = [];
  let nomor = 1;

  if (!isGenap) {
    if (cfg.ganjil.p5Aktif) {
      entries.push({
        key: 'p5',
        nomor: nomor++,
        shortLabel: 'P5',
        jenis: 'Projek Penguatan Profil Pelajar Pancasila (P5)',
        subLabel: 'Projek',
        judul: p5Ganjil.projek || '',
        desk: p5Ganjil.desk || '',
        pred: p5Ganjil.pred || '',
      });
    }
    if (cfg.ganjil.fieldTripAktif) {
      entries.push({
        key: 'fieldTrip',
        nomor: nomor++,
        shortLabel: 'Field Trip',
        jenis: 'Field Trip',
        subLabel: 'Kegiatan',
        judul: ftGanjil.kegiatan || '',
        lokasi: ftGanjil.lokasi || '',
        desk: ftGanjil.desk || '',
        pred: ftGanjil.pred || '',
      });
    }
    if (cfg.ganjil.tambahanAktif) {
      cfg.ganjil.tambahan.forEach((item: KokurikulerCustomItem, idx: number) => {
        entries.push({
          key: item.id || `custom-ganjil-${idx}`,
          nomor: nomor++,
          shortLabel: item.nama?.trim() || `Kokurikuler ${nomor - 1}`,
          jenis: item.nama?.trim() || 'Kokurikuler Tambahan',
          subLabel: 'Kegiatan',
          judul: item.kegiatan || '',
          lokasi: item.lokasi || '',
          desk: item.desk || '',
          pred: item.pred || '',
        });
      });
    }
  } else {
    if (cfg.genap.p5Aktif) {
      const p5Src = cfg.genap.p5SamaGanjil ? p5Ganjil : cfg.genap.p5;
      entries.push({
        key: 'p5',
        nomor: nomor++,
        shortLabel: 'P5',
        jenis: 'Projek Penguatan Profil Pelajar Pancasila (P5)',
        subLabel: 'Projek',
        judul: p5Src.projek || '',
        desk: p5Src.desk || '',
        pred: p5Src.pred || '',
      });
    }
    if (cfg.genap.fieldTripAktif) {
      const ftSrc = cfg.genap.fieldTripSamaGanjil ? ftGanjil : cfg.genap.fieldTrip;
      entries.push({
        key: 'fieldTrip',
        nomor: nomor++,
        shortLabel: 'Field Trip',
        jenis: 'Field Trip',
        subLabel: 'Kegiatan',
        judul: ftSrc.kegiatan || '',
        lokasi: ftSrc.lokasi || '',
        desk: ftSrc.desk || '',
        pred: ftSrc.pred || '',
      });
    }
    // Carried-over custom items from Ganjil if marked active in Genap
    if (cfg.ganjil.tambahanAktif) {
      cfg.ganjil.tambahan.forEach((item: KokurikulerCustomItem, idx: number) => {
        const aktifGenap = item.aktifGenap !== undefined ? item.aktifGenap : false;
        if (!aktifGenap) return;
        const samaGanjil = item.samaDenganGanjil !== undefined ? item.samaDenganGanjil : true;
        const src =
          samaGanjil || !item.genapOverride
            ? item
            : item.genapOverride;
        entries.push({
          key: item.id || `custom-carry-${idx}`,
          nomor: nomor++,
          shortLabel: src.nama?.trim() || item.nama?.trim() || `Kokurikuler ${nomor - 1}`,
          jenis: src.nama?.trim() || item.nama?.trim() || 'Kokurikuler Lanjutan',
          subLabel: 'Kegiatan',
          judul: src.kegiatan || '',
          lokasi: src.lokasi || '',
          desk: src.desk || '',
          pred: src.pred || '',
        });
      });
    }
    // New custom items specifically added for Semester Genap
    if (cfg.genap.tambahanAktif) {
      cfg.genap.tambahan.forEach((item: KokurikulerCustomItem, idx: number) => {
        entries.push({
          key: item.id || `custom-genap-${idx}`,
          nomor: nomor++,
          shortLabel: item.nama?.trim() || `Kokurikuler Baru ${idx + 1}`,
          jenis: item.nama?.trim() || 'Kokurikuler Tambahan',
          subLabel: 'Kegiatan',
          judul: item.kegiatan || '',
          lokasi: item.lokasi || '',
          desk: item.desk || '',
          pred: item.pred || '',
        });
      });
    }
  }

  return entries;
}

export function getCatatanAuto(
  nis: string,
  mapelList: Mapel[],
  nilaiState: Record<string, Record<string, string[]>>,
  hadirState: Record<string, any>,
  p5State: Record<string, any>,
  isGenap: boolean,
  fieldTripState: Record<string, any> = {},
  kokurikulerState: Record<string, KokurikulerStudentConfig> = {}
): string {
  const hd = hadirState[nis] || { s: '', i: '', a: '', kep: '' };
  const parts: string[] = [];

  let sum = 0;
  let cnt = 0;
  mapelList.forEach((m) => {
    const na = hitungNA(nilaiState[nis]?.[m.kode]);
    if (na != null) {
      sum += na;
      cnt++;
    }
  });

  if (cnt > 0) {
    const r = Math.round(sum / cnt);
    if (r >= 85) {
      parts.push(`Ananda menunjukkan prestasi belajar yang sangat baik semester ini dengan rata-rata ${r}.`);
    } else if (r >= 75) {
      parts.push(`Ananda menunjukkan hasil belajar yang baik dengan rata-rata ${r}; pertahankan prestasinya.`);
    } else if (r >= 65) {
      parts.push(`Hasil belajar Ananda cukup dengan rata-rata ${r}; tingkatkan ketekunan dan disiplin belajar.`);
    } else {
      parts.push(`Ananda perlu bimbingan dan motivasi belajar lebih lanjut dengan rata-rata ${r}.`);
    }
  }

  const sn = Number(String(hd.s || '').trim()) || 0;
  const iz = Number(String(hd.i || '').trim()) || 0;
  const an = Number(String(hd.a || '').trim()) || 0;
  const hasAbs = [hd.s, hd.i, hd.a].some((x) => String(x ?? '').trim() !== '');

  if (hasAbs) {
    if (an > 0) {
      parts.push(
        `Tingkatkan kehadiran dan kedisiplinan; tercatat ${an} hari tanpa keterangan${
          sn + iz > 0 ? ` (sakit ${sn} hari, izin ${iz} hari)` : ''
        }.`
      );
    } else if (sn + iz > 0) {
      parts.push(`Kehadiran Ananda baik (sakit ${sn} hari, izin ${iz} hari).`);
    } else {
      parts.push('Kehadiran Ananda sangat baik, tanpa ketidakhadiran.');
    }
  }

  const activeKokur = resolveKokurikulerRapor(
    nis,
    isGenap ? 'Genap' : 'Ganjil',
    p5State,
    fieldTripState,
    kokurikulerState
  ).filter((item) => item.pred);

  if (activeKokur.length === 1) {
    parts.push(
      `Pada kegiatan kokurikuler (${activeKokur[0].shortLabel}), Ananda meraih predikat "${activeKokur[0].pred}".`
    );
  } else if (activeKokur.length > 1) {
    const listStr = activeKokur
      .map((item, i) =>
        i === activeKokur.length - 1
          ? `serta "${item.pred}" pada ${item.shortLabel}`
          : `"${item.pred}" pada ${item.shortLabel}`
      )
      .join(activeKokur.length === 2 ? ' ' : ', ');
    parts.push(`Pada kegiatan kokurikuler, Ananda meraih predikat ${listStr}.`);
  }

  if (isGenap) {
    if (hd.kep === 'Naik Kelas') {
      parts.push('Selamat, Ananda dinyatakan NAIK KELAS. Pertahankan semangat belajar dan teruslah berkarya!');
    } else if (hd.kep === 'Tinggal Kelas') {
      parts.push('Ananda dinyatakan TINGGAL KELAS; jadikan ini evaluasi untuk bangkit dan lebih giat lagi.');
    } else if (hd.kep === 'Lulus') {
      parts.push('Selamat, Ananda dinyatakan LULUS. Raih cita-cita setinggi langit dan jadilah kebanggaan sekolah!');
    } else if (hd.kep === 'Tidak Lulus') {
      parts.push('Ananda dinyatakan TIDAK LULUS tahun ini; tetap semangat, kegagalan adalah awal keberhasilan.');
    } else {
      parts.push('Hasil belajar semester genap ini menjadi bahan pertimbangan penentuan kenaikan kelas/kelulusan.');
    }
  } else {
    parts.push('Tetap semangat dan raih prestasi yang lebih baik lagi di semester genap.');
  }

  return parts.join(' ');
}
