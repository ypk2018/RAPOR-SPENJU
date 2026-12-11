import React from 'react';
import { Siswa, P5Item, FieldTripItem } from '../types';
import { Compass, MapPin } from 'lucide-react';

interface P5TabProps {
  selectedNis: string;
  siswaList: Siswa[];
  p5State: Record<string, P5Item>;
  fieldTripState: Record<string, FieldTripItem>;
  onSelectSiswa: (nis: string) => void;
  onUpdateP5: (nis: string, field: keyof P5Item, value: string) => void;
  onUpdateFieldTrip: (nis: string, field: keyof FieldTripItem, value: string) => void;
}

export const P5Tab: React.FC<P5TabProps> = ({
  selectedNis,
  siswaList,
  p5State,
  fieldTripState,
  onSelectSiswa,
  onUpdateP5,
  onUpdateFieldTrip,
}) => {
  const currentSiswa = siswaList.find((s) => s.nis === selectedNis) || siswaList[0];

  const getP5 = (nis: string): P5Item => {
    return p5State[nis] || { projek: '', desk: '', pred: '' };
  };

  const getFieldTrip = (nis: string): FieldTripItem => {
    return fieldTripState[nis] || { kegiatan: '', lokasi: '', desk: '', pred: '' };
  };

  const p5Item = currentSiswa ? getP5(currentSiswa.nis) : null;
  const ftItem = currentSiswa ? getFieldTrip(currentSiswa.nis) : null;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Compass className="w-5 h-5 text-teal-700" />
          <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
            Kokurikuler — 1. P5 &amp; 2. Field Trip
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mb-4">
          Kelola dua jenis kegiatan kokurikuler yang akan tampil pada rapor: <strong>1. P5</strong> (Projek Penguatan Profil Pelajar Pancasila) dan <strong>2. Field Trip</strong>.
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

        {currentSiswa && p5Item && ftItem ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* 1. P5 */}
            <div className="space-y-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                <Compass className="w-4 h-4 text-teal-700" />
                <h3 className="text-sm font-bold text-[#0b3d3f]">
                  1. Projek Penguatan Profil Pelajar Pancasila (P5)
                </h3>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                  Judul / Tema Projek (P5)
                </label>
                <input
                  type="text"
                  value={p5Item.projek}
                  onChange={(e) => onUpdateP5(currentSiswa.nis, 'projek', e.target.value)}
                  placeholder="Contoh: Kewirausahaan – Pemanfaatan Sagu Papua..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                  Deskripsi Capaian P5
                </label>
                <textarea
                  rows={3}
                  value={p5Item.desk}
                  onChange={(e) => onUpdateP5(currentSiswa.nis, 'desk', e.target.value)}
                  placeholder="Deskripsikan perkembangan dimensi mandiri, gotong royong, kreativitas, atau bernalar kritis..."
                  className="w-full p-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                  Predikat P5
                </label>
                <select
                  value={p5Item.pred}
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

            {/* 2. Field Trip */}
            <div className="space-y-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                <MapPin className="w-4 h-4 text-amber-700" />
                <h3 className="text-sm font-bold text-[#0b3d3f]">
                  2. Field Trip (Pembelajaran Lapangan)
                </h3>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                  Tema / Kegiatan Field Trip
                </label>
                <input
                  type="text"
                  value={ftItem.kegiatan}
                  onChange={(e) => onUpdateFieldTrip(currentSiswa.nis, 'kegiatan', e.target.value)}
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
                  value={ftItem.lokasi}
                  onChange={(e) => onUpdateFieldTrip(currentSiswa.nis, 'lokasi', e.target.value)}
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
                  value={ftItem.desk}
                  onChange={(e) => onUpdateFieldTrip(currentSiswa.nis, 'desk', e.target.value)}
                  placeholder="Deskripsikan keaktifan observasi lapangan, sikap tanggung jawab, dan penyusunan laporan..."
                  className="w-full p-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                  Predikat Field Trip
                </label>
                <select
                  value={ftItem.pred}
                  onChange={(e) => onUpdateFieldTrip(currentSiswa.nis, 'pred', e.target.value)}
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
          </div>
        ) : (
          <div className="p-6 text-center text-slate-400 bg-slate-50 rounded-xl">
            Pilih siswa terlebih dahulu untuk mengisi data kegiatan kokurikuler.
          </div>
        )}
      </div>
    </div>
  );
};
