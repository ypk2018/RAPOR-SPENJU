import React, { useState, useEffect } from 'react';
import {
  Siswa,
  P5Item,
  FieldTripItem,
  KokurikulerStudentConfig,
  KokurikulerCustomItem,
} from '../types';
import {
  normalizeKokurikulerConfig,
  hasP5Content,
  hasFieldTripContent,
} from '../constants';
import { Compass, MapPin, Plus, Trash2, Copy, CheckSquare, Lock } from 'lucide-react';

interface P5TabProps {
  selectedNis: string;
  siswaList: Siswa[];
  semester: string;
  p5State: Record<string, P5Item>;
  fieldTripState: Record<string, FieldTripItem>;
  kokurikulerState: Record<string, KokurikulerStudentConfig>;
  onSelectSiswa: (nis: string) => void;
  onUpdateP5: (nis: string, field: keyof P5Item, value: string) => void;
  onUpdateFieldTrip: (nis: string, field: keyof FieldTripItem, value: string) => void;
  onUpdateKokurikuler: (
    nis: string,
    updater: (current: KokurikulerStudentConfig) => KokurikulerStudentConfig
  ) => void;
  onCopyToAll: (sourceNis: string, semView: 'Ganjil' | 'Genap') => void;
}

const emptyCustomItem = (): KokurikulerCustomItem => ({
  id: `kk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  nama: '',
  kegiatan: '',
  lokasi: '',
  desk: '',
  pred: '',
  aktifGenap: false,
  samaDenganGanjil: true,
});

export const P5Tab: React.FC<P5TabProps> = ({
  selectedNis,
  siswaList,
  semester,
  p5State,
  fieldTripState,
  kokurikulerState,
  onSelectSiswa,
  onUpdateP5,
  onUpdateFieldTrip,
  onUpdateKokurikuler,
  onCopyToAll,
}) => {
  const activeRaporSem: 'Ganjil' | 'Genap' = semester === 'Genap' ? 'Genap' : 'Ganjil';
  const [semView, setSemView] = useState<'Ganjil' | 'Genap'>(activeRaporSem);

  useEffect(() => {
    setSemView(activeRaporSem);
  }, [activeRaporSem]);

  const currentSiswa = siswaList.find((s) => s.nis === selectedNis) || siswaList[0];
  const hasSiswa = Boolean(currentSiswa);
  const nis = currentSiswa ? currentSiswa.nis : '';

  const p5Ganjil: P5Item = hasSiswa
    ? p5State[nis] || { projek: '', desk: '', pred: '' }
    : { projek: '', desk: '', pred: '' };
  const ftGanjil: FieldTripItem = hasSiswa
    ? fieldTripState[nis] || { kegiatan: '', lokasi: '', desk: '', pred: '' }
    : { kegiatan: '', lokasi: '', desk: '', pred: '' };
  const cfg = normalizeKokurikulerConfig(
    hasSiswa ? kokurikulerState?.[nis] : undefined,
    p5Ganjil,
    ftGanjil
  );

  const ganjilP5Ada = cfg.ganjil.p5Aktif && hasP5Content(p5Ganjil);
  const ganjilFTAda = cfg.ganjil.fieldTripAktif && hasFieldTripContent(ftGanjil);

  const ganjilMasterAktif =
    cfg.ganjil.p5Aktif || cfg.ganjil.fieldTripAktif || cfg.ganjil.tambahanAktif;
  const genapCarriedAktif =
    cfg.ganjil.tambahanAktif &&
    cfg.ganjil.tambahan.some((it) => Boolean(it.aktifGenap));
  const genapMasterAktif =
    cfg.genap.p5Aktif ||
    cfg.genap.fieldTripAktif ||
    cfg.genap.tambahanAktif ||
    genapCarriedAktif;
  const activeSemMaster = semView === 'Ganjil' ? ganjilMasterAktif : genapMasterAktif;

  const toggleMasterSemester = (val: boolean) => {
    if (!currentSiswa) return;
    onUpdateKokurikuler(nis, (cur) => {
      if (semView === 'Ganjil') {
        return {
          ...cur,
          ganjil: {
            ...cur.ganjil,
            p5Aktif: val,
            fieldTripAktif: val,
            tambahanAktif: val ? cur.ganjil.tambahanAktif : false,
          },
        };
      }
      return {
        ...cur,
        ganjil: {
          ...cur.ganjil,
          tambahan: val
            ? cur.ganjil.tambahan
            : cur.ganjil.tambahan.map((it) => ({ ...it, aktifGenap: false })),
        },
        genap: {
          ...cur.genap,
          p5Aktif: val,
          p5SamaGanjil: val ? ganjilP5Ada && cur.genap.p5SamaGanjil : cur.genap.p5SamaGanjil,
          fieldTripAktif: val,
          fieldTripSamaGanjil: val
            ? ganjilFTAda && cur.genap.fieldTripSamaGanjil
            : cur.genap.fieldTripSamaGanjil,
          tambahanAktif: val ? cur.genap.tambahanAktif : false,
        },
      };
    });
  };

  const toggleGanjilFlag = (
    key: 'p5Aktif' | 'fieldTripAktif' | 'tambahanAktif',
    val: boolean
  ) => {
    if (!currentSiswa) return;
    onUpdateKokurikuler(nis, (cur) => {
      const nextTambahan =
        key === 'tambahanAktif' && val && cur.ganjil.tambahan.length === 0
          ? [emptyCustomItem()]
          : cur.ganjil.tambahan;
      return {
        ...cur,
        ganjil: {
          ...cur.ganjil,
          [key]: val,
          tambahan: nextTambahan,
        },
      };
    });
  };

  const toggleGenapFlag = (
    key:
      | 'p5Aktif'
      | 'p5SamaGanjil'
      | 'fieldTripAktif'
      | 'fieldTripSamaGanjil'
      | 'tambahanAktif',
    val: boolean
  ) => {
    if (!currentSiswa) return;
    onUpdateKokurikuler(nis, (cur) => {
      const nextTambahan =
        key === 'tambahanAktif' && val && cur.genap.tambahan.length === 0
          ? [emptyCustomItem()]
          : cur.genap.tambahan;
      const patchGenap: Partial<KokurikulerStudentConfig['genap']> = {
        [key]: val,
        tambahan: nextTambahan,
      };
      if (key === 'p5Aktif' && val && !ganjilP5Ada) {
        patchGenap.p5SamaGanjil = false;
      }
      if (key === 'fieldTripAktif' && val && !ganjilFTAda) {
        patchGenap.fieldTripSamaGanjil = false;
      }
      return {
        ...cur,
        genap: {
          ...cur.genap,
          ...patchGenap,
        },
      };
    });
  };

  const updateGenapP5 = (field: keyof P5Item, value: string) => {
    if (!currentSiswa) return;
    onUpdateKokurikuler(nis, (cur) => ({
      ...cur,
      genap: {
        ...cur.genap,
        p5: { ...cur.genap.p5, [field]: value },
      },
    }));
  };

  const updateGenapFieldTrip = (field: keyof FieldTripItem, value: string) => {
    if (!currentSiswa) return;
    onUpdateKokurikuler(nis, (cur) => ({
      ...cur,
      genap: {
        ...cur.genap,
        fieldTrip: { ...cur.genap.fieldTrip, [field]: value },
      },
    }));
  };

  const addCustomItem = (targetSem: 'ganjil' | 'genap') => {
    if (!currentSiswa) return;
    onUpdateKokurikuler(nis, (cur) => ({
      ...cur,
      [targetSem]: {
        ...cur[targetSem],
        tambahanAktif: true,
        tambahan: [...cur[targetSem].tambahan, emptyCustomItem()],
      },
    }));
  };

  const updateCustomItem = (
    targetSem: 'ganjil' | 'genap',
    index: number,
    patch: Partial<KokurikulerCustomItem>
  ) => {
    if (!currentSiswa) return;
    onUpdateKokurikuler(nis, (cur) => {
      const list = [...cur[targetSem].tambahan];
      list[index] = { ...list[index], ...patch };
      return {
        ...cur,
        [targetSem]: {
          ...cur[targetSem],
          tambahan: list,
        },
      };
    });
  };

  const removeCustomItem = (targetSem: 'ganjil' | 'genap', index: number) => {
    if (!currentSiswa) return;
    onUpdateKokurikuler(nis, (cur) => {
      const list = cur[targetSem].tambahan.filter((_, i) => i !== index);
      return {
        ...cur,
        [targetSem]: {
          ...cur[targetSem],
          tambahan: list,
          tambahanAktif: list.length > 0 ? cur[targetSem].tambahanAktif : false,
        },
      };
    });
  };

  const predikatOptions = (
    <>
      <option value="">— Belum ada predikat —</option>
      <option value="Kurang">Kurang</option>
      <option value="Cukup">Cukup</option>
      <option value="Baik">Baik</option>
      <option value="Sangat Baik">Sangat Baik</option>
    </>
  );

  const lockedNotice = (label: string) => (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
      <Lock className="w-3.5 h-3.5 text-amber-700 flex-shrink-0" />
      <span>
        Kotak centang belum aktif — centang kotak di kanan atas <strong>{label}</strong> untuk membuka pengisian data &amp; perintah.
      </span>
    </div>
  );

  const fieldCls = (enabled: boolean) =>
    enabled
      ? 'w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600'
      : 'w-full px-3 py-2 text-sm bg-slate-100 text-slate-400 border border-slate-200 rounded-lg cursor-not-allowed';

  const textareaCls = (enabled: boolean) =>
    enabled
      ? 'w-full p-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600'
      : 'w-full p-2.5 text-xs sm:text-sm bg-slate-100 text-slate-400 border border-slate-200 rounded-lg cursor-not-allowed';

  const selectCls = (enabled: boolean) =>
    enabled
      ? 'w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600'
      : 'w-full px-3 py-2 text-sm font-semibold border border-slate-200 rounded-lg bg-slate-100 text-slate-400 cursor-not-allowed';

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-teal-700" />
              <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
                Kokurikuler per Semester (1. P5, 2. Field Trip &amp; Tambahan)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Semua pengisian dimulai dari <strong>kotak centang</strong>. Aktifkan kotak centang terlebih dahulu agar semua kolom input dan tombol perintah dapat dikerjakan.
            </p>
          </div>

          {/* Semester Switcher */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setSemView('Ganjil')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                semView === 'Ganjil'
                  ? 'bg-[#ffd43b] text-[#0b3d3f] font-bold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semester 1 (Ganjil){activeRaporSem === 'Ganjil' ? ' • Aktif' : ''}
            </button>
            <button
              type="button"
              onClick={() => setSemView('Genap')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                semView === 'Genap'
                  ? 'bg-[#ffd43b] text-[#0b3d3f] font-bold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semester 2 (Genap){activeRaporSem === 'Genap' ? ' • Aktif' : ''}
            </button>
          </div>
        </div>

        {/* Student Selector + Class Apply Button */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
          <div className="w-full max-w-md">
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
              Pilih Peserta Didik
            </label>
            <select
              value={currentSiswa ? currentSiswa.nis : ''}
              onChange={(e) => onSelectSiswa(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              {siswaList.length === 0 ? (
                <option value="">Belum ada siswa</option>
              ) : (
                siswaList.map((s, idx) => (
                  <option key={`${s.nis || 'row'}-${idx}`} value={s.nis}>
                    {s.nama || '(Tanpa Nama)'} — NIS: {s.nis || '(Belum diisi)'}
                  </option>
                ))
              )}
            </select>
          </div>

          {currentSiswa && siswaList.length > 1 && (
            <button
              type="button"
              disabled={!activeSemMaster}
              onClick={() => onCopyToAll(currentSiswa.nis, semView)}
              title={
                activeSemMaster
                  ? `Terapkan pilihan dan judul Semester ${semView} ke semua siswa`
                  : 'Aktifkan kotak centang terlebih dahulu sebelum menerapkan ke semua siswa'
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition self-start sm:self-end ${
                activeSemMaster
                  ? 'bg-teal-50 text-teal-800 hover:bg-teal-100 border-teal-200 cursor-pointer'
                  : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
              }`}
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Terapkan Pilihan &amp; Judul {semView} ke Semua Siswa</span>
            </button>
          )}
        </div>

        {semView !== activeRaporSem && (
          <div className="mb-4 px-3.5 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
            Catatan: Data Sekolah saat ini menggunakan <strong>Semester {activeRaporSem}</strong>. Pratinjau &amp; cetak rapor otomatis mengikuti semester yang aktif di Data Sekolah.
          </div>
        )}

        {!currentSiswa ? (
          <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
            Belum ada data siswa. Silakan tambahkan peserta didik di menu <strong>Data Siswa</strong> atau muat data contoh di <strong>Beranda</strong> terlebih dahulu.
          </div>
        ) : (
          <div className="space-y-5">
            {/* Master Step-1 Checkbox for Active Semester */}
            <div
              className={`p-4 rounded-xl border-2 transition ${
                activeSemMaster
                  ? 'bg-emerald-50/70 border-emerald-400'
                  : 'bg-amber-50/60 border-amber-300'
              }`}
            >
              <label className="flex flex-wrap items-center justify-between gap-3 cursor-pointer">
                <div className="flex items-start sm:items-center gap-3">
                  <input
                    type="checkbox"
                    checked={activeSemMaster}
                    onChange={(e) => toggleMasterSemester(e.target.checked)}
                    className="w-5 h-5 mt-0.5 sm:mt-0 rounded accent-teal-700 cursor-pointer flex-shrink-0"
                  />
                  <div>
                    <div className="text-sm font-bold text-[#0b3d3f]">
                      Aktifkan Kegiatan Kokurikuler — Semester {semView === 'Ganjil' ? '1 (Ganjil)' : '2 (Genap)'}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {activeSemMaster
                        ? 'Centang aktif: kolom penginputan dan perintah sudah terbuka dan dapat dikerjakan.'
                        : 'Centang belum aktif: klik kotak centang ini (atau kotak centang di tiap kartu) untuk membuka semua pengisian data & perintah.'}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-md text-xs font-bold border ${
                    activeSemMaster
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-white text-amber-900 border-amber-300'
                  }`}
                >
                  {activeSemMaster ? '✓ Centang Aktif (Siap Dikerjakan)' : 'Centang Mati (Terkunci)'}
                </span>
              </label>
            </div>

            {semView === 'Ganjil' ? (
              /* ================= SEMESTER 1 (GANJIL) ================= */
              <div className="space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Ganjil: 1. P5 */}
                  <div
                    className={`space-y-4 p-4 rounded-xl border transition ${
                      cfg.ganjil.p5Aktif
                        ? 'bg-slate-50 border-teal-400 shadow-xs'
                        : 'bg-slate-50/60 border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                      <div className="flex items-center gap-2">
                        <Compass className="w-4 h-4 text-teal-700" />
                        <h3 className="text-sm font-bold text-[#0b3d3f]">
                          1. P5 (Semester Ganjil)
                        </h3>
                      </div>
                      <label
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 text-xs font-bold cursor-pointer select-none transition ${
                          cfg.ganjil.p5Aktif
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-teal-500'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={cfg.ganjil.p5Aktif}
                          onChange={(e) => toggleGanjilFlag('p5Aktif', e.target.checked)}
                          className="w-4 h-4 rounded accent-teal-700 cursor-pointer"
                        />
                        <span>{cfg.ganjil.p5Aktif ? 'Aktif (Ada)' : 'Mati (Tidak Ada)'}</span>
                      </label>
                    </div>

                    {!cfg.ganjil.p5Aktif && lockedNotice('1. P5')}

                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Judul / Tema Projek (P5)
                      </label>
                      <input
                        type="text"
                        disabled={!cfg.ganjil.p5Aktif}
                        value={p5Ganjil.projek}
                        onChange={(e) => onUpdateP5(nis, 'projek', e.target.value)}
                        placeholder="Contoh: Kewirausahaan – Produk Olahan Sagu..."
                        className={fieldCls(cfg.ganjil.p5Aktif)}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Deskripsi Capaian P5
                      </label>
                      <textarea
                        rows={3}
                        disabled={!cfg.ganjil.p5Aktif}
                        value={p5Ganjil.desk}
                        onChange={(e) => onUpdateP5(nis, 'desk', e.target.value)}
                        placeholder="Deskripsikan perkembangan dimensi profil pelajar Pancasila..."
                        className={textareaCls(cfg.ganjil.p5Aktif)}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Predikat P5
                      </label>
                      <select
                        disabled={!cfg.ganjil.p5Aktif}
                        value={p5Ganjil.pred}
                        onChange={(e) => onUpdateP5(nis, 'pred', e.target.value)}
                        className={selectCls(cfg.ganjil.p5Aktif)}
                      >
                        {predikatOptions}
                      </select>
                    </div>
                  </div>

                  {/* Ganjil: 2. Field Trip */}
                  <div
                    className={`space-y-4 p-4 rounded-xl border transition ${
                      cfg.ganjil.fieldTripAktif
                        ? 'bg-slate-50 border-teal-400 shadow-xs'
                        : 'bg-slate-50/60 border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-amber-700" />
                        <h3 className="text-sm font-bold text-[#0b3d3f]">
                          2. Field Trip (Semester Ganjil)
                        </h3>
                      </div>
                      <label
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 text-xs font-bold cursor-pointer select-none transition ${
                          cfg.ganjil.fieldTripAktif
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-teal-500'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={cfg.ganjil.fieldTripAktif}
                          onChange={(e) => toggleGanjilFlag('fieldTripAktif', e.target.checked)}
                          className="w-4 h-4 rounded accent-teal-700 cursor-pointer"
                        />
                        <span>
                          {cfg.ganjil.fieldTripAktif ? 'Aktif (Ada)' : 'Mati (Tidak Ada)'}
                        </span>
                      </label>
                    </div>

                    {!cfg.ganjil.fieldTripAktif && lockedNotice('2. Field Trip')}

                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Tema / Kegiatan Field Trip
                      </label>
                      <input
                        type="text"
                        disabled={!cfg.ganjil.fieldTripAktif}
                        value={ftGanjil.kegiatan}
                        onChange={(e) => onUpdateFieldTrip(nis, 'kegiatan', e.target.value)}
                        placeholder="Contoh: Observasi Ekosistem & Budaya Lokal Papua..."
                        className={fieldCls(cfg.ganjil.fieldTripAktif)}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Lokasi / Tujuan Kunjungan
                      </label>
                      <input
                        type="text"
                        disabled={!cfg.ganjil.fieldTripAktif}
                        value={ftGanjil.lokasi}
                        onChange={(e) => onUpdateFieldTrip(nis, 'lokasi', e.target.value)}
                        placeholder="Contoh: Danau Sentani & Museum Loka Budaya Waena..."
                        className={fieldCls(cfg.ganjil.fieldTripAktif)}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Deskripsi Capaian Field Trip
                      </label>
                      <textarea
                        rows={3}
                        disabled={!cfg.ganjil.fieldTripAktif}
                        value={ftGanjil.desk}
                        onChange={(e) => onUpdateFieldTrip(nis, 'desk', e.target.value)}
                        placeholder="Deskripsikan keaktifan observasi lapangan dan laporan kegiatan..."
                        className={textareaCls(cfg.ganjil.fieldTripAktif)}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Predikat Field Trip
                      </label>
                      <select
                        disabled={!cfg.ganjil.fieldTripAktif}
                        value={ftGanjil.pred}
                        onChange={(e) => onUpdateFieldTrip(nis, 'pred', e.target.value)}
                        className={selectCls(cfg.ganjil.fieldTripAktif)}
                      >
                        {predikatOptions}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Ganjil: Tambahan Kokurikuler Baru (Manual) */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2.5 text-sm font-bold text-[#0b3d3f] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={cfg.ganjil.tambahanAktif}
                        onChange={(e) => toggleGanjilFlag('tambahanAktif', e.target.checked)}
                        className="w-4 h-4 rounded accent-teal-700 cursor-pointer"
                      />
                      <span>Ada Tambahan Kokurikuler Baru (Semester Ganjil)</span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                          cfg.ganjil.tambahanAktif
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                            : 'bg-white border-slate-300 text-slate-600'
                        }`}
                      >
                        {cfg.ganjil.tambahanAktif ? 'Aktif' : 'Mati'}
                      </span>
                    </label>

                    <button
                      type="button"
                      disabled={!cfg.ganjil.tambahanAktif}
                      onClick={() => addCustomItem('ganjil')}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition self-start sm:self-auto ${
                        cfg.ganjil.tambahanAktif
                          ? 'bg-teal-700 text-white hover:bg-teal-800 cursor-pointer'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Kokurikuler</span>
                    </button>
                  </div>

                  {!cfg.ganjil.tambahanAktif &&
                    lockedNotice('Tambahan Kokurikuler Semester Ganjil')}

                  {cfg.ganjil.tambahan.length > 0 && (
                    <div className="space-y-4">
                      {cfg.ganjil.tambahan.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-4 rounded-lg bg-white border border-slate-200 space-y-3"
                        >
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <span className="text-xs font-bold text-teal-800 uppercase tracking-wider">
                              Kokurikuler Tambahan #{idx + 1}
                            </span>
                            <button
                              type="button"
                              disabled={!cfg.ganjil.tambahanAktif}
                              onClick={() => removeCustomItem('ganjil', idx)}
                              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                                cfg.ganjil.tambahanAktif
                                  ? 'text-rose-600 hover:text-rose-800 cursor-pointer'
                                  : 'text-slate-300 cursor-not-allowed'
                              }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                                Nama Kokurikuler
                              </label>
                              <input
                                type="text"
                                disabled={!cfg.ganjil.tambahanAktif}
                                value={item.nama}
                                onChange={(e) =>
                                  updateCustomItem('ganjil', idx, { nama: e.target.value })
                                }
                                placeholder="Contoh: Kemah Karakter / Karya Ilmiah Remaja..."
                                className={fieldCls(cfg.ganjil.tambahanAktif)}
                              />
                            </div>
                            <div>
                              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                                Judul / Tema Kegiatan
                              </label>
                              <input
                                type="text"
                                disabled={!cfg.ganjil.tambahanAktif}
                                value={item.kegiatan}
                                onChange={(e) =>
                                  updateCustomItem('ganjil', idx, { kegiatan: e.target.value })
                                }
                                placeholder="Contoh: Penelitian Sederhana Pengolahan Limbah..."
                                className={fieldCls(cfg.ganjil.tambahanAktif)}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                                Lokasi / Keterangan (Opsional)
                              </label>
                              <input
                                type="text"
                                disabled={!cfg.ganjil.tambahanAktif}
                                value={item.lokasi}
                                onChange={(e) =>
                                  updateCustomItem('ganjil', idx, { lokasi: e.target.value })
                                }
                                placeholder="Contoh: Lingkungan Sekolah / Sanggar..."
                                className={fieldCls(cfg.ganjil.tambahanAktif)}
                              />
                            </div>
                            <div>
                              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                                Predikat
                              </label>
                              <select
                                disabled={!cfg.ganjil.tambahanAktif}
                                value={item.pred}
                                onChange={(e) =>
                                  updateCustomItem('ganjil', idx, { pred: e.target.value })
                                }
                                className={selectCls(cfg.ganjil.tambahanAktif)}
                              >
                                {predikatOptions}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                              Deskripsi Capaian
                            </label>
                            <textarea
                              rows={2}
                              disabled={!cfg.ganjil.tambahanAktif}
                              value={item.desk}
                              onChange={(e) =>
                                updateCustomItem('ganjil', idx, { desk: e.target.value })
                              }
                              placeholder="Tuliskan capaian kompetensi siswa pada kegiatan kokurikuler ini..."
                              className={textareaCls(cfg.ganjil.tambahanAktif)}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* ================= SEMESTER 2 (GENAP) ================= */
              <div className="space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Genap: 1. P5 */}
                  <div
                    className={`space-y-4 p-4 rounded-xl border transition ${
                      cfg.genap.p5Aktif
                        ? 'bg-slate-50 border-teal-400 shadow-xs'
                        : 'bg-slate-50/60 border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                      <div className="flex items-center gap-2">
                        <Compass className="w-4 h-4 text-teal-700" />
                        <h3 className="text-sm font-bold text-[#0b3d3f]">
                          1. P5 (Semester Genap)
                        </h3>
                      </div>
                      <label
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 text-xs font-bold cursor-pointer select-none transition ${
                          cfg.genap.p5Aktif
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-teal-500'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={cfg.genap.p5Aktif}
                          onChange={(e) => toggleGenapFlag('p5Aktif', e.target.checked)}
                          className="w-4 h-4 rounded accent-teal-700 cursor-pointer"
                        />
                        <span>{cfg.genap.p5Aktif ? 'Aktif (Ada)' : 'Mati (Tidak Ada)'}</span>
                      </label>
                    </div>

                    {!cfg.genap.p5Aktif && lockedNotice('1. P5 Semester Genap')}

                    <label
                      className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs font-semibold transition ${
                        !cfg.genap.p5Aktif
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                          : cfg.genap.p5SamaGanjil
                          ? 'bg-teal-50 border-teal-300 text-teal-900 cursor-pointer'
                          : 'bg-white border-slate-200 text-slate-700 cursor-pointer'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={!cfg.genap.p5Aktif}
                        checked={cfg.genap.p5SamaGanjil}
                        onChange={(e) => toggleGenapFlag('p5SamaGanjil', e.target.checked)}
                        className="w-4 h-4 rounded accent-teal-700"
                      />
                      <span>Lanjutkan / Sama dengan Semester Ganjil (Semester 1)</span>
                    </label>

                    {cfg.genap.p5Aktif && cfg.genap.p5SamaGanjil ? (
                      <div className="p-3 rounded-lg bg-white border border-dashed border-slate-300 text-xs space-y-1.5 text-slate-700">
                        <div className="font-bold text-teal-800 flex items-center gap-1">
                          <CheckSquare className="w-3.5 h-3.5" />
                          <span>Mengikuti Data Semester Ganjil:</span>
                        </div>
                        <div>
                          <span className="font-semibold">Projek:</span> {p5Ganjil.projek || '—'}
                        </div>
                        <div>
                          <span className="font-semibold">Capaian:</span> {p5Ganjil.desk || '—'}
                        </div>
                        <div>
                          <span className="font-semibold">Predikat:</span>{' '}
                          <strong>{p5Ganjil.pred || '—'}</strong>
                        </div>
                        <div className="text-[11px] text-slate-400 pt-1">
                          Matikan centang di atas jika kegiatan atau nilai P5 Semester Genap berbeda.
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Judul / Tema Projek P5 (Semester Genap)
                          </label>
                          <input
                            type="text"
                            disabled={!cfg.genap.p5Aktif}
                            value={cfg.genap.p5.projek}
                            onChange={(e) => updateGenapP5('projek', e.target.value)}
                            placeholder="Contoh: Bangunlah Jiwa dan Raganya..."
                            className={fieldCls(cfg.genap.p5Aktif)}
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Deskripsi Capaian P5 (Semester Genap)
                          </label>
                          <textarea
                            rows={3}
                            disabled={!cfg.genap.p5Aktif}
                            value={cfg.genap.p5.desk}
                            onChange={(e) => updateGenapP5('desk', e.target.value)}
                            placeholder="Deskripsikan capaian P5 pada Semester Genap..."
                            className={textareaCls(cfg.genap.p5Aktif)}
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Predikat P5 (Semester Genap)
                          </label>
                          <select
                            disabled={!cfg.genap.p5Aktif}
                            value={cfg.genap.p5.pred}
                            onChange={(e) => updateGenapP5('pred', e.target.value)}
                            className={selectCls(cfg.genap.p5Aktif)}
                          >
                            {predikatOptions}
                          </select>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Genap: 2. Field Trip */}
                  <div
                    className={`space-y-4 p-4 rounded-xl border transition ${
                      cfg.genap.fieldTripAktif
                        ? 'bg-slate-50 border-teal-400 shadow-xs'
                        : 'bg-slate-50/60 border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-amber-700" />
                        <h3 className="text-sm font-bold text-[#0b3d3f]">
                          2. Field Trip (Semester Genap)
                        </h3>
                      </div>
                      <label
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 text-xs font-bold cursor-pointer select-none transition ${
                          cfg.genap.fieldTripAktif
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-teal-500'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={cfg.genap.fieldTripAktif}
                          onChange={(e) =>
                            toggleGenapFlag('fieldTripAktif', e.target.checked)
                          }
                          className="w-4 h-4 rounded accent-teal-700 cursor-pointer"
                        />
                        <span>
                          {cfg.genap.fieldTripAktif ? 'Aktif (Ada)' : 'Mati (Tidak Ada)'}
                        </span>
                      </label>
                    </div>

                    {!cfg.genap.fieldTripAktif &&
                      lockedNotice('2. Field Trip Semester Genap')}

                    <label
                      className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs font-semibold transition ${
                        !cfg.genap.fieldTripAktif
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                          : cfg.genap.fieldTripSamaGanjil
                          ? 'bg-teal-50 border-teal-300 text-teal-900 cursor-pointer'
                          : 'bg-white border-slate-200 text-slate-700 cursor-pointer'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={!cfg.genap.fieldTripAktif}
                        checked={cfg.genap.fieldTripSamaGanjil}
                        onChange={(e) =>
                          toggleGenapFlag('fieldTripSamaGanjil', e.target.checked)
                        }
                        className="w-4 h-4 rounded accent-teal-700"
                      />
                      <span>Lanjutkan / Sama dengan Semester Ganjil (Semester 1)</span>
                    </label>

                    {cfg.genap.fieldTripAktif && cfg.genap.fieldTripSamaGanjil ? (
                      <div className="p-3 rounded-lg bg-white border border-dashed border-slate-300 text-xs space-y-1.5 text-slate-700">
                        <div className="font-bold text-teal-800 flex items-center gap-1">
                          <CheckSquare className="w-3.5 h-3.5" />
                          <span>Mengikuti Data Semester Ganjil:</span>
                        </div>
                        <div>
                          <span className="font-semibold">Kegiatan:</span>{' '}
                          {ftGanjil.kegiatan || '—'}
                        </div>
                        {ftGanjil.lokasi && (
                          <div>
                            <span className="font-semibold">Lokasi:</span> {ftGanjil.lokasi}
                          </div>
                        )}
                        <div>
                          <span className="font-semibold">Capaian:</span> {ftGanjil.desk || '—'}
                        </div>
                        <div>
                          <span className="font-semibold">Predikat:</span>{' '}
                          <strong>{ftGanjil.pred || '—'}</strong>
                        </div>
                        <div className="text-[11px] text-slate-400 pt-1">
                          Batalkan centang di atas jika lokasi, kegiatan, atau nilai Field Trip Semester Genap berubah.
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Tema / Kegiatan Field Trip (Semester Genap)
                          </label>
                          <input
                            type="text"
                            disabled={!cfg.genap.fieldTripAktif}
                            value={cfg.genap.fieldTrip.kegiatan}
                            onChange={(e) =>
                              updateGenapFieldTrip('kegiatan', e.target.value)
                            }
                            placeholder="Contoh: Kunjungan Edukasi Balai Konservasi..."
                            className={fieldCls(cfg.genap.fieldTripAktif)}
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Lokasi / Tujuan Kunjungan (Semester Genap)
                          </label>
                          <input
                            type="text"
                            disabled={!cfg.genap.fieldTripAktif}
                            value={cfg.genap.fieldTrip.lokasi}
                            onChange={(e) => updateGenapFieldTrip('lokasi', e.target.value)}
                            placeholder="Contoh: Cagar Alam Cyclops..."
                            className={fieldCls(cfg.genap.fieldTripAktif)}
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Deskripsi Capaian Field Trip (Semester Genap)
                          </label>
                          <textarea
                            rows={3}
                            disabled={!cfg.genap.fieldTripAktif}
                            value={cfg.genap.fieldTrip.desk}
                            onChange={(e) => updateGenapFieldTrip('desk', e.target.value)}
                            placeholder="Deskripsikan capaian Field Trip pada Semester Genap..."
                            className={textareaCls(cfg.genap.fieldTripAktif)}
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Predikat Field Trip (Semester Genap)
                          </label>
                          <select
                            disabled={!cfg.genap.fieldTripAktif}
                            value={cfg.genap.fieldTrip.pred}
                            onChange={(e) => updateGenapFieldTrip('pred', e.target.value)}
                            className={selectCls(cfg.genap.fieldTripAktif)}
                          >
                            {predikatOptions}
                          </select>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Lanjutan Kokurikuler Tambahan dari Semester Ganjil (Jika Ada) */}
                {cfg.ganjil.tambahanAktif && cfg.ganjil.tambahan.length > 0 && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="text-sm font-bold text-[#0b3d3f]">
                      Lanjutan Kokurikuler Manual dari Semester Ganjil
                    </div>
                    {cfg.ganjil.tambahan.map((item, idx) => {
                      const aktifGenap = Boolean(item.aktifGenap);
                      const samaGanjil =
                        item.samaDenganGanjil !== undefined ? item.samaDenganGanjil : true;
                      const ov = item.genapOverride || {
                        nama: item.nama,
                        kegiatan: item.kegiatan,
                        lokasi: item.lokasi,
                        desk: item.desk,
                        pred: item.pred,
                      };

                      return (
                        <div
                          key={item.id}
                          className="p-4 rounded-lg bg-white border border-slate-200 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-800">
                              {item.nama || `Kokurikuler Semester 1 #${idx + 1}`}
                            </span>
                            <label className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md border text-xs font-semibold text-teal-900 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={aktifGenap}
                                onChange={(e) =>
                                  updateCustomItem('ganjil', idx, {
                                    aktifGenap: e.target.checked,
                                  })
                                }
                                className="w-4 h-4 rounded accent-teal-700 cursor-pointer"
                              />
                              <span>Lanjut di Semester Genap</span>
                            </label>
                          </div>

                          {aktifGenap && (
                            <>
                              <label className="inline-flex items-center gap-2 text-xs font-semibold text-teal-900 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={samaGanjil}
                                  onChange={(e) =>
                                    updateCustomItem('ganjil', idx, {
                                      samaDenganGanjil: e.target.checked,
                                      genapOverride: item.genapOverride || {
                                        nama: item.nama,
                                        kegiatan: item.kegiatan,
                                        lokasi: item.lokasi,
                                        desk: item.desk,
                                        pred: item.pred,
                                      },
                                    })
                                  }
                                  className="w-4 h-4 rounded accent-teal-700 cursor-pointer"
                                />
                                <span>Sama dengan Semester Ganjil</span>
                              </label>

                              {!samaGanjil && (
                                <div className="space-y-3 pt-1">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <input
                                      type="text"
                                      value={ov.nama}
                                      onChange={(e) =>
                                        updateCustomItem('ganjil', idx, {
                                          genapOverride: { ...ov, nama: e.target.value },
                                        })
                                      }
                                      placeholder="Nama Kokurikuler..."
                                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                                    />
                                    <input
                                      type="text"
                                      value={ov.kegiatan}
                                      onChange={(e) =>
                                        updateCustomItem('ganjil', idx, {
                                          genapOverride: { ...ov, kegiatan: e.target.value },
                                        })
                                      }
                                      placeholder="Judul / Tema Kegiatan..."
                                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                                    />
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <input
                                      type="text"
                                      value={ov.lokasi}
                                      onChange={(e) =>
                                        updateCustomItem('ganjil', idx, {
                                          genapOverride: { ...ov, lokasi: e.target.value },
                                        })
                                      }
                                      placeholder="Lokasi (opsional)..."
                                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                                    />
                                    <select
                                      value={ov.pred}
                                      onChange={(e) =>
                                        updateCustomItem('ganjil', idx, {
                                          genapOverride: { ...ov, pred: e.target.value },
                                        })
                                      }
                                      className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg bg-slate-50"
                                    >
                                      {predikatOptions}
                                    </select>
                                  </div>
                                  <textarea
                                    rows={2}
                                    value={ov.desk}
                                    onChange={(e) =>
                                      updateCustomItem('ganjil', idx, {
                                        genapOverride: { ...ov, desk: e.target.value },
                                      })
                                    }
                                    placeholder="Deskripsi capaian..."
                                    className="w-full p-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg"
                                  />
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Genap: Centangan Tambahan Kokurikuler Baru untuk Semester Genap */}
                <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2.5 text-sm font-bold text-[#0b3d3f] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={cfg.genap.tambahanAktif}
                        onChange={(e) => toggleGenapFlag('tambahanAktif', e.target.checked)}
                        className="w-4 h-4 rounded accent-teal-700 cursor-pointer"
                      />
                      <span>Ada Tambahan Kokurikuler Baru untuk Semester Genap</span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                          cfg.genap.tambahanAktif
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                            : 'bg-white border-slate-300 text-slate-600'
                        }`}
                      >
                        {cfg.genap.tambahanAktif ? 'Aktif' : 'Mati'}
                      </span>
                    </label>

                    <button
                      type="button"
                      disabled={!cfg.genap.tambahanAktif}
                      onClick={() => addCustomItem('genap')}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition self-start sm:self-auto ${
                        cfg.genap.tambahanAktif
                          ? 'bg-teal-700 text-white hover:bg-teal-800 cursor-pointer'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Kokurikuler Baru</span>
                    </button>
                  </div>

                  {!cfg.genap.tambahanAktif &&
                    lockedNotice('Tambahan Kokurikuler Semester Genap')}

                  {cfg.genap.tambahan.length > 0 && (
                    <div className="space-y-4">
                      {cfg.genap.tambahan.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-4 rounded-lg bg-white border border-amber-200 space-y-3"
                        >
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">
                              Kokurikuler Baru Semester Genap #{idx + 1}
                            </span>
                            <button
                              type="button"
                              disabled={!cfg.genap.tambahanAktif}
                              onClick={() => removeCustomItem('genap', idx)}
                              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                                cfg.genap.tambahanAktif
                                  ? 'text-rose-600 hover:text-rose-800 cursor-pointer'
                                  : 'text-slate-300 cursor-not-allowed'
                              }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                                Nama Kokurikuler
                              </label>
                              <input
                                type="text"
                                disabled={!cfg.genap.tambahanAktif}
                                value={item.nama}
                                onChange={(e) =>
                                  updateCustomItem('genap', idx, { nama: e.target.value })
                                }
                                placeholder="Contoh: Kemah Bakti / Karya Ilmiah Remaja..."
                                className={fieldCls(cfg.genap.tambahanAktif)}
                              />
                            </div>
                            <div>
                              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                                Judul / Tema Kegiatan
                              </label>
                              <input
                                type="text"
                                disabled={!cfg.genap.tambahanAktif}
                                value={item.kegiatan}
                                onChange={(e) =>
                                  updateCustomItem('genap', idx, { kegiatan: e.target.value })
                                }
                                placeholder="Contoh: Perkemahan Pembinaan Karakter Siswa..."
                                className={fieldCls(cfg.genap.tambahanAktif)}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                                Lokasi / Keterangan (Opsional)
                              </label>
                              <input
                                type="text"
                                disabled={!cfg.genap.tambahanAktif}
                                value={item.lokasi}
                                onChange={(e) =>
                                  updateCustomItem('genap', idx, { lokasi: e.target.value })
                                }
                                placeholder="Contoh: Bumi Perkemahan Sentani..."
                                className={fieldCls(cfg.genap.tambahanAktif)}
                              />
                            </div>
                            <div>
                              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                                Predikat
                              </label>
                              <select
                                disabled={!cfg.genap.tambahanAktif}
                                value={item.pred}
                                onChange={(e) =>
                                  updateCustomItem('genap', idx, { pred: e.target.value })
                                }
                                className={selectCls(cfg.genap.tambahanAktif)}
                              >
                                {predikatOptions}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                              Deskripsi Capaian
                            </label>
                            <textarea
                              rows={2}
                              disabled={!cfg.genap.tambahanAktif}
                              value={item.desk}
                              onChange={(e) =>
                                updateCustomItem('genap', idx, { desk: e.target.value })
                              }
                              placeholder="Tuliskan capaian kompetensi siswa pada kokurikuler baru ini..."
                              className={textareaCls(cfg.genap.tambahanAktif)}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
