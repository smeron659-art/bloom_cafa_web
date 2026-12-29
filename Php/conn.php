
<?php

$host = "localhost";
$username = "root";
$password = "";

try {
    $pdo = new PDO(
        "mysql:host=$host;charset=utf8mb4",
        $username,
        $password
    );
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
} catch (PDOException $e) {
    error_log("Bloom Cafe database connection failed: " . $e->getMessage());
    http_response_code(500);
    exit("Database connection failed. Check the XAMPP MySQL service and connection settings.");
}
