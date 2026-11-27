# Konfigurasi OSS MMR — satu akun

1. Aktifkan project Supabase OSS MMR, lalu cadangkan database bila sudah berisi data.
2. Pada Authentication, nonaktifkan pendaftaran publik dan anonymous sign-in. Di Users, buat atau gunakan satu akun Mohammad Muchsin dengan alamat email yang dikuasai kantor, dan tetapkan password secara langsung di dashboard Auth. Jangan memasukkan password ke SQL, source code, atau variabel VITE.
3. Jalankan `supabase/schema.sql` di SQL Editor. Skema ini mempertahankan register dan jadwal yang sudah ada, serta mengganti kebijakan RLS lama. Sebelum pemberian akses, data sengaja tidak dapat diakses oleh akun biasa.
4. Salin UUID akun dari Authentication > Users. Jalankan di SQL Editor setelah mengganti placeholder berikut dengan UUID tersebut:

```sql
insert into public.office_account (singleton, user_id)
values (true, 'UUID_AKUN'::uuid)
on conflict (singleton) do update set user_id = excluded.user_id;
```

Akun lain (jika ada) tidak memiliki akses ke tabel administrasi. Jangan hapus akun lama sebelum memeriksa kepemilikan dan kebutuhan pemulihan data. 

5. Isi variabel konfigurasi Vercel atau lingkungan Vite:
   - VITE_SUPABASE_URL: URL project
   - VITE_SUPABASE_PUBLISHABLE_KEY: publishable key (bukan service role/secret key)
   - VITE_MMR_AUTH_EMAIL: email akun dari langkah 2 (identifier, bukan rahasia)
6. Instal dependency, build, lalu deploy. Login memakai ID `Mohammad Muchsin` dan password yang diatur pada Supabase.
7. Uji: login benar/salah, logout, refresh, akun lain ditolak, akses anonim ditolak, CRUD surat dan jadwal dengan tanggal/jam opsional kosong, export Excel, agenda WIB. Gunakan data uji, bukan data klien.

Password yang sudah dibagikan melalui chat sebaiknya diganti dengan password unik sebelum produksi. Jangan mengaktifkan pendaftaran umum.
