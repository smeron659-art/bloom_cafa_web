<?php

$isDirectRequest = isset($_SERVER["SCRIPT_FILENAME"]) &&
    realpath($_SERVER["SCRIPT_FILENAME"]) === __FILE__;

if ($isDirectRequest) {
    require_once "admin-auth.php";
    requireAdmin();
}

require_once "conn.php";
$pdo->exec("USE bloom_cafe");

$foods = [
    [
        "Classic Croissant",
        "pastries",
        "Buttery, flaky, and timeless.",
        4.50,
        "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=85"
    ],
    [
        "Blueberry Muffin",
        "pastries",
        "Bursting with fresh blueberries.",
        4.00,
        "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?auto=format&fit=crop&w=900&q=85"
    ],
    [
        "Chocolate Delight",
        "desserts",
        "Rich, moist, and decadent.",
        6.50,
        "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85"
    ],
    [
        "Cappuccino",
        "coffee",
        "Smooth espresso with creamy milk.",
        4.00,
        "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=900&q=85"
    ],
    [
        "Artisan Sourdough",
        "bread",
        "Slow-fermented and freshly baked.",
        7.00,
        "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?auto=format&fit=crop&w=900&q=85"
    ],
    [
        "Avocado Toast",
        "breakfast",
        "Fresh avocado on artisan toast.",
        8.50,
        "https://images.unsplash.com/photo-1525351484163-752941434d8?auto=format&fit=crop&w=900&q=85"
    ],
    [
        "Almond Croissant",
        "pastries",
        "Golden pastry filled with almond cream.",
        5.50,
        "https://images.unsplash.com/photo-1623334044303-241021148842?auto=format&fit=crop&w=900&q=85"
    ],
    [
        "Cinnamon Roll",
        "pastries",
        "Soft, sweet and beautifully spiced.",
        4.75,
        "https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=900&q=85"
    ],
    [
        "French Baguette",
        "bread",
        "Crispy crust with a soft center.",
        5.00,
        "https://images.unsplash.com/photo-1608198093002-ad4e005484f5?auto=format&fit=crop&w=900&q=85"
    ],
    [
        "Vanilla Latte",
        "coffee",
        "Espresso, silky milk and vanilla.",
        4.75,
        "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85"
    ],
    [
        "Pancake Stack",
        "breakfast",
        "Fluffy pancakes with fresh berries.",
        9.50,
        "https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=900&q=85"
    ],
    [
        "Strawberry Cheesecake",
        "desserts",
        "Creamy cheesecake with strawberry topping.",
        6.00,
        "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=85"
    ]
];

$categoryDescriptions = [
    "pastries" => "Bloom Cafe pastries",
    "desserts" => "Bloom Cafe desserts",
    "coffee" => "Bloom Cafe coffee",
    "bread" => "Bloom Cafe breads",
    "breakfast" => "Bloom Cafe breakfast foods"
];

$findCategory = $pdo->prepare(
    "SELECT category_id
     FROM categories
     WHERE LOWER(category_name) = LOWER(:category_name)
     LIMIT 1"
);
$addCategory = $pdo->prepare(
    "INSERT INTO categories (category_name, description)
     VALUES (:category_name, :description)"
);

$pdo->beginTransaction();

try {
    $categoryIds = [];
    foreach ($categoryDescriptions as $categoryName => $description) {
        $findCategory->execute([":category_name" => $categoryName]);
        $categoryId = $findCategory->fetchColumn();

        if ($categoryId === false) {
            $addCategory->execute([
                ":category_name" => $categoryName,
                ":description" => $description
            ]);
            $categoryId = $pdo->lastInsertId();
        }

        $categoryIds[$categoryName] = (int) $categoryId;
    }

    $findFood = $pdo->prepare(
        "SELECT food_id
         FROM foods
         WHERE category_id = :category_id
           AND LOWER(food_name) = LOWER(:food_name)
         LIMIT 1"
    );
    $addFood = $pdo->prepare(
        "INSERT INTO foods
            (category_id, food_name, description, price, image, is_available)
         VALUES
            (:category_id, :food_name, :description, :price, :image, 1)"
    );

    $inserted = 0;
    foreach ($foods as [$foodName, $categoryName, $description, $price, $image]) {
        $categoryId = $categoryIds[$categoryName];
        $findFood->execute([
            ":category_id" => $categoryId,
            ":food_name" => $foodName
        ]);

        if ($findFood->fetchColumn() !== false) {
            continue;
        }

        $addFood->execute([
            ":category_id" => $categoryId,
            ":food_name" => $foodName,
            ":description" => $description,
            ":price" => $price,
            ":image" => $image
        ]);
        $inserted++;
    }

    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    throw $e;
}

if ($isDirectRequest) {
    header("Content-Type: text/plain; charset=utf-8");
    echo $inserted . " starter foods inserted. Existing starter foods were left unchanged.";
}