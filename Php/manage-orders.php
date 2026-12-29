
<?php

require_once "admin-auth.php";
requireAdmin();
require_once "conn.php";

$pdo->exec("USE bloom_cafe");

$sql = "SELECT * FROM orders ORDER BY created_at DESC";

$stmt = $pdo->query($sql);

$orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

?>

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Manage Orders | Bloom Café</title>
    <link rel="stylesheet" href="../css/manage-orders.css">
    <link rel="stylesheet" href="../css/admin-nav.css">
</head>

<body class="admin-tools-page">

<?php $adminActivePage = "orders"; include "admin-nav.php"; ?>

<div class="container">

    <div class="page-header">
        <h1>Manage Orders</h1>
        <p>View and manage customer orders at Bloom Café.</p>
    </div>

    <div class="orders-card">

        <h2>Customer Orders</h2>

        <div class="table-wrapper">

            <table class="orders-table">

                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Phone</th>
                        <th>Order Type</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Order Date</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>

                    <?php if (!empty($orders)): ?>

                        <?php foreach ($orders as $order): ?>

                            <tr>

                                <td>
                                    <?= htmlspecialchars($order["order_id"]) ?>
                                </td>

                                <td>
                                    <?= htmlspecialchars($order["customer_name"]) ?>
                                </td>

                                <td>
                                    <?= htmlspecialchars($order["customer_phone"]) ?>
                                </td>

                                <td>
                                    <?= htmlspecialchars($order["order_type"]) ?>
                                </td>

                                <td>
                                    <?= htmlspecialchars($order["total_amount"]) ?> Birr
                                </td>

                               <td>
    <span class="status <?= strtolower($order["order_status"]) ?>">
        <?= htmlspecialchars($order["order_status"]) ?>
    </span>
</td>

                                <td>
                                    <?= htmlspecialchars($order["created_at"]) ?>
                                </td>

                                <td>
                                    <a
                                        href="view-order.php?id=<?= (int)$order["order_id"] ?>"
                                        class="view-btn"
                                    >
                                        View
                                    </a>
                                </td>

                            </tr>

                        <?php endforeach; ?>

                    <?php else: ?>

                        <tr>
                            <td colspan="8">No orders found.</td>
                        </tr>

                    <?php endif; ?>

                </tbody>

            </table>

        </div>

    </div>

</div>

</body>
</html>
