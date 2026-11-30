import React, { useState } from 'react';
import { Siswa, Mapel } from '../types';
import {
  hitungNA,
  analisisCapaian,
  CapaianKategori,
} from '../constants';
import {
  FileSpreadsheet,
  User,
  BookOpen,
  AlertCircle,
  Sparkles,
  Copy,
  Check,
  Award,
  TrendingUp,
  AlertTriangle,
  ListChecks,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface AsessmenTabProps {
  amode: 'siswa' | 'mapel';
  selectedSiswaNis: string;
  selectedMapelKode: string;
  siswaList: Siswa[];
  mapelList: Mapel[];
  nilaiState: Record<string, Record<string, string[]>>;
  onModeChange: (mode: 'siswa' | 'mapel') => void;
  onSelectSiswa: (nis: string) => void;
  onSelectMapel: (kode: string) => void;
  onUpdateNilai: (nis: string, kode: string, tpIndex: number, val: string) => void;
}

const BADGE_STYLE: Record<CapaianKategori, string> = {
  'Sangat Baik': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Baik: 'bg-teal-100 text-teal-800 border-teal-200',
  Cukup: 'bg-amber-100 text-amber-800 border-amber-200',
  'Perlu Bimbingan': 'bg-rose-100 text-rose-800 border-rose-200',
};

const BAR_STYLE: Record<CapaianKategori, string> = {
  'Sangat Baik': 'bg-emerald-500',
  Baik: 'bg-teal-600',
  Cukup: 'bg-amber-500',
  'Perlu Bimbingan': 'bg-rose-500',
};


export const AsessmenTab: React.FC<AsessmenTabProps> = ({
  amode,
  selectedSiswaNis,
  selectedMapelKode,
  siswaList,
  mapelList,
  nilaiState,
  onModeChange,
  onSelectSiswa,
  onSelectMapel,
  onUpdateNilai,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showDetailPerTP, setShowDetailPerTP] = useState<boolean>(false);

  const currentSiswa = siswaList.find((s) => s.nis === selectedSiswaNis) || siswaList[0];
  const currentMapel = mapelList.find((m) => m.kode === selectedMapelKode) || mapelList[0];

  const getNilai = (nis: string, kode: string): string[] => {
    return nilaiState[nis]?.[kode] || ['', '', '', '', ''];
  };

  const handleCopy = (key: string, text: string) => {
    if (!text) return;
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    });
  };

  // Build recap items for the active view
  const recapEntries =
    amode === 'siswa' && currentSiswa
      ? mapelList.map((m) => {
          const arr = getNilai(currentSiswa.nis, m.kode);
          return {
            key: `${currentSiswa.nis}-${m.kode}`,
            kode: m.kode,
            title: m.nama,
            subtitle: `Siswa: ${currentSiswa.nama || currentSiswa.nis}`,
            tpList: m.tp,
            arr,
            analysis: analisisCapaian(m.tp, arr, currentSiswa.nama),
          };
        })
      : amode === 'mapel' && currentMapel
      ? siswaList.map((s) => {
          const arr = getNilai(s.nis, currentMapel.kode);
          return {
            key: `${s.nis}-${currentMapel.kode}`,
            kode: `NIS ${s.nis}`,
            title: s.nama || '(Tanpa Nama)',
            subtitle: `${currentMapel.kode} • ${currentMapel.nama}`,
            tpList: currentMapel.tp,
            arr,
            analysis: analisisCapaian(currentMapel.tp, arr, s.nama),
          };
        })
      : [];

  const filledRecaps = recapEntries.filter((e) => e.analysis.items.length > 0);
  const totalUnggul = filledRecaps.reduce((sum, e) => sum + e.analysis.unggul.length, 0);
  const totalCakap = filledRecaps.reduce((sum, e) => sum + e.analysis.cakap.length, 0);
  const totalCukup = filledRecaps.reduce((sum, e) => sum + e.analysis.cukup.length, 0);
  const totalBimbingan = filledRecaps.reduce((sum, e) => sum + e.analysis.bimbingan.length, 0);

  return (
    <div className="space-y-6">
      {/* Main Score Entry Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-teal-700" />
              <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
                Input Nilai Asessmen (per TP)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Skala nilai 0–100 per TP. Sistem menganalisa seluruh TP yang terisi dari menu TP &amp; Mapel dan menyusun rangkuman Capaian Kompetensi secara otomatis.
            </p>
          </div>

          {/* Mode Switchers */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 self-start sm:self-auto">
            <button
              onClick={() => onModeChange('siswa')}
              id="mode-siswa-btn"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                amode === 'siswa'
                  ? 'bg-[#ffd43b] text-[#0b3d3f] shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Entri per Siswa</span>
            </button>
            <button
              onClick={() => onModeChange('mapel')}
              id="mode-mapel-btn"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                amode === 'mapel'
                  ? 'bg-[#ffd43b] text-[#0b3d3f] shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Entri per Mapel</span>
            </button>
          </div>
        </div>

        {/* Selection Dropdown */}
        <div className="mb-4 max-w-md">
          {amode === 'siswa' ? (
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                Pilih Peserta Didik
              </label>
              <select
                id="select-ases-siswa"
                value={selectedSiswaNis || (currentSiswa ? currentSiswa.nis : '')}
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
          ) : (
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                Pilih Mata Pelajaran
              </label>
              <select
                id="select-ases-mapel"
                value={selectedMapelKode || (currentMapel ? currentMapel.kode : '')}
                onChange={(e) => onSelectMapel(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {mapelList.map((m) => (
                  <option key={m.kode} value={m.kode}>
                    {m.kode} — {m.nama}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Table Content */}
        {siswaList.length === 0 ? (
          <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
            Silakan tambahkan data siswa terlebih dahulu di tab <strong>Data Siswa</strong>.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-xs sm:text-sm text-left border-collapse">
              <thead className="bg-teal-800 text-white uppercase text-[11px] font-semibold tracking-wider">
                <tr>
                  <th className="py-2.5 px-3 min-w-[180px]">
                    {amode === 'siswa' ? 'Mata Pelajaran' : 'Nama Peserta Didik'}
                  </th>
                  <th className="py-2.5 px-2 text-center w-14">TP 1</th>
                  <th className="py-2.5 px-2 text-center w-14">TP 2</th>
                  <th className="py-2.5 px-2 text-center w-14">TP 3</th>
                  <th className="py-2.5 px-2 text-center w-14">TP 4</th>
                  <th className="py-2.5 px-2 text-center w-14">TP 5</th>
                  <th className="py-2.5 px-2 text-center w-16 bg-teal-900">Nilai Akhir</th>
                  <th className="py-2.5 px-3 min-w-[320px]">
                    Analisa &amp; Deskripsi Capaian Kompetensi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {amode === 'siswa' && currentSiswa
                  ? mapelList.map((m) => {
                      const arr = getNilai(currentSiswa.nis, m.kode);
                      const na = hitungNA(arr);
                      const analysis = analisisCapaian(m.tp, arr, currentSiswa.nama);
                      const isLow = na != null && na < 70;

                      return (
                        <tr key={m.kode} className="hover:bg-teal-50/20 transition align-top">
                          <td className="py-2.5 px-3 font-semibold text-slate-800">
                            <span className="text-[10px] font-mono text-slate-400 block">
                              {m.kode}
                            </span>
                            {m.nama}
                          </td>
                          {[0, 1, 2, 3, 4].map((j) => (
                            <td key={j} className="py-2 px-1 text-center">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                title={m.tp[j] || `TP ${j + 1}`}
                                value={arr[j] ?? ''}
                                onChange={(e) =>
                                  onUpdateNilai(currentSiswa.nis, m.kode, j, e.target.value)
                                }
                                placeholder="-"
                                className="w-12 py-1 text-center text-xs font-semibold bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                              />
                            </td>
                          ))}
                          <td
                            className={`py-2.5 px-2 text-center font-extrabold text-sm ${
                              isLow
                                ? 'text-rose-600 bg-rose-50/70'
                                : 'text-teal-950 bg-teal-50/50'
                            }`}
                          >
                            {na != null ? na : '—'}
                          </td>
                          <td className="py-2.5 px-3 text-xs leading-relaxed">
                            {analysis.items.length > 0 ? (
                              <div className="space-y-1.5">
                                {analysis.kategoriUmum && (
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                      BADGE_STYLE[analysis.kategoriUmum]
                                    }`}
                                  >
                                    {analysis.kategoriUmum}
                                  </span>
                                )}
                                <p className="text-slate-700 leading-relaxed">
                                  {analysis.ringkasan}
                                </p>
                              </div>
                            ) : (
                              <span className="text-slate-300">— belum ada nilai —</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  : amode === 'mapel' && currentMapel
                  ? siswaList.map((s) => {
                      const arr = getNilai(s.nis, currentMapel.kode);
                      const na = hitungNA(arr);
                      const analysis = analisisCapaian(currentMapel.tp, arr, s.nama);
                      const isLow = na != null && na < 70;

                      return (
                        <tr key={s.nis} className="hover:bg-teal-50/20 transition align-top">
                          <td className="py-2.5 px-3 font-semibold text-slate-800">
                            <span className="text-[10px] font-mono text-slate-400 block">
                              NIS: {s.nis}
                            </span>
                            {s.nama}
                          </td>
                          {[0, 1, 2, 3, 4].map((j) => (
                            <td key={j} className="py-2 px-1 text-center">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                title={currentMapel.tp[j] || `TP ${j + 1}`}
                                value={arr[j] ?? ''}
                                onChange={(e) =>
                                  onUpdateNilai(s.nis, currentMapel.kode, j, e.target.value)
                                }
                                placeholder="-"
                                className="w-12 py-1 text-center text-xs font-semibold bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                              />
                            </td>
                          ))}
                          <td
                            className={`py-2.5 px-2 text-center font-extrabold text-sm ${
                              isLow
                                ? 'text-rose-600 bg-rose-50/70'
                                : 'text-teal-950 bg-teal-50/50'
                            }`}
                          >
                            {na != null ? na : '—'}
                          </td>
                          <td className="py-2.5 px-3 text-xs leading-relaxed">
                            {analysis.items.length > 0 ? (
                              <div className="space-y-1.5">
                                {analysis.kategoriUmum && (
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                      BADGE_STYLE[analysis.kategoriUmum]
                                    }`}
                                  >
                                    {analysis.kategoriUmum}
                                  </span>
                                )}
                                <p className="text-slate-700 leading-relaxed">
                                  {analysis.ringkasan}
                                </p>
                              </div>
                            ) : (
                              <span className="text-slate-300">— belum ada nilai —</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  : null}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
          <AlertCircle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
          <span>
            Batas ketuntasan standar adalah <strong>70</strong>. Kategori otomatis: <strong>≥85 Sangat Baik</strong>, <strong>75–84 Baik</strong>, <strong>70–74 Cukup</strong>, <strong>&lt;70 Perlu Bimbingan</strong>.
          </span>
        </div>
      </div>

      {/* Attractive Automated Capaian Kompetensi Summary Panel */}
      {siswaList.length > 0 && (
        <div className="bg-white rounded-xl border border-teal-200/80 p-5 shadow-sm space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-teal-100 text-teal-800">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
                  Rekapan Analisa Capaian Kompetensi (TP Mapel &times; Nilai Asessmen)
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Rangkuman otomatis setiap Tujuan Pembelajaran (TP) yang dipadukan dengan perolehan nilai asessmen untuk{' '}
                <strong>
                  {amode === 'siswa'
                    ? currentSiswa?.nama || 'Peserta Didik'
                    : `${currentMapel?.kode} — ${currentMapel?.nama}`}
                </strong>
                .
              </p>
            </div>

            {/* Summary KPI Pills */}
            <div className="flex flex-wrap gap-2 text-xs">
              <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>Sangat Baik: {totalUnggul} TP</span>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 font-bold flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Baik: {totalCakap} TP</span>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-bold">
                <span>Cukup: {totalCukup} TP</span>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Perlu Bimbingan: {totalBimbingan} TP</span>
              </div>
            </div>
          </div>

          {filledRecaps.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-slate-50 border border-dashed border-slate-300 text-slate-500 text-sm">
              Masukkan minimal satu nilai TP pada tabel di atas untuk menampilkan rekap ringkas Capaian Kompetensi secara otomatis.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Ultra-Concise Recap Table: Hal-Hal Penting Capaian Kompetensi */}
              <div className="rounded-xl border border-teal-200 overflow-hidden bg-white">
                <div className="px-4 py-2.5 bg-teal-50 border-b border-teal-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ListChecks className="w-4 h-4 text-teal-800" />
                    <span className="text-xs sm:text-sm font-extrabold text-[#0b3d3f]">
                      Rekap Ringkas Hal-Hal Penting Capaian Kompetensi (Semua TP &amp; Asessmen)
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-teal-800">
                    {filledRecaps.length} data teranalisa
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3 min-w-[150px]">
                          {amode === 'siswa' ? 'Mata Pelajaran' : 'Peserta Didik'}
                        </th>
                        <th className="py-2.5 px-2 text-center w-24">NA &amp; Predikat</th>
                        <th className="py-2.5 px-3 min-w-[270px]">
                          Hal-Hal Penting (Intisari Semua TP)
                        </th>
                        <th className="py-2.5 px-3 min-w-[280px]">
                          Teks Ringkas Capaian Kompetensi (Siap Rapor &bull; Tanpa Angka)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filledRecaps.map((entry) => {
                        const { analysis } = entry;
                        const { halPenting } = analysis;
                        const isCopied = copiedKey === entry.key;

                        return (
                          <tr key={`sum-${entry.key}`} className="hover:bg-teal-50/20 align-top">
                            <td className="py-2.5 px-3">
                              <span className="text-[10px] font-mono text-slate-400 block">
                                {entry.kode}
                              </span>
                              <span className="font-bold text-[#0b3d3f]">{entry.title}</span>
                            </td>
                            <td className="py-2.5 px-2 text-center">
                              <div
                                className={`text-sm font-extrabold ${
                                  analysis.na != null && analysis.na < 70
                                    ? 'text-rose-600'
                                    : 'text-[#0b3d3f]'
                                }`}
                              >
                                {analysis.na ?? '—'}
                              </div>
                              {analysis.kategoriUmum && (
                                <span
                                  className={`inline-block mt-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold border ${
                                    BADGE_STYLE[analysis.kategoriUmum]
                                  }`}
                                >
                                  {analysis.kategoriUmum}
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 space-y-1.5">
                              {halPenting.keunggulan && (
                                <div className="flex items-start gap-1.5">
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold flex-shrink-0">
                                    Unggul ({halPenting.keunggulan.kodes})
                                  </span>
                                  <span className="text-slate-700 leading-snug">
                                    {halPenting.keunggulan.ringkas}
                                  </span>
                                </div>
                              )}
                              {halPenting.penguasaanLain && (
                                <div className="flex items-start gap-1.5">
                                  <span className="px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 border border-teal-200 text-[10px] font-bold flex-shrink-0">
                                    Dikuasai ({halPenting.penguasaanLain.kodes})
                                  </span>
                                  <span className="text-slate-700 leading-snug">
                                    {halPenting.penguasaanLain.ringkas}
                                  </span>
                                </div>
                              )}
                              {halPenting.perluPenguatan && (
                                <div className="flex items-start gap-1.5">
                                  <span
                                    className={`px-1.5 py-0.5 rounded border text-[10px] font-bold flex-shrink-0 ${
                                      halPenting.perluPenguatan.status === 'bimbingan'
                                        ? 'bg-rose-100 text-rose-800 border-rose-200'
                                        : 'bg-amber-100 text-amber-800 border-amber-200'
                                    }`}
                                  >
                                    {halPenting.perluPenguatan.status === 'bimbingan'
                                      ? 'Bimbingan'
                                      : halPenting.perluPenguatan.status === 'penguatan'
                                      ? 'Penguatan'
                                      : 'Optimalkan'}{' '}
                                    ({halPenting.perluPenguatan.kodes})
                                  </span>
                                  <span className="text-slate-700 leading-snug">
                                    {halPenting.perluPenguatan.ringkas}
                                  </span>
                                </div>
                              )}
                              {halPenting.belumDinilai && (
                                <div className="flex items-start gap-1.5">
                                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300 text-[10px] font-bold flex-shrink-0">
                                    Belum Dinilai ({halPenting.belumDinilai.kodes})
                                  </span>
                                  <span className="text-slate-600 leading-snug">
                                    {halPenting.belumDinilai.ringkas}
                                  </span>
                                </div>
                              )}
                              <div className="text-[11px] font-semibold text-slate-600 pt-0.5">
                                &bull; {halPenting.catatanSingkat}
                              </div>
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="rounded-lg bg-teal-50/70 border border-teal-200/80 p-2 space-y-1.5">
                                <p className="text-slate-800 leading-relaxed">
                                  {analysis.ringkasan}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(entry.key, analysis.ringkasan)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-teal-300 text-[10px] font-semibold text-teal-800 hover:bg-teal-100 transition cursor-pointer"
                                >
                                  {isCopied ? (
                                    <>
                                      <Check className="w-3 h-3 text-emerald-600" />
                                      <span>Tersalin</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" />
                                      <span>Salin Deskripsi</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Toggle Button for Detailed Per-TP Breakdown */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowDetailPerTP((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 transition cursor-pointer"
                >
                  {showDetailPerTP ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      <span>Sembunyikan Detail Nilai &amp; Pembeda Tiap TP</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      <span>
                        Lihat Detail Nilai &amp; Keterangan Pembeda Tiap TP ({filledRecaps.length})
                      </span>
                    </>
                  )}
                </button>
              </div>

              {/* Optional Detailed Per-TP Cards */}
              {showDetailPerTP && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filledRecaps.map((entry) => {
                    const { analysis } = entry;
                    const isCopied = copiedKey === entry.key;

                    return (
                      <div
                        key={entry.key}
                        className="rounded-xl border border-slate-200 bg-gradient-to-br from-white to-slate-50/80 p-4 shadow-2xs flex flex-col justify-between gap-4 hover:border-teal-300 transition"
                      >
                        <div className="space-y-3">
                          {/* Card Header */}
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700 mb-1">
                                {entry.kode}
                              </span>
                              <h4 className="font-bold text-sm sm:text-base text-[#0b3d3f] leading-snug">
                                {entry.title}
                              </h4>
                              <p className="text-[11px] text-slate-500">{entry.subtitle}</p>
                            </div>

                            <div className="text-right flex-shrink-0">
                              <div
                                className={`text-xl font-extrabold leading-none ${
                                  analysis.na != null && analysis.na < 70
                                    ? 'text-rose-600'
                                    : 'text-[#0b3d3f]'
                                }`}
                              >
                                {analysis.na ?? '—'}
                              </div>
                              <span className="text-[10px] text-slate-400 uppercase font-semibold block mt-0.5">
                                Nilai Akhir
                              </span>
                              {analysis.kategoriUmum && (
                                <span
                                  className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                    BADGE_STYLE[analysis.kategoriUmum]
                                  }`}
                                >
                                  {analysis.kategoriUmum}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Per-TP Analysis & Comparison */}
                          <div className="space-y-2 pt-2 border-t border-slate-200/80">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                              Perbandingan Nilai &amp; Keterangan Pembeda Tiap TP:
                            </div>
                            {analysis.items.map((it) => {
                              const pembedaStyle =
                                it.keteranganPembeda.includes('Tertinggi')
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : it.keteranganPembeda.includes('Belum Tuntas')
                                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                                  : it.keteranganPembeda.includes('Terendah') ||
                                    it.keteranganPembeda.includes('Di Bawah')
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-sky-50 text-sky-800 border-sky-200';
                              const diffStr =
                                it.selisihRata > 0
                                  ? `+${it.selisihRata} dari rata-rata`
                                  : it.selisihRata < 0
                                  ? `${it.selisihRata} dari rata-rata`
                                  : 'setara rata-rata';

                              return (
                                <div
                                  key={it.index}
                                  className="bg-white rounded-lg border border-slate-200/80 p-2.5 space-y-1.5"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="text-xs text-slate-700 leading-snug flex-1">
                                      <span className="font-extrabold text-teal-800 mr-1.5">
                                        {it.kodeTP}
                                      </span>
                                      <span>{it.deskripsiTP}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 flex-shrink-0">
                                      <span
                                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                                          BADGE_STYLE[it.kategori]
                                        }`}
                                      >
                                        {it.kategori}
                                      </span>
                                      <span className="font-mono font-extrabold text-xs text-slate-900 w-7 text-right">
                                        {it.nilai}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full rounded-full ${BAR_STYLE[it.kategori]}`}
                                      style={{ width: `${Math.min(100, Math.max(0, it.nilai))}%` }}
                                    />
                                  </div>
                                  <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
                                    <span
                                      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${pembedaStyle}`}
                                    >
                                      Pembeda: {it.keteranganPembeda}
                                    </span>
                                    {analysis.items.length > 1 && (
                                      <span className="text-[10px] text-slate-500 font-medium">
                                        Urutan #{it.peringkat} &bull; {diffStr}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Ringkasan Perbandingan */}
                          <div className="rounded-lg bg-amber-50/70 border border-amber-200/80 p-2.5 space-y-1">
                            <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-900">
                              Ringkasan Perbandingan Antar-TP:
                            </div>
                            <p className="text-xs text-amber-950 leading-relaxed">
                              {analysis.kesimpulan}
                            </p>
                          </div>
                        </div>

                        {/* Synthesized Official Narrative Box (No Numbers) */}
                        <div className="rounded-lg bg-teal-50/80 border border-teal-200 p-3 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-900">
                              Rangkuman Capaian Kompetensi (Untuk Rapor &bull; Tanpa Angka)
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(entry.key, analysis.ringkasan)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-teal-300 text-[11px] font-semibold text-teal-800 hover:bg-teal-100 transition cursor-pointer"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-600" />
                                  <span>Tersalin</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Salin</span>
                                </>
                              )}
                            </button>
                          </div>
                          <p className="text-xs text-slate-800 leading-relaxed">
                            {analysis.ringkasan}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
