# Kamus Istilah Serangga

Kamus istilah serangga dan entomologi berbahasa Indonesia, disusun oleh **Choirul Mahdianto** untuk situs [Informasi Serangga](https://www.informasiserangga.com).

- `data/istilah.json` — data induk seluruh istilah (sumber untuk situs, widget Blogger, dan naskah buku)
- `build.js` — membangun situs statis: beranda pencarian, satu halaman per istilah, halaman kategori, indeks A–Z, dan sitemap
- `assets/` — mesin pencari kamus dan widget sidebar Blogger
- `.github/workflows/pages.yml` — setiap perubahan di cabang `main` otomatis dibangun dan diterbitkan ke GitHub Pages

Format satu istilah: `["Istilah", "Padanan Inggris/Latin", "Kode kategori", "Definisi", ["Lihat juga", ...]]`

## Hak cipta

© Choirul Mahdianto. Seluruh isi kamus (istilah, definisi, dan susunannya) dilindungi hak cipta. Repositori ini bersifat publik hanya agar situs dapat diterbitkan; isi tidak boleh disalin, diterbitkan ulang, atau digunakan untuk tujuan komersial tanpa izin tertulis. Lihat `LICENSE.md`.
