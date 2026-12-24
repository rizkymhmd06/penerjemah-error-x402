// Daftar error yang dikenali. Tambah baris baru untuk mengembangkan layanan.
export const DAFTAR = [
  { pola: /is not recognized|command not found/i, arti: "Perintah atau program tidak ditemukan", langkah: ["Periksa ejaan perintahnya", "Pasang programnya jika belum ada", "Tutup lalu buka lagi terminal"] },
  { pola: /ENOENT|cannot find path|no such file/i, arti: "File atau folder tidak ditemukan", langkah: ["Cek folder aktif dengan perintah pwd", "Pindah ke folder proyek dengan cd", "Periksa nama file"] },
  { pola: /EADDRINUSE/i, arti: "Port sedang dipakai program lain", langkah: ["Cari terminal yang masih menjalankan server", "Hentikan dengan Ctrl+C", "Jalankan lagi"] },
  { pola: /running scripts is disabled/i, arti: "PowerShell memblokir skrip", langkah: ["Jalankan: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned", "Buka lagi PowerShell"] },
  { pola: /Cannot find (module|package)|ERR_MODULE_NOT_FOUND/i, arti: "Pustaka yang dibutuhkan belum terpasang", langkah: ["Masuk ke folder proyek", "Jalankan npm ci"] },
  { pola: /EACCES|EPERM|access is denied/i, arti: "Tidak ada izin, atau file sedang dipakai", langkah: ["Tutup program yang membuka file itu", "Kerjakan di folder milik sendiri, misalnya Documents"] },
  { pola: /trustline is missing/i, arti: "Akun Stellar belum punya trustline USDC", langkah: ["Buka Stellar Lab (testnet)", "Jalankan operasi Change Trust untuk USDC"] },
  { pola: /not a git repository/i, arti: "Folder ini belum menjadi repositori Git", langkah: ["Masuk ke folder proyek", "Jika proyek baru, jalankan git init"] },
];
