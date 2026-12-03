<?php
require_once __DIR__ . '/config/bootstrap.php';

// Buat atau pulihkan akun administrator awal.
// PENTING: hapus file install.php setelah berhasil digunakan.
$passwordHash = password_hash('admin123', PASSWORD_DEFAULT);
$sql = "INSERT INTO users (nama, username, password, role, aktif)
        VALUES ('Administrator', 'admin', ?, 'super_admin', 1)
        ON DUPLICATE KEY UPDATE
          nama = VALUES(nama),
          password = VALUES(password),
          role = 'super_admin',
          aktif = 1";
$stmt = $pdo->prepare($sql);
$stmt->execute([$passwordHash]);
?>
<!doctype html>
<html lang="id">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pemulihan akun - Absensi SMK AL INTISAB</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet"></head>
<body class="bg-light"><main class="container py-5"><div class="card mx-auto shadow-sm" style="max-width:620px"><div class="card-body p-4">
<h3 class="text-success">Akun administrator berhasil dibuat/dipulihkan.</h3>
<p>Gunakan akun berikut untuk masuk:</p><ul><li>Username: <strong>admin</strong></li><li>Password: <strong>admin123</strong></li></ul>
<div class="alert alert-warning">Demi keamanan, segera login, ubah password, lalu hapus file <code>install.php</code> dari folder aplikasi. Menjalankan file ini akan mengatur ulang password admin ke password awal.</div>
<a class="btn btn-primary" href="<?= htmlspecialchars(APP_URL . '/login.php', ENT_QUOTES, 'UTF-8') ?>">Buka halaman login</a>
</div></div></main></body></html>
