import React, { useRef } from 'react';
import { AppState, Siswa } from '../types';
import { hitungNA, hitungCapaian, getCatatanAuto } from '../constants';
import { Printer, Eye, School, BookOpen, AlertCircle } from 'lucide-react';

interface CetakTabProps {
  state: AppState;
  onUpdateUi: (field: string, val: any) => void;
  onShowToast: (msg: string) => void;
}

export const CetakTab: React.FC<CetakTabProps> = ({ state, onUpdateUi, onShowToast }) => {
  const { cdok, csis } = state.ui;
  const printRootRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handlePreview = () => {
    onShowToast('Pratinjau dokumen siap. Gulir ke bawah untuk melihat atau cetak.');
    if (printRootRef.current) {
      printRootRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const getTargetSiswaList = (): Siswa[] => {
    if (cdok === 'legger') return [];
    if (csis === '__ALL__') {
      return state.siswa;
    }
    const found = state.siswa.find((s) => s.nis === csis);
    return found ? [found] : state.siswa.slice(0, 1);
  };

  const targetSiswaList = getTargetSiswaList();
  const isGenap = state.sekolah.sem === 'Genap';

  // Format attendance count
  const fmtHari = (n: any) => {
    if (n === undefined || n === null || String(n).trim() === '') return '- hari';
    return `${n} hari`;
  };

  return (
    <div className="space-y-6">
      {/* Control Panel (Hidden on Print) */}
      <div className="no-print bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Printer className="w-5 h-5 text-teal-700" />
          <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
            Cetak Dokumen Raport
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mb-4">
          Pilih jenis dokumen dan peserta didik untuk pratinjau serta cetak ke printer fisik atau simpan sebagai berkas PDF.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mb-4">
          <div>
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
              Pilih Dokumen
            </label>
            <select
              id="select-cdok"
              value={cdok}
              onChange={(e) => onUpdateUi('cdok', e.target.value)}
              className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="rapor">📄 Raport Hasil Belajar</option>
              <option value="sampul">📕 Sampul Raport</option>
              <option value="legger">📊 Legger Nilai Kelas</option>
            </select>
          </div>

          {cdok !== 'legger' && (
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                Pilih Peserta Didik
              </label>
              <select
                id="select-csis"
                value={csis}
                onChange={(e) => onUpdateUi('csis', e.target.value)}
                className="w-full px-3 py-2 text-sm font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {cdok === 'rapor' && <option value="__ALL__">— SEMUA SISWA (CETAK MASSAL) —</option>}
                {state.siswa.map((s) => (
                  <option key={s.nis} value={s.nis}>
                    {s.nama || '(Tanpa Nama)'} — NIS: {s.nis}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5 items-center">
          <button
            onClick={handlePreview}
            id="btn-preview-doc"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition cursor-pointer shadow-sm"
          >
            <Eye className="w-4 h-4" />
            <span>👁️ Buat Pratinjau</span>
          </button>

          <button
            onClick={handlePrint}
            id="btn-print-doc"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-lg bg-[#ffd43b] text-[#0b3d3f] hover:bg-amber-300 transition cursor-pointer shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>🖨️ Cetak / Simpan PDF</span>
          </button>
        </div>

        <p className="text-xs text-slate-500 mt-3">
          💡 Tips: Di jendela cetak peramban Anda, atur <strong>Tujuan (Destination)</strong> ke{' '}
          <strong>Save as PDF</strong> dan pastikan <strong>Ukuran Kertas (Paper size)</strong> adalah <strong>A4</strong>.
        </p>
      </div>

      {/* Document Root Preview & Print */}
      <div id="print-container" ref={printRootRef} className="space-y-8">
        {/* CASE 1: RAPOR HASIL BELAJAR */}
        {cdok === 'rapor' && (
          <>
            {targetSiswaList.length === 0 ? (
              <div className="no-print p-8 text-center text-slate-400 bg-white rounded-xl border border-slate-200">
                Belum ada peserta didik yang dipilih.
              </div>
            ) : (
              targetSiswaList.map((siswa, sIndex) => {
                const hd = state.hadir[siswa.nis] || {
                  s: '',
                  i: '',
                  a: '',
                  cat: '',
                  auto: true,
                  kep: '',
                };
                const p5 = state.p5[siswa.nis] || { projek: '', desk: '', pred: '' };
                const eksList = state.ekskul[siswa.nis] || [
                  { nama: '', nilai: '' },
                  { nama: '', nilai: '' },
                  { nama: '', nilai: '' },
                ];

                let totalNA = 0;
                let validCount = 0;

                const mapelRows = state.mapel.map((m, mIdx) => {
                  const arr = state.nilai[siswa.nis]?.[m.kode] || [];
                  const na = hitungNA(arr);
                  if (na != null) {
                    totalNA += na;
                    validCount++;
                  }
                  const cap = hitungCapaian(m.tp, arr);
                  return { m, na, cap, mIdx };
                });

                const rataRata = validCount > 0 ? (totalNA / validCount).toFixed(2) : '—';
                const finalNote = hd.auto
                  ? getCatatanAuto(siswa.nis, state.mapel, state.nilai, state.hadir, state.p5, isGenap)
                  : hd.cat || '';

                return (
                  <div
                    key={siswa.nis}
                    className="print-page-break max-w-[210mm] mx-auto bg-white p-8 sm:p-12 shadow-md rounded-lg border border-slate-200 font-serif-rapor text-slate-900 leading-normal"
                    style={{ minHeight: '297mm' }}
                  >
                    {/* Header */}
                    <div className="text-center pb-2 border-b-2 border-slate-800">
                      <div className="text-xs uppercase tracking-widest font-sans font-bold text-slate-500 mb-1">
                        Kementerian Pendidikan Dasar dan Menengah Republik Indonesia
                      </div>
                      <h1 className="text-base sm:text-lg font-bold uppercase tracking-wide">
                        Laporan Hasil Belajar Peserta Didik
                      </h1>
                      <div className="text-sm font-bold uppercase">
                        Sekolah Menengah Pertama (SMP)
                      </div>
                      <div className="text-xs sm:text-sm mt-0.5 text-slate-700">
                        {state.sekolah.nama} — NPSN: {state.sekolah.npsn}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {state.sekolah.alamat}, {state.sekolah.kel}, Kec. {state.sekolah.kec}, Kab.{' '}
                        {state.sekolah.kab} — {state.sekolah.prov}
                      </div>
                    </div>

                    {/* Student Identity Block */}
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs sm:text-sm my-3 pb-2 border-b border-slate-300">
                      <div className="flex">
                        <span className="w-36 font-semibold">Nama Peserta Didik</span>
                        <span className="w-3">:</span>
                        <span className="font-bold uppercase flex-1">{siswa.nama || '—'}</span>
                      </div>
                      <div className="flex">
                        <span className="w-28 font-semibold">Kelas</span>
                        <span className="w-3">:</span>
                        <span className="font-bold flex-1">{state.sekolah.kelas}</span>
                      </div>
                      <div className="flex">
                        <span className="w-36 font-semibold">NISN / NIS</span>
                        <span className="w-3">:</span>
                        <span className="flex-1 font-mono">
                          {siswa.nisn || '-'} / {siswa.nis || '-'}
                        </span>
                      </div>
                      <div className="flex">
                        <span className="w-28 font-semibold">Fase</span>
                        <span className="w-3">:</span>
                        <span className="flex-1">{state.sekolah.fase}</span>
                      </div>
                      <div className="flex">
                        <span className="w-36 font-semibold">Semester</span>
                        <span className="w-3">:</span>
                        <span className="flex-1">{state.sekolah.sem}</span>
                      </div>
                      <div className="flex">
                        <span className="w-28 font-semibold">Tahun Ajaran</span>
                        <span className="w-3">:</span>
                        <span className="flex-1">{state.sekolah.ta}</span>
                      </div>
                    </div>

                    {/* Section A: Mata Pelajaran */}
                    <div className="my-2">
                      <div className="font-bold text-xs sm:text-sm mb-1.5 uppercase tracking-wide">
                        A. Nilai Hasil Belajar Mata Pelajaran
                      </div>
                      <table className="w-full text-xs border-collapse border border-slate-700">
                        <thead className="bg-slate-100">
                          <tr>
                            <th className="border border-slate-700 py-1 px-1.5 text-center w-7">
                              No
                            </th>
                            <th className="border border-slate-700 py-1 px-2 text-left w-48">
                              Mata Pelajaran
                            </th>
                            <th className="border border-slate-700 py-1 px-1.5 text-center w-16">
                              Nilai Akhir
                            </th>
                            <th className="border border-slate-700 py-1 px-2 text-left">
                              Capaian Kompetensi
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {mapelRows.map(({ m, na, cap, mIdx }) => (
                            <tr key={m.kode}>
                              <td className="border border-slate-700 py-1 px-1 text-center align-top">
                                {mIdx + 1}
                              </td>
                              <td className="border border-slate-700 py-1 px-2 align-top font-semibold">
                                {m.nama}
                              </td>
                              <td
                                className={`border border-slate-700 py-1 px-1 text-center font-bold align-top ${
                                  na != null && na < 70 ? 'text-red-600' : ''
                                }`}
                              >
                                {na != null ? na : '-'}
                              </td>
                              <td className="border border-slate-700 py-1 px-2 text-[11px] leading-relaxed align-top">
                                {cap || '-'}
                              </td>
                            </tr>
                          ))}
                          <tr className="bg-slate-50 font-bold">
                            <td className="border border-slate-700 py-1 text-center"></td>
                            <td className="border border-slate-700 py-1 px-2">Jumlah &amp; Rata-rata</td>
                            <td className="border border-slate-700 py-1 text-center">{totalNA || '-'}</td>
                            <td className="border border-slate-700 py-1 px-2 text-xs">
                              Rata-rata Nilai: <strong>{rataRata}</strong>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Section B: Ekstrakurikuler */}
                    <div className="my-2.5">
                      <div className="font-bold text-xs sm:text-sm mb-1 uppercase tracking-wide">
                        B. Ekstrakurikuler
                      </div>
                      <table className="w-full text-xs border-collapse border border-slate-700">
                        <thead className="bg-slate-100">
                          <tr>
                            <th className="border border-slate-700 py-1 px-1.5 text-center w-7">
                              No
                            </th>
                            <th className="border border-slate-700 py-1 px-2 text-left">
                              Kegiatan Ekstrakurikuler
                            </th>
                            <th className="border border-slate-700 py-1 px-2 text-center w-36">
                              Predikat
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {eksList.filter(e => e.nama.trim()).length === 0 ? (
                            <tr>
                              <td className="border border-slate-700 py-1 text-center">1</td>
                              <td className="border border-slate-700 py-1 px-2 text-slate-500 italic">
                                —
                              </td>
                              <td className="border border-slate-700 py-1 px-2 text-center text-slate-500 italic">
                                —
                              </td>
                            </tr>
                          ) : (
                            eksList
                              .filter((e) => e.nama.trim())
                              .map((item, idx) => (
                                <tr key={idx}>
                                  <td className="border border-slate-700 py-1 px-1 text-center">
                                    {idx + 1}
                                  </td>
                                  <td className="border border-slate-700 py-1 px-2 font-medium">
                                    {item.nama}
                                  </td>
                                  <td className="border border-slate-700 py-1 px-2 text-center font-bold">
                                    {item.nilai || '-'}
                                  </td>
                                </tr>
                              ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Section C: Ketidakhadiran */}
                    <div className="my-2.5">
                      <div className="font-bold text-xs sm:text-sm mb-1 uppercase tracking-wide">
                        C. Ketidakhadiran
                      </div>
                      <table className="w-64 text-xs border-collapse border border-slate-700">
                        <tbody>
                          <tr>
                            <td className="border border-slate-700 py-1 px-2 w-36">Sakit</td>
                            <td className="border border-slate-700 py-1 px-2 font-medium text-center">
                              {fmtHari(hd.s)}
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-slate-700 py-1 px-2">Izin</td>
                            <td className="border border-slate-700 py-1 px-2 font-medium text-center">
                              {fmtHari(hd.i)}
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-slate-700 py-1 px-2">Tanpa Keterangan</td>
                            <td className="border border-slate-700 py-1 px-2 font-medium text-center">
                              {fmtHari(hd.a)}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Section D: Catatan Wali Kelas */}
                    <div className="my-2.5">
                      <div className="font-bold text-xs sm:text-sm mb-1 uppercase tracking-wide">
                        D. Catatan Wali Kelas
                      </div>
                      <div className="border border-slate-700 p-2 text-xs leading-relaxed min-h-[44px]">
                        {finalNote || '—'}
                      </div>
                    </div>

                    {/* Section E: Kokurikuler P5 */}
                    <div className="my-2.5">
                      <div className="font-bold text-xs sm:text-sm mb-1 uppercase tracking-wide">
                        E. Kokurikuler — Projek Penguatan Profil Pelajar Pancasila (P5)
                      </div>
                      <div className="border border-slate-700 p-2 text-xs space-y-1">
                        <div className="flex">
                          <span className="w-20 font-semibold">Projek</span>
                          <span className="w-3">:</span>
                          <span className="flex-1 font-bold">{p5.projek || '—'}</span>
                        </div>
                        <div className="flex">
                          <span className="w-20 font-semibold">Capaian</span>
                          <span className="w-3">:</span>
                          <span className="flex-1 leading-relaxed">{p5.desk || '—'}</span>
                        </div>
                        <div className="flex">
                          <span className="w-20 font-semibold">Predikat</span>
                          <span className="w-3">:</span>
                          <span className="flex-1 font-bold">{p5.pred || '—'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Keputusan Akhir Tahun (Semester Genap) */}
                    {isGenap && (
                      <div className="my-2.5">
                        <div className="font-bold text-xs sm:text-sm mb-1 uppercase tracking-wide">
                          Keputusan:
                        </div>
                        <table className="w-full text-xs border-collapse border border-slate-700">
                          <tbody>
                            <tr>
                              <td className="border border-slate-700 p-2 leading-relaxed">
                                Berdasarkan pencapaian kompetensi pada semester ganjil dan genap, Peserta Didik dinyatakan :
                              </td>
                              <td className="border border-slate-700 p-2 text-center w-52 font-bold text-sm uppercase bg-slate-50">
                                {hd.kep ? hd.kep.toUpperCase() : '………………………'}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Signature Block */}
                    <div className="mt-8 pt-4 text-xs">
                      <div className="flex justify-between items-start">
                        <div className="text-center w-52">
                          <div>Mengetahui,</div>
                          <div>Orang Tua / Wali Peserta Didik</div>
                          <div className="h-16"></div>
                          <div className="font-bold border-b border-slate-600 inline-block px-4">
                            ( ………………………………… )
                          </div>
                        </div>

                        <div className="text-center w-52">
                          <div>{state.sekolah.ttg || 'Sentani, 13 Desember 2025'}</div>
                          <div>Wali Kelas</div>
                          <div className="h-16"></div>
                          <div className="font-bold underline uppercase">
                            {state.sekolah.wali || '……………………………………'}
                          </div>
                          <div>NIP. {state.sekolah.nipw || '—'}</div>
                        </div>
                      </div>

                      <div className="text-center mt-6">
                        <div>Mengetahui,</div>
                        <div>Kepala Sekolah</div>
                        <div className="h-16"></div>
                        <div className="font-bold underline uppercase">
                          {state.sekolah.kepsek || '……………………………………'}
                        </div>
                        <div>NIP. {state.sekolah.nipk || '—'}</div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}

        {/* CASE 2: SAMPUL RAPORT */}
        {cdok === 'sampul' && (
          <>
            {targetSiswaList.length === 0 ? (
              <div className="no-print p-8 text-center text-slate-400 bg-white rounded-xl border border-slate-200">
                Pilih peserta didik terlebih dahulu.
              </div>
            ) : (
              targetSiswaList.map((siswa) => (
                <div
                  key={siswa.nis}
                  className="print-page-break max-w-[210mm] mx-auto bg-white p-12 sm:p-16 shadow-md rounded-lg font-serif-rapor text-slate-900"
                  style={{ minHeight: '297mm' }}
                >
                  <div className="border-[5px] border-double border-teal-800 rounded-2xl p-8 sm:p-12 flex flex-col justify-between items-center text-center h-full min-h-[250mm]">
                    <div>
                      <div className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700">
                        Kementerian Pendidikan Dasar dan Menengah
                      </div>
                      <div className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700 mt-0.5">
                        Republik Indonesia
                      </div>
                    </div>

                    <div className="my-6">
                      {state.sekolah.logo ? (
                        <img
                          src={state.sekolah.logo}
                          alt="Logo Sekolah"
                          className="w-32 h-32 object-contain mx-auto drop-shadow"
                        />
                      ) : (
                        <div className="w-28 h-28 mx-auto rounded-full bg-teal-50 border-2 border-teal-800 flex items-center justify-center">
                          <School className="w-16 h-16 text-teal-800" />
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <h1 className="text-4xl sm:text-5xl font-black tracking-[0.3em] text-[#0b3d3f]">
                        RAPOR
                      </h1>
                      <h2 className="text-lg sm:text-xl font-bold tracking-[0.2em] text-[#0b3d3f]">
                        PESERTA DIDIK
                      </h2>
                      <div className="text-xs sm:text-sm uppercase tracking-widest text-slate-600 font-semibold pt-1">
                        Sekolah Menengah Pertama (SMP)
                      </div>
                    </div>

                    {/* Student box */}
                    <div className="border border-slate-700 rounded-xl p-5 w-full max-w-md my-6 text-xs sm:text-sm">
                      <div className="text-slate-500 mb-1 font-sans uppercase tracking-wider text-[11px]">
                        Nama Peserta Didik:
                      </div>
                      <div className="text-base sm:text-lg font-bold text-slate-900 pb-1.5 border-b border-dotted border-slate-400 uppercase">
                        {siswa.nama || '—'}
                      </div>
                      <div className="mt-2 font-mono text-xs text-slate-700">
                        NISN / NIS: {siswa.nisn || '—'} / {siswa.nis || '—'}
                      </div>
                    </div>

                    {/* School Identity */}
                    <div className="space-y-1 text-xs sm:text-sm text-slate-700">
                      <div className="text-lg sm:text-xl font-bold text-teal-800 uppercase">
                        {state.sekolah.nama}
                      </div>
                      <div className="font-semibold text-slate-800">
                        NPSN: {state.sekolah.npsn}
                      </div>
                      <div className="text-xs max-w-md mx-auto text-slate-600">
                        {state.sekolah.alamat}, {state.sekolah.kel}, Kec. {state.sekolah.kec}, Kab.{' '}
                        {state.sekolah.kab} — {state.sekolah.prov}
                      </div>
                      <div className="text-xs font-semibold text-slate-700 pt-2">
                        Kelas {state.sekolah.kelas} • Semester {state.sekolah.sem} • Tahun Ajaran {state.sekolah.ta}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </>
        )}

        {/* CASE 3: LEGGER NILAI */}
        {cdok === 'legger' && (
          <div
            className="print-page-break max-w-[297mm] mx-auto bg-white p-8 shadow-md rounded-lg border border-slate-200 text-slate-900 text-xs font-sans"
            style={{ minHeight: '210mm' }}
          >
            <div className="text-center mb-3">
              <h1 className="text-base sm:text-lg font-bold uppercase tracking-wide text-slate-900">
                LEGGER REKAPITULASI NILAI KELAS — {state.sekolah.nama}
              </h1>
              <div className="text-xs text-slate-600">
                Kelas: <strong>{state.sekolah.kelas}</strong> • Semester: <strong>{state.sekolah.sem}</strong> • Tahun Ajaran: <strong>{state.sekolah.ta}</strong> • Wali Kelas: <strong>{state.sekolah.wali || '—'}</strong>
              </div>
            </div>

            <table className="w-full text-[10px] sm:text-[11px] border-collapse border border-slate-700">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border border-slate-700 py-1.5 px-1 text-center w-7">No</th>
                  <th className="border border-slate-700 py-1.5 px-1.5 text-center w-16">NIS</th>
                  <th className="border border-slate-700 py-1.5 px-2 text-left min-w-[140px]">
                    Nama Peserta Didik
                  </th>
                  {state.mapel.map((m) => (
                    <th
                      key={m.kode}
                      title={m.nama}
                      className="border border-slate-700 py-1.5 px-1 text-center font-mono w-9"
                    >
                      {m.kode}
                    </th>
                  ))}
                  <th className="border border-slate-700 py-1.5 px-1.5 text-center w-12 bg-slate-200">
                    Jml
                  </th>
                  <th className="border border-slate-700 py-1.5 px-1.5 text-center w-12 bg-slate-200">
                    Rata²
                  </th>
                  <th className="border border-slate-700 py-1.5 px-1 text-center w-9 bg-amber-100 font-bold">
                    Rk
                  </th>
                  <th className="border border-slate-700 py-1.5 px-1 text-center w-6">S</th>
                  <th className="border border-slate-700 py-1.5 px-1 text-center w-6">I</th>
                  <th className="border border-slate-700 py-1.5 px-1 text-center w-6">A</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const rows = state.siswa.map((s) => {
                    const nas = state.mapel.map((m) => hitungNA(state.nilai[s.nis]?.[m.kode]));
                    const validScores = nas.filter((x): x is number => x != null);
                    const jum = validScores.reduce((acc, curr) => acc + curr, 0);
                    const rata = validScores.length ? jum / validScores.length : null;
                    const hd = state.hadir[s.nis] || { s: '', i: '', a: '' };
                    return { s, nas, jum, rata, rank: '', hd };
                  });

                  const sortedRatas = rows
                    .filter((r) => r.rata != null)
                    .map((r) => r.rata as number)
                    .sort((a, b) => b - a);

                  rows.forEach((r) => {
                    r.rank = r.rata != null ? String(sortedRatas.indexOf(r.rata) + 1) : '—';
                  });

                  return rows.map((r, idx) => (
                    <tr key={r.s.nis}>
                      <td className="border border-slate-700 py-1 px-1 text-center">{idx + 1}</td>
                      <td className="border border-slate-700 py-1 px-1.5 font-mono text-center">
                        {r.s.nis}
                      </td>
                      <td className="border border-slate-700 py-1 px-2 font-semibold">
                        {r.s.nama}
                      </td>
                      {r.nas.map((na, mIdx) => (
                        <td
                          key={mIdx}
                          className={`border border-slate-700 py-1 px-0.5 text-center ${
                            na != null && na < 70 ? 'text-red-600 font-bold' : ''
                          }`}
                        >
                          {na != null ? na : '-'}
                        </td>
                      ))}
                      <td className="border border-slate-700 py-1 px-1 text-center font-bold">
                        {r.rata != null ? r.jum : '-'}
                      </td>
                      <td className="border border-slate-700 py-1 px-1 text-center font-extrabold">
                        {r.rata != null ? r.rata.toFixed(2) : '-'}
                      </td>
                      <td className="border border-slate-700 py-1 px-1 text-center font-bold bg-amber-50">
                        {r.rank}
                      </td>
                      <td className="border border-slate-700 py-1 px-1 text-center">
                        {r.hd.s || ''}
                      </td>
                      <td className="border border-slate-700 py-1 px-1 text-center">
                        {r.hd.i || ''}
                      </td>
                      <td className="border border-slate-700 py-1 px-1 text-center">
                        {r.hd.a || ''}
                      </td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>

            <div className="mt-3 text-[10px] text-slate-500 leading-normal flex flex-wrap gap-x-3">
              {state.mapel.map((m) => (
                <span key={m.kode}>
                  <strong>{m.kode}</strong>: {m.nama}
                </span>
              ))}
              <span>• S=Sakit, I=Izin, A=Tanpa Keterangan.</span>
            </div>

            <div className="mt-6 flex justify-between text-xs pt-4">
              <div className="text-center w-48">
                <div>Mengetahui,</div>
                <div>Kepala Sekolah</div>
                <div className="h-14"></div>
                <div className="font-bold underline uppercase">
                  {state.sekolah.kepsek || '……………………………………'}
                </div>
                <div>NIP. {state.sekolah.nipk || '—'}</div>
              </div>

              <div className="text-center w-48">
                <div>{state.sekolah.ttg || 'Sentani, 13 Desember 2025'}</div>
                <div>Wali Kelas</div>
                <div className="h-14"></div>
                <div className="font-bold underline uppercase">
                  {state.sekolah.wali || '……………………………………'}
                </div>
                <div>NIP. {state.sekolah.nipw || '—'}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
