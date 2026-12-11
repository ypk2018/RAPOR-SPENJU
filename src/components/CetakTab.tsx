import React, { useRef } from 'react';
import { AppState, Siswa } from '../types';
import { hitungNA, hitungCapaian, getCatatanAuto, getMapelInisial } from '../constants';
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
                const ft = state.fieldTrip?.[siswa.nis] || {
                  kegiatan: '',
                  lokasi: '',
                  desk: '',
                  pred: '',
                };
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
                  const cap = hitungCapaian(m.tp, arr, siswa.nama);
                  return { m, na, cap, mIdx };
                });

                const rataRata = validCount > 0 ? (totalNA / validCount).toFixed(2) : '—';
                const finalNote = hd.auto
                  ? getCatatanAuto(
                      siswa.nis,
                      state.mapel,
                      state.nilai,
                      state.hadir,
                      state.p5,
                      isGenap,
                      state.fieldTrip
                    )
                  : hd.cat || '';

                return (
                  <div
                    key={siswa.nis}
                    className="print-page-break max-w-[210mm] mx-auto bg-white p-8 sm:p-12 shadow-md rounded-lg border border-slate-200 font-serif-rapor text-slate-900 leading-normal"
                    style={{ minHeight: '297mm' }}
                  >
                    {/* Header Kop Raport Hasil Belajar (Kiri: Logo Pemda, Tengah: Identitas, Kanan: Logo Sekolah) */}
                    <div className="flex items-center justify-between gap-3 pb-2.5 border-b-2 border-slate-800">
                      <div className="w-16 h-16 flex-shrink-0 flex items-center justify-center">
                        {state.sekolah.logoPemda ? (
                          <img
                            src={state.sekolah.logoPemda}
                            alt="Logo Pemda"
                            className="w-16 h-16 object-contain"
                          />
                        ) : null}
                      </div>

                      <div className="flex-1 text-center">
                        <div className="text-[11px] uppercase tracking-widest font-sans font-bold text-slate-500 mb-0.5">
                          Kementerian Pendidikan Dasar dan Menengah Republik Indonesia
                        </div>
                        <h1 className="text-base sm:text-lg font-bold uppercase tracking-wide leading-snug">
                          Laporan Hasil Belajar Peserta Didik
                        </h1>
                        <div className="text-sm font-bold uppercase">
                          Sekolah Menengah Pertama (SMP)
                        </div>
                        <div className="text-xs sm:text-sm mt-0.5 text-slate-700 font-semibold">
                          {state.sekolah.nama} — NPSN: {state.sekolah.npsn}
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5">
                          {state.sekolah.alamat}, {state.sekolah.kel}, Kec. {state.sekolah.kec}, Kab.{' '}
                          {state.sekolah.kab} — {state.sekolah.prov}
                        </div>
                      </div>

                      <div className="w-16 h-16 flex-shrink-0 flex items-center justify-center">
                        {state.sekolah.logo ? (
                          <img
                            src={state.sekolah.logo}
                            alt="Logo Sekolah"
                            className="w-16 h-16 object-contain"
                          />
                        ) : null}
                      </div>
                    </div>

                    {/* Student Identity Block */}
                    <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_13rem] print:grid-cols-[minmax(0,1fr)_13rem] gap-x-4 gap-y-1 text-xs sm:text-sm my-3 pb-2 border-b border-slate-300">
                      <div className="flex items-baseline">
                        <span className="w-36 flex-shrink-0 font-semibold whitespace-nowrap">
                          Nama Peserta Didik
                        </span>
                        <span className="w-3 flex-shrink-0">:</span>
                        <span className="font-bold uppercase flex-1 min-w-0">
                          {siswa.nama || '—'}
                        </span>
                      </div>
                      <div className="flex items-baseline">
                        <span className="w-24 flex-shrink-0 font-semibold whitespace-nowrap">
                          Kelas
                        </span>
                        <span className="w-3 flex-shrink-0">:</span>
                        <span className="font-bold flex-1 whitespace-nowrap">
                          {state.sekolah.kelas}
                        </span>
                      </div>
                      <div className="flex items-baseline">
                        <span className="w-36 flex-shrink-0 font-semibold whitespace-nowrap">
                          NISN / NIS
                        </span>
                        <span className="w-3 flex-shrink-0">:</span>
                        <span className="flex-1 min-w-0 font-mono">
                          {siswa.nisn || '-'} / {siswa.nis || '-'}
                        </span>
                      </div>
                      <div className="flex items-baseline">
                        <span className="w-24 flex-shrink-0 font-semibold whitespace-nowrap">
                          Fase
                        </span>
                        <span className="w-3 flex-shrink-0">:</span>
                        <span className="flex-1 whitespace-nowrap">{state.sekolah.fase}</span>
                      </div>
                      <div className="flex items-baseline">
                        <span className="w-36 flex-shrink-0 font-semibold whitespace-nowrap">
                          Semester
                        </span>
                        <span className="w-3 flex-shrink-0">:</span>
                        <span className="flex-1 min-w-0">{state.sekolah.sem}</span>
                      </div>
                      <div className="flex items-baseline">
                        <span className="w-24 flex-shrink-0 font-semibold whitespace-nowrap">
                          Tahun Ajaran
                        </span>
                        <span className="w-3 flex-shrink-0">:</span>
                        <span className="flex-1 whitespace-nowrap">{state.sekolah.ta}</span>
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

                    {/* Section E: Kokurikuler (1. P5 & 2. Field Trip) */}
                    <div className="my-2.5">
                      <div className="font-bold text-xs sm:text-sm mb-1 uppercase tracking-wide">
                        E. Kokurikuler
                      </div>
                      <table className="w-full text-xs border-collapse border border-slate-700">
                        <thead className="bg-slate-100">
                          <tr>
                            <th className="border border-slate-700 py-1 px-1.5 text-center w-7">No</th>
                            <th className="border border-slate-700 py-1 px-2 text-left w-56">
                              Jenis Kokurikuler &amp; Kegiatan
                            </th>
                            <th className="border border-slate-700 py-1 px-2 text-left">
                              Capaian Kompetensi
                            </th>
                            <th className="border border-slate-700 py-1 px-2 text-center w-28">
                              Predikat
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="border border-slate-700 py-1.5 px-1 text-center align-top font-semibold">
                              1
                            </td>
                            <td className="border border-slate-700 py-1.5 px-2 align-top">
                              <div className="font-bold text-slate-900">
                                Projek Penguatan Profil Pelajar Pancasila (P5)
                              </div>
                              <div className="text-[11px] text-slate-700 mt-0.5 leading-snug">
                                <span className="font-semibold">Projek:</span> {p5.projek || '—'}
                              </div>
                            </td>
                            <td className="border border-slate-700 py-1.5 px-2 align-top leading-relaxed">
                              {p5.desk || '—'}
                            </td>
                            <td className="border border-slate-700 py-1.5 px-2 text-center align-top font-bold">
                              {p5.pred || '—'}
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-slate-700 py-1.5 px-1 text-center align-top font-semibold">
                              2
                            </td>
                            <td className="border border-slate-700 py-1.5 px-2 align-top">
                              <div className="font-bold text-slate-900">Field Trip</div>
                              <div className="text-[11px] text-slate-700 mt-0.5 leading-snug">
                                <span className="font-semibold">Kegiatan:</span> {ft.kegiatan || '—'}
                              </div>
                              {ft.lokasi && (
                                <div className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                                  <span className="font-semibold">Lokasi:</span> {ft.lokasi}
                                </div>
                              )}
                            </td>
                            <td className="border border-slate-700 py-1.5 px-2 align-top leading-relaxed">
                              {ft.desk || '—'}
                            </td>
                            <td className="border border-slate-700 py-1.5 px-2 text-center align-top font-bold">
                              {ft.pred || '—'}
                            </td>
                          </tr>
                        </tbody>
                      </table>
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
              targetSiswaList.map((siswa) => {
                const kontakParts = [
                  state.sekolah.telp ? `Telp. ${state.sekolah.telp}` : '',
                  state.sekolah.email || '',
                  state.sekolah.web || '',
                ].filter(Boolean);

                return (
                  <div
                    key={siswa.nis}
                    className="print-page-break max-w-[210mm] mx-auto bg-white p-8 sm:p-12 print:p-6 shadow-md print:shadow-none rounded-lg font-serif-rapor text-slate-900"
                    style={{ minHeight: '297mm' }}
                  >
                    {/* Outer Double Frame */}
                    <div className="relative border-[4px] border-[#0b3d3f] rounded-2xl p-2 h-full min-h-[262mm] flex flex-col">
                      {/* Inner Gold-Tinted Accent Frame */}
                      <div className="relative border-[1.5px] border-amber-700/70 rounded-xl px-6 py-8 sm:px-12 sm:py-10 flex-1 flex flex-col justify-between items-center text-center bg-gradient-to-b from-[#f7fbfb] via-white to-[#f7fbfb]">
                        {/* 4 Corner Ornaments */}
                        <svg className="w-8 h-8 text-[#0b3d3f] absolute top-3 left-3 pointer-events-none" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                          <path d="M2 18V2H18" stroke="currentColor" strokeWidth="2" />
                          <path d="M6 12V6H12" stroke="#b45309" strokeWidth="1.5" />
                          <circle cx="6" cy="6" r="1.5" fill="#b45309" />
                        </svg>
                        <svg className="w-8 h-8 text-[#0b3d3f] absolute top-3 right-3 pointer-events-none" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                          <path d="M30 18V2H14" stroke="currentColor" strokeWidth="2" />
                          <path d="M26 12V6H20" stroke="#b45309" strokeWidth="1.5" />
                          <circle cx="26" cy="6" r="1.5" fill="#b45309" />
                        </svg>
                        <svg className="w-8 h-8 text-[#0b3d3f] absolute bottom-3 left-3 pointer-events-none" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                          <path d="M2 14V30H18" stroke="currentColor" strokeWidth="2" />
                          <path d="M6 20V26H12" stroke="#b45309" strokeWidth="1.5" />
                          <circle cx="6" cy="26" r="1.5" fill="#b45309" />
                        </svg>
                        <svg className="w-8 h-8 text-[#0b3d3f] absolute bottom-3 right-3 pointer-events-none" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                          <path d="M30 14V30H14" stroke="currentColor" strokeWidth="2" />
                          <path d="M26 20V26H20" stroke="#b45309" strokeWidth="1.5" />
                          <circle cx="26" cy="26" r="1.5" fill="#b45309" />
                        </svg>

                        {/* Top Ministry Header */}
                        <div className="pt-2 space-y-1">
                          <div className="text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-[#0b3d3f]">
                            Kementerian Pendidikan Dasar dan Menengah
                          </div>
                          <div className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-slate-700">
                            Republik Indonesia
                          </div>
                          <div className="flex items-center justify-center gap-2 pt-2">
                            <span className="h-px w-12 bg-amber-700/60" />
                            <span className="w-2 h-2 rotate-45 border border-amber-700 bg-amber-600/30" />
                            <span className="h-px w-12 bg-amber-700/60" />
                          </div>
                        </div>

                        {/* School Logo */}
                        <div className="my-4">
                          {state.sekolah.logo ? (
                            <img
                              src={state.sekolah.logo}
                              alt="Logo Sekolah"
                              className="w-36 h-36 object-contain mx-auto drop-shadow-sm"
                            />
                          ) : (
                            <div className="w-28 h-28 mx-auto flex items-center justify-center">
                              <School className="w-16 h-16 text-[#0b3d3f]" />
                            </div>
                          )}
                        </div>

                        {/* Title Block */}
                        <div className="space-y-2">
                          <div className="text-[11px] font-sans font-bold uppercase tracking-[0.28em] text-amber-800">
                            Kurikulum Merdeka
                          </div>
                          <h1 className="text-4xl sm:text-5xl font-black tracking-[0.3em] text-[#0b3d3f] pl-[0.3em]">
                            RAPOR
                          </h1>
                          <h2 className="text-lg sm:text-xl font-bold tracking-[0.22em] text-[#0b3d3f] pl-[0.22em]">
                            PESERTA DIDIK
                          </h2>
                          <div className="text-xs sm:text-sm uppercase tracking-[0.16em] text-slate-600 font-semibold pt-0.5">
                            Sekolah Menengah Pertama (SMP)
                          </div>
                          <div className="flex items-center justify-center gap-2 pt-1">
                            <span className="h-px w-16 bg-[#0b3d3f]/35" />
                            <span className="w-1.5 h-1.5 rotate-45 bg-[#0b3d3f]" />
                            <span className="w-2.5 h-2.5 rotate-45 border border-amber-700" />
                            <span className="w-1.5 h-1.5 rotate-45 bg-[#0b3d3f]" />
                            <span className="h-px w-16 bg-[#0b3d3f]/35" />
                          </div>
                        </div>

                        {/* Student Identification Box */}
                        <div className="relative border-2 border-[#0b3d3f]/80 bg-white rounded-xl px-6 py-5 w-full max-w-md my-4 shadow-xs">
                          <div className="text-slate-500 mb-1.5 font-sans uppercase tracking-[0.18em] text-[10px] font-bold">
                            Nama Peserta Didik
                          </div>
                          <div className="text-base sm:text-lg font-extrabold text-slate-900 pb-2 border-b border-dashed border-slate-400 uppercase tracking-wide">
                            {siswa.nama || '—'}
                          </div>
                          <div className="mt-2.5 flex items-center justify-center gap-4 text-xs text-slate-700 font-mono">
                            <span>
                              NISN: <strong className="text-slate-900">{siswa.nisn || '—'}</strong>
                            </span>
                            <span className="text-slate-300">|</span>
                            <span>
                              NIS: <strong className="text-slate-900">{siswa.nis || '—'}</strong>
                            </span>
                          </div>
                        </div>

                        {/* School Identity Footer (Tanpa Kelas & Tahun Ajaran) */}
                        <div className="w-full max-w-lg pt-3 border-t border-[#0b3d3f]/20 space-y-1.5 pb-1">
                          <div className="text-lg sm:text-xl font-extrabold text-[#0b3d3f] uppercase tracking-wider">
                            {state.sekolah.nama}
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-amber-800 tracking-wider font-mono">
                            NPSN : {state.sekolah.npsn || '—'}
                          </div>
                          <div className="text-xs max-w-md mx-auto text-slate-600 leading-relaxed">
                            {state.sekolah.alamat}, {state.sekolah.kel}, Kec. {state.sekolah.kec}, Kab.{' '}
                            {state.sekolah.kab} — {state.sekolah.prov}
                          </div>
                          {kontakParts.length > 0 && (
                            <div className="text-[11px] font-sans text-slate-500 pt-0.5">
                              {kontakParts.join(' · ')}
                            </div>
                          )}
                          <div className="pt-2 flex items-center justify-center gap-2 text-[10px] font-sans uppercase tracking-[0.2em] text-slate-500 font-semibold">
                            <span>Kabupaten {state.sekolah.kab || 'Jayapura'}</span>
                            <span aria-hidden="true">·</span>
                            <span>Provinsi {state.sekolah.prov || 'Papua'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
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
                      className="border border-slate-700 py-1.5 px-1.5 text-center font-mono whitespace-nowrap min-w-[2.4rem]"
                    >
                      {getMapelInisial(m)}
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
                  <strong>{getMapelInisial(m)}</strong>: {m.nama}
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
