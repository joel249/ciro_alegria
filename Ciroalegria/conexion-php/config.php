<?php
// backend-php/config.php

define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASSWORD', ''); // Deja vacío si no tienes contraseña en XAMPP/WAMP
define('DB_NAME', 'cetpro_db');

// Crear conexión
$conn = new mysqli(DB_HOST, DB_USER, DB_PASSWORD, DB_NAME);

// Verificar conexión
if ($conn->connect_error) {
    die("Conexión fallida: " . $conn->connect_error);
}

// Opcional: Establecer el juego de caracteres a UTF-8 para evitar problemas con acentos y ñ
$conn->set_charset("utf8mb4");

// Esta conexión ($conn) será usada en tus otros scripts PHP
?>