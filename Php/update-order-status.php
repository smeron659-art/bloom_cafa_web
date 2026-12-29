
<?php

require_once "admin-auth.php";
requireAdmin();
require_once "conn.php";

$pdo->exec("USE bloom_cafe");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    if (strpos($_SERVER["HTTP_ACCEPT"] ?? "", "application/json") !== false) {
        header("Content-Type: application/json; charset=utf-8");
        echo json_encode(["success" => false, "message" => "Invalid request method."]);
        exit;
    }
    exit("Invalid request method.");
}

$orderId = filter_var($_POST["order_id"] ?? null, FILTER_VALIDATE_INT);
$orderStatus = $_POST["order_status"] ?? "";
$allowedStatuses = [
    "Pending",
    "Confirmed",
    "Preparing",
    "Ready",
    "Completed",
    "Cancelled"
];

if (!$orderId || !in_array($orderStatus, $allowedStatuses, true)) {
    http_response_code(400);
    if (strpos($_SERVER["HTTP_ACCEPT"] ?? "", "application/json") !== false) {
        header("Content-Type: application/json; charset=utf-8");
        echo json_encode(["success" => false, "message" => "Invalid order ID or status."]);
        exit;
    }
    exit("Invalid order ID or status.");
}

$statement = $pdo->prepare(
    "UPDATE orders
     SET order_status = :order_status,
         updated_at = CURRENT_TIMESTAMP
     WHERE order_id = :order_id"
);
$statement->execute([
    ":order_status" => $orderStatus,
    ":order_id" => $orderId
]);

if (strpos($_SERVER["HTTP_ACCEPT"] ?? "", "application/json") !== false) {
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode([
        "success" => true,
        "orderId" => $orderId,
        "status" => $orderStatus
    ]);
    exit;
}

header("Location: view-order.php?id=" . $orderId);
exit;
