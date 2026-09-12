import React from 'react';
import { Siswa, P5Item } from '../types';
import { Compass } from 'lucide-react';

interface P5TabProps {
  selectedNis: string;
  siswaList: Siswa[];
  p5State: Record<string, P5Item>;
  onSelectSiswa: (nis: string) => void;
  onUpdateP5: (nis: string, field: keyof P5Item, value: string) => void;
}

export const P5Tab: React.FC<P5TabProps> = ({
  selectedNis,
  siswaList,
  p5State,
  onSelectSiswa,
  onUpdateP5,
}) => {
  const currentSiswa = siswaList.find((s) => s.nis === selectedNis) || siswaList[0];

  const getP5 = (nis: string): P5Item => {
    return p5State[nis] || { projek: '', desk: '', pred: '' };
  };

  const item = currentSiswa ? getP5(currentSiswa.nis) : null;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Compass className="w-5 h-5 text-teal-700" />
          <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
            Kokurikuler — Projek Penguatan Profil Pelajar Pancasila (P5)
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mb-4">
          Kelola judul projek kokurikuler, deskripsi perkembangan karakter dimensi profil pelajar Pancasila, dan predikat capaiannya.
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

        {currentSiswa && item ? (
          <div className="space-y-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                Judul / Tema Projek Kokurikuler (P5)
              </label>
              <input
                type="text"
                value={item.projek}
                onChange={(e) => onUpdateP5(currentSiswa.nis, 'projek', e.target.value)}
                placeholder="Contoh: Kewirausahaan – Pemanfaatan Sagu Papua, Gaya Hidup Berkelanjutan..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                Deskripsi Capaian Projek
              </label>
              <textarea
                rows={3}
                value={item.desk}
                onChange={(e) => onUpdateP5(currentSiswa.nis, 'desk', e.target.value)}
                placeholder="Deskripsikan perkembangan dimensi mandiri, gotong royong, kreativitas, atau bernalar kritis..."
                className="w-full p-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="max-w-xs">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                Predikat Capaian
              </label>
              <select
                value={item.pred}
                onChange={(e) => onUpdateP5(currentSiswa.nis, 'pred', e.target.value)}
                className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="">— Belum ada predikat —</option>
                <option value="Kurang">Kurang</option>
                <option value="Cukup">Cukup</option>
                <option value="Baik">Baik</option>
                <option value="Sangat Baik">Sangat Baik</option>
              </select>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center text-slate-400 bg-slate-50 rounded-xl">
            Pilih siswa terlebih dahulu untuk mengisi data projek P5.
          </div>
        )}
      </div>
    </div>
  );
};
