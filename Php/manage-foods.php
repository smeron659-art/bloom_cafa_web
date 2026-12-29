
<?php
require_once "admin-auth.php";
requireAdmin();
include "get_foods.php";
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Manage Foods | Bloom Café</title>
    <link rel="stylesheet" href="../css/manage-foods.css">
    <link rel="stylesheet" href="../css/admin-nav.css">
</head>

<body class="admin-tools-page">

<?php $adminActivePage = "foods"; include "admin-nav.php"; ?>

<div class="container">

    <div class="page-header">
        <h1>Manage Foods</h1>
        <p>Add and manage the food items available at Bloom Café.</p>
    </div>

    <?php
    $messages = [
        "added" => "Food was added successfully.",
        "updated" => "Food was updated successfully.",
        "deleted" => "Food was deleted successfully.",
        "archived" => "This food is in an existing order, so it was marked unavailable to preserve order history.",
        "delete-error" => "The food could not be deleted. Please try again or check the PHP error log."
    ];
    $status = $_GET["status"] ?? "";
    if (isset($messages[$status])):
    ?>
        <p role="status"><?= htmlspecialchars($messages[$status], ENT_QUOTES, "UTF-8") ?></p>
    <?php endif; ?>

    <div class="food-form-card">

        <h2>Add New Food</h2>

        <form action="add_food.php" method="POST" enctype="multipart/form-data">

            <div class="form-group">
                <label for="food_name">Food Name</label>
                <input
                    type="text"
                    id="food_name"
                    name="food_name"
                    placeholder="Enter food name"
                    maxlength="150"
                    required
                >
            </div>

            <div class="form-group">
                <label for="category_id">Category</label>
                <select id="category_id" name="category_id" required>
                    <option value="">Select Category</option>
                    <?php include "get_categories.php"; ?>
                </select>
            </div>

            <div class="form-group">
                <label for="description">Description</label>
                <textarea
                    id="description"
                    name="description"
                    placeholder="Enter food description"
                ></textarea>
            </div>

            <div class="form-row">

                <div class="form-group">
                    <label for="price">Price</label>
                    <input
                        type="number"
                        id="price"
                        name="price"
                        placeholder="Enter price"
                        step="0.01"
                        min="0"
                        max="99999999.99"
                        required
                    >
                </div>

                <div class="form-group">
                    <label for="is_available">Availability</label>
                    <select id="is_available" name="is_available" required>
                        <option value="1">Available</option>
                        <option value="0">Unavailable</option>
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
            </div>

            <button type="submit" class="submit-btn">
                Add Food
            </button>

        </form>

    </div>

    <div class="food-list-card">

        <h2>Food List</h2>

        <div class="table-wrapper">

            <table class="foods-table">

                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Food Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Availability</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>

                    <?php if (empty($foods)): ?>
                        <tr>
                            <td colspan="6">No foods have been added yet.</td>
                        </tr>
                    <?php endif; ?>

                    <?php foreach ($foods as $food): ?>

                        <tr>

                            <td>
                                <?= htmlspecialchars($food["food_id"], ENT_QUOTES, "UTF-8") ?>
                            </td>

                            <td>
                                <?= htmlspecialchars($food["food_name"], ENT_QUOTES, "UTF-8") ?>
                            </td>

                            <td>
                                <?= htmlspecialchars($food["category_name"], ENT_QUOTES, "UTF-8") ?>
                            </td>

                            <td>
                                <?= htmlspecialchars($food["price"], ENT_QUOTES, "UTF-8") ?> Birr
                            </td>

                            <td>
                                <?php if ($food["is_available"] == 1): ?>
                                    <span class="available">Available</span>
                                <?php else: ?>
                                    <span class="unavailable">Unavailable</span>
                                <?php endif; ?>
                            </td>

                            <td class="action-cell">

                                <a
                                    href="edit_food.php?id=<?= (int) $food["food_id"] ?>"
                                    class="edit-btn"
                                >Edit</a>

                                <form
                                    action="delete_food.php"
                                    method="POST"
                                    class="delete-form"
                                    onsubmit="return confirm('Are you sure you want to delete this food?');"
                                >

                                    <input
                                        type="hidden"
                                        name="food_id"
                                        value="<?= (int) $food["food_id"] ?>"
                                    >

                                    <button type="submit" class="delete-btn">
                                        Delete
                                    </button>

                                </form>

                            </td>

                        </tr>

                    <?php endforeach; ?>

                </tbody>

            </table>

        </div>

    </div>

</div>

</body>
</html>
