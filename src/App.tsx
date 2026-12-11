import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  AppState,
  TabKey,
  Sekolah,
  Siswa,
  Mapel,
  EkskulItem,
  HadirItem,
  P5Item,
  FieldTripItem,
  KokurikulerStudentConfig,
} from './types';
import {
  LS_KEY,
  blankState,
  DEFAULT_SEKOLAH,
  DEFAULT_MAPEL,
  defaultKokurikulerConfig,
  hasP5Content,
  hasFieldTripContent,
  normalizeKokurikulerConfig,
} from './constants';
import { Header } from './components/Header';
import { DashboardTab } from './components/DashboardTab';
import { SekolahTab } from './components/SekolahTab';
import { SiswaTab } from './components/SiswaTab';
import { MapelTPTab } from './components/MapelTPTab';
import { AsessmenTab } from './components/AsessmenTab';
import { EkskulTab } from './components/EkskulTab';
import { HadirTab } from './components/HadirTab';
import { P5Tab } from './components/P5Tab';
import { LeggerTab } from './components/LeggerTab';
import { CetakTab } from './components/CetakTab';
import { PetunjukTab } from './components/PetunjukTab';

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const blank = blankState();
        return {
          sekolah: { ...blank.sekolah, ...(parsed.sekolah || {}) },
          mapel: Array.isArray(parsed.mapel) && parsed.mapel.length ? parsed.mapel : blank.mapel,
          siswa: Array.isArray(parsed.siswa) ? parsed.siswa : [],
          nilai: parsed.nilai || {},
          ekskul: parsed.ekskul || {},
          hadir: parsed.hadir || {},
          p5: parsed.p5 || {},
          fieldTrip: parsed.fieldTrip || {},
          kokurikuler: parsed.kokurikuler || {},
          ui: { ...blank.ui, ...(parsed.ui || {}) },
        };
      }
    } catch (e) {
      console.error('Failed to load local state:', e);
    }
    return blankState();
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<any>(null);
  const saveTimerRef = useRef<any>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  // Save to localStorage with debounce
  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(state));
      } catch (err) {
        console.error('Error saving state to localStorage:', err);
      }
    }, 350);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [state]);

  // Tab change
  const handleTabChange = (tab: TabKey) => {
    setState((prev) => ({
      ...prev,
      ui: { ...prev.ui, tab },
    }));
  };

  // Seed sample data
  const handleSeedSample = () => {
    if (
      state.siswa.length > 0 &&
      !window.confirm(
        'Muat data contoh akan menimpa data siswa dan penilaian saat ini. Lanjutkan?'
      )
    ) {
      return;
    }

    const sampleSiswa: Siswa[] = [
      {
        nis: '2025001',
        nisn: '0123456011',
        nama: 'Yulius Wenda',
        jk: 'L',
        tl: 'Sentani',
        tgl: '12-03-2011',
        kelas: state.sekolah.kelas || 'VII A',
      },
      {
        nis: '2025002',
        nisn: '0123456022',
        nama: 'Sefnat Felle',
        jk: 'L',
        tl: 'Jayapura',
        tgl: '25-07-2011',
        kelas: state.sekolah.kelas || 'VII A',
      },
      {
        nis: '2025003',
        nisn: '0123456033',
        nama: 'Maria Yemima Tabuni',
        jk: 'P',
        tl: 'Sentani',
        tgl: '03-01-2012',
        kelas: state.sekolah.kelas || 'VII A',
      },
    ];

    const sampleNilai: Record<string, Record<string, string[]>> = {
      '2025001': {
        MP01: ['85', '88', '82', '86', '90'],
        MP02: ['82', '85', '80', '84', '83'],
        MP03: ['86', '84', '88', '85', '87'],
        MP04: ['78', '80', '75', '82', '79'],
        MP05: ['84', '86', '83', '85', '88'],
        MP06: ['80', '82', '79', '81', '83'],
        MP07: ['82', '80', '84', '81', '83'],
        MP08: ['88', '90', '86', '89', '91'],
        MP09: ['85', '83', '87', '86', '84'],
        MP10: ['82', '84', '81', '83', '85'],
      },
      '2025002': {
        MP01: ['80', '82', '79', '81', '84'],
        MP03: ['83', '81', '85', '82', '80'],
        MP04: ['72', '75', '70', '74', '71'],
        MP08: ['86', '88', '85', '87', '89'],
        MP10: ['80', '79', '82', '81', '83'],
      },
      '2025003': {
        MP01: ['87', '85', '89', '88', '90'],
        MP05: ['82', '84', '80', '83', '85'],
      },
    };

    const sampleEkskul: Record<string, EkskulItem[]> = {
      '2025001': [
        { nama: 'Pramuka', nilai: 'Baik' },
        { nama: 'Paskibra', nilai: 'Sangat Baik' },
        { nama: 'Futsal', nilai: 'Baik' },
      ],
      '2025002': [
        { nama: 'Pramuka', nilai: 'Baik' },
        { nama: '', nilai: '' },
        { nama: '', nilai: '' },
      ],
      '2025003': [
        { nama: 'Pramuka', nilai: 'Sangat Baik' },
        { nama: 'Tari Tradisional', nilai: 'Baik' },
        { nama: '', nilai: '' },
      ],
    };

    const sampleHadir: Record<string, HadirItem> = {
      '2025001': { s: 1, i: 2, a: 0, cat: '', auto: true, kep: '' },
      '2025002': {
        s: 0,
        i: 1,
        a: 2,
        cat: 'Tingkatkan kedisiplinan dan keberanian bertanya di kelas.',
        auto: false,
        kep: '',
      },
      '2025003': { s: '', i: '', a: '', cat: '', auto: true, kep: '' },
    };

    const sampleP5: Record<string, P5Item> = {
      '2025001': {
        projek: 'Kewirausahaan – Produk Olahan Sagu',
        desk:
          'Ananda mampu bekerja sama dalam tim dan menunjukkan kreativitas dalam mengolah potensi lokal menjadi produk bernilai.',
        pred: 'Sangat Baik',
      },
      '2025002': {
        projek: 'Gaya Hidup Berkelanjutan',
        desk:
          'Ananda aktif dalam kegiatan pemilahan sampah dan kampanye hidup bersih di lingkungan sekolah.',
        pred: 'Baik',
      },
      '2025003': { projek: '', desk: '', pred: '' },
    };

    const sampleFieldTrip: Record<string, FieldTripItem> = {
      '2025001': {
        kegiatan: 'Observasi Ekosistem & Budaya Lokal Papua',
        lokasi: 'Danau Sentani & Museum Loka Budaya Waena',
        desk:
          'Ananda aktif mengamati keanekaragaman ekosistem serta warisan budaya lokal dan mampu menyusun laporan pengamatan lapangan dengan runtut.',
        pred: 'Sangat Baik',
      },
      '2025002': {
        kegiatan: 'Observasi Ekosistem & Budaya Lokal Papua',
        lokasi: 'Danau Sentani & Museum Loka Budaya Waena',
        desk:
          'Ananda mengikuti rangkaian kunjungan lapangan dengan tertib serta mampu mencatat hasil pengamatan bersama kelompok.',
        pred: 'Baik',
      },
      '2025003': { kegiatan: '', lokasi: '', desk: '', pred: '' },
    };

    const sampleKokurikuler: Record<string, KokurikulerStudentConfig> = {};
    sampleSiswa.forEach((s) => {
      sampleKokurikuler[s.nis] = defaultKokurikulerConfig(
        sampleP5[s.nis],
        sampleFieldTrip[s.nis]
      );
    });

    setState((prev) => ({
      ...prev,
      siswa: sampleSiswa,
      nilai: sampleNilai,
      ekskul: sampleEkskul,
      hadir: sampleHadir,
      p5: sampleP5,
      fieldTrip: sampleFieldTrip,
      kokurikuler: sampleKokurikuler,
      ui: {
        ...prev.ui,
        asis: '2025001',
        eknis: '2025001',
        hdnis: '2025001',
        p5nis: '2025001',
        csis: '2025001',
      },
    }));

    showToast('✨ Data contoh berhasil dimuat.');
  };

  // Export JSON
  const handleExportJSON = () => {
    const data = {
      app: 'raport-smpn7sentani',
      version: '2025.1',
      exportedAt: new Date().toISOString(),
      state,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-raport-smpn7sentani-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('⬇️ Backup data berhasil diunduh.');
  };

  // Import JSON
  const handleImportJSON = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const obj = JSON.parse(e.target?.result as string);
        const imported = obj.state || obj;
        if (!imported || !imported.sekolah || !Array.isArray(imported.siswa)) {
          throw new Error('Format berkas backup tidak sesuai.');
        }
        setState({
          sekolah: { ...DEFAULT_SEKOLAH, ...(imported.sekolah || {}) },
          mapel: Array.isArray(imported.mapel) ? imported.mapel : DEFAULT_MAPEL,
          siswa: Array.isArray(imported.siswa) ? imported.siswa : [],
          nilai: imported.nilai || {},
          ekskul: imported.ekskul || {},
          hadir: imported.hadir || {},
          p5: imported.p5 || {},
          fieldTrip: imported.fieldTrip || {},
          kokurikuler: imported.kokurikuler || {},
          ui: { ...blankState().ui, ...(imported.ui || {}) },
        });
        showToast('⬆️ Berkas backup berhasil dipulihkan.');
      } catch (err) {
        alert('Gagal memproses berkas backup. Pastikan berkas JSON valid.');
      }
    };
    reader.readAsText(file);
  };

  // Reset All
  const handleResetAll = () => {
    if (
      window.confirm(
        'Kosongkan SEMUA data (siswa, nilai, pengaturan)? Tindakan ini tidak dapat dibatalkan.'
      )
    ) {
      setState(blankState());
      showToast('🗑️ Seluruh data telah dikosongkan.');
    }
  };

  // School updates
  const handleUpdateSekolah = (key: keyof Sekolah, value: string) => {
    setState((prev) => ({
      ...prev,
      sekolah: { ...prev.sekolah, [key]: value },
    }));
  };

  const handleUploadLogo = (dataUrl: string) => {
    setState((prev) => ({
      ...prev,
      sekolah: { ...prev.sekolah, logo: dataUrl },
    }));
    showToast('🖼️ Logo sekolah diperbarui.');
  };

  const handleRemoveLogo = () => {
    if (window.confirm('Hapus logo sekolah?')) {
      setState((prev) => ({
        ...prev,
        sekolah: { ...prev.sekolah, logo: '' },
      }));
      showToast('Logo sekolah telah dihapus.');
    }
  };

  const handleUploadLogoPemda = (dataUrl: string) => {
    setState((prev) => ({
      ...prev,
      sekolah: { ...prev.sekolah, logoPemda: dataUrl },
    }));
    showToast('🏛️ Logo Pemda diperbarui.');
  };

  const handleRemoveLogoPemda = () => {
    if (window.confirm('Hapus logo Pemda?')) {
      setState((prev) => ({
        ...prev,
        sekolah: { ...prev.sekolah, logoPemda: '' },
      }));
      showToast('Logo Pemda telah dihapus.');
    }
  };

  // Students updates
  const handleAddSiswa = () => {
    setState((prev) => {
      const used = new Set(prev.siswa.map((s) => String(s.nis).trim()).filter(Boolean));
      let seq = prev.siswa.length + 1;
      let nextNis = `2025${String(seq).padStart(3, '0')}`;
      while (used.has(nextNis)) {
        seq++;
        nextNis = `2025${String(seq).padStart(3, '0')}`;
      }
      const newSiswa: Siswa = {
        nis: nextNis,
        nisn: '',
        nama: '',
        jk: 'L',
        tl: '',
        tgl: '',
        kelas: prev.sekolah.kelas || 'VII A',
      };
      return {
        ...prev,
        siswa: [...prev.siswa, newSiswa],
      };
    });
    showToast('Siswa baru ditambahkan.');
  };

  const handleUpdateSiswa = (index: number, field: keyof Siswa, value: string) => {
    setState((prev) => {
      const copy = [...prev.siswa];
      const target = { ...copy[index] };
      const oldNis = String(target.nis);

      if (field === 'nis') {
        const newNis = String(value).trim();
        if (newNis && prev.siswa.some((x, j) => j !== index && String(x.nis) === newNis)) {
          alert('NIS tersebut sudah digunakan oleh siswa lain!');
          return prev;
        }

        const sameOldCount = prev.siswa.filter((x) => String(x.nis) === oldNis).length;
        // Migrate records key if NIS changed (including legacy empty-NIS student if unique)
        if (newNis && oldNis !== newNis && (oldNis !== '' || sameOldCount === 1)) {
          const newNilai = { ...prev.nilai };
          const newEkskul = { ...prev.ekskul };
          const newHadir = { ...prev.hadir };
          const newP5 = { ...prev.p5 };
          const newFieldTrip = { ...prev.fieldTrip };
          const newKokur = { ...prev.kokurikuler };

          if (newNilai[oldNis]) {
            newNilai[newNis] = newNilai[oldNis];
            delete newNilai[oldNis];
          }
          if (newEkskul[oldNis]) {
            newEkskul[newNis] = newEkskul[oldNis];
            delete newEkskul[oldNis];
          }
          if (newHadir[oldNis]) {
            newHadir[newNis] = newHadir[oldNis];
            delete newHadir[oldNis];
          }
          if (newP5[oldNis]) {
            newP5[newNis] = newP5[oldNis];
            delete newP5[oldNis];
          }
          if (newFieldTrip[oldNis]) {
            newFieldTrip[newNis] = newFieldTrip[oldNis];
            delete newFieldTrip[oldNis];
          }
          if (newKokur[oldNis]) {
            newKokur[newNis] = newKokur[oldNis];
            delete newKokur[oldNis];
          }

          target.nis = newNis;
          copy[index] = target;

          return {
            ...prev,
            siswa: copy,
            nilai: newNilai,
            ekskul: newEkskul,
            hadir: newHadir,
            p5: newP5,
            fieldTrip: newFieldTrip,
            kokurikuler: newKokur,
          };
        }
      }

      target[field] = value as any;
      copy[index] = target;
      return { ...prev, siswa: copy };
    });
  };

  const handleDeleteSiswa = (index: number) => {
    const s = state.siswa[index];
    if (!s) return;
    if (
      window.confirm(`Hapus "${s.nama || s.nis || 'siswa ini'}" beserta seluruh penilaiannya?`)
    ) {
      setState((prev) => {
        const nis = String(s.nis);
        const newNilai = { ...prev.nilai };
        const newEkskul = { ...prev.ekskul };
        const newHadir = { ...prev.hadir };
        const newP5 = { ...prev.p5 };
        const newFieldTrip = { ...prev.fieldTrip };
        const newKokur = { ...prev.kokurikuler };

        delete newNilai[nis];
        delete newEkskul[nis];
        delete newHadir[nis];
        delete newP5[nis];
        delete newFieldTrip[nis];
        delete newKokur[nis];

        const copy = prev.siswa.filter((_, i) => i !== index);
        return {
          ...prev,
          siswa: copy,
          nilai: newNilai,
          ekskul: newEkskul,
          hadir: newHadir,
          p5: newP5,
          fieldTrip: newFieldTrip,
          kokurikuler: newKokur,
        };
      });
      showToast('Siswa berhasil dihapus.');
    }
  };

  const handleDeleteAllSiswa = () => {
    if (window.confirm('Hapus SEMUA siswa beserta nilainya?')) {
      setState((prev) => ({
        ...prev,
        siswa: [],
        nilai: {},
        ekskul: {},
        hadir: {},
        p5: {},
        fieldTrip: {},
        kokurikuler: {},
      }));
      showToast('Semua data siswa dikosongkan.');
    }
  };

  const handleImportCSV = (csvText: string) => {
    const lines = csvText.trim().split(/\r?\n/);
    let addedCount = 0;

    setState((prev) => {
      const copy = [...prev.siswa];
      lines.forEach((line) => {
        const parts = line.split(/[;\t]/).map((p) => p.trim());
        if (parts.length >= 3 && parts[2]) {
          const nis = parts[0] || `S${Date.now() + addedCount}`;
          if (!copy.some((s) => String(s.nis) === nis)) {
            copy.push({
              nis,
              nisn: parts[1] || '',
              nama: parts[2] || '',
              jk: (parts[3] || 'L').toUpperCase().startsWith('P') ? 'P' : 'L',
              tl: parts[4] || '',
              tgl: parts[5] || '',
              kelas: parts[6] || prev.sekolah.kelas || 'VII A',
            });
            addedCount++;
          }
        }
      });
      return { ...prev, siswa: copy };
    });

    showToast(`Berhasil menambahkan ${addedCount} peserta didik.`);
  };

  // Subjects updates
  const handleAddMapel = () => {
    setState((prev) => {
      let n = prev.mapel.length + 1;
      let kode = `MP${String(n).padStart(2, '0')}`;
      while (prev.mapel.some((m) => m.kode === kode)) {
        n++;
        kode = `MP${String(n).padStart(2, '0')}`;
      }
      const newMapel: Mapel = {
        kode,
        nama: `Mata Pelajaran Baru ${kode}`,
        tp: ['', '', '', '', ''],
      };
      return {
        ...prev,
        mapel: [...prev.mapel, newMapel],
        ui: { ...prev.ui, amapel: kode },
      };
    });
    showToast('Mata pelajaran baru ditambahkan.');
  };

  const handleDeleteMapel = (kode: string) => {
    if (window.confirm(`Hapus mata pelajaran ${kode} beserta seluruh nilainya?`)) {
      setState((prev) => {
        const copy = prev.mapel.filter((m) => m.kode !== kode);
        const newNilai: Record<string, Record<string, string[]>> = {};
        Object.entries(prev.nilai).forEach(([nis, mapels]) => {
          if (mapels && typeof mapels === 'object') {
            newNilai[nis] = { ...(mapels as Record<string, string[]>) };
            delete newNilai[nis][kode];
          }
        });

        return {
          ...prev,
          mapel: copy,
          nilai: newNilai,
          ui: {
            ...prev.ui,
            amapel: copy.length ? copy[0].kode : '',
          },
        };
      });
      showToast(`Mapel ${kode} berhasil dihapus.`);
    }
  };

  const handleUpdateMapelNama = (kode: string, nama: string) => {
    setState((prev) => ({
      ...prev,
      mapel: prev.mapel.map((m) => (m.kode === kode ? { ...m, nama } : m)),
    }));
  };

  const handleUpdateMapelInisial = (kode: string, inisial: string) => {
    setState((prev) => ({
      ...prev,
      mapel: prev.mapel.map((m) =>
        m.kode === kode ? { ...m, inisial: inisial.toUpperCase() } : m
      ),
    }));
  };

  const handleUpdateTP = (kode: string, tpIndex: number, text: string) => {
    setState((prev) => ({
      ...prev,
      mapel: prev.mapel.map((m) => {
        if (m.kode !== kode) return m;
        const tpCopy = [...m.tp];
        tpCopy[tpIndex] = text;
        return { ...m, tp: tpCopy };
      }),
    }));
  };

  // Assessment score update
  const handleUpdateNilai = (nis: string, kode: string, tpIndex: number, val: string) => {
    setState((prev) => {
      const studentMapels = prev.nilai[nis] || {};
      const currentScores = studentMapels[kode]
        ? [...studentMapels[kode]]
        : ['', '', '', '', ''];
      while (currentScores.length < 5) currentScores.push('');
      currentScores[tpIndex] = val;

      return {
        ...prev,
        nilai: {
          ...prev.nilai,
          [nis]: {
            ...studentMapels,
            [kode]: currentScores,
          },
        },
      };
    });
  };

  // Extracurricular update
  const handleUpdateEkskul = (
    nis: string,
    index: number,
    field: keyof EkskulItem,
    value: string
  ) => {
    setState((prev) => {
      const currentList = prev.ekskul[nis] ? [...prev.ekskul[nis]] : [];
      while (currentList.length < 3) {
        currentList.push({ nama: '', nilai: '' });
      }
      currentList[index] = { ...currentList[index], [field]: value };
      return {
        ...prev,
        ekskul: {
          ...prev.ekskul,
          [nis]: currentList,
        },
      };
    });
  };

  // Attendance & homeroom note update
  const handleUpdateHadir = (nis: string, field: keyof HadirItem, value: any) => {
    setState((prev) => {
      const current = prev.hadir[nis] || {
        s: '',
        i: '',
        a: '',
        cat: '',
        auto: true,
        kep: '',
      };
      return {
        ...prev,
        hadir: {
          ...prev.hadir,
          [nis]: {
            ...current,
            [field]: value,
          },
        },
      };
    });
  };

  // P5 update
  const handleUpdateP5 = (nis: string, field: keyof P5Item, value: string) => {
    setState((prev) => {
      const current = prev.p5[nis] || { projek: '', desk: '', pred: '' };
      const updated = { ...current, [field]: value };
      const curCfg = normalizeKokurikulerConfig(
        prev.kokurikuler?.[nis],
        updated,
        prev.fieldTrip?.[nis]
      );
      if (hasP5Content(updated) && !curCfg.ganjil.p5Aktif) {
        curCfg.ganjil = { ...curCfg.ganjil, p5Aktif: true };
      }
      return {
        ...prev,
        p5: {
          ...prev.p5,
          [nis]: updated,
        },
        kokurikuler: {
          ...prev.kokurikuler,
          [nis]: curCfg,
        },
      };
    });
  };

  // Field Trip update
  const handleUpdateFieldTrip = (nis: string, field: keyof FieldTripItem, value: string) => {
    setState((prev) => {
      const current = prev.fieldTrip[nis] || { kegiatan: '', lokasi: '', desk: '', pred: '' };
      const updated = { ...current, [field]: value };
      const curCfg = normalizeKokurikulerConfig(
        prev.kokurikuler?.[nis],
        prev.p5?.[nis],
        updated
      );
      if (hasFieldTripContent(updated) && !curCfg.ganjil.fieldTripAktif) {
        curCfg.ganjil = { ...curCfg.ganjil, fieldTripAktif: true };
      }
      return {
        ...prev,
        fieldTrip: {
          ...prev.fieldTrip,
          [nis]: updated,
        },
        kokurikuler: {
          ...prev.kokurikuler,
          [nis]: curCfg,
        },
      };
    });
  };

  // Per-semester Kokurikuler config update
  const handleUpdateKokurikuler = (
    nis: string,
    updater: (current: KokurikulerStudentConfig) => KokurikulerStudentConfig
  ) => {
    setState((prev) => {
      const current = normalizeKokurikulerConfig(
        prev.kokurikuler?.[nis],
        prev.p5?.[nis],
        prev.fieldTrip?.[nis]
      );
      return {
        ...prev,
        kokurikuler: {
          ...prev.kokurikuler,
          [nis]: updater(current),
        },
      };
    });
  };

  const handleCopyKokurikulerToAll = (sourceNis: string, semView: 'Ganjil' | 'Genap') => {
    if (state.siswa.length <= 1) return;
    setState((prev) => {
      const srcP5 = prev.p5[sourceNis] || { projek: '', desk: '', pred: '' };
      const srcFT = prev.fieldTrip[sourceNis] || { kegiatan: '', lokasi: '', desk: '', pred: '' };
      const srcCfg = normalizeKokurikulerConfig(prev.kokurikuler?.[sourceNis], srcP5, srcFT);

      const nextP5 = { ...prev.p5 };
      const nextFT = { ...prev.fieldTrip };
      const nextKokur = { ...prev.kokurikuler };

      prev.siswa.forEach((s) => {
        if (s.nis === sourceNis) return;
        const targetCfg = normalizeKokurikulerConfig(
          nextKokur[s.nis],
          nextP5[s.nis],
          nextFT[s.nis]
        );

        if (semView === 'Ganjil') {
          const prevGanjilMap = new Map(targetCfg.ganjil.tambahan.map((it) => [it.id, it]));
          targetCfg.ganjil = {
            p5Aktif: srcCfg.ganjil.p5Aktif,
            fieldTripAktif: srcCfg.ganjil.fieldTripAktif,
            tambahanAktif: srcCfg.ganjil.tambahanAktif,
            tambahan: srcCfg.ganjil.tambahan.map((it) => {
              const ex = prevGanjilMap.get(it.id);
              return {
                ...it,
                desk: ex ? ex.desk : '',
                pred: ex ? ex.pred : '',
                aktifGenap: ex ? ex.aktifGenap : it.aktifGenap,
                samaDenganGanjil: ex ? ex.samaDenganGanjil : it.samaDenganGanjil,
                genapOverride: ex ? ex.genapOverride : undefined,
              };
            }),
          };
          const oldP5 = nextP5[s.nis] || { projek: '', desk: '', pred: '' };
          nextP5[s.nis] = { ...oldP5, projek: srcP5.projek };
          const oldFT = nextFT[s.nis] || { kegiatan: '', lokasi: '', desk: '', pred: '' };
          nextFT[s.nis] = { ...oldFT, kegiatan: srcFT.kegiatan, lokasi: srcFT.lokasi };
        } else {
          const prevGenapMap = new Map(targetCfg.genap.tambahan.map((it) => [it.id, it]));
          const srcCarryMap = new Map(
            srcCfg.ganjil.tambahan.map((it) => [it.id, it])
          );
          targetCfg.ganjil.tambahan = targetCfg.ganjil.tambahan.map((it) => {
            const srcCarry = srcCarryMap.get(it.id);
            if (!srcCarry) return it;
            return {
              ...it,
              aktifGenap: srcCarry.aktifGenap,
              samaDenganGanjil: srcCarry.samaDenganGanjil,
              genapOverride: srcCarry.genapOverride
                ? {
                    nama: srcCarry.genapOverride.nama,
                    kegiatan: srcCarry.genapOverride.kegiatan,
                    lokasi: srcCarry.genapOverride.lokasi,
                    desk: it.genapOverride?.desk || '',
                    pred: it.genapOverride?.pred || '',
                  }
                : it.genapOverride,
            };
          });
          targetCfg.genap = {
            ...targetCfg.genap,
            p5Aktif: srcCfg.genap.p5Aktif,
            p5SamaGanjil: srcCfg.genap.p5SamaGanjil,
            p5: {
              ...targetCfg.genap.p5,
              projek: srcCfg.genap.p5.projek,
            },
            fieldTripAktif: srcCfg.genap.fieldTripAktif,
            fieldTripSamaGanjil: srcCfg.genap.fieldTripSamaGanjil,
            fieldTrip: {
              ...targetCfg.genap.fieldTrip,
              kegiatan: srcCfg.genap.fieldTrip.kegiatan,
              lokasi: srcCfg.genap.fieldTrip.lokasi,
            },
            tambahanAktif: srcCfg.genap.tambahanAktif,
            tambahan: srcCfg.genap.tambahan.map((it) => {
              const ex = prevGenapMap.get(it.id);
              return {
                ...it,
                desk: ex ? ex.desk : '',
                pred: ex ? ex.pred : '',
              };
            }),
          };
        }
        nextKokur[s.nis] = targetCfg;
      });

      return {
        ...prev,
        p5: nextP5,
        fieldTrip: nextFT,
        kokurikuler: nextKokur,
      };
    });
    showToast(`Pilihan & judul kegiatan Semester ${semView} diterapkan ke semua siswa.`);
  };

  // UI field update
  const handleUpdateUi = (field: string, val: any) => {
    setState((prev) => ({
      ...prev,
      ui: { ...prev.ui, [field]: val },
    }));
  };

  // Print legger convenience action
  const handlePrintLegger = () => {
    setState((prev) => ({
      ...prev,
      ui: { ...prev.ui, tab: 'cetak', cdok: 'legger' },
    }));
    showToast('Membuka pratinjau Legger untuk dicetak...');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#eef5f5] text-[#12312f]">
      {/* App Header & Nav */}
      <Header
        sekolah={state.sekolah}
        activeTab={state.ui.tab}
        onTabChange={handleTabChange}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {state.ui.tab === 'dashboard' && (
          <DashboardTab
            state={state}
            onSeedSample={handleSeedSample}
            onExportJSON={handleExportJSON}
            onImportJSON={handleImportJSON}
            onResetAll={handleResetAll}
            onNavigate={handleTabChange}
          />
        )}

        {state.ui.tab === 'sekolah' && (
          <SekolahTab
            sekolah={state.sekolah}
            onUpdateSekolah={handleUpdateSekolah}
            onUploadLogo={handleUploadLogo}
            onRemoveLogo={handleRemoveLogo}
            onUploadLogoPemda={handleUploadLogoPemda}
            onRemoveLogoPemda={handleRemoveLogoPemda}
          />
        )}

        {state.ui.tab === 'siswa' && (
          <SiswaTab
            siswaList={state.siswa}
            defaultKelas={state.sekolah.kelas}
            onAddSiswa={handleAddSiswa}
            onUpdateSiswa={handleUpdateSiswa}
            onDeleteSiswa={handleDeleteSiswa}
            onDeleteAllSiswa={handleDeleteAllSiswa}
            onImportCSV={handleImportCSV}
          />
        )}

        {state.ui.tab === 'tp' && (
          <MapelTPTab
            mapelList={state.mapel}
            selectedKode={state.ui.amapel}
            onSelectMapel={(kode) => handleUpdateUi('amapel', kode)}
            onAddMapel={handleAddMapel}
            onDeleteMapel={handleDeleteMapel}
            onUpdateMapelNama={handleUpdateMapelNama}
            onUpdateMapelInisial={handleUpdateMapelInisial}
            onUpdateTP={handleUpdateTP}
          />
        )}

        {state.ui.tab === 'asessmen' && (
          <AsessmenTab
            amode={state.ui.amode}
            selectedSiswaNis={state.ui.asis}
            selectedMapelKode={state.ui.amapel}
            siswaList={state.siswa}
            mapelList={state.mapel}
            nilaiState={state.nilai}
            onModeChange={(mode) => handleUpdateUi('amode', mode)}
            onSelectSiswa={(nis) => handleUpdateUi('asis', nis)}
            onSelectMapel={(kode) => handleUpdateUi('amapel', kode)}
            onUpdateNilai={handleUpdateNilai}
          />
        )}

        {state.ui.tab === 'ekskul' && (
          <EkskulTab
            selectedNis={state.ui.eknis}
            siswaList={state.siswa}
            ekskulState={state.ekskul}
            onSelectSiswa={(nis) => handleUpdateUi('eknis', nis)}
            onUpdateEkskul={handleUpdateEkskul}
          />
        )}

        {state.ui.tab === 'hadir' && (
          <HadirTab
            selectedNis={state.ui.hdnis}
            siswaList={state.siswa}
            mapelList={state.mapel}
            hadirState={state.hadir}
            nilaiState={state.nilai}
            p5State={state.p5}
            fieldTripState={state.fieldTrip}
            kokurikulerState={state.kokurikuler}
            semester={state.sekolah.sem}
            onSelectSiswa={(nis) => handleUpdateUi('hdnis', nis)}
            onUpdateHadir={handleUpdateHadir}
          />
        )}

        {state.ui.tab === 'p5' && (
          <P5Tab
            selectedNis={state.ui.p5nis}
            siswaList={state.siswa}
            semester={state.sekolah.sem}
            p5State={state.p5}
            fieldTripState={state.fieldTrip}
            kokurikulerState={state.kokurikuler}
            onSelectSiswa={(nis) => handleUpdateUi('p5nis', nis)}
            onUpdateP5={handleUpdateP5}
            onUpdateFieldTrip={handleUpdateFieldTrip}
            onUpdateKokurikuler={handleUpdateKokurikuler}
            onCopyToAll={handleCopyKokurikulerToAll}
          />
        )}

        {state.ui.tab === 'legger' && (
          <LeggerTab
            siswaList={state.siswa}
            mapelList={state.mapel}
            nilaiState={state.nilai}
            hadirState={state.hadir}
            onPrintLegger={handlePrintLegger}
          />
        )}

        {state.ui.tab === 'cetak' && (
          <CetakTab
            state={state}
            onUpdateUi={handleUpdateUi}
            onShowToast={showToast}
          />
        )}

        {state.ui.tab === 'petunjuk' && <PetunjukTab />}
      </main>

      {/* Footer */}
      <footer className="no-print mt-auto border-t border-teal-100 bg-white/70 py-4 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto space-y-1">
          <p className="font-semibold text-slate-700">
            Aplikasi Raport SMP NEGERI 7 SENTANI &bull; NPSN 60300163 &bull; Kurikulum Merdeka (Deep Learning 2025/2026)
          </p>
          <p className="text-[11px] text-slate-400">
            Berjalan 100% offline di peramban Anda. Data aman dan tersimpan di penyimpanan lokal komputer ini.
          </p>
        </div>
      </footer>

      {/* Toast Banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#0b3d3f] text-white px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold shadow-xl border border-teal-500/30 flex items-center gap-2 animate-bounce-short"
        >
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
