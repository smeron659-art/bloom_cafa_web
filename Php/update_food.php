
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

$foodId = filter_var($_POST["food_id"] ?? null, FILTER_VALIDATE_INT);
$foodName = trim($_POST["food_name"] ?? "");
$categoryId = filter_var($_POST["category_id"] ?? null, FILTER_VALIDATE_INT);
$description = trim($_POST["description"] ?? "");
$priceInput = $_POST["price"] ?? "";
$availability = $_POST["is_available"] ?? "";

if (
    !$foodId ||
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

$foodStatement = $pdo->prepare(
    "SELECT food_id, image FROM foods WHERE food_id = :food_id"
);
$foodStatement->execute([":food_id" => $foodId]);
$food = $foodStatement->fetch();
if (!$food) {
    http_response_code(404);
    exit("Food not found.");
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
    $newImagePath = saveFoodImage($_FILES["image"] ?? null);
} catch (RuntimeException $e) {
    http_response_code(400);
    exit(htmlspecialchars($e->getMessage(), ENT_QUOTES, "UTF-8"));
}
$imagePath = $newImagePath ?? $food["image"];

$statement = $pdo->prepare(
    "UPDATE foods SET
        food_name = :food_name,
        category_id = :category_id,
        description = :description,
        price = :price,
        is_available = :is_available,
        image = :image
     WHERE food_id = :food_id"
);
$statement->execute([
    ":food_name" => $foodName,
    ":category_id" => $categoryId,
    ":description" => $description,
    ":price" => $priceInput,
    ":is_available" => $availability,
    ":image" => $imagePath,
    ":food_id" => $foodId
]);

header("Location: manage-foods.php?status=updated");
exit;
