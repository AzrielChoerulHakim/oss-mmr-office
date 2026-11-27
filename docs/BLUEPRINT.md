# Blueprint OSS MMR

## Surat Masuk
No | Tanggal Terima | Terima dari | Tanggal dan no. surat | Perihal | Dit. Kpd. | Lamp | Kode

Tanggal dan nomor surat disimpan terpisah; dalam Excel gunakan tanggal di baris pertama dan nomor surat di baris berikutnya. Tanggal yang diterima: YYYY-MM-DD, DD/MM/YYYY, tanggal Indonesia, atau tanggal numerik Excel.

## Surat Keluar
No | Tanggal Surat | Nomor surat | Dari Diterima kepada | Perihal | Lampiran | Kode

Pengirim dan penerima dipisahkan baris berisi tanda minus. Informasi diterima opsional ditandai Diterima:. Kode bebas (bisa tanggal atau klasifikasi), tidak diubah otomatis.

## Impor
Gunakan template. Pratinjau dan validasi seluruh baris sebelum menyimpan; duplikat identik dan duplikat tanggal/nomor/pihak dilewati. Nomor urut sumber diabaikan. Export mengikuti filter. Data DOCX asli tidak dimasukkan ke repository.

## Agenda
Dashboard menampilkan tujuh hari Senin–Minggu WIB. Minggu lama hilang dari tampilan tepat Senin 00.00 WIB; minggu baru ditampilkan mulai 05.00 WIB. Tanggal di luar minggu berjalan tetap tersimpan. Browser memeriksa waktu setiap detik dan ketika kembali aktif; tidak ada cron penghapusan atau pengisian otomatis. Saat aplikasi ditutup, periode dihitung kembali ketika dibuka. Input jadwal manual, perubahan atau penghapusan dapat dilakukan dari agenda saat tampil.

## Keamanan
Satu akun Mohammad Muchsin, Supabase Auth dan RLS office_account. Password bukan variabel frontend. Tidak ada modul perkara, dokumen, atau keuangan.
