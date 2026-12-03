<?php
require_once __DIR__.'/database.php';
function e($v){return htmlspecialchars((string)$v,ENT_QUOTES,'UTF-8');}
function url($p=''){return (APP_URL? rtrim(APP_URL,'/'): '').'/'.ltrim($p,'/');}
function logged_in(){return !empty($_SESSION['user']);}
function require_login(){if(!logged_in()){header('Location: '.url('login.php'));exit;}}
function require_role($roles){require_login(); if(!in_array($_SESSION['user']['role'],$roles,true)){http_response_code(403);die('Akses ditolak.');}}
function csrf(){if(empty($_SESSION['csrf']))$_SESSION['csrf']=bin2hex(random_bytes(32));return $_SESSION['csrf'];}
function check_csrf(){if(!hash_equals($_SESSION['csrf']??'',$_POST['csrf']??'')){http_response_code(419);die('Token keamanan tidak valid. Muat ulang halaman.');}}
function flash($m=null){if($m!==null){$_SESSION['flash']=$m;return;} $x=$_SESSION['flash']??'';unset($_SESSION['flash']);return $x;}
