# OSS MMR Office

Aplikasi administrasi internal satu pengguna: Mohammad Muchsin.

- Register Surat Masuk (8 kolom) dan Surat Keluar (7 kolom), CRUD, pencarian, filter bulan, template, impor dan export Excel.
- Agenda mingguan di dashboard. Minggu Senin–Minggu WIB, reset tampilan Senin 00.00 WIB (akhir Minggu malam), agenda minggu baru tampil mulai Senin 05.00 WIB. Agenda lama tidak dihapus dari database. Jadwal diinput manual.
- Login satu akun melalui Supabase Auth dan RLS berbasis UUID. Tidak ada public registration.

## Menjalankan

Lihat [setup](docs/SETUP.md). Jalankan npm install, npm test, npm run dev, npm run build. Jangan menyimpan password, data surat asli, atau secret key di GitHub.

## Format

Lihat [blueprint](docs/BLUEPRINT.md). Impor menggunakan template Excel, bukan file Word. Nomor register dibuat database, bukan menyalin nomor urut dari file. Template dan export memakai kolom yang sama. Pengirim/penerima dan tanggal/nomor surat dipisah di database, digabung di Excel.
