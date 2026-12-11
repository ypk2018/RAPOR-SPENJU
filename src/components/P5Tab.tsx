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
import { Compass, MapPin, Plus, Trash2, Copy, CheckSquare } from 'lucide-react';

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
  const nis = currentSiswa?.nis || '';

  const p5Ganjil: P5Item = nis ? p5State[nis] || { projek: '', desk: '', pred: '' } : { projek: '', desk: '', pred: '' };
  const ftGanjil: FieldTripItem = nis
    ? fieldTripState[nis] || { kegiatan: '', lokasi: '', desk: '', pred: '' }
    : { kegiatan: '', lokasi: '', desk: '', pred: '' };
  const cfg = normalizeKokurikulerConfig(
    nis ? kokurikulerState?.[nis] : undefined,
    p5Ganjil,
    ftGanjil
  );

  const ganjilP5Ada = cfg.ganjil.p5Aktif && hasP5Content(p5Ganjil);
  const ganjilFTAda = cfg.ganjil.fieldTripAktif && hasFieldTripContent(ftGanjil);

  const toggleGanjilFlag = (key: 'p5Aktif' | 'fieldTripAktif' | 'tambahanAktif', val: boolean) => {
    if (!nis) return;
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
    key: 'p5Aktif' | 'p5SamaGanjil' | 'fieldTripAktif' | 'fieldTripSamaGanjil' | 'tambahanAktif',
    val: boolean
  ) => {
    if (!nis) return;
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
    if (!nis) return;
    onUpdateKokurikuler(nis, (cur) => ({
      ...cur,
      genap: {
        ...cur.genap,
        p5: { ...cur.genap.p5, [field]: value },
      },
    }));
  };

  const updateGenapFieldTrip = (field: keyof FieldTripItem, value: string) => {
    if (!nis) return;
    onUpdateKokurikuler(nis, (cur) => ({
      ...cur,
      genap: {
        ...cur.genap,
        fieldTrip: { ...cur.genap.fieldTrip, [field]: value },
      },
    }));
  };

  const addCustomItem = (targetSem: 'ganjil' | 'genap') => {
    if (!nis) return;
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
    if (!nis) return;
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
    if (!nis) return;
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
              Atur kegiatan kokurikuler di setiap semester. Pada Semester Genap, Anda dapat melanjutkan kegiatan dari Semester Ganjil, mengubahnya, membatalkan centang jika tidak ada, atau mencentang tambahan baru.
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
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div className="w-full max-w-md">
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
              Pilih Peserta Didik
            </label>
            <select
              value={selectedNis || (currentSiswa ? currentSiswa.nis : '')}
              onChange={(e) => onSelectSiswa(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              {siswaList.length === 0 ? (
                <option value="">Belum ada siswa</option>
              ) : (
                siswaList.map((s) => (
                  <option key={s.nis} value={s.nis}>
                    {s.nama || '(Tanpa Nama)'} — NIS: {s.nis}
                  </option>
                ))
              )}
            </select>
          </div>

          {currentSiswa && siswaList.length > 1 && (
            <button
              type="button"
              onClick={() => onCopyToAll(currentSiswa.nis, semView)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-teal-50 text-teal-800 hover:bg-teal-100 border border-teal-200 transition cursor-pointer self-start sm:self-end"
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
          <div className="p-6 text-center text-slate-400 bg-slate-50 rounded-xl">
            Pilih siswa terlebih dahulu untuk mengisi data kegiatan kokurikuler.
          </div>
        ) : semView === 'Ganjil' ? (
          /* ================= SEMESTER 1 (GANJIL) ================= */
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Ganjil: 1. P5 */}
              <div
                className={`space-y-4 p-4 rounded-xl border transition ${
                  cfg.ganjil.p5Aktif
                    ? 'bg-slate-50 border-teal-300 shadow-xs'
                    : 'bg-slate-50/50 border-slate-200 opacity-85'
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
                    className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md border text-xs font-semibold cursor-pointer transition ${
                      cfg.ganjil.p5Aktif
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-white border-slate-300 text-slate-500'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={cfg.ganjil.p5Aktif}
                      onChange={(e) => toggleGanjilFlag('p5Aktif', e.target.checked)}
                      className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600"
                    />
                    <span>{cfg.ganjil.p5Aktif ? 'Aktif (Ada)' : 'Mati (Tidak Ada)'}</span>
                  </label>
                </div>

                {cfg.ganjil.p5Aktif ? (
                  <>
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Judul / Tema Projek (P5)
                      </label>
                      <input
                        type="text"
                        value={p5Ganjil.projek}
                        onChange={(e) => onUpdateP5(nis, 'projek', e.target.value)}
                        placeholder="Contoh: Kewirausahaan – Produk Olahan Sagu..."
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Deskripsi Capaian P5
                      </label>
                      <textarea
                        rows={3}
                        value={p5Ganjil.desk}
                        onChange={(e) => onUpdateP5(nis, 'desk', e.target.value)}
                        placeholder="Deskripsikan perkembangan dimensi profil pelajar Pancasila..."
                        className="w-full p-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Predikat P5
                      </label>
                      <select
                        value={p5Ganjil.pred}
                        onChange={(e) => onUpdateP5(nis, 'pred', e.target.value)}
                        className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                      >
                        {predikatOptions}
                      </select>
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-slate-500 italic py-4">
                    Centang mati / tidak tercentang — kegiatan P5 tidak ada dan tidak ditampilkan di rapor Semester Ganjil.
                  </p>
                )}
              </div>

              {/* Ganjil: 2. Field Trip */}
              <div
                className={`space-y-4 p-4 rounded-xl border transition ${
                  cfg.ganjil.fieldTripAktif
                    ? 'bg-slate-50 border-teal-300 shadow-xs'
                    : 'bg-slate-50/50 border-slate-200 opacity-85'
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
                    className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md border text-xs font-semibold cursor-pointer transition ${
                      cfg.ganjil.fieldTripAktif
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-white border-slate-300 text-slate-500'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={cfg.ganjil.fieldTripAktif}
                      onChange={(e) => toggleGanjilFlag('fieldTripAktif', e.target.checked)}
                      className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600"
                    />
                    <span>{cfg.ganjil.fieldTripAktif ? 'Aktif (Ada)' : 'Mati (Tidak Ada)'}</span>
                  </label>
                </div>

                {cfg.ganjil.fieldTripAktif ? (
                  <>
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Tema / Kegiatan Field Trip
                      </label>
                      <input
                        type="text"
                        value={ftGanjil.kegiatan}
                        onChange={(e) => onUpdateFieldTrip(nis, 'kegiatan', e.target.value)}
                        placeholder="Contoh: Observasi Ekosistem & Budaya Lokal Papua..."
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Lokasi / Tujuan Kunjungan
                      </label>
                      <input
                        type="text"
                        value={ftGanjil.lokasi}
                        onChange={(e) => onUpdateFieldTrip(nis, 'lokasi', e.target.value)}
                        placeholder="Contoh: Danau Sentani & Museum Loka Budaya Waena..."
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Deskripsi Capaian Field Trip
                      </label>
                      <textarea
                        rows={3}
                        value={ftGanjil.desk}
                        onChange={(e) => onUpdateFieldTrip(nis, 'desk', e.target.value)}
                        placeholder="Deskripsikan keaktifan observasi lapangan dan laporan kegiatan..."
                        className="w-full p-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Predikat Field Trip
                      </label>
                      <select
                        value={ftGanjil.pred}
                        onChange={(e) => onUpdateFieldTrip(nis, 'pred', e.target.value)}
                        className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                      >
                        {predikatOptions}
                      </select>
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-slate-500 italic py-4">
                    Centang mati / tidak tercentang — kegiatan Field Trip tidak ada dan tidak ditampilkan di rapor Semester Ganjil.
                  </p>
                )}
              </div>
            </div>

            {/* Ganjil: Tambahan Kokurikuler Baru (Manual) */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-sm font-bold text-[#0b3d3f] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.ganjil.tambahanAktif}
                    onChange={(e) => toggleGanjilFlag('tambahanAktif', e.target.checked)}
                    className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600"
                  />
                  <span>Ada Tambahan Kokurikuler Baru (Semester Ganjil)</span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                      cfg.ganjil.tambahanAktif
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-white border-slate-300 text-slate-500'
                    }`}
                  >
                    {cfg.ganjil.tambahanAktif ? 'Aktif' : 'Mati'}
                  </span>
                </label>

                {cfg.ganjil.tambahanAktif && (
                  <button
                    type="button"
                    onClick={() => addCustomItem('ganjil')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition cursor-pointer self-start sm:self-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Kokurikuler</span>
                  </button>
                )}
              </div>

              {cfg.ganjil.tambahanAktif && (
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
                          onClick={() => removeCustomItem('ganjil', idx)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-800 cursor-pointer"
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
                            value={item.nama}
                            onChange={(e) =>
                              updateCustomItem('ganjil', idx, { nama: e.target.value })
                            }
                            placeholder="Contoh: Kemah Karakter / Karya Ilmiah Remaja..."
                            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Judul / Tema Kegiatan
                          </label>
                          <input
                            type="text"
                            value={item.kegiatan}
                            onChange={(e) =>
                              updateCustomItem('ganjil', idx, { kegiatan: e.target.value })
                            }
                            placeholder="Contoh: Penelitian Sederhana Pengolahan Limbah..."
                            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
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
                            value={item.lokasi}
                            onChange={(e) =>
                              updateCustomItem('ganjil', idx, { lokasi: e.target.value })
                            }
                            placeholder="Contoh: Lingkungan Sekolah / Sanggar..."
                            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Predikat
                          </label>
                          <select
                            value={item.pred}
                            onChange={(e) =>
                              updateCustomItem('ganjil', idx, { pred: e.target.value })
                            }
                            className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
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
                          value={item.desk}
                          onChange={(e) =>
                            updateCustomItem('ganjil', idx, { desk: e.target.value })
                          }
                          placeholder="Tuliskan capaian kompetensi siswa pada kegiatan kokurikuler ini..."
                          className="w-full p-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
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
                    ? 'bg-slate-50 border-teal-300 shadow-xs'
                    : 'bg-slate-50/50 border-slate-200 opacity-85'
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
                    className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md border text-xs font-semibold cursor-pointer transition ${
                      cfg.genap.p5Aktif
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-white border-slate-300 text-slate-500'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={cfg.genap.p5Aktif}
                      onChange={(e) => toggleGenapFlag('p5Aktif', e.target.checked)}
                      className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600"
                    />
                    <span>{cfg.genap.p5Aktif ? 'Aktif (Ada)' : 'Mati (Tidak Ada)'}</span>
                  </label>
                </div>

                {!cfg.genap.p5Aktif ? (
                  <p className="text-xs text-slate-500 italic py-4">
                    Centang mati / tidak tercentang — P5 tidak ada dan tidak ditampilkan pada rapor Semester Genap.
                  </p>
                ) : (
                  <>
                    <label
                      className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                        cfg.genap.p5SamaGanjil
                          ? 'bg-teal-50 border-teal-200 text-teal-900'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={cfg.genap.p5SamaGanjil}
                        onChange={(e) => toggleGenapFlag('p5SamaGanjil', e.target.checked)}
                        className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600"
                      />
                      <span>Lanjutkan / Sama dengan Semester Ganjil (Semester 1)</span>
                    </label>

                    {cfg.genap.p5SamaGanjil ? (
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
                            value={cfg.genap.p5.projek}
                            onChange={(e) => updateGenapP5('projek', e.target.value)}
                            placeholder="Contoh: Bangunlah Jiwa dan Raganya..."
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Deskripsi Capaian P5 (Semester Genap)
                          </label>
                          <textarea
                            rows={3}
                            value={cfg.genap.p5.desk}
                            onChange={(e) => updateGenapP5('desk', e.target.value)}
                            placeholder="Deskripsikan capaian P5 pada Semester Genap..."
                            className="w-full p-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Predikat P5 (Semester Genap)
                          </label>
                          <select
                            value={cfg.genap.p5.pred}
                            onChange={(e) => updateGenapP5('pred', e.target.value)}
                            className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                          >
                            {predikatOptions}
                          </select>
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>

              {/* Genap: 2. Field Trip */}
              <div
                className={`space-y-4 p-4 rounded-xl border transition ${
                  cfg.genap.fieldTripAktif
                    ? 'bg-slate-50 border-teal-300 shadow-xs'
                    : 'bg-slate-50/50 border-slate-200 opacity-85'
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
                    className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md border text-xs font-semibold cursor-pointer transition ${
                      cfg.genap.fieldTripAktif
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-white border-slate-300 text-slate-500'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={cfg.genap.fieldTripAktif}
                      onChange={(e) => toggleGenapFlag('fieldTripAktif', e.target.checked)}
                      className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600"
                    />
                    <span>{cfg.genap.fieldTripAktif ? 'Aktif (Ada)' : 'Mati (Tidak Ada)'}</span>
                  </label>
                </div>

                {!cfg.genap.fieldTripAktif ? (
                  <p className="text-xs text-slate-500 italic py-4">
                    Centang mati / tidak tercentang — Field Trip tidak ada dan tidak ditampilkan pada rapor Semester Genap.
                  </p>
                ) : (
                  <>
                    <label
                      className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                        cfg.genap.fieldTripSamaGanjil
                          ? 'bg-teal-50 border-teal-200 text-teal-900'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={cfg.genap.fieldTripSamaGanjil}
                        onChange={(e) =>
                          toggleGenapFlag('fieldTripSamaGanjil', e.target.checked)
                        }
                        className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600"
                      />
                      <span>Lanjutkan / Sama dengan Semester Ganjil (Semester 1)</span>
                    </label>

                    {cfg.genap.fieldTripSamaGanjil ? (
                      <div className="p-3 rounded-lg bg-white border border-dashed border-slate-300 text-xs space-y-1.5 text-slate-700">
                        <div className="font-bold text-teal-800 flex items-center gap-1">
                          <CheckSquare className="w-3.5 h-3.5" />
                          <span>Mengikuti Data Semester Ganjil:</span>
                        </div>
                        <div>
                          <span className="font-semibold">Kegiatan:</span> {ftGanjil.kegiatan || '—'}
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
                            value={cfg.genap.fieldTrip.kegiatan}
                            onChange={(e) => updateGenapFieldTrip('kegiatan', e.target.value)}
                            placeholder="Contoh: Kunjungan Edukasi Balai Konservasi..."
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Lokasi / Tujuan Kunjungan (Semester Genap)
                          </label>
                          <input
                            type="text"
                            value={cfg.genap.fieldTrip.lokasi}
                            onChange={(e) => updateGenapFieldTrip('lokasi', e.target.value)}
                            placeholder="Contoh: Cagar Alam Cyclops..."
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Deskripsi Capaian Field Trip (Semester Genap)
                          </label>
                          <textarea
                            rows={3}
                            value={cfg.genap.fieldTrip.desk}
                            onChange={(e) => updateGenapFieldTrip('desk', e.target.value)}
                            placeholder="Deskripsikan capaian Field Trip pada Semester Genap..."
                            className="w-full p-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Predikat Field Trip (Semester Genap)
                          </label>
                          <select
                            value={cfg.genap.fieldTrip.pred}
                            onChange={(e) => updateGenapFieldTrip('pred', e.target.value)}
                            className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                          >
                            {predikatOptions}
                          </select>
                        </div>
                      </>
                    )}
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
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-900 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={aktifGenap}
                            onChange={(e) =>
                              updateCustomItem('ganjil', idx, { aktifGenap: e.target.checked })
                            }
                            className="w-4 h-4 rounded text-teal-700"
                          />
                          <span>Lanjut di Semester Genap</span>
                        </label>
                      </div>

                      {aktifGenap && (
                        <>
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-teal-900 cursor-pointer">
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
                              className="w-4 h-4 rounded text-teal-700"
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
                <label className="inline-flex items-center gap-2 text-sm font-bold text-[#0b3d3f] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.genap.tambahanAktif}
                    onChange={(e) => toggleGenapFlag('tambahanAktif', e.target.checked)}
                    className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600"
                  />
                  <span>Ada Tambahan Kokurikuler Baru untuk Semester Genap</span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                      cfg.genap.tambahanAktif
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-white border-slate-300 text-slate-500'
                    }`}
                  >
                    {cfg.genap.tambahanAktif ? 'Aktif' : 'Mati'}
                  </span>
                </label>

                {cfg.genap.tambahanAktif && (
                  <button
                    type="button"
                    onClick={() => addCustomItem('genap')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition cursor-pointer self-start sm:self-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Kokurikuler Baru</span>
                  </button>
                )}
              </div>

              {cfg.genap.tambahanAktif && (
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
                          onClick={() => removeCustomItem('genap', idx)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-800 cursor-pointer"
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
                            value={item.nama}
                            onChange={(e) =>
                              updateCustomItem('genap', idx, { nama: e.target.value })
                            }
                            placeholder="Contoh: Kemah Bakti / Karya Ilmiah Remaja..."
                            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Judul / Tema Kegiatan
                          </label>
                          <input
                            type="text"
                            value={item.kegiatan}
                            onChange={(e) =>
                              updateCustomItem('genap', idx, { kegiatan: e.target.value })
                            }
                            placeholder="Contoh: Perkemahan Pembinaan Karakter Siswa..."
                            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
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
                            value={item.lokasi}
                            onChange={(e) =>
                              updateCustomItem('genap', idx, { lokasi: e.target.value })
                            }
                            placeholder="Contoh: Bumi Perkemahan Sentani..."
                            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                            Predikat
                          </label>
                          <select
                            value={item.pred}
                            onChange={(e) =>
                              updateCustomItem('genap', idx, { pred: e.target.value })
                            }
                            className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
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
                          value={item.desk}
                          onChange={(e) =>
                            updateCustomItem('genap', idx, { desk: e.target.value })
                          }
                          placeholder="Tuliskan capaian kompetensi siswa pada kokurikuler baru ini..."
                          className="w-full p-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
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
    </div>
  );
};
