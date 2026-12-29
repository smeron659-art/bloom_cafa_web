
<?php

require_once "admin-auth.php";
requireAdmin();
require_once "conn.php";

$pdo->exec("USE bloom_cafe");

if (!isset($_GET["id"]) || !is_numeric($_GET["id"])) {
    die("Invalid order ID.");
}

$order_id = (int) $_GET["id"];

$sql = "SELECT * FROM orders WHERE order_id = :order_id";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    ":order_id" => $order_id
]);

$order = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$order) {
    die("Order not found.");
}

$sql = "SELECT
            order_items.order_item_id,
            foods.food_name,
            order_items.quantity,
            order_items.unit_price,
            order_items.subtotal
        FROM order_items
        JOIN foods
        ON order_items.food_id = foods.food_id
        WHERE order_items.order_id = :order_id";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    ":order_id" => $order_id
]);

$order_items = $stmt->fetchAll(PDO::FETCH_ASSOC);

?>

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>View Order | Bloom Café</title>
    <link rel="stylesheet" href="../css/manage-orders.css">
    <link rel="stylesheet" href="../css/admin-nav.css">
</head>

<body class="admin-tools-page">

<?php $adminActivePage = "orders"; include "admin-nav.php"; ?>

<div class="container">

    <div class="page-header">
        <h1>Order Details</h1>
        <p>View customer and ordered food information.</p>
    </div>

    <div class="orders-card">

        <h2>Customer Information</h2>

        <p>Order ID: <?= htmlspecialchars($order["order_id"]) ?></p>
        <p>Customer: <?= htmlspecialchars($order["customer_name"]) ?></p>
        <p>Phone: <?= htmlspecialchars($order["customer_phone"]) ?></p>
        <p>Order Type: <?= htmlspecialchars($order["order_type"]) ?></p>
        <p>Table Number: <?= htmlspecialchars($order["table_number"] ?? "") ?></p>
        <p>Delivery Address: <?= htmlspecialchars($order["delivery_address"] ?? "") ?></p>
        <p>Total Amount: <?= htmlspecialchars($order["total_amount"]) ?> Birr</p>
    <form action="update-order-status.php" method="POST">

    <input
        type="hidden"
        name="order_id"
        value="<?= (int)$order["order_id"] ?>"
    >

    <label for="order_status">Update Order Status</label>

    <select name="order_status" id="order_status" required>

        <?php
        $statuses = [
            "Pending",
            "Confirmed",
            "Preparing",
            "Ready",
            "Completed",
            "Cancelled"
        ];
        ?>

        <?php foreach ($statuses as $status): ?>

            <option
                value="<?= htmlspecialchars($status) ?>"
                <?= $order["order_status"] == $status ? "selected" : "" ?>
            >
                <?= htmlspecialchars($status) ?>
            </option>

        <?php endforeach; ?>

    </select>

    <button type="submit">Update Status</button>

</form>

        <h2>Ordered Foods</h2>

        <div class="table-wrapper">

            <table class="orders-table">

                <thead>
                    <tr>
                        <th>Food Name</th>
                        <th>Quantity</th>
                        <th>Unit Price</th>
                        <th>Subtotal</th>
                    </tr>
                </thead>

                <tbody>

                    <?php if (!empty($order_items)): ?>

                        <?php foreach ($order_items as $item): ?>

                            <tr>
                                <td><?= htmlspecialchars($item["food_name"]) ?></td>
                                <td><?= htmlspecialchars($item["quantity"]) ?></td>
                                <td><?= htmlspecialchars($item["unit_price"]) ?> Birr</td>
                                <td><?= htmlspecialchars($item["subtotal"]) ?> Birr</td>
                            </tr>

                        <?php endforeach; ?>

                    <?php else: ?>

                        <tr>
                            <td colspan="4">No food items found.</td>
                        </tr>

                    <?php endif; ?>

                </tbody>

            </table>

        </div>

        <a href="manage-orders.php" class="view-btn">Back to Orders</a>

    </div>

</div>

</body>
</html>
