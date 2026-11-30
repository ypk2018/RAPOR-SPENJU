import React from 'react';
import { Mapel } from '../types';
import { getMapelInisial } from '../constants';
import { BookOpen, Plus, Trash2, CheckCircle2 } from 'lucide-react';

interface MapelTPTabProps {
  mapelList: Mapel[];
  selectedKode: string;
  onSelectMapel: (kode: string) => void;
  onAddMapel: () => void;
  onDeleteMapel: (kode: string) => void;
  onUpdateMapelNama: (kode: string, nama: string) => void;
  onUpdateMapelInisial: (kode: string, inisial: string) => void;
  onUpdateTP: (kode: string, tpIndex: number, text: string) => void;
}

export const MapelTPTab: React.FC<MapelTPTabProps> = ({
  mapelList,
  selectedKode,
  onSelectMapel,
  onAddMapel,
  onDeleteMapel,
  onUpdateMapelNama,
  onUpdateMapelInisial,
  onUpdateTP,
}) => {
  const currentMapel = mapelList.find((m) => m.kode === selectedKode) || mapelList[0];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-teal-700" />
              <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
                Mata Pelajaran &amp; Tujuan Pembelajaran (TP)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Deskripsi TP menjadi dasar capaian otomatis di rapor (TP tertinggi &amp; terendah). Sesuaikan redaksi TP dengan modul ajar.
            </p>
          </div>

          <button
            onClick={onAddMapel}
            id="btn-add-mapel"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition cursor-pointer shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Mapel</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Mapel List (Left) */}
          <div className="md:col-span-4 lg:col-span-3 space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
            {mapelList.map((m) => {
              const isSelected = m.kode === (currentMapel?.kode || '');
              return (
                <button
                  key={m.kode}
                  onClick={() => onSelectMapel(m.kode)}
                  className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex flex-col ${
                    isSelected
                      ? 'bg-teal-700 text-white border-teal-800 shadow-sm'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-teal-50/50 hover:border-teal-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded tracking-wide font-mono ${
                        isSelected ? 'bg-amber-300 text-teal-950' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {getMapelInisial(m)}
                    </span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-300" />}
                  </div>
                  <span className="font-semibold text-xs sm:text-sm mt-1 line-clamp-2">
                    {m.nama}
                  </span>
                </button>
              );
            })}
          </div>

          {/* TP Editor (Right) */}
          <div className="md:col-span-8 lg:col-span-9 bg-slate-50/50 rounded-xl border border-slate-200 p-4 sm:p-5">
            {currentMapel ? (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-slate-200">
                  <div className="flex-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Nama Mata Pelajaran ({currentMapel.kode})
                    </label>
                    <input
                      type="text"
                      value={currentMapel.nama}
                      onChange={(e) => onUpdateMapelNama(currentMapel.kode, e.target.value)}
                      className="w-full px-3 py-2 text-sm sm:text-base font-bold text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                  <div className="w-full sm:w-36">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Inisial / Kode Leger
                    </label>
                    <input
                      type="text"
                      maxLength={8}
                      value={currentMapel.inisial ?? getMapelInisial(currentMapel)}
                      onChange={(e) => onUpdateMapelInisial(currentMapel.kode, e.target.value)}
                      placeholder={getMapelInisial({ ...currentMapel, inisial: '' })}
                      className="w-full px-3 py-2 text-sm sm:text-base font-mono font-bold uppercase text-teal-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                  {mapelList.length > 1 && (
                    <button
                      onClick={() => onDeleteMapel(currentMapel.kode)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition cursor-pointer self-start sm:self-end"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Hapus Mapel Ini</span>
                    </button>
                  )}
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    5 Tujuan Pembelajaran (TP) yang Diases pada Semester Ini:
                  </h3>
                  <div className="space-y-3">
                    {[0, 1, 2, 3, 4].map((tpIdx) => (
                      <div key={tpIdx} className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-[11px] font-extrabold px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                            TP {tpIdx + 1}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            (Digunakan dalam kalimat deskripsi capaian rapor)
                          </span>
                        </div>
                        <textarea
                          rows={2}
                          value={currentMapel.tp[tpIdx] || ''}
                          onChange={(e) => onUpdateTP(currentMapel.kode, tpIdx, e.target.value)}
                          placeholder={`Tuliskan capaian tujuan pembelajaran ${tpIdx + 1}, misal: memahami konsep...`}
                          className="w-full p-2 text-xs sm:text-sm text-slate-700 bg-slate-50/50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-slate-400">
                Pilih mata pelajaran di sebelah kiri untuk melihat dan menyunting TP.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
