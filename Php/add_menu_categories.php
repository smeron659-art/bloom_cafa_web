<?php

require_once "admin-auth.php";
requireAdmin();
require_once "conn.php";

$pdo->exec("USE bloom_cafe");

$categories = [
    "pastries",
    "coffee",
    "bread"
];

$sql = "INSERT INTO categories (category_name, description)
        SELECT :name, :description
        WHERE NOT EXISTS (
            SELECT 1 FROM categories
            WHERE category_name = :check_name
        )";

$stmt = $pdo->prepare($sql);

foreach ($categories as $category) {

    $stmt->execute([
        ":name" => $category,
        ":description" => "Bloom Cafe " . $category . " category",
        ":check_name" => $category
    ]);

}

echo "Menu categories checked successfully!";

?>