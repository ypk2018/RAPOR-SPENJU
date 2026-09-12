import React from 'react';
import { Siswa, Mapel } from '../types';
import { hitungNA, hitungCapaian } from '../constants';
import { FileSpreadsheet, User, BookOpen, AlertCircle } from 'lucide-react';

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
  const currentSiswa = siswaList.find((s) => s.nis === selectedSiswaNis) || siswaList[0];
  const currentMapel = mapelList.find((m) => m.kode === selectedMapelKode) || mapelList[0];

  const getNilai = (nis: string, kode: string): string[] => {
    return nilaiState[nis]?.[kode] || ['', '', '', '', ''];
  };

  return (
    <div className="space-y-6">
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
              Skala nilai 0–100 per TP. Nilai Akhir dihitung dari rata-rata TP terisi; deskripsi capaian tersusun otomatis.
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
                  <th className="py-2.5 px-3 min-w-[280px]">Deskripsi Capaian (Otomatis)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {amode === 'siswa' && currentSiswa ? (
                  mapelList.map((m) => {
                    const arr = getNilai(currentSiswa.nis, m.kode);
                    const na = hitungNA(arr);
                    const cap = hitungCapaian(m.tp, arr);
                    const isLow = na != null && na < 70;

                    return (
                      <tr key={m.kode} className="hover:bg-teal-50/20 transition">
                        <td className="py-2 px-3 font-semibold text-slate-800">
                          <span className="text-[10px] font-mono text-slate-400 block">
                            {m.kode}
                          </span>
                          {m.nama}
                        </td>
                        {[0, 1, 2, 3, 4].map((j) => (
                          <td key={j} className="py-1 px-1 text-center">
                            <input
                              type="number"
                              min="0"
                              max="100"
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
                          className={`py-2 px-2 text-center font-extrabold text-sm ${
                            isLow ? 'text-rose-600 bg-rose-50/70' : 'text-teal-950 bg-teal-50/50'
                          }`}
                        >
                          {na != null ? na : '—'}
                        </td>
                        <td className="py-2 px-3 text-xs leading-relaxed text-slate-600 italic">
                          {cap || <span className="text-slate-300 not-italic">— belum ada nilai —</span>}
                        </td>
                      </tr>
                    );
                  })
                ) : amode === 'mapel' && currentMapel ? (
                  siswaList.map((s) => {
                    const arr = getNilai(s.nis, currentMapel.kode);
                    const na = hitungNA(arr);
                    const cap = hitungCapaian(currentMapel.tp, arr);
                    const isLow = na != null && na < 70;

                    return (
                      <tr key={s.nis} className="hover:bg-teal-50/20 transition">
                        <td className="py-2 px-3 font-semibold text-slate-800">
                          <span className="text-[10px] font-mono text-slate-400 block">
                            NIS: {s.nis}
                          </span>
                          {s.nama}
                        </td>
                        {[0, 1, 2, 3, 4].map((j) => (
                          <td key={j} className="py-1 px-1 text-center">
                            <input
                              type="number"
                              min="0"
                              max="100"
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
                          className={`py-2 px-2 text-center font-extrabold text-sm ${
                            isLow ? 'text-rose-600 bg-rose-50/70' : 'text-teal-950 bg-teal-50/50'
                          }`}
                        >
                          {na != null ? na : '—'}
                        </td>
                        <td className="py-2 px-3 text-xs leading-relaxed text-slate-600 italic">
                          {cap || <span className="text-slate-300 not-italic">— belum ada nilai —</span>}
                        </td>
                      </tr>
                    );
                  })
                ) : null}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
          <AlertCircle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
          <span>
            Batas ketuntasan standar adalah <strong>70</strong>. Nilai di bawah 70 ditandai warna merah.
          </span>
        </div>
      </div>
    </div>
  );
};
