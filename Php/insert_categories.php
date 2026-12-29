<?php

require_once "admin-auth.php";
requireAdmin();
require_once "conn.php";

$pdo->exec("USE bloom_cafe");

$sql = "INSERT INTO categories
        (category_name, description)
        VALUES
        (:name, :description)";

$stmt = $pdo->prepare($sql);
$stmt->execute([
    ":name" => "Breakfast",
    ":description" => "Breakfast meals and morning foods"
]);

$stmt->execute([
    ":name" => "Lunch",
    ":description" => "Lunch meals and dishes"
]);

$stmt->execute([
    ":name" => "Dinner",
    ":description" => "Dinner meals and special dishes"
]);
$stmt->execute([
    ":name" => "Drinks",
    ":description" => "Coffee, tea and fresh juices"
]);

$stmt->execute([
    ":name" => "Desserts",
    ":description" => "Cakes and sweet foods"
]);

echo "All categories inserted successfully!";

?>