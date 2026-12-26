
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

    echo "Connected successfully!";

} catch (PDOException $e) {

    die("Connection failed: " . $e->getMessage());

}

?>
