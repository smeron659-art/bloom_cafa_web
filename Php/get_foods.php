
<?php

require_once "conn.php";

$pdo->exec("USE bloom_cafe");

$sql = "SELECT
            foods.food_id,
            foods.category_id,
            foods.food_name,
            categories.category_name,
            foods.price,
            foods.is_available,
            foods.description,
            foods.image,
            foods.created_at,
            foods.updated_at
        FROM foods
        JOIN categories
        ON foods.category_id = categories.category_id
        ORDER BY foods.created_at DESC, foods.food_id DESC";

$stmt = $pdo->query($sql);

$foods = $stmt->fetchAll(PDO::FETCH_ASSOC);

if (($_GET["format"] ?? "") === "json") {
    header("Content-Type: application/json; charset=utf-8");
    header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");

    $menuFoods = [];
    foreach ($foods as $food) {
        if ((int) $food["is_available"] !== 1) {
            continue;
        }

        $image = $food["image"] ?? "";
        if ($image !== "" && !preg_match("#^(https?:)?//#i", $image)) {
            $image = "../Php/" . ltrim($image, "/");
        }

        $menuFoods[] = [
            "food_id" => (int) $food["food_id"],
            "category_id" => (int) $food["category_id"],
            "food_name" => $food["food_name"],
            "category_name" => $food["category_name"],
            "description" => $food["description"] ?? "",
            "price" => $food["price"],
            "image" => $image
        ];
    }

    echo json_encode([
        "success" => true,
        "foods" => $menuFoods
    ]);
    exit;
}

?>
