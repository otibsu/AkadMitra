# AkadMitra v2.2.0 — Fiqih Muamalah Digital

Aplikasi web statis berbahasa Indonesia untuk simulasi 12 jenis akad, penyusunan draf perjanjian, pencatatan kas, agenda jatuh tempo, dan laporan.

## Publikasi di GitHub Pages

1. Ekstrak ZIP. Jangan unggah ZIP sebagai satu berkas.
2. Buat repository GitHub, misalnya `akadmitra`.
3. Unggah seluruh isi folder hasil ekstrak ke root repository pada branch `main`. Pastikan `index.html`, `style.css`, `models.js`, `app.js`, `doc-templates.js`, dan `docx.js` berada sejajar, bukan dalam folder tambahan. Sertakan `.nojekyll` jika terlihat.
4. Commit berkas. Di repository pilih Settings → Pages.
5. Pada Build and deployment, pilih Source: Deploy from a branch, Branch: main, Folder: /(root), lalu Save.
6. Setelah deployment selesai, buka alamat Pages yang ditampilkan GitHub. Situs Pages biasa dapat diakses publik; periksa pengaturan akses sebelum publikasi.

Dokumentasi resmi: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Menjalankan secara lokal

Buka `index.html` di browser. Untuk pengalaman penyimpanan lokal dan clipboard yang konsisten, gunakan server HTTP statis, misalnya:

```bash
python -m http.server 8000
```

Buka http://localhost:8000. Tidak perlu database, API key, npm install atau build.

## Isi

- index.html — antarmuka responsif.
- style.css — tampilan.
- models.js — model perhitungan khusus 12 akad.
- app.js — navigasi, simulasi, riwayat, dokumen, pencatatan, laporan, cadangan.
- doc-templates.js — enam template ketentuan per akad, lima jenis objek dan redaksi penyelesaian gadai lama.
- docx.js — generator dokumen Word asli (Open XML).
- tests/check.cjs — uji hitungan lokal (Node.js).
- .nojekyll — penanda situs statis GitHub Pages.

Pengujian: dari root repository jalankan `node tests/check.cjs`.

## Data dan batasan

Data simulasi, catatan kas, dan agenda tersimpan pada localStorage browser. Data di URL situs AkadMitra yang sebelumnya diterbitkan tidak otomatis berpindah ke domain GitHub Pages. Jika diperlukan, ekspor cadangan JSON dari menu Pencatatan Kas di situs lama, lalu impor di situs baru; impor mengganti catatan lokal setelah konfirmasi. Identitas surat hanya ada di memori halaman sampai diekspor. Jangan memasukkan data sensitif di catatan kas. Simpan cadangan secara aman.

Agenda jatuh tempo bersifat manual, tanpa notifikasi otomatis. Laporan kas bukan laporan akuntansi atau jaminan laba. Draf surat bukan nasihat hukum atau penetapan kepatuhan syariah. Pastikan objek, hak, ketentuan dan risiko akad benar-benar nyata; tinjau bersama ahli hukum dan syariah sebelum digunakan. Referensi fatwa ada di menu Panduan.

## Pembaruan v2.1.0 — Template perjanjian

Patch dapat diterapkan pada AkadMitra v2.0.0 maupun v2.0.1; ekstrak dan timpa/unggah berkas menurut struktur folder. Favicon v2.0.1 ikut disertakan agar patch juga kompatibel dengan v2.0.0. Tidak perlu mengubah konfigurasi GitHub Pages, database, atau catatan kas lokal.

1. Pilih akad sesuai transaksi yang benar-benar dilakukan; kemudian buka Surat Perjanjian.
2. Pilih jenis objek utama dan latar belakang akad. Enam kolom ketentuan otomatis terisi sesuai akad dan objek; ubah penanda dalam kurung siku dengan data yang sebenarnya.
3. Jika mengganti jenis objek, redaksi buatan pengguna tetap dipertahankan. Gunakan Isi ulang template untuk mengembalikan enam kolom ke redaksi bawaan.
4. Jika terkait gadai lama, jelaskan kewajiban terdahulu, bukti penyelesaian dan pelepasan jaminan. Status belum selesai menandai surat sebagai draf rencana.
5. Lengkapi identitas, angka simulasi, bukti hak dan pemeriksaan akad. Pratinjau berubah otomatis seiring perubahan data. Tinjau seluruh pasal, kemudian cetak/PDF atau unduh Word sebagai draf.

**Catatan syariah:** rahn merupakan akad jaminan yang dikenal dalam fikih muamalah. Yang harus diperiksa antara lain manfaat yang disyaratkan karena pinjaman, hak atas objek, transaksi yang nyata, dan kewajiban lama. Mengganti nama gadai tidak otomatis menjadikan transaksi sesuai syariah. Pada ijarah harus ada hak manfaat nyata; untuk sub-sewa harus ada kewenangan menyewakan kembali. Syirkah memerlukan kontribusi modal nyata, laba aktual sesuai nisbah, serta kerugian usaha normal menurut porsi modal. Rujukan DSN-MUI: https://dsnmui.or.id/kategori/fatwa/ (Fatwa 167/DSN-MUI/IX/2026 tentang Akad Rahn dan Produk Rahn, serta fatwa terkait akad yang dipilih).

Tes lokal: 2.880 skenario simulasi dan 60 pasangan akad/jenis objek, pemeriksaan pembentukan draf, pembaruan template, serta status gadai lama.

## Pembaruan v2.2.0 — Surat profesional dan pratinjau langsung

Patch ini diterapkan setelah v2.1.0. Unggah berkas sesuai struktur folder dan timpa versi lama; `models.js`, `doc-templates.js`, favicon, serta pencatatan lokal tidak berubah.

- Pratinjau otomatis pada setiap perubahan formulir: tidak perlu tombol buat/perbarui surat atau menyimpan simulasi. Saat membuka surat, parameter aktif langsung digunakan.
- Identitas kedua pihak memakai tiga kolom (label, titik dua, nilai) tanpa garis tabel. Alamat beberapa baris, judul pasal, tanggal, serta tanda tangan ditata konsisten. Nomor surat dan identitas opsional tidak muncul jika kosong.
- Desktop: panel pratinjau tetap terlihat ketika formulir digulir. Pada layar sempit, gunakan pilihan Data surat / Pratinjau.
- Word (.docx) dan cetak/PDF menggunakan tata letak A4, margin kiri/kanan 22 mm dan atas/bawah 20 mm, Times New Roman, isi 11 pt, serta tabel identitas/tanda tangan tanpa garis. PDF dibuat melalui dialog cetak browser.
- Untuk penyuntingan bebas, klik **Sunting langsung**. Formulir dijeda selama mode manual; klik **Kembali ke otomatis** untuk membuat ulang dari data formulir (perlu konfirmasi jika sudah menyunting naskah). Perubahan parameter saat mode manual aktif memblokir ekspor sampai diselaraskan.
- Identitas surat tetap di memori halaman, tidak disimpan otomatis. Draf tetap perlu diperiksa sebelum digunakan.

Pengujian: `node tests/check.cjs`. Pemeriksaan tambahan dilakukan pada browser desktop, termasuk perubahan nama/alamat dan redaksi, posisi titik dua, pratinjau saat menggulir, mode sunting langsung, dan unduhan DOCX. Isi dokumen Word unduhan diperiksa menggunakan pembaca Open XML.
