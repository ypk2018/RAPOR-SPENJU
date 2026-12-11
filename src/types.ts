export interface Sekolah {
  nama: string;
  npsn: string;
  alamat: string;
  kel: string;
  kec: string;
  kab: string;
  prov: string;
  telp: string;
  email: string;
  web: string;
  kepsek: string;
  nipk: string;
  wali: string;
  nipw: string;
  kelas: string;
  fase: string;
  sem: string;
  ta: string;
  ttg: string;
  logo?: string;
  logoPemda?: string;
}

export interface Mapel {
  kode: string;
  inisial?: string;
  nama: string;
  tp: string[];
}

export interface Siswa {
  nis: string;
  nisn: string;
  nama: string;
  jk: 'L' | 'P' | string;
  tl: string;
  tgl: string;
  kelas: string;
}

export interface EkskulItem {
  nama: string;
  nilai: string;
}

export interface HadirItem {
  s: number | string;
  i: number | string;
  a: number | string;
  cat: string;
  auto: boolean;
  kep: string;
}

export interface P5Item {
  projek: string;
  desk: string;
  pred: string;
}

export interface FieldTripItem {
  kegiatan: string;
  lokasi: string;
  desk: string;
  pred: string;
}

export interface KokurikulerCustomItem {
  id: string;
  nama: string;
  kegiatan: string;
  lokasi: string;
  desk: string;
  pred: string;
  aktifGenap?: boolean;
  samaDenganGanjil?: boolean;
  genapOverride?: {
    nama: string;
    kegiatan: string;
    lokasi: string;
    desk: string;
    pred: string;
  };
}

export interface KokurikulerStudentConfig {
  ganjil: {
    p5Aktif: boolean;
    fieldTripAktif: boolean;
    tambahanAktif: boolean;
    tambahan: KokurikulerCustomItem[];
  };
  genap: {
    p5Aktif: boolean;
    p5SamaGanjil: boolean;
    p5: P5Item;
    fieldTripAktif: boolean;
    fieldTripSamaGanjil: boolean;
    fieldTrip: FieldTripItem;
    tambahanAktif: boolean;
    tambahan: KokurikulerCustomItem[];
  };
}

export interface ResolvedKokurikulerEntry {
  key: string;
  nomor: number;
  shortLabel: string;
  jenis: string;
  subLabel: string;
  judul: string;
  lokasi?: string;
  desk: string;
  pred: string;
}

export type TabKey =
  | 'dashboard'
  | 'sekolah'
  | 'siswa'
  | 'tp'
  | 'asessmen'
  | 'ekskul'
  | 'hadir'
  | 'p5'
  | 'legger'
  | 'cetak'
  | 'petunjuk';

export interface UIState {
  tab: TabKey;
  amode: 'siswa' | 'mapel';
  asis: string;
  amapel: string;
  eknis: string;
  hdnis: string;
  p5nis: string;
  cdok: 'rapor' | 'sampul' | 'legger';
  csis: string;
}

export interface AppState {
  sekolah: Sekolah;
  mapel: Mapel[];
  siswa: Siswa[];
  nilai: Record<string, Record<string, string[]>>; // nis -> kode -> [tp0, tp1, tp2, tp3, tp4]
  ekskul: Record<string, EkskulItem[]>;
  hadir: Record<string, HadirItem>;
  p5: Record<string, P5Item>;
  fieldTrip: Record<string, FieldTripItem>;
  kokurikuler: Record<string, KokurikulerStudentConfig>;
  ui: UIState;
}

export interface LeggerRow {
  s: Siswa;
  nas: (number | null)[];
  jum: number;
  rata: number | null;
  rank: number | string;
  hd: HadirItem;
}
