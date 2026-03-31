/**
 * Akselerasi Konektivitas dan Pertumbuhan Ekonomi Daerah melalui Pengembangan BRT, Kereta Komuter, Transportasi Perintis, dan Keselamatan Lalu Lintas
 * Dinas Perhubungan Provinsi Sumatera Utara
 */

function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Dinas Perhubungan Provinsi Sumatera Utara')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function normalizeName(text) {
  return String(text || "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findSheetByKabupaten(ss, kabupaten) {
  var target = normalizeName(kabupaten);
  if (!target) return null;

  var sheets = ss.getSheets();

  for (var i = 0; i < sheets.length; i++) {
    var n1 = normalizeName(sheets[i].getName());
    if (n1 === target) return sheets[i];
  }

  for (var j = 0; j < sheets.length; j++) {
    var n2 = normalizeName(sheets[j].getName()).replace(/^\d+\s+/, "");
    if (n2 === target) return sheets[j];
  }

  return null;
}

// FUNGSI SIMPAN DATA KE SPREADSHEET
function simpanUsulan(data) {
  try {
    // 1. Identifikasi Spreadsheetnya
    var ss = SpreadsheetApp.openById("1w4OWsvMGo2d6b3J9Ig8yJqzqxJK_nPTiOB_FufhCrTg");
    var sheet = findSheetByKabupaten(ss, data.kabupaten);
    var sheetName = sheet ? sheet.getName() : "DataUsulan";

    if (!sheet) {
      sheet = ss.getSheetByName(sheetName);
    }

    var expectedHeader = ["TANGGAL", "KABUPATEN/KOTA", "RUAS JALAN", "RAMBU (unit)", "MARKAH (unit)", "PAKU JALAN", "DELINEATOR", "LPJU", "ZoSS", "GUARDRAIL", "KETERANGAN", "STATUS"];

    // 2. Jika sheet belum ada, buat otomatis
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      // Header disesuaikan dengan urutan appendRow di bawah
      sheet.appendRow(expectedHeader);
      
      // Format Header biar cantik
      sheet.getRange(1, 1, 1, expectedHeader.length)
           .setBackground("#0f172a")
           .setFontColor("#ffffff")
           .setFontWeight("bold")
           .setHorizontalAlignment("center");
    } else {
      // Untuk sheet existing, jangan paksa ubah header karena bisa bentrok dengan merge/proteksi.
      if (sheet.getLastRow() === 0) {
        sheet.appendRow(expectedHeader);
      }
    }

    // 3. Simpan data (Pastikan nama properti data.xxx sesuai dengan yang dikirim dari HTML)
    sheet.appendRow([
      new Date(), 
      data.kabupaten || "-",
      data.ruas || "-", 
      Number(data.rambu) || 0, 
      Number(data.markah) || 0,
      Number(data.paku) || 0,
      Number(data.delineator) || 0,
      Number(data.lpju) || 0,
      Number(data.zoss) || 0,
      Number(data.guardrail) || 0,
      data.keterangan || "-",
      "MENUNGGU VERIFIKASI"
    ]);

    var rowSaved = sheet.getLastRow();
    
    return "BERHASIL: Data usulan tersimpan di sheet '" + sheetName + "' baris " + rowSaved + ".";
    
  } catch (e) {
    console.log("Error: " + e.toString());
    return "GAGAL simpanUsulan: " + e.toString();
  }
}