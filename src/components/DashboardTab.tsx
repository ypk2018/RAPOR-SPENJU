import React, { useRef } from 'react';
import { AppState } from '../types';
import { hitungNA } from '../constants';
import {
  Sparkles,
  Download,
  Upload,
  Trash2,
  Users,
  BookOpen,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  Database,
  Info,
} from 'lucide-react';

interface DashboardTabProps {
  state: AppState;
  onSeedSample: () => void;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  onResetAll: () => void;
  onNavigate: (tab: any) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  state,
  onSeedSample,
  onExportJSON,
  onImportJSON,
  onResetAll,
  onNavigate,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compute stats
  const totalSiswa = state.siswa.length;
  const totalMapel = state.mapel.length;
  const totalSlots = totalSiswa * totalMapel;

  let terisiCount = 0;
  let sumNA = 0;
  let countNA = 0;

  state.siswa.forEach((s) => {
    state.mapel.forEach((m) => {
      const na = hitungNA(state.nilai[s.nis]?.[m.kode]);
      if (na != null) {
        terisiCount++;
        sumNA += na;
        countNA++;
      }
    });
  });

  const avgKelas = countNA > 0 ? (sumNA / countNA).toFixed(2) : '—';
  const pctTerisi = totalSlots > 0 ? Math.round((100 * terisiCount) / totalSlots) : 0;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJSON(file);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-teal-100 p-4 shadow-sm border-l-4 border-l-teal-600 flex items-center justify-between">
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0b3d3f]">
              {totalSiswa}
            </div>
            <div className="text-xs uppercase font-semibold text-slate-500 tracking-wider mt-1">
              Jumlah Siswa
            </div>
          </div>
          <div className="p-3 bg-teal-50 rounded-lg text-teal-700">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-amber-100 p-4 shadow-sm border-l-4 border-l-amber-400 flex items-center justify-between">
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0b3d3f]">
              {totalMapel}
            </div>
            <div className="text-xs uppercase font-semibold text-slate-500 tracking-wider mt-1">
              Mata Pelajaran
            </div>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-emerald-100 p-4 shadow-sm border-l-4 border-l-emerald-500 flex items-center justify-between">
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0b3d3f]">
              {totalSlots ? `${terisiCount}/${totalSlots}` : '0'}
            </div>
            <div className="text-xs uppercase font-semibold text-slate-500 tracking-wider mt-1">
              Mapel Terisi ({pctTerisi}%)
            </div>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-orange-100 p-4 shadow-sm border-l-4 border-l-orange-500 flex items-center justify-between">
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0b3d3f]">
              {avgKelas}
            </div>
            <div className="text-xs uppercase font-semibold text-slate-500 tracking-wider mt-1">
              Rata-Rata Kelas
            </div>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg text-orange-600">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f] border-l-4 border-amber-400 pl-3 mb-3">
          Aksi Cepat
        </h2>
        <div className="flex flex-wrap gap-2.5 items-center">
          <button
            onClick={onSeedSample}
            id="btn-seed-sample"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#ffd43b] text-[#0b3d3f] hover:bg-amber-300 transition-colors cursor-pointer shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>✨ Muat Data Contoh</span>
          </button>

          <button
            onClick={onExportJSON}
            id="btn-export-json"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition-colors cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>⬇️ Ekspor Backup (JSON)</span>
          </button>

          <label
            htmlFor="input-import-json"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300 transition-colors cursor-pointer shadow-sm"
          >
            <Upload className="w-4 h-4" />
            <span>⬆️ Impor Backup</span>
            <input
              id="input-import-json"
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          <button
            onClick={onResetAll}
            id="btn-reset-all"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer ml-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>🗑️ Kosongkan Semua Data</span>
          </button>
        </div>

        <div className="mt-4 p-3 bg-teal-50/70 border border-teal-100 rounded-lg text-xs sm:text-sm text-teal-900 flex items-start gap-2.5">
          <Database className="w-4 h-4 text-teal-700 mt-0.5 flex-shrink-0" />
          <p>
            Data tersimpan otomatis di penyimpanan lokal peramban (localStorage). Lakukan{' '}
            <strong>Ekspor Backup</strong> secara berkala agar berkas nilai tetap aman saat berpindah komputer.
            Logo sekolah dapat diperbarui melalui tab <strong>Data Sekolah</strong>.
          </p>
        </div>
      </div>

      {/* Workflow Step Guide */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f] border-l-4 border-amber-400 pl-3 mb-4">
          Alur Kerja Pengisian Nilai & Cetak Raport
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-2.5 text-xs">
          {[
            { step: '1', title: 'Data Sekolah', desc: 'Identitas & Logo', tab: 'sekolah' },
            { step: '2', title: 'Data Siswa', desc: 'Input manual / CSV', tab: 'siswa' },
            { step: '3', title: 'TP & Mapel', desc: 'Atur 5 TP per mapel', tab: 'tp' },
            { step: '4', title: 'Asessmen', desc: 'Entri nilai per TP', tab: 'asessmen' },
            { step: '5', title: 'Ekskul & Kokurikuler', desc: 'Absensi, P5 & Field Trip', tab: 'hadir' },
            { step: '6', title: 'Legger', desc: 'Rekap & Peringkat', tab: 'legger' },
            { step: '7', title: 'Cetak Raport', desc: 'Preview & Cetak PDF', tab: 'cetak' },
          ].map((item) => (
            <button
              key={item.step}
              onClick={() => onNavigate(item.tab)}
              className="text-left p-3 rounded-lg border border-slate-200 hover:border-teal-500 hover:bg-teal-50/50 transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <span className="inline-block px-1.5 py-0.5 rounded bg-[#0b3d3f] text-white text-[10px] font-bold mb-1">
                  Langkah {item.step}
                </span>
                <div className="font-bold text-slate-800 text-sm">{item.title}</div>
                <div className="text-slate-500 mt-0.5">{item.desc}</div>
              </div>
              <div className="flex items-center gap-1 text-teal-700 font-medium text-[11px] mt-2">
                <span>Buka</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
