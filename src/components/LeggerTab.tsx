import React from 'react';
import { Siswa, Mapel, HadirItem, LeggerRow } from '../types';
import { hitungNA, getMapelInisial } from '../constants';
import { TableProperties, RefreshCw, Printer } from 'lucide-react';

interface LeggerTabProps {
  siswaList: Siswa[];
  mapelList: Mapel[];
  nilaiState: Record<string, Record<string, string[]>>;
  hadirState: Record<string, HadirItem>;
  onPrintLegger: () => void;
}

export const LeggerTab: React.FC<LeggerTabProps> = ({
  siswaList,
  mapelList,
  nilaiState,
  hadirState,
  onPrintLegger,
}) => {
  // Calculate legger rows
  const rows: LeggerRow[] = siswaList.map((s) => {
    const nas = mapelList.map((m) => hitungNA(nilaiState[s.nis]?.[m.kode]));
    const validScores = nas.filter((x): x is number => x != null);
    const jum = validScores.reduce((acc, curr) => acc + curr, 0);
    const rata = validScores.length ? jum / validScores.length : null;
    const hd = hadirState[s.nis] || { s: '', i: '', a: '', cat: '', auto: true, kep: '' };

    return {
      s,
      nas,
      jum,
      rata,
      rank: '',
      hd,
    };
  });

  // Sort and assign rank
  const sortedRatas = rows
    .filter((r) => r.rata != null)
    .map((r) => r.rata as number)
    .sort((a, b) => b - a);

  rows.forEach((r) => {
    r.rank = r.rata != null ? sortedRatas.indexOf(r.rata) + 1 : '—';
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <TableProperties className="w-5 h-5 text-teal-700" />
              <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
                Legger Nilai Kelas
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Rekapitulasi lengkap nilai akhir semua mata pelajaran, jumlah, rata-rata, peringkat, dan absensi kelas.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onPrintLegger}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Legger</span>
            </button>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-300">
            Belum ada data siswa untuk ditampilkan pada legger.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-teal-800 text-white uppercase text-[10px] sm:text-[11px] font-semibold tracking-wider">
                <tr>
                  <th className="py-2.5 px-2 text-center w-8">No</th>
                  <th className="py-2.5 px-2.5 w-20">NIS</th>
                  <th className="py-2.5 px-3 min-w-[160px]">Nama Peserta Didik</th>
                  {mapelList.map((m) => (
                    <th
                      key={m.kode}
                      title={m.nama}
                      className="py-2.5 px-2 text-center font-mono whitespace-nowrap min-w-[3rem]"
                    >
                      {getMapelInisial(m)}
                    </th>
                  ))}
                  <th className="py-2.5 px-2 text-center w-14 bg-teal-900">Jml</th>
                  <th className="py-2.5 px-2 text-center w-14 bg-teal-900">Rata²</th>
                  <th className="py-2.5 px-2 text-center w-12 bg-amber-500 text-teal-950 font-bold">
                    Rank
                  </th>
                  <th className="py-2.5 px-1.5 text-center w-8 bg-slate-700">S</th>
                  <th className="py-2.5 px-1.5 text-center w-8 bg-slate-700">I</th>
                  <th className="py-2.5 px-1.5 text-center w-8 bg-slate-700">A</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {rows.map((row, idx) => (
                  <tr key={row.s.nis} className="hover:bg-teal-50/20 transition">
                    <td className="py-2 px-2 text-center text-slate-500 font-medium">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-2.5 font-mono text-slate-600 text-[11px]">
                      {row.s.nis}
                    </td>
                    <td className="py-2 px-3 font-bold text-slate-800">{row.s.nama}</td>
                    {row.nas.map((na, mIdx) => {
                      const isLow = na != null && na < 70;
                      return (
                        <td
                          key={mIdx}
                          className={`py-2 px-1 text-center font-semibold ${
                            isLow ? 'text-rose-600 font-bold bg-rose-50/70' : 'text-slate-700'
                          }`}
                        >
                          {na != null ? na : '—'}
                        </td>
                      );
                    })}
                    <td className="py-2 px-2 text-center font-bold text-slate-900 bg-slate-50">
                      {row.rata != null ? row.jum : '—'}
                    </td>
                    <td className="py-2 px-2 text-center font-extrabold text-teal-900 bg-teal-50/60">
                      {row.rata != null ? row.rata.toFixed(2) : '—'}
                    </td>
                    <td className="py-2 px-2 text-center font-extrabold text-[#0b3d3f] bg-amber-50">
                      {row.rank}
                    </td>
                    <td className="py-2 px-1 text-center text-slate-600">
                      {row.hd.s || ''}
                    </td>
                    <td className="py-2 px-1 text-center text-slate-600">
                      {row.hd.i || ''}
                    </td>
                    <td className="py-2 px-1 text-center text-slate-600">
                      {row.hd.a || ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Legend */}
        <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1 leading-relaxed">
          <div className="font-semibold text-slate-700">Keterangan Singkatan Mata Pelajaran:</div>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {mapelList.map((m) => (
              <span key={m.kode}>
                <strong className="font-mono text-teal-800">{getMapelInisial(m)}</strong> = {m.nama}
              </span>
            ))}
          </div>
          <div className="pt-1 text-slate-500">
            <strong>S</strong> = Sakit, <strong>I</strong> = Izin, <strong>A</strong> = Tanpa Keterangan / Alpa.
          </div>
        </div>
      </div>
    </div>
  );
};
