<?php

require_once "conn.php";

$pdo->exec("USE bloom_cafe");

$sql = "SELECT * FROM categories";

$stmt = $pdo->query($sql);

$categories = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo "<pre>";

print_r($categories);

echo "</pre>";

?>