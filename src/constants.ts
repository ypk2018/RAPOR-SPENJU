import { AppState, Mapel, Sekolah } from './types';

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
};

export const DEFAULT_MAPEL: Mapel[] = [
  {
    kode: 'MP01',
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

export function blankState(): AppState {
  return {
    sekolah: { ...DEFAULT_SEKOLAH },
    mapel: JSON.parse(JSON.stringify(DEFAULT_MAPEL)),
    siswa: [],
    nilai: {},
    ekskul: {},
    hadir: {},
    p5: {},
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

export function hitungCapaian(tpList: string[], nilaiArr?: string[]): string {
  if (!nilaiArr || !Array.isArray(nilaiArr) || !tpList || !tpList.length) return '';
  const idx: number[] = [];
  nilaiArr.forEach((x, i) => {
    const s = String(x).trim();
    if (s !== '' && !isNaN(Number(s)) && tpList[i]) {
      idx.push(i);
    }
  });
  if (!idx.length) return '';

  let mx = idx[0];
  let mn = idx[0];
  idx.forEach((i) => {
    if (Number(nilaiArr[i]) > Number(nilaiArr[mx])) mx = i;
    if (Number(nilaiArr[i]) < Number(nilaiArr[mn])) mn = i;
  });

  if (mx === mn || Number(nilaiArr[mx]) === Number(nilaiArr[mn])) {
    return `Ananda menunjukkan penguasaan yang baik dalam ${tpList[mx]}.`;
  }
  return `Ananda menunjukkan penguasaan yang sangat baik dalam ${tpList[mx]}, namun perlu peningkatan dalam ${tpList[mn]}.`;
}

export function getCatatanAuto(
  nis: string,
  mapelList: Mapel[],
  nilaiState: Record<string, Record<string, string[]>>,
  hadirState: Record<string, any>,
  p5State: Record<string, any>,
  isGenap: boolean
): string {
  const hd = hadirState[nis] || { s: '', i: '', a: '', kep: '' };
  const p5 = p5State[nis] || { pred: '' };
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

  if (p5.pred) {
    parts.push(`Pada kegiatan kokurikuler (P5), Ananda meraih predikat "${p5.pred}".`);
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
