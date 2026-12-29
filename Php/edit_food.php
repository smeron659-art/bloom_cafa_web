
<?php
require_once "admin-auth.php";
requireAdmin();
require_once "conn.php";

$pdo->exec("USE bloom_cafe");

if (!isset($_GET["id"]) || !is_numeric($_GET["id"])) {
    die("Invalid food ID.");
}

$food_id = (int) $_GET["id"];

$sql = "SELECT * FROM foods WHERE food_id = :food_id";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    ":food_id" => $food_id
]);

$food = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$food) {
    die("Food not found.");
}

$sql = "SELECT category_id, category_name FROM categories";

$stmt = $pdo->query($sql);

$categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
?>

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Edit Food | Bloom Café</title>
    <link rel="stylesheet" href="../css/manage-foods.css">
    <link rel="stylesheet" href="../css/admin-nav.css">
</head>

<body class="admin-tools-page">

<?php $adminActivePage = "foods"; include "admin-nav.php"; ?>

<div class="container">

    <div class="page-header">
        <h1>Edit Food</h1>
        <p>Update the food information for Bloom Café.</p>
    </div>

    <div class="food-form-card">

        <h2>Update Food Information</h2>

        <form action="update_food.php" method="POST" enctype="multipart/form-data">

            <input
                type="hidden"
                name="food_id"
                value="<?= htmlspecialchars($food["food_id"]) ?>"
            >

            <div class="form-group">
                <label for="food_name">Food Name</label>
                <input
                    type="text"
                    id="food_name"
                    name="food_name"
                    value="<?= htmlspecialchars($food["food_name"]) ?>"
                    maxlength="150"
                    required
                >
            </div>

            <div class="form-group">
                <label for="category_id">Category</label>

                <select id="category_id" name="category_id" required>

                    <option value="">Select Category</option>

                    <?php foreach ($categories as $category): ?>

                        <option
                            value="<?= htmlspecialchars($category["category_id"]) ?>"
                            <?= $food["category_id"] == $category["category_id"] ? "selected" : "" ?>
                        >
                            <?= htmlspecialchars($category["category_name"]) ?>
                        </option>

                    <?php endforeach; ?>

                </select>
            </div>

            <div class="form-group">
                <label for="description">Description</label>
                <textarea
                    id="description"
                    name="description"
                ><?= htmlspecialchars($food["description"] ?? "") ?></textarea>
            </div>

            <div class="form-row">

                <div class="form-group">
                    <label for="price">Price</label>
                    <input
                        type="number"
                        id="price"
                        name="price"
                        value="<?= htmlspecialchars($food["price"]) ?>"
                        step="0.01"
                        min="0"
                        max="99999999.99"
                        required
                    >
                </div>

                <div class="form-group">
                    <label for="is_available">Availability</label>

                    <select id="is_available" name="is_available" required>

                        <option value="1" <?= $food["is_available"] == 1 ? "selected" : "" ?>>
                            Available
                        </option>

                        <option value="0" <?= $food["is_available"] == 0 ? "selected" : "" ?>>
                            Unavailable
                        </option>

                    </select>
                </div>

            </div>

            <div class="form-group">
                <label for="image">Food Image</label>
                <input
                    type="file"
                    id="image"
                    name="image"
                    accept="image/*"
                >

                <?php if (!empty($food["image"])): ?>
                    <p>Current image: <?= htmlspecialchars($food["image"]) ?></p>
                <?php endif; ?>
            </div>

            <button type="submit" class="submit-btn">
                Update Food
            </button>

            <a href="manage-foods.php" class="cancel-btn">
                Cancel
            </a>

        </form>

    </div>

</div>

</body>
</html>
