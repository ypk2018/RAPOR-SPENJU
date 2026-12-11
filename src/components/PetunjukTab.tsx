import React from 'react';
import { HelpCircle, CheckCircle, Lightbulb, ShieldCheck, Printer, FileText } from 'lucide-react';

export const PetunjukTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <HelpCircle className="w-5 h-5 text-teal-700" />
          <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
            Petunjuk Penggunaan Aplikasi Raport SMP
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mb-6">
          Panduan langkah demi langkah implementasi Kurikulum Merdeka (Deep Learning 2025/2026) di SMP Negeri 7 Sentani.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 font-bold text-teal-900 text-sm">
              <span className="w-6 h-6 rounded-full bg-teal-700 text-white flex items-center justify-center text-xs">
                1
              </span>
              <span>Data Sekolah &amp; Logo</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Lengkapi identitas sekolah, nama Kepala Sekolah &amp; Wali Kelas beserta NIP, kelas, semester, tahun ajaran, dan tempat tanggal pembagian rapor. Unggah <strong>Logo Sekolah</strong> (untuk header aplikasi, Sampul Raport, &amp; sisi kanan kop Raport) serta <strong>Logo Pemda</strong> (khusus sisi kiri kop lembar Raport Hasil Belajar).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 font-bold text-teal-900 text-sm">
              <span className="w-6 h-6 rounded-full bg-teal-700 text-white flex items-center justify-center text-xs">
                2
              </span>
              <span>Data Siswa</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Isi data peserta didik satu per satu atau gunakan fitur <strong>Tempel CSV</strong> untuk impor massal (format: <code>NIS;NISN;Nama;L/P;Tempat Lahir;Tgl Lahir;Kelas</code>). NIS digunakan sebagai kunci unik pengaitan nilai.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 font-bold text-teal-900 text-sm">
              <span className="w-6 h-6 rounded-full bg-teal-700 text-white flex items-center justify-center text-xs">
                3
              </span>
              <span>TP &amp; Mata Pelajaran</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Tersedia 10 mata pelajaran baku Kurikulum Merdeka masing-masing dengan 5 Tujuan Pembelajaran (TP). Anda dapat menyesuaikan redaksi kalimat TP sesuai materi ajar semester berjalan atau menambah mapel baru.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 font-bold text-teal-900 text-sm">
              <span className="w-6 h-6 rounded-full bg-teal-700 text-white flex items-center justify-center text-xs">
                4
              </span>
              <span>Asessmen Nilai per TP</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Pilih mode <em>Entri per Siswa</em> (semua mapel untuk 1 siswa) atau <em>Entri per Mapel</em> (1 mapel untuk semua siswa). Skala nilai 0–100. Nilai Akhir dan deskripsi capaian kompetensi tertinggi &amp; terendah tersusun otomatis. Nilai &lt; 70 ditandai merah.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 font-bold text-teal-900 text-sm">
              <span className="w-6 h-6 rounded-full bg-teal-700 text-white flex items-center justify-center text-xs">
                5
              </span>
              <span>Ekskul, Kehadiran &amp; Kokurikuler</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Isi kegiatan ekstrakurikuler, ketidakhadiran (Sakit, Izin, Alpa), serta Kokurikuler per semester (<strong>1. P5</strong>, <strong>2. Field Trip</strong>, maupun tambahan manual). Di Semester Genap tersedia centangan lanjut/sama dengan Semester Ganjil, pembatalan centang jika tidak ada, serta centangan tambahan baru. Tersedia fitur <strong>🤖 Catatan Otomatis Wali Kelas</strong> dan opsi <strong>Keputusan Akhir Tahun</strong> di semester Genap.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 font-bold text-teal-900 text-sm">
              <span className="w-6 h-6 rounded-full bg-teal-700 text-white flex items-center justify-center text-xs">
                6
              </span>
              <span>Legger &amp; Cetak Raport</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Legger otomatis menghitung jumlah nilai, rata-rata, dan peringkat (rank) kelas. Di tab Cetak Raport, pilih dokumen <em>Raport</em> (1 siswa atau semua siswa sekaligus), <em>Sampul</em>, atau <em>Legger</em>. Klik <strong>Cetak / Simpan PDF</strong> untuk mencetak.
            </p>
          </div>
        </div>

        {/* Tips & Offline Note */}
        <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs sm:text-sm space-y-2">
          <div className="flex items-center gap-2 font-bold text-amber-900">
            <Lightbulb className="w-4 h-4 text-amber-600" />
            <span>Penyimpanan &amp; Cadangan Data (Backup):</span>
          </div>
          <p className="text-xs text-amber-900 leading-relaxed">
            Aplikasi berjalan 100% di peramban Anda dan menyimpan data di <strong>localStorage</strong> secara otomatis. Disarankan untuk menggunakan tombol <strong>Ekspor Backup (JSON)</strong> di Beranda setelah menyelesaikan pengisian nilai agar cadangan data aman dan dapat dipindahkan ke komputer lain sewaktu-waktu.
          </p>
        </div>
      </div>
    </div>
  );
};
