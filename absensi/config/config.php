<?php
// Konfigurasi database default XAMPP.
define('DB_HOST', 'localhost');
define('DB_NAME', 'absensi_smkalintisab');
define('DB_USER', 'root');
define('DB_PASS', '');
define('APP_NAME', 'Absensi SMK AL INTISAB');

// Deteksi otomatis alamat folder aplikasi berdasarkan lokasi instalasi di htdocs.
$projectRoot = realpath(dirname(__DIR__));
$documentRoot = isset($_SERVER['DOCUMENT_ROOT']) ? realpath($_SERVER['DOCUMENT_ROOT']) : false;
if ($projectRoot && $documentRoot) {
    $relativePath = str_replace('\\', '/', substr($projectRoot, strlen($documentRoot)));
    define('APP_URL', '/' . trim($relativePath, '/'));
} else {
    define('APP_URL', '/absensi-smk-alintisab');
}

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}
date_default_timezone_set('Asia/Jakarta');
