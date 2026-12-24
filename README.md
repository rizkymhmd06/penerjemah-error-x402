# Penerjemah Error Pemula

Layanan berbayar x402 di Stellar: kirim pesan error terminal, terima artinya dalam bahasa Indonesia dan langkah perbaikannya. Harga $0,01 per panggilan.

## Fungsi untuk agent
Agent atau pemula mengirim `POST /paid` dengan `{"error": "..."}`. Error yang tidak dikenali (404) dan input tidak valid (400) tidak ditagih.

## Cara menjalankan
Butuh Node 22+.

1. `npm ci`
2. Isi alamat penerima (G...) di `wasit.config.json`
3. `npm test`
4. `npm start`
5. Cek gratis: `npx -y @wasit-dev/cli@0.8.0 run --read-only --start`

## Keterbatasan
Hanya mengenali error yang ada di `src/daftar-error.mjs`, tanpa AI.

Dibuat dari template wasit-labs/wasit-starter (lisensi MIT), dengan bantuan AI.
