import React from 'react';
import { Sekolah } from '../types';
import { SEKOLAH_FIELDS } from '../constants';
import { School, Upload, Trash2, Image as ImageIcon, Landmark } from 'lucide-react';

interface SekolahTabProps {
  sekolah: Sekolah;
  onUpdateSekolah: (key: keyof Sekolah, value: string) => void;
  onUploadLogo: (dataUrl: string) => void;
  onRemoveLogo: () => void;
  onUploadLogoPemda: (dataUrl: string) => void;
  onRemoveLogoPemda: () => void;
}

export const SekolahTab: React.FC<SekolahTabProps> = ({
  sekolah,
  onUpdateSekolah,
  onUploadLogo,
  onRemoveLogo,
  onUploadLogoPemda,
  onRemoveLogoPemda,
}) => {
  const handleImageFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    onDone: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const MAX = 360;
        const scale = Math.min(1, MAX / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          let dataUrl = canvas.toDataURL('image/png');
          if (dataUrl.length > 500000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          }
          onDone(dataUrl);
        }
      };
      img.onerror = () => {
        alert('Berkas gambar tidak dapat dibaca.');
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* School Form Fields */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <School className="w-5 h-5 text-teal-700" />
          <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
            Data Sekolah &amp; Pengaturan Rapor
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mb-5">
          Semua isian di bawah otomatis dipakai pada Sampul, Legger, dan Raport Siswa.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SEKOLAH_FIELDS.map(([key, label]) => {
            const isSem = key === 'sem';
            return (
              <div key={key} className="flex flex-col">
                <label className="text-xs font-semibold text-slate-600 mb-1 tracking-wide uppercase">
                  {label}
                </label>
                {isSem ? (
                  <select
                    id={`sekolah-${key}`}
                    value={sekolah[key]}
                    onChange={(e) => onUpdateSekolah(key, e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 transition"
                  >
                    <option value="Ganjil">Ganjil</option>
                    <option value="Genap">Genap</option>
                  </select>
                ) : (
                  <input
                    id={`sekolah-${key}`}
                    type="text"
                    value={sekolah[key] || ''}
                    onChange={(e) => onUpdateSekolah(key, e.target.value)}
                    placeholder={`Masukkan ${label.toLowerCase()}`}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 transition"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Logos Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* School Logo */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <ImageIcon className="w-5 h-5 text-teal-700" />
            <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
              Logo Sekolah
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mb-4">
            Dipakai untuk <strong>logo aplikasi</strong>, <strong>Sampul / Cover Raport</strong>, dan sisi <strong>kanan</strong> kop Raport Hasil Belajar.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-slate-50/80 rounded-xl border border-slate-200">
            <div className="w-28 h-28 rounded-xl bg-white border border-slate-300 p-2 shadow-inner flex items-center justify-center flex-shrink-0">
              {sekolah.logo ? (
                <img
                  src={sekolah.logo}
                  alt="Logo Sekolah"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center text-slate-400 p-2">
                  <School className="w-9 h-9 mx-auto opacity-50 mb-1" />
                  <span className="text-[11px] block">Belum ada logo</span>
                </div>
              )}
            </div>

            <div className="space-y-3 text-center sm:text-left flex-1">
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                <label
                  htmlFor="input-upload-logo"
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition cursor-pointer shadow-sm"
                >
                  <Upload className="w-4 h-4" />
                  <span>Unggah Logo Sekolah</span>
                  <input
                    id="input-upload-logo"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageFile(e, onUploadLogo)}
                  />
                </label>

                {sekolah.logo && (
                  <button
                    type="button"
                    id="btn-remove-logo"
                    onClick={onRemoveLogo}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Format PNG, JPG, atau WebP (dikompresi otomatis).
              </p>
            </div>
          </div>
        </div>

        {/* Pemda Logo */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Landmark className="w-5 h-5 text-teal-700" />
            <h2 className="text-base sm:text-lg font-bold text-[#0b3d3f]">
              Logo Pemda
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mb-4">
            Khusus dicetak di sisi <strong>kiri</strong> kop lembar <strong>Raport Hasil Belajar</strong> (tidak tampil di header aplikasi maupun sampul).
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-slate-50/80 rounded-xl border border-slate-200">
            <div className="w-28 h-28 rounded-xl bg-white border border-slate-300 p-2 shadow-inner flex items-center justify-center flex-shrink-0">
              {sekolah.logoPemda ? (
                <img
                  src={sekolah.logoPemda}
                  alt="Logo Pemda"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center text-slate-400 p-2">
                  <Landmark className="w-9 h-9 mx-auto opacity-50 mb-1" />
                  <span className="text-[11px] block">Belum ada logo</span>
                </div>
              )}
            </div>

            <div className="space-y-3 text-center sm:text-left flex-1">
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                <label
                  htmlFor="input-upload-logo-pemda"
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition cursor-pointer shadow-sm"
                >
                  <Upload className="w-4 h-4" />
                  <span>Unggah Logo Pemda</span>
                  <input
                    id="input-upload-logo-pemda"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageFile(e, onUploadLogoPemda)}
                  />
                </label>

                {sekolah.logoPemda && (
                  <button
                    type="button"
                    id="btn-remove-logo-pemda"
                    onClick={onRemoveLogoPemda}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Format PNG, JPG, atau WebP (dikompresi otomatis).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
