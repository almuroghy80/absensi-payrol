APLIKASI ABSENSI SMK AL INTISAB - PAKET PERBAIKAN LOGIN
======================================================

INSTALASI / PERBAIKAN LOGIN
1. Ekstrak folder absensi-smk-alintisab ke C:\xampp\htdocs\
2. Jalankan Apache dan MySQL dari XAMPP.
3. Buka http://localhost/phpmyadmin
4. Import database/absensi.sql (jika database belum dibuat).
5. Periksa config/config.php jika password MySQL XAMPP Anda tidak kosong.
6. Buka http://localhost/absensi-smk-alintisab/install.php untuk membuat atau memulihkan akun admin.
7. Login dengan username: admin dan password: admin123.
8. Jika berhasil, segera hapus install.php. File tersebut mengatur ulang password admin ke admin123 setiap kali dibuka.

CATATAN
- APP_URL sekarang dideteksi otomatis berdasarkan folder aplikasi di htdocs.
- Jika nama folder diganti, URL aplikasi mengikuti nama folder tersebut.
- Webcam browser berjalan di localhost atau HTTPS.
- face-api.js dan model wajah masih dimuat dari CDN sehingga memerlukan internet.
- MVP ini belum memiliki liveness detection/anti-foto. Uji dengan pengawasan petugas sebelum dipakai sebagai absensi resmi.
- Data biometrik wajah merupakan data pribadi sensitif; batasi akses, lindungi backup, dan tetapkan persetujuan serta masa retensi.
- Ekspor laporan menggunakan CSV UTF-8 yang dapat dibuka di Microsoft Excel.

PEMBARUAN PENGENALAN WAJAH
- Urutan pemuatan face-api.js dan skrip absensi telah diperbaiki agar tombol dapat merespons.
- Setelah tombol Aktifkan kamera ditekan, sistem mencari wajah dan mencoba mengenali secara otomatis.
- Jika wajah terdaftar dikenali, absensi dicatat satu kali per sesi kamera.
- Tombol Kenali wajah & absensi tetap tersedia untuk pemindaian manual.
- Untuk mencatat jam pulang pada hari yang sama, mulai sesi kamera baru setelah jam masuk tercatat.
- Model wajah dimuat dari CDN versi 0.22.2, sehingga koneksi internet tetap diperlukan.
