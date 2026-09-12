import React, { useState } from 'react';
import { Siswa } from '../types';
import { Users, UserPlus, FileDown, Trash2, CheckCircle, AlertCircle } from 'lucide-react';

interface SiswaTabProps {
  siswaList: Siswa[];
  defaultKelas: string;
  onAddSiswa: () => void;
  onUpdateSiswa: (index: number, field: keyof Siswa, value: string) => void;
  onDeleteSiswa: (index: number) => void;
  onDeleteAllSiswa: () => void;
  onImportCSV: (csvText: string) => void;
}

export const SiswaTab: React.FC<SiswaTabProps> = ({
  siswaList,
  defaultKelas,
  onAddSiswa,
  onUpdateSiswa,
  onDeleteSiswa,
  onDeleteAllSiswa,
  onImportCSV,
}) => {
  const [showCsvBox, setShowCsvBox] = useState(false);
  const [csvText, setCsvText] = useState('');

  const handleProcessCSV = () => {
    if (!csvText.trim()) return;
    onImportCSV(csvText);
    setCsvText('');
    setShowCsvBox(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-teal-700" />
              <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
                Data Peserta Didik ({siswaList.length} Siswa)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Kelola data identitas peserta didik. NIS dijadikan pengenal unik untuk semua nilai dan rekaman.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <button
              onClick={onAddSiswa}
              id="btn-add-siswa"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition cursor-pointer shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              <span>➕ Tambah Siswa</span>
            </button>

            <button
              onClick={() => setShowCsvBox(!showCsvBox)}
              id="btn-toggle-csv"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300 transition cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>{showCsvBox ? 'Tutup Tempel CSV' : '📥 Tempel CSV / Daftar Massal'}</span>
            </button>

            {siswaList.length > 0 && (
              <button
                onClick={onDeleteAllSiswa}
                id="btn-del-all-siswa"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Hapus Semua</span>
              </button>
            )}
          </div>
        </div>

        {/* CSV Import Box */}
        {showCsvBox && (
          <div className="mb-5 p-4 rounded-xl bg-teal-50/60 border border-teal-200 space-y-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-teal-800 mt-0.5 flex-shrink-0" />
              <div className="text-xs sm:text-sm text-teal-950">
                <p className="font-semibold">Format per baris (pemisah titik-koma atau tab):</p>
                <code className="text-xs bg-white px-2 py-0.5 rounded border border-teal-300 inline-block my-1 font-mono">
                  NIS;NISN;Nama Lengkap;L/P;Tempat Lahir;Tanggal Lahir;Kelas
                </code>
                <p className="text-xs text-teal-800 mt-0.5">
                  Contoh: <code>2025004;0123456044;Yosua Numberi;L;Sentani;14-05-2011;VII A</code>
                </p>
              </div>
            </div>

            <textarea
              rows={4}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="Tempel baris data siswa di sini..."
              className="w-full p-2.5 text-xs sm:text-sm font-mono border border-teal-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCsvBox(false)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleProcessCSV}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition shadow-sm"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Proses Baris Ini</span>
              </button>
            </div>
          </div>
        )}

        {/* Students Table */}
        {siswaList.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-slate-50 border border-dashed border-slate-300 text-slate-500">
            <Users className="w-12 h-12 mx-auto text-slate-400 mb-2" />
            <p className="font-semibold text-slate-700">Belum ada data siswa.</p>
            <p className="text-xs mt-1">
              Klik <strong>Tambah Siswa</strong> untuk memasukkan data secara manual, gunakan <strong>Tempel CSV</strong>, atau muat data contoh dari tab Beranda.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-xs sm:text-sm text-left border-collapse">
              <thead className="bg-teal-800 text-white uppercase text-[11px] tracking-wider font-semibold">
                <tr>
                  <th className="py-2.5 px-3 text-center w-10">No</th>
                  <th className="py-2.5 px-3 w-28">NIS</th>
                  <th className="py-2.5 px-3 w-28">NISN</th>
                  <th className="py-2.5 px-3 min-w-[180px]">Nama Peserta Didik</th>
                  <th className="py-2.5 px-3 w-20 text-center">L/P</th>
                  <th className="py-2.5 px-3 min-w-[120px]">Tempat Lahir</th>
                  <th className="py-2.5 px-3 min-w-[120px]">Tgl Lahir</th>
                  <th className="py-2.5 px-3 w-24">Kelas</th>
                  <th className="py-2.5 px-2 text-center w-12">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {siswaList.map((siswa, idx) => (
                  <tr key={idx} className="hover:bg-teal-50/30 transition">
                    <td className="py-2 px-3 text-center text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-1.5 px-2">
                      <input
                        type="text"
                        value={siswa.nis}
                        onChange={(e) => onUpdateSiswa(idx, 'nis', e.target.value)}
                        placeholder="NIS"
                        className="w-full px-2 py-1 text-xs border border-transparent hover:border-slate-300 focus:border-teal-500 focus:bg-white rounded font-mono"
                      />
                    </td>
                    <td className="py-1.5 px-2">
                      <input
                        type="text"
                        value={siswa.nisn}
                        onChange={(e) => onUpdateSiswa(idx, 'nisn', e.target.value)}
                        placeholder="NISN"
                        className="w-full px-2 py-1 text-xs border border-transparent hover:border-slate-300 focus:border-teal-500 focus:bg-white rounded font-mono"
                      />
                    </td>
                    <td className="py-1.5 px-2">
                      <input
                        type="text"
                        value={siswa.nama}
                        onChange={(e) => onUpdateSiswa(idx, 'nama', e.target.value)}
                        placeholder="Nama lengkap siswa"
                        className="w-full px-2 py-1 text-xs font-semibold text-slate-800 border border-transparent hover:border-slate-300 focus:border-teal-500 focus:bg-white rounded"
                      />
                    </td>
                    <td className="py-1.5 px-2 text-center">
                      <select
                        value={siswa.jk}
                        onChange={(e) => onUpdateSiswa(idx, 'jk', e.target.value)}
                        className="w-full text-center px-1.5 py-1 text-xs border border-transparent hover:border-slate-300 focus:border-teal-500 focus:bg-white rounded"
                      >
                        <option value="L">L</option>
                        <option value="P">P</option>
                      </select>
                    </td>
                    <td className="py-1.5 px-2">
                      <input
                        type="text"
                        value={siswa.tl}
                        onChange={(e) => onUpdateSiswa(idx, 'tl', e.target.value)}
                        placeholder="Tempat lahir"
                        className="w-full px-2 py-1 text-xs border border-transparent hover:border-slate-300 focus:border-teal-500 focus:bg-white rounded"
                      />
                    </td>
                    <td className="py-1.5 px-2">
                      <input
                        type="text"
                        value={siswa.tgl}
                        onChange={(e) => onUpdateSiswa(idx, 'tgl', e.target.value)}
                        placeholder="DD-MM-YYYY"
                        className="w-full px-2 py-1 text-xs border border-transparent hover:border-slate-300 focus:border-teal-500 focus:bg-white rounded"
                      />
                    </td>
                    <td className="py-1.5 px-2">
                      <input
                        type="text"
                        value={siswa.kelas || defaultKelas}
                        onChange={(e) => onUpdateSiswa(idx, 'kelas', e.target.value)}
                        placeholder="Kelas"
                        className="w-full px-2 py-1 text-xs border border-transparent hover:border-slate-300 focus:border-teal-500 focus:bg-white rounded"
                      />
                    </td>
                    <td className="py-1.5 px-2 text-center">
                      <button
                        onClick={() => onDeleteSiswa(idx)}
                        title="Hapus siswa"
                        className="p-1 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 mx-auto" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
