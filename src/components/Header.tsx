import React from 'react';
import { TabKey, Sekolah } from '../types';
import {
  Home,
  School,
  Users,
  BookOpen,
  FileSpreadsheet,
  Award,
  CalendarCheck,
  Compass,
  TableProperties,
  Printer,
  HelpCircle,
} from 'lucide-react';

interface HeaderProps {
  sekolah: Sekolah;
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
}

const TABS: { id: TabKey; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Beranda', icon: <Home className="w-4 h-4" /> },
  { id: 'sekolah', label: 'Data Sekolah', icon: <School className="w-4 h-4" /> },
  { id: 'siswa', label: 'Data Siswa', icon: <Users className="w-4 h-4" /> },
  { id: 'tp', label: 'TP & Mapel', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'asessmen', label: 'Asessmen', icon: <FileSpreadsheet className="w-4 h-4" /> },
  { id: 'ekskul', label: 'Ekskul', icon: <Award className="w-4 h-4" /> },
  { id: 'hadir', label: 'Kehadiran', icon: <CalendarCheck className="w-4 h-4" /> },
  { id: 'p5', label: 'Kokurikuler P5', icon: <Compass className="w-4 h-4" /> },
  { id: 'legger', label: 'Legger', icon: <TableProperties className="w-4 h-4" /> },
  { id: 'cetak', label: 'Cetak Raport', icon: <Printer className="w-4 h-4" /> },
  { id: 'petunjuk', label: 'Petunjuk', icon: <HelpCircle className="w-4 h-4" /> },
];

export const Header: React.FC<HeaderProps> = ({ sekolah, activeTab, onTabChange }) => {
  return (
    <header className="no-print bg-gradient-to-r from-[#0b3d3f] via-[#0e7c86] to-[#12a5b0] text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row items-center gap-4">
        {/* Logo */}
        <div className="relative flex-shrink-0">
          {sekolah.logo ? (
            <img
              src={sekolah.logo}
              alt="Logo Sekolah"
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain bg-white rounded-full p-1.5 shadow-lg border-2 border-amber-300"
            />
          ) : (
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/15 border-2 border-white/30 flex items-center justify-center p-2 text-center text-xs font-bold text-amber-300 shadow-inner">
              <School className="w-10 h-10 text-white opacity-90" />
            </div>
          )}
        </div>

        {/* Title & Metadata */}
        <div className="text-center md:text-left flex-1">
          <div className="inline-flex items-center gap-1.5 bg-[#ffd43b] text-[#0b3d3f] text-xs font-extrabold uppercase px-3 py-0.5 rounded-full tracking-wider shadow-sm mb-1">
            <span>Kurikulum Merdeka</span>
            <span>•</span>
            <span>Deep Learning 2025/2026</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white drop-shadow-sm">
            APLIKASI RAPORT SMP
          </h1>
          <div className="text-base sm:text-lg font-bold text-teal-100">
            {sekolah.nama || 'SMP NEGERI 7 SENTANI'}
          </div>
          <p className="text-xs sm:text-sm text-teal-200 mt-0.5">
            Kelas {sekolah.kelas || 'VII A'} • Semester {sekolah.sem || 'Ganjil'} • Tahun Ajaran {sekolah.ta || '2025/2026'}
          </p>
        </div>
      </div>

      {/* Navigation Bar */}
      <nav className="bg-[#0b3d3f] border-t border-teal-800/60 sticky top-0 z-30 shadow-inner overflow-x-auto">
        <div className="max-w-7xl mx-auto px-2 flex justify-start lg:justify-center gap-1 py-1 min-w-max">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-t-md transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#ffd43b] text-[#0b3d3f] font-bold shadow'
                    : 'text-teal-100 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};
