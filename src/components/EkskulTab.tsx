import React from 'react';
import { Siswa, EkskulItem } from '../types';
import { Award } from 'lucide-react';

interface EkskulTabProps {
  selectedNis: string;
  siswaList: Siswa[];
  ekskulState: Record<string, EkskulItem[]>;
  onSelectSiswa: (nis: string) => void;
  onUpdateEkskul: (nis: string, index: number, field: keyof EkskulItem, value: string) => void;
}

export const EkskulTab: React.FC<EkskulTabProps> = ({
  selectedNis,
  siswaList,
  ekskulState,
  onSelectSiswa,
  onUpdateEkskul,
}) => {
  const currentSiswa = siswaList.find((s) => s.nis === selectedNis) || siswaList[0];

  const getEkskulList = (nis: string): EkskulItem[] => {
    const list = ekskulState[nis] || [];
    const res = [...list];
    while (res.length < 3) {
      res.push({ nama: '', nilai: '' });
    }
    return res;
  };

  const currentList = currentSiswa ? getEkskulList(currentSiswa.nis) : [];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Award className="w-5 h-5 text-teal-700" />
          <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
            Ekstrakurikuler Peserta Didik
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mb-4">
          Catat kegiatan ekstrakurikuler yang diikuti oleh peserta didik beserta predikat capaiannya.
        </p>

        {/* Student Selector */}
        <div className="max-w-md mb-5">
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

        {/* Ekskul Items */}
        {currentSiswa ? (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-xs sm:text-sm text-left border-collapse">
              <thead className="bg-teal-800 text-white uppercase text-[11px] font-semibold tracking-wider">
                <tr>
                  <th className="py-2.5 px-3 text-center w-12">No</th>
                  <th className="py-2.5 px-3">Nama Kegiatan Ekstrakurikuler</th>
                  <th className="py-2.5 px-3 w-48">Predikat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {currentList.map((item, idx) => (
                  <tr key={idx} className="hover:bg-teal-50/20 transition">
                    <td className="py-2 px-3 text-center text-slate-500 font-semibold">
                      {idx + 1}
                    </td>
                    <td className="py-1.5 px-2">
                      <input
                        type="text"
                        value={item.nama}
                        onChange={(e) =>
                          onUpdateEkskul(currentSiswa.nis, idx, 'nama', e.target.value)
                        }
                        placeholder="Contoh: Pramuka, Paskibra, PMR, Futsal, Tari Tradisional..."
                        className="w-full px-3 py-1.5 text-xs sm:text-sm border border-slate-200 rounded-md focus:border-teal-500 focus:bg-white"
                      />
                    </td>
                    <td className="py-1.5 px-2">
                      <select
                        value={item.nilai}
                        onChange={(e) =>
                          onUpdateEkskul(currentSiswa.nis, idx, 'nilai', e.target.value)
                        }
                        className="w-full px-3 py-1.5 text-xs sm:text-sm border border-slate-200 rounded-md focus:border-teal-500 focus:bg-white font-medium"
                      >
                        <option value="">— Belum ada predikat —</option>
                        <option value="Sangat Baik">Sangat Baik</option>
                        <option value="Baik">Baik</option>
                        <option value="Cukup">Cukup</option>
                        <option value="Kurang">Kurang</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 text-center text-slate-400 bg-slate-50 rounded-xl">
            Pilih siswa terlebih dahulu untuk mengisi ekstrakurikuler.
          </div>
        )}
      </div>
    </div>
  );
};
