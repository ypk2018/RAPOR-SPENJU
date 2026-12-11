import React from 'react';
import { Siswa, HadirItem, Mapel } from '../types';
import { getCatatanAuto } from '../constants';
import { CalendarCheck, Bot, UserCheck, Award } from 'lucide-react';

interface HadirTabProps {
  selectedNis: string;
  siswaList: Siswa[];
  mapelList: Mapel[];
  hadirState: Record<string, HadirItem>;
  nilaiState: Record<string, Record<string, string[]>>;
  p5State: Record<string, any>;
  fieldTripState: Record<string, any>;
  kokurikulerState: Record<string, any>;
  semester: string;
  onSelectSiswa: (nis: string) => void;
  onUpdateHadir: (nis: string, field: keyof HadirItem, value: any) => void;
}

export const HadirTab: React.FC<HadirTabProps> = ({
  selectedNis,
  siswaList,
  mapelList,
  hadirState,
  nilaiState,
  p5State,
  fieldTripState,
  kokurikulerState,
  semester,
  onSelectSiswa,
  onUpdateHadir,
}) => {
  const currentSiswa = siswaList.find((s) => s.nis === selectedNis) || siswaList[0];
  const isGenap = semester === 'Genap';

  const getHadir = (nis: string): HadirItem => {
    const d = hadirState[nis] || {};
    return {
      s: d.s ?? '',
      i: d.i ?? '',
      a: d.a ?? '',
      cat: d.cat ?? '',
      auto: d.auto !== undefined ? d.auto : !(d.cat && String(d.cat).trim()),
      kep: d.kep ?? '',
    };
  };

  const item = currentSiswa ? getHadir(currentSiswa.nis) : null;
  const autoNote = currentSiswa
    ? getCatatanAuto(
        currentSiswa.nis,
        mapelList,
        nilaiState,
        hadirState,
        p5State,
        isGenap,
        fieldTripState,
        kokurikulerState
      )
    : '';

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <CalendarCheck className="w-5 h-5 text-teal-700" />
          <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
            Rekap Kehadiran &amp; Catatan Wali Kelas
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mb-4">
          Kelola rekap absensi sakit, izin, alpa, serta catatan pembinaan dari wali kelas untuk rapor.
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
          <div className="space-y-5">
            {/* Absensi */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                  Sakit (hari)
                </label>
                <input
                  type="number"
                  min="0"
                  value={item.s}
                  onChange={(e) => onUpdateHadir(currentSiswa.nis, 's', e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                  Izin (hari)
                </label>
                <input
                  type="number"
                  min="0"
                  value={item.i}
                  onChange={(e) => onUpdateHadir(currentSiswa.nis, 'i', e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                  Tanpa Keterangan / Alpa (hari)
                </label>
                <input
                  type="number"
                  min="0"
                  value={item.a}
                  onChange={(e) => onUpdateHadir(currentSiswa.nis, 'a', e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            {/* Keputusan Semester Genap */}
            {isGenap && (
              <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200">
                <div className="flex items-center gap-2 mb-1 text-amber-900 font-bold text-sm">
                  <Award className="w-4 h-4 text-amber-700" />
                  <span>Keputusan Akhir Tahun (Khusus Semester Genap)</span>
                </div>
                <p className="text-xs text-amber-800 mb-2">
                  Pilihan status kenaikan kelas atau kelulusan yang akan tercetak di bagian keputusan rapor.
                </p>
                <div className="max-w-md">
                  <select
                    value={item.kep}
                    onChange={(e) => onUpdateHadir(currentSiswa.nis, 'kep', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-semibold border border-amber-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="">— Belum ditetapkan —</option>
                    <option value="Naik Kelas">Naik Kelas</option>
                    <option value="Tinggal Kelas">Tinggal Kelas</option>
                    <option value="Lulus">Lulus</option>
                    <option value="Tidak Lulus">Tidak Lulus</option>
                  </select>
                </div>
              </div>
            )}

            {/* Catatan Wali Kelas */}
            <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 space-y-3">
              <label className="flex items-center gap-2.5 font-bold text-[#0b3d3f] text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={item.auto}
                  onChange={(e) => onUpdateHadir(currentSiswa.nis, 'auto', e.target.checked)}
                  className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                />
                <span className="flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-teal-700" />
                  Gunakan Catatan Otomatis Wali Kelas
                </span>
              </label>

              {item.auto ? (
                <div className="space-y-2">
                  <div className="p-3 bg-white rounded-lg border border-dashed border-teal-300 text-xs sm:text-sm text-slate-800 leading-relaxed italic">
                    {autoNote || 'Catatan otomatis tersusun setelah nilai, absensi, atau kokurikuler terisi...'}
                  </div>
                  <p className="text-[11px] text-teal-800">
                    Sistem merangkum capaian nilai rata-rata, rekap absensi, dan capaian Kokurikuler (P5 &amp; Field Trip)
                    {isGenap ? ' serta keputusan kenaikan kelas/kelulusan' : ''} secara otomatis.
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 block">
                    Tulis Catatan Wali Kelas Manual:
                  </label>
                  <textarea
                    rows={3}
                    value={item.cat}
                    onChange={(e) => onUpdateHadir(currentSiswa.nis, 'cat', e.target.value)}
                    placeholder="Tuliskan catatan pembinaan, motivasi, dan evaluasi hasil belajar siswa..."
                    className="w-full p-2.5 text-xs sm:text-sm bg-white border border-teal-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-6 text-center text-slate-400 bg-slate-50 rounded-xl">
            Pilih siswa terlebih dahulu untuk mengisi kehadiran.
          </div>
        )}
      </div>
    </div>
  );
};
