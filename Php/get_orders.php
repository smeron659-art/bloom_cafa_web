<?php

header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");

require_once "admin-auth.php";
requireAdmin();
require_once "conn.php";

try {
    $pdo->exec("USE bloom_cafe");
    $statement = $pdo->query(
        "SELECT
            COUNT(*) AS total_orders,
            COALESCE(SUM(order_status = 'Pending'), 0) AS pending_orders,
            COALESCE(SUM(order_status IN ('Confirmed', 'Preparing', 'Ready')), 0) AS active_orders,
            (SELECT COUNT(*) FROM foods WHERE is_available = 1) AS available_foods
         FROM orders"
    );
    $summary = $statement->fetch();

    echo json_encode([
        "success" => true,
        "database" => "bloom_cafe",
        "stats" => [
            "totalOrders" => (int) $summary["total_orders"],
            "pendingOrders" => (int) $summary["pending_orders"],
            "activeOrders" => (int) $summary["active_orders"],
            "availableFoods" => (int) $summary["available_foods"]
        ]
    ]);
} catch (PDOException $e) {
    error_log("Bloom Cafe dashboard summary failed: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "The dashboard could not read the order and food tables in bloom_cafe."
    ]);
}
