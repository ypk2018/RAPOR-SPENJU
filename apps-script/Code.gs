/**
 * ============================================================================
 * APLIKASI RAPORT SMP NEGERI 7 SENTANI — NPSN 60300163
 * Kurikulum Merdeka (Deep Learning 2025/2026)
 * Backend Google Apps Script (Code.gs)
 * ============================================================================
 * Cara Pemasangan:
 * 1. Buka Google Sheets baru (atau buka https://script.google.com).
 * 2. Klik menu Ekstensi > Apps Script.
 * 3. Salin seluruh isi file Code.gs ini ke file Code.gs di editor Apps Script.
 * 4. Buat file HTML baru bernama "Index" (Index.html), lalu salin isi Index.html.
 * 5. Simpan proyek (Ctrl+S).
 * 6. Untuk Web App: Klik Terapkan (Deploy) > Deployment baru > Aplikasi Web.
 *    - Jalankan sebagai: Saya (Me)
 *    - Yang memiliki akses: Siapa saja (Anyone) atau Hanya saya / Organisasi.
 * 7. Untuk dijalankan langsung dari Google Sheets: Muat ulang Google Sheets,
 *    lalu gunakan menu "📘 Raport SMPN 7 Sentani".
 * ============================================================================
 */

var APP_TITLE = 'Aplikasi Raport SMPN 7 Sentani - Kurikulum Merdeka 2025/2026';
var DB_SHEET_NAME = '_DB_STATE';
var PROP_SHEET_ID = 'RAPORT_SPREADSHEET_ID';
var CHUNK_SIZE = 40000; // Batas aman di bawah limit 50.000 karakter per sel Google Sheets

/**
 * Entry point Web App (GET)
 */
function doGet(e) {
  var template = HtmlService.createTemplateFromFile('Index');
  return template
    .evaluate()
    .setTitle(APP_TITLE)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * Menu otomatis saat script terpasang (bound) pada Google Sheets
 */
function onOpen() {
  try {
    var ui = SpreadsheetApp.getUi();
    ui.createMenu('📘 Raport SMPN 7 Sentani')
      .addItem('🌐 Buka Aplikasi Raport', 'openRaportModal')
      .addSeparator()
      .addItem('📊 Sinkronkan Data ke Sheet', 'menuSyncToSheets')
      .addItem('ℹ️ Info Database Spreadsheet', 'menuShowInfo')
      .addToUi();
  } catch (err) {
    // Abaikan jika dijalankan dalam konteks standalone tanpa UI Spreadsheet
  }
}

/**
 * Membuka antarmuka aplikasi di dalam dialog modal Google Sheets
 */
function openRaportModal() {
  var html = HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setWidth(1280)
    .setHeight(800);
  SpreadsheetApp.getUi().showModalDialog(html, APP_TITLE);
}

/**
 * Mendapatkan atau membuat Spreadsheet database secara otomatis
 * (mendukung mode bound Spreadsheet maupun standalone Web App)
 */
function getOrCreateSpreadsheet_() {
  var ss = null;
  try {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  } catch (e) {
    ss = null;
  }
  if (ss) return ss;

  var props = PropertiesService.getScriptProperties();
  var savedId = props.getProperty(PROP_SHEET_ID);
  if (savedId) {
    try {
      ss = SpreadsheetApp.openById(savedId);
      if (ss) return ss;
    } catch (err) {
      // ID lama tidak valid/terhapus, buat baru di bawah
    }
  }

  ss = SpreadsheetApp.create('Database Raport SMPN 7 Sentani (2025/2026)');
  props.setProperty(PROP_SHEET_ID, ss.getId());
  return ss;
}

/**
 * Memastikan sheet tersembunyi _DB_STATE tersedia
 */
function getDbSheet_(ss) {
  var sheet = ss.getSheetByName(DB_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(DB_SHEET_NAME);
    sheet.getRange(1, 1, 1, 3).setValues([['CHUNK_INDEX', 'UPDATED_AT', 'PAYLOAD_JSON']]);
    sheet.setFrozenRows(1);
    try {
      sheet.hideSheet();
    } catch (e) {
      // Tidak masalah jika satu-satunya sheet belum bisa di-hide
    }
  }
  return sheet;
}

/**
 * Memuat seluruh state aplikasi dari Google Sheets (_DB_STATE)
 */
function loadAppState() {
  try {
    var ss = getOrCreateSpreadsheet_();
    var sheet = ss.getSheetByName(DB_SHEET_NAME);
    var sheetUrl = ss.getUrl();

    if (!sheet || sheet.getLastRow() < 2) {
      return {
        ok: true,
        state: null,
        sheetUrl: sheetUrl,
        updatedAt: null
      };
    }

    var lastRow = sheet.getLastRow();
    var values = sheet.getRange(2, 1, lastRow - 1, 3).getValues();
    var chunks = [];
    var updatedAt = values[0][1] ? String(values[0][1]) : null;

    for (var i = 0; i < values.length; i++) {
      if (values[i][2] !== '' && values[i][2] !== null) {
        chunks.push(String(values[i][2]));
      }
    }

    if (chunks.length === 0) {
      return {
        ok: true,
        state: null,
        sheetUrl: sheetUrl,
        updatedAt: null
      };
    }

    var jsonStr = chunks.join('');
    var parsed = JSON.parse(jsonStr);

    return {
      ok: true,
      state: parsed,
      sheetUrl: sheetUrl,
      updatedAt: updatedAt
    };
  } catch (err) {
    return {
      ok: false,
      error: 'Gagal memuat data dari Spreadsheet: ' + err.message
    };
  }
}

/**
 * Menyimpan state aplikasi secara aman dengan LockService dan chunking
 */
function saveAppState(stateJson) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    if (typeof stateJson !== 'string') {
      stateJson = JSON.stringify(stateJson);
    }

    // Validasi JSON
    JSON.parse(stateJson);

    var ss = getOrCreateSpreadsheet_();
    var sheet = getDbSheet_(ss);
    var nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Asia/Jayapura', 'yyyy-MM-dd HH:mm:ss');

    var rows = [];
    for (var i = 0; i < stateJson.length; i += CHUNK_SIZE) {
      rows.push([
        rows.length + 1,
        nowStr,
        stateJson.substring(i, i + CHUNK_SIZE)
      ]);
    }
    if (rows.length === 0) {
      rows.push([1, nowStr, '{}']);
    }

    // Bersihkan isi lama (mulai baris 2) lalu tulis chunk baru
    var maxRows = sheet.getLastRow();
    if (maxRows >= 2) {
      sheet.getRange(2, 1, maxRows - 1, 3).clearContent();
    }
    sheet.getRange(2, 1, rows.length, 3).setValues(rows);

    return {
      ok: true,
      updatedAt: nowStr,
      sheetUrl: ss.getUrl(),
      chunks: rows.length
    };
  } catch (err) {
    return {
      ok: false,
      error: 'Gagal menyimpan data: ' + err.message
    };
  } finally {
    try {
      lock.releaseLock();
    } catch (e) {}
  }
}

/**
 * Menyinkronkan seluruh data ke sheet-sheet terstruktur yang rapi dan siap cetak/arsip:
 * - Sekolah
 * - Siswa
 * - Mapel_TP
 * - Nilai_TP
 * - Ekskul
 * - Kehadiran_P5
 * - Legger
 */
function syncToSheets(stateJson) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);

    var state = typeof stateJson === 'string' ? JSON.parse(stateJson) : stateJson;
    if (!state || !state.sekolah) {
      throw new Error('Data state tidak valid.');
    }

    // Simpan juga ke _DB_STATE agar sinkron
    saveAppState_(state);

    var ss = getOrCreateSpreadsheet_();
    var sekolah = state.sekolah || {};
    var mapelList = Array.isArray(state.mapel) ? state.mapel : [];
    var siswaList = Array.isArray(state.siswa) ? state.siswa : [];
    var nilaiState = state.nilai || {};
    var ekskulState = state.ekskul || {};
    var hadirState = state.hadir || {};
    var p5State = state.p5 || {};
    var fieldTripState = state.fieldTrip || {};
    var kokurState = state.kokurikuler || {};

    // 1. Sheet Sekolah
    writeTableSheet_(
      ss,
      'Sekolah',
      ['Parameter', 'Keterangan', 'Nilai'],
      [
        ['nama', 'Nama Sekolah', sekolah.nama || ''],
        ['npsn', 'NPSN', sekolah.npsn || ''],
        ['alamat', 'Alamat Sekolah', sekolah.alamat || ''],
        ['kel', 'Desa / Kelurahan', sekolah.kel || ''],
        ['kec', 'Kecamatan', sekolah.kec || ''],
        ['kab', 'Kabupaten / Kota', sekolah.kab || ''],
        ['prov', 'Provinsi', sekolah.prov || ''],
        ['telp', 'Telepon', sekolah.telp || ''],
        ['email', 'Email', sekolah.email || ''],
        ['web', 'Website', sekolah.web || ''],
        ['kepsek', 'Kepala Sekolah', sekolah.kepsek || ''],
        ['nipk', 'NIP Kepala Sekolah', sekolah.nipk || ''],
        ['wali', 'Wali Kelas', sekolah.wali || ''],
        ['nipw', 'NIP Wali Kelas', sekolah.nipw || ''],
        ['kelas', 'Kelas', sekolah.kelas || ''],
        ['fase', 'Fase', sekolah.fase || ''],
        ['sem', 'Semester', sekolah.sem || ''],
        ['ta', 'Tahun Ajaran', sekolah.ta || ''],
        ['ttg', 'Tempat & Tanggal Rapor', sekolah.ttg || '']
      ],
      '#0b3d3f'
    );

    // 2. Sheet Siswa
    var siswaRows = siswaList.map(function (s, idx) {
      return [
        idx + 1,
        String(s.nis || ''),
        String(s.nisn || ''),
        s.nama || '',
        s.jk || 'L',
        s.tl || '',
        s.tgl || '',
        s.kelas || sekolah.kelas || ''
      ];
    });
    writeTableSheet_(
      ss,
      'Siswa',
      ['No', 'NIS', 'NISN', 'Nama Peserta Didik', 'L/P', 'Tempat Lahir', 'Tanggal Lahir', 'Kelas'],
      siswaRows,
      '#0e7c86'
    );

    // 3. Sheet Mapel_TP
    var mapelRows = mapelList.map(function (m) {
      var tp = Array.isArray(m.tp) ? m.tp : [];
      return [
        m.kode || '',
        m.nama || '',
        tp[0] || '',
        tp[1] || '',
        tp[2] || '',
        tp[3] || '',
        tp[4] || ''
      ];
    });
    writeTableSheet_(
      ss,
      'Mapel_TP',
      ['Kode', 'Mata Pelajaran', 'TP 1', 'TP 2', 'TP 3', 'TP 4', 'TP 5'],
      mapelRows,
      '#0e7c86'
    );

    // 4. Sheet Nilai_TP
    var nilaiRows = [];
    siswaList.forEach(function (s) {
      mapelList.forEach(function (m) {
        var arr = (nilaiState[s.nis] && nilaiState[s.nis][m.kode]) ? nilaiState[s.nis][m.kode] : ['', '', '', '', ''];
        var na = hitungNAServer_(arr);
        var cap = hitungCapaianServer_(m.tp || [], arr, s.nama || '');
        nilaiRows.push([
          String(s.nis || ''),
          s.nama || '',
          m.kode || '',
          m.nama || '',
          arr[0] !== undefined ? arr[0] : '',
          arr[1] !== undefined ? arr[1] : '',
          arr[2] !== undefined ? arr[2] : '',
          arr[3] !== undefined ? arr[3] : '',
          arr[4] !== undefined ? arr[4] : '',
          na !== null ? na : '',
          cap
        ]);
      });
    });
    writeTableSheet_(
      ss,
      'Nilai_TP',
      ['NIS', 'Nama Siswa', 'Kode Mapel', 'Mata Pelajaran', 'TP 1', 'TP 2', 'TP 3', 'TP 4', 'TP 5', 'Nilai Akhir', 'Deskripsi Capaian'],
      nilaiRows,
      '#0b3d3f'
    );

    // 5. Sheet Ekskul
    var ekskulRows = [];
    siswaList.forEach(function (s) {
      var list = ekskulState[s.nis] || [];
      for (var i = 0; i < 3; i++) {
        var item = list[i] || { nama: '', nilai: '' };
        if (item.nama || item.nilai) {
          ekskulRows.push([String(s.nis || ''), s.nama || '', i + 1, item.nama || '', item.nilai || '']);
        }
      }
    });
    writeTableSheet_(
      ss,
      'Ekskul',
      ['NIS', 'Nama Siswa', 'Slot', 'Kegiatan Ekstrakurikuler', 'Predikat'],
      ekskulRows,
      '#0e7c86'
    );

    // 6. Sheet Kehadiran_P5
    var isGenap = sekolah.sem === 'Genap';
    var hadirP5Rows = siswaList.map(function (s) {
      var hd = hadirState[s.nis] || { s: '', i: '', a: '', cat: '', auto: true, kep: '' };
      var resolvedKokur = resolveKokurikulerServer_(s.nis, isGenap, p5State, fieldTripState, kokurState);
      var p5Entry = resolvedKokur.filter(function (k) { return k.key === 'p5'; })[0];
      var ftEntry = resolvedKokur.filter(function (k) { return k.key === 'fieldTrip'; })[0];
      var note = hd.auto
        ? getCatatanAutoServer_(s.nis, mapelList, nilaiState, hadirState, p5State, isGenap, fieldTripState, kokurState)
        : (hd.cat || '');
      return [
        String(s.nis || ''),
        s.nama || '',
        hd.s !== '' && hd.s !== undefined ? hd.s : '',
        hd.i !== '' && hd.i !== undefined ? hd.i : '',
        hd.a !== '' && hd.a !== undefined ? hd.a : '',
        hd.kep || '',
        p5Entry ? (p5Entry.judul || '') : '',
        p5Entry ? (p5Entry.pred || '') : '',
        p5Entry ? (p5Entry.desk || '') : '',
        ftEntry ? (ftEntry.judul || '') : '',
        ftEntry ? (ftEntry.lokasi || '') : '',
        ftEntry ? (ftEntry.pred || '') : '',
        ftEntry ? (ftEntry.desk || '') : '',
        note
      ];
    });
    writeTableSheet_(
      ss,
      'Kehadiran_P5',
      [
        'NIS',
        'Nama Siswa',
        'Sakit',
        'Izin',
        'Alpa',
        'Keputusan',
        'Projek P5',
        'Predikat P5',
        'Capaian P5',
        'Kegiatan Field Trip',
        'Lokasi Field Trip',
        'Predikat Field Trip',
        'Capaian Field Trip',
        'Catatan Wali Kelas'
      ],
      hadirP5Rows,
      '#0e7c86'
    );

    // 7. Sheet Legger
    var leggerHeaders = ['No', 'NIS', 'Nama Peserta Didik'];
    mapelList.forEach(function (m) {
      leggerHeaders.push(getMapelInisialServer_(m));
    });
    leggerHeaders.push('Jumlah', 'Rata-rata', 'Ranking', 'S', 'I', 'A');

    var tempLegger = siswaList.map(function (s) {
      var nas = mapelList.map(function (m) {
        return hitungNAServer_(nilaiState[s.nis] ? nilaiState[s.nis][m.kode] : null);
      });
      var valid = nas.filter(function (x) { return x !== null; });
      var jum = valid.reduce(function (acc, cur) { return acc + cur; }, 0);
      var rata = valid.length > 0 ? jum / valid.length : null;
      var hd = hadirState[s.nis] || { s: '', i: '', a: '' };
      return { s: s, nas: nas, jum: jum, rata: rata, hd: hd };
    });

    var sortedRatas = tempLegger
      .filter(function (r) { return r.rata !== null; })
      .map(function (r) { return r.rata; })
      .sort(function (a, b) { return b - a; });

    var leggerRows = tempLegger.map(function (r, idx) {
      var rank = r.rata !== null ? (sortedRatas.indexOf(r.rata) + 1) : '-';
      var row = [idx + 1, String(r.s.nis || ''), r.s.nama || ''];
      r.nas.forEach(function (na) {
        row.push(na !== null ? na : '-');
      });
      row.push(
        r.rata !== null ? r.jum : '-',
        r.rata !== null ? Number(r.rata.toFixed(2)) : '-',
        rank,
        r.hd.s || '',
        r.hd.i || '',
        r.hd.a || ''
      );
      return row;
    });
    writeTableSheet_(ss, 'Legger', leggerHeaders, leggerRows, '#0b3d3f');

    // Hapus Sheet1 bawaan kosong jika sudah ada sheet lain
    var defaultSheet1 = ss.getSheetByName('Sheet1');
    if (defaultSheet1 && ss.getSheets().length > 2 && defaultSheet1.getLastRow() === 0) {
      try {
        ss.deleteSheet(defaultSheet1);
      } catch (e) {}
    }

    return {
      ok: true,
      sheetUrl: ss.getUrl(),
      syncedAt: Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Asia/Jayapura', 'yyyy-MM-dd HH:mm:ss')
    };
  } catch (err) {
    return {
      ok: false,
      error: 'Gagal sinkronisasi ke Sheets: ' + err.message
    };
  } finally {
    try {
      lock.releaseLock();
    } catch (e) {}
  }
}

/**
 * Helper internal menyimpan ke _DB_STATE tanpa lock ulang
 */
function saveAppState_(state) {
  var stateJson = JSON.stringify(state);
  var ss = getOrCreateSpreadsheet_();
  var sheet = getDbSheet_(ss);
  var nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Asia/Jayapura', 'yyyy-MM-dd HH:mm:ss');

  var rows = [];
  for (var i = 0; i < stateJson.length; i += CHUNK_SIZE) {
    rows.push([rows.length + 1, nowStr, stateJson.substring(i, i + CHUNK_SIZE)]);
  }
  if (rows.length === 0) rows.push([1, nowStr, '{}']);

  var maxRows = sheet.getLastRow();
  if (maxRows >= 2) {
    sheet.getRange(2, 1, maxRows - 1, 3).clearContent();
  }
  sheet.getRange(2, 1, rows.length, 3).setValues(rows);
}

/**
 * Helper menulis tabel rapi ke sebuah sheet
 */
function writeTableSheet_(ss, sheetName, headers, rows, headerColor) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  } else {
    sheet.clear();
  }

  // Header
  var headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange
    .setBackground(headerColor || '#0b3d3f')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  sheet.setFrozenRows(1);

  if (rows && rows.length > 0) {
    // Format kolom NIS/NISN sebagai teks agar nol di depan tidak hilang
    var dataRange = sheet.getRange(2, 1, rows.length, headers.length);
    dataRange.setNumberFormat('@');
    dataRange.setValues(rows);
    dataRange.setVerticalAlignment('middle');
    dataRange.setBorder(true, true, true, true, true, true, '#cbd5e1', SpreadsheetApp.BorderStyle.SOLID);
  }

  for (var c = 1; c <= headers.length; c++) {
    try {
      sheet.autoResizeColumn(c);
    } catch (e) {}
  }
}

/**
 * Aksi menu Sheets: Sinkronkan data dari _DB_STATE ke tab-tab Sheets
 */
function menuSyncToSheets() {
  var ui = SpreadsheetApp.getUi();
  var res = loadAppState();
  if (!res.ok || !res.state) {
    ui.alert('Belum ada data tersimpan di database aplikasi. Silakan buka aplikasi dan simpan atau muat data contoh terlebih dahulu.');
    return;
  }
  var syncRes = syncToSheets(res.state);
  if (syncRes.ok) {
    ui.alert('Sinkronisasi berhasil pada ' + syncRes.syncedAt + '.\nSemua tab (Sekolah, Siswa, Mapel_TP, Nilai_TP, Ekskul, Kehadiran_P5, Legger) telah diperbarui.');
  } else {
    ui.alert('Gagal sinkronisasi: ' + syncRes.error);
  }
}

/**
 * Aksi menu Sheets: Menampilkan info Spreadsheet database
 */
function menuShowInfo() {
  var ss = getOrCreateSpreadsheet_();
  SpreadsheetApp.getUi().alert(
    'Database Raport SMP Negeri 7 Sentani\n\nNama File: ' + ss.getName() + '\nURL: ' + ss.getUrl()
  );
}

/**
 * Kalkulasi Nilai Akhir di sisi server (identik dengan client)
 */
function hitungNAServer_(nilaiArr) {
  if (!nilaiArr || !Array.isArray(nilaiArr)) return null;
  var nums = [];
  for (var i = 0; i < nilaiArr.length; i++) {
    var s = String(nilaiArr[i] !== undefined && nilaiArr[i] !== null ? nilaiArr[i] : '').trim();
    if (s !== '' && !isNaN(Number(s))) {
      nums.push(Number(s));
    }
  }
  if (!nums.length) return null;
  var sum = nums.reduce(function (a, b) { return a + b; }, 0);
  return Math.round(sum / nums.length);
}

/**
 * Kalkulasi Deskripsi Capaian Kompetensi di sisi server
 */
function getKategoriNilaiServer_(nilai) {
  if (nilai >= 85) return 'Sangat Baik';
  if (nilai >= 75) return 'Baik';
  if (nilai >= 70) return 'Cukup';
  return 'Perlu Bimbingan';
}

function cleanTPTextServer_(tp) {
  return String(tp || '').trim().replace(/[.;]+$/, '');
}

function ringkasDeskripsiTPServer_(tp) {
  var text = cleanTPTextServer_(tp);
  if (!text) return '';
  if (/^[A-Z][a-z]/.test(text)) {
    text = text.charAt(0).toLowerCase() + text.slice(1);
  }
  if (text.length > 48) {
    text = text
      .replace(/\s+dalam kehidupan sehari-hari(\s+di lingkungan sekolah dan masyarakat)?/gi, '')
      .replace(/\s+dalam kehidupan bermasyarakat,\s*berbangsa,\s*dan bernegara/gi, ' dalam kehidupan berbangsa')
      .replace(/\s+yang berkaitan dengan\s+/gi, ' ')
      .replace(/\s+yang dibaca dan didengar/gi, '')
      .replace(/\s+secara individu maupun kelompok/gi, '')
      .replace(/\s+sesuai tema serta media/gi, '')
      .replace(/\s+untuk menyelesaikan masalah/gi, '')
      .replace(/\s+dengan bahasa yang efektif dan santun/gi, '')
      .replace(/\s+dengan bahasa yang tepat/gi, '')
      .replace(/\s+dengan koordinasi yang baik/gi, '')
      .replace(/\s+secara mandiri dan kreatif/gi, '')
      .replace(/\s+secara aman,\s*etis,\s*dan produktif/gi, ' secara aman dan produktif')
      .replace(/\s+dalam aktivitas olahraga/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim()
      .replace(/[,;]+$/, '');
  }
  return text;
}

function formatTPClauseServer_(items) {
  var parts = items.map(function (it) { return ringkasDeskripsiTPServer_(it.deskripsiTP); }).filter(Boolean);
  if (!parts.length) return '';
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return parts[0] + ' serta ' + parts[1];
  return parts.slice(0, -1).join(', ') + ', serta ' + parts[parts.length - 1];
}

function hitungCapaianServer_(tpList, nilaiArr, namaSiswa) {
  if (!nilaiArr || !Array.isArray(nilaiArr) || !tpList || !tpList.length) return '';
  var items = [];
  var unscoredItems = [];
  for (var i = 0; i < tpList.length; i++) {
    var tpText = cleanTPTextServer_(tpList[i] || '');
    if (!tpText) continue;
    var s = String(nilaiArr[i] !== undefined && nilaiArr[i] !== null ? nilaiArr[i] : '').trim();
    if (s !== '' && !isNaN(Number(s))) {
      var val = Number(s);
      items.push({
        index: i,
        kodeTP: 'TP ' + (i + 1),
        deskripsiTP: tpText,
        nilai: val,
        kategori: getKategoriNilaiServer_(val)
      });
    } else {
      unscoredItems.push({
        kodeTP: 'TP ' + (i + 1),
        deskripsiTP: tpText
      });
    }
  }
  if (!items.length) return '';

  var sumScore = items.reduce(function (acc, it) { return acc + it.nilai; }, 0);
  var na = Math.round(sumScore / items.length);
  var kategoriUmum = getKategoriNilaiServer_(na);

  var sortedScores = items.map(function (it) { return it.nilai; }).sort(function (a, b) { return b - a; });
  var maxScore = sortedScores[0];
  var minScore = sortedScores[sortedScores.length - 1];

  var byDesc = function (a, b) { return (b.nilai - a.nilai) || (a.index - b.index); };
  var byAsc = function (a, b) { return (a.nilai - b.nilai) || (a.index - b.index); };
  var bimbingan = items.filter(function (it) { return it.kategori === 'Perlu Bimbingan'; }).sort(byAsc);

  var belumDinilaiClause = unscoredItems.length > 0
    ? '; serta belum dinilai dalam ' + formatTPClauseServer_(unscoredItems)
    : '';

  var sebutan = (namaSiswa && String(namaSiswa).trim()) ? ('Anak ' + String(namaSiswa).trim()) : 'Anak';

  if (items.length === 1) {
    var only = items[0];
    var onlyRingkas = ringkasDeskripsiTPServer_(only.deskripsiTP);
    if (only.kategori === 'Sangat Baik') {
      return sebutan + ' sangat menguasai dalam ' + onlyRingkas + belumDinilaiClause + '.';
    }
    if (only.kategori === 'Baik') {
      return sebutan + ' menguasai dengan baik dalam ' + onlyRingkas + belumDinilaiClause + '.';
    }
    if (only.kategori === 'Cukup') {
      return sebutan + ' cukup menguasai dalam ' + onlyRingkas + ' dan perlu penguatan' + belumDinilaiClause + '.';
    }
    return sebutan + ' perlu bimbingan dalam ' + onlyRingkas + belumDinilaiClause + '.';
  }

  if (maxScore === minScore) {
    if (minScore < 70) {
      return sebutan + ' perlu bimbingan menyeluruh pada ' + formatTPClauseServer_(items) + belumDinilaiClause + '.';
    }
    return sebutan + ' menguasai secara merata dengan kategori ' + kategoriUmum.toLowerCase() + ' pada ' + formatTPClauseServer_(items) + belumDinilaiClause + '.';
  }

  var topTPs = items.filter(function (it) { return it.nilai === maxScore; });
  var lowTPs = items.filter(function (it) { return it.nilai === minScore; });
  var midTPs = items.filter(function (it) { return it.nilai < maxScore && it.nilai > minScore; }).sort(byDesc);

  var midSolid = midTPs.filter(function (it) { return it.nilai >= 70; });
  var midStrong = midSolid.filter(function (it) { return it.nilai >= 75; });
  var midFair = midSolid.filter(function (it) { return it.nilai >= 70 && it.nilai < 75; });
  var lowFocus = bimbingan.length > 0 ? bimbingan : lowTPs;

  var clauses = [];
  if (maxScore >= 85) {
    clauses.push('paling menonjol dalam ' + formatTPClauseServer_(topTPs));
  } else if (maxScore >= 75) {
    clauses.push('paling baik dalam ' + formatTPClauseServer_(topTPs));
  } else if (maxScore >= 70) {
    clauses.push('cukup baik dalam ' + formatTPClauseServer_(topTPs));
  } else {
    clauses.push('relatif lebih baik dalam ' + formatTPClauseServer_(topTPs) + ' meski tetap perlu bimbingan');
  }

  if (midStrong.length) {
    clauses.push('menguasai ' + formatTPClauseServer_(midStrong));
  }
  if (midFair.length) {
    clauses.push('cukup pada ' + formatTPClauseServer_(midFair));
  }

  var lowClause = '';
  if (bimbingan.length > 0) {
    lowClause = 'namun perlu bimbingan pada ' + formatTPClauseServer_(lowFocus);
  } else if (minScore < 75) {
    lowClause = 'serta perlu penguatan pada ' + formatTPClauseServer_(lowTPs);
  } else {
    lowClause = 'serta masih dapat dioptimalkan pada ' + formatTPClauseServer_(lowTPs);
  }

  return sebutan + ' ' + clauses.join('; ') + '; ' + lowClause + belumDinilaiClause + '.';
}

function hasP5ContentServer_(item) {
  if (!item) return false;
  return Boolean(
    String(item.projek || '').trim() ||
    String(item.desk || '').trim() ||
    String(item.pred || '').trim()
  );
}

function hasFieldTripContentServer_(item) {
  if (!item) return false;
  return Boolean(
    String(item.kegiatan || '').trim() ||
    String(item.lokasi || '').trim() ||
    String(item.desk || '').trim() ||
    String(item.pred || '').trim()
  );
}

function resolveKokurikulerServer_(nis, isGenap, p5State, fieldTripState, kokurState) {
  var p5G = (p5State && p5State[nis]) || { projek: '', desk: '', pred: '' };
  var ftG = (fieldTripState && fieldTripState[nis]) || { kegiatan: '', lokasi: '', desk: '', pred: '' };
  var raw = kokurState && kokurState[nis];
  var ganjil = (raw && raw.ganjil) || {};
  var genap = (raw && raw.genap) || {};

  var ganjilP5Aktif = typeof ganjil.p5Aktif === 'boolean' ? ganjil.p5Aktif : hasP5ContentServer_(p5G);
  var ganjilFTAktif = typeof ganjil.fieldTripAktif === 'boolean' ? ganjil.fieldTripAktif : hasFieldTripContentServer_(ftG);

  var entries = [];
  if (!isGenap) {
    if (ganjilP5Aktif) {
      entries.push({ key: 'p5', shortLabel: 'P5', judul: p5G.projek || '', desk: p5G.desk || '', pred: p5G.pred || '' });
    }
    if (ganjilFTAktif) {
      entries.push({ key: 'fieldTrip', shortLabel: 'Field Trip', judul: ftG.kegiatan || '', lokasi: ftG.lokasi || '', desk: ftG.desk || '', pred: ftG.pred || '' });
    }
    if (ganjil.tambahanAktif && Array.isArray(ganjil.tambahan)) {
      ganjil.tambahan.forEach(function (it, idx) {
        entries.push({
          key: it.id || ('custom-ganjil-' + idx),
          shortLabel: (it.nama && String(it.nama).trim()) || ('Kokurikuler ' + (idx + 1)),
          judul: it.kegiatan || '',
          lokasi: it.lokasi || '',
          desk: it.desk || '',
          pred: it.pred || ''
        });
      });
    }
  } else {
    var p5Sama = typeof genap.p5SamaGanjil === 'boolean' ? genap.p5SamaGanjil : (ganjilP5Aktif && hasP5ContentServer_(p5G));
    var genapP5 = genap.p5 || { projek: '', desk: '', pred: '' };
    var genapP5Aktif = typeof genap.p5Aktif === 'boolean'
      ? genap.p5Aktif
      : (p5Sama ? (ganjilP5Aktif && hasP5ContentServer_(p5G)) : hasP5ContentServer_(genapP5));
    if (genapP5Aktif) {
      var p5Src = p5Sama ? p5G : genapP5;
      entries.push({ key: 'p5', shortLabel: 'P5', judul: p5Src.projek || '', desk: p5Src.desk || '', pred: p5Src.pred || '' });
    }

    var ftSama = typeof genap.fieldTripSamaGanjil === 'boolean' ? genap.fieldTripSamaGanjil : (ganjilFTAktif && hasFieldTripContentServer_(ftG));
    var genapFT = genap.fieldTrip || { kegiatan: '', lokasi: '', desk: '', pred: '' };
    var genapFTAktif = typeof genap.fieldTripAktif === 'boolean'
      ? genap.fieldTripAktif
      : (ftSama ? (ganjilFTAktif && hasFieldTripContentServer_(ftG)) : hasFieldTripContentServer_(genapFT));
    if (genapFTAktif) {
      var ftSrc = ftSama ? ftG : genapFT;
      entries.push({ key: 'fieldTrip', shortLabel: 'Field Trip', judul: ftSrc.kegiatan || '', lokasi: ftSrc.lokasi || '', desk: ftSrc.desk || '', pred: ftSrc.pred || '' });
    }

    if (ganjil.tambahanAktif && Array.isArray(ganjil.tambahan)) {
      ganjil.tambahan.forEach(function (it, idx) {
        if (!it.aktifGenap) return;
        var samaG = it.samaDenganGanjil !== undefined ? it.samaDenganGanjil : true;
        var src = (samaG || !it.genapOverride) ? it : it.genapOverride;
        entries.push({
          key: it.id || ('custom-carry-' + idx),
          shortLabel: (src.nama && String(src.nama).trim()) || (it.nama && String(it.nama).trim()) || 'Kokurikuler Lanjutan',
          judul: src.kegiatan || '',
          lokasi: src.lokasi || '',
          desk: src.desk || '',
          pred: src.pred || ''
        });
      });
    }
    if (genap.tambahanAktif && Array.isArray(genap.tambahan)) {
      genap.tambahan.forEach(function (it, idx) {
        entries.push({
          key: it.id || ('custom-genap-' + idx),
          shortLabel: (it.nama && String(it.nama).trim()) || ('Kokurikuler Baru ' + (idx + 1)),
          judul: it.kegiatan || '',
          lokasi: it.lokasi || '',
          desk: it.desk || '',
          pred: it.pred || ''
        });
      });
    }
  }
  return entries;
}

/**
 * Generator Catatan Otomatis Wali Kelas di sisi server
 */
function getCatatanAutoServer_(nis, mapelList, nilaiState, hadirState, p5State, isGenap, fieldTripState, kokurState) {
  var hd = hadirState[nis] || { s: '', i: '', a: '', kep: '' };
  var parts = [];

  var sum = 0;
  var cnt = 0;
  mapelList.forEach(function (m) {
    var na = hitungNAServer_(nilaiState[nis] ? nilaiState[nis][m.kode] : null);
    if (na !== null) {
      sum += na;
      cnt++;
    }
  });

  if (cnt > 0) {
    var r = Math.round(sum / cnt);
    if (r >= 85) {
      parts.push('Ananda menunjukkan prestasi belajar yang sangat baik semester ini dengan rata-rata ' + r + '.');
    } else if (r >= 75) {
      parts.push('Ananda menunjukkan hasil belajar yang baik dengan rata-rata ' + r + '; pertahankan prestasinya.');
    } else if (r >= 65) {
      parts.push('Hasil belajar Ananda cukup dengan rata-rata ' + r + '; tingkatkan ketekunan dan disiplin belajar.');
    } else {
      parts.push('Ananda perlu bimbingan dan motivasi belajar lebih lanjut dengan rata-rata ' + r + '.');
    }
  }

  var sn = Number(String(hd.s || '').trim()) || 0;
  var iz = Number(String(hd.i || '').trim()) || 0;
  var an = Number(String(hd.a || '').trim()) || 0;
  var hasAbs = [hd.s, hd.i, hd.a].some(function (x) {
    return String(x !== undefined && x !== null ? x : '').trim() !== '';
  });

  if (hasAbs) {
    if (an > 0) {
      parts.push(
        'Tingkatkan kehadiran dan kedisiplinan; tercatat ' + an + ' hari tanpa keterangan' +
        (sn + iz > 0 ? ' (sakit ' + sn + ' hari, izin ' + iz + ' hari)' : '') + '.'
      );
    } else if (sn + iz > 0) {
      parts.push('Kehadiran Ananda baik (sakit ' + sn + ' hari, izin ' + iz + ' hari).');
    } else {
      parts.push('Kehadiran Ananda sangat baik, tanpa ketidakhadiran.');
    }
  }

  var activeKokur = resolveKokurikulerServer_(nis, isGenap, p5State, fieldTripState, kokurState).filter(function (it) {
    return Boolean(it.pred);
  });
  if (activeKokur.length === 1) {
    parts.push('Pada kegiatan kokurikuler (' + activeKokur[0].shortLabel + '), Ananda meraih predikat "' + activeKokur[0].pred + '".');
  } else if (activeKokur.length > 1) {
    var listStr = activeKokur.map(function (it, i) {
      return i === activeKokur.length - 1
        ? 'serta "' + it.pred + '" pada ' + it.shortLabel
        : '"' + it.pred + '" pada ' + it.shortLabel;
    }).join(activeKokur.length === 2 ? ' ' : ', ');
    parts.push('Pada kegiatan kokurikuler, Ananda meraih predikat ' + listStr + '.');
  }

  if (isGenap) {
    if (hd.kep === 'Naik Kelas') {
      parts.push('Selamat, Ananda dinyatakan NAIK KELAS. Pertahankan semangat belajar dan teruslah berkarya!');
    } else if (hd.kep === 'Tinggal Kelas') {
      parts.push('Ananda dinyatakan TINGGAL KELAS; jadikan ini evaluasi untuk bangkit dan lebih giat lagi.');
    } else if (hd.kep === 'Lulus') {
      parts.push('Selamat, Ananda dinyatakan LULUS. Raih cita-cita setinggi langit dan jadilah kebanggaan sekolah!');
    } else if (hd.kep === 'Tidak Lulus') {
      parts.push('Ananda dinyatakan TIDAK LULUS tahun ini; tetap semangat, kegagalan adalah awal keberhasilan.');
    } else {
      parts.push('Hasil belajar semester genap ini menjadi bahan pertimbangan penentuan kenaikan kelas/kelulusan.');
    }
  } else {
    parts.push('Tetap semangat dan raih prestasi yang lebih baik lagi di semester genap.');
  }

  return parts.join(' ');
}

function getMapelInisialServer_(m) {
  if (!m) return '';
  var custom = (m.inisial || '').trim();
  if (custom) return custom.toUpperCase();

  var nama = (m.nama || '').trim();
  if (!nama) return m.kode || '';

  var lower = nama.toLowerCase();
  if (lower.indexOf('agama') !== -1 && lower.indexOf('budi pekerti') !== -1) return 'PABP';
  if (lower.indexOf('agama') !== -1) return 'PAI';
  if (lower.indexOf('pancasila') !== -1 && lower.indexOf('kewarganegaraan') !== -1) return 'PPKN';
  if (lower.indexOf('pancasila') !== -1) return 'PP';
  if (lower.indexOf('bahasa indonesia') !== -1) return 'BIND';
  if (lower.indexOf('matematika') !== -1) return 'MTK';
  if (lower.indexOf('ilmu pengetahuan alam') !== -1) return 'IPA';
  if (lower.indexOf('ilmu pengetahuan sosial') !== -1) return 'IPS';
  if (lower.indexOf('bahasa inggris') !== -1) return 'BING';
  if (lower.indexOf('pjok') !== -1 || lower.indexOf('jasmani') !== -1) return 'PJOK';
  if (lower.indexOf('seni budaya') !== -1 && lower.indexOf('prakarya') !== -1) return 'SBDP';
  if (lower.indexOf('seni budaya') !== -1) return 'SBK';
  if (lower.indexOf('prakarya') !== -1) return 'PKY';
  if (lower.indexOf('teknologi informasi') !== -1 || /\(tik\)/i.test(nama)) return 'TIK';
  if (lower.indexOf('informatika') !== -1) return 'INF';
  if (lower.indexOf('muatan lokal') !== -1 || lower.indexOf('mulok') !== -1) return 'MLK';
  if (lower.indexOf('bimbingan') !== -1 && lower.indexOf('konseling') !== -1) return 'BK';
  if (lower.indexOf('bahasa daerah') !== -1) return 'BDA';

  var parenMatch = nama.match(/\(([A-Za-z0-9]{2,6})\)/);
  if (parenMatch) return parenMatch[1].toUpperCase();

  var stopWords = { dan: 1, atau: 1, yang: 1, di: 1, ke: 1, dari: 1, untuk: 1, dalam: 1, pada: 1, serta: 1 };
  var words = nama
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(function (w) { return w && !stopWords[w.toLowerCase()]; });

  if (words.length >= 2) {
    return words.map(function (w) { return w.charAt(0).toUpperCase(); }).join('').slice(0, 5);
  }
  if (words.length === 1) {
    return words[0].slice(0, 4).toUpperCase();
  }
  return m.kode || '';
}
