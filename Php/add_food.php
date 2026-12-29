
<?php

require_once "admin-auth.php";
requireAdmin();
require_once "conn.php";
require_once "food-image.php";

$pdo->exec("USE bloom_cafe");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    exit("Invalid request method.");
}

$foodName = trim($_POST["food_name"] ?? "");
$categoryId = filter_var($_POST["category_id"] ?? null, FILTER_VALIDATE_INT);
$description = trim($_POST["description"] ?? "");
$priceInput = $_POST["price"] ?? "";
$availability = $_POST["is_available"] ?? "";

if (
    $foodName === "" ||
    strlen($foodName) > 150 ||
    !$categoryId ||
    !is_numeric($priceInput) ||
    !is_finite((float) $priceInput) ||
    (float) $priceInput < 0 ||
    (float) $priceInput > 99999999.99 ||
    !in_array($availability, ["0", "1"], true)
) {
    http_response_code(400);
    exit("Please enter a valid food name, category, price, and availability.");
}

$categoryStatement = $pdo->prepare(
    "SELECT category_id FROM categories WHERE category_id = :category_id"
);
$categoryStatement->execute([":category_id" => $categoryId]);
if (!$categoryStatement->fetch()) {
    http_response_code(400);
    exit("Please select an existing food category.");
}

try {
    $imagePath = saveFoodImage($_FILES["image"] ?? null);
} catch (RuntimeException $e) {
    http_response_code(400);
    exit(htmlspecialchars($e->getMessage(), ENT_QUOTES, "UTF-8"));
}

$statement = $pdo->prepare(
    "INSERT INTO foods
        (category_id, food_name, description, price, image, is_available)
     VALUES
        (:category_id, :food_name, :description, :price, :image, :is_available)"
);
$statement->execute([
    ":category_id" => $categoryId,
    ":food_name" => $foodName,
    ":description" => $description,
    ":price" => $priceInput,
    ":image" => $imagePath,
    ":is_available" => $availability
]);

header("Location: manage-foods.php?status=added");
exit;
