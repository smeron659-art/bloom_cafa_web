<?php

header("Content-Type: application/json; charset=utf-8");

require_once "conn.php";
$pdo->exec("USE bloom_cafe");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Use the order tracking form to look up an order."
    ]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);
if (!is_array($data) ||
    !is_scalar($data["orderId"] ?? null) ||
    !is_scalar($data["phone"] ?? null)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Enter a valid order number and checkout phone number."
    ]);
    exit;
}

$orderNumber = trim((string) ($data["orderId"] ?? ""));
if (preg_match("/^BLM-(\\d+)$/i", $orderNumber, $matches)) {
    $orderNumber = $matches[1];
}

$orderId = filter_var($orderNumber, FILTER_VALIDATE_INT);
$phone = preg_replace("/\\D/", "", (string) ($data["phone"] ?? ""));
if (!$orderId || $phone === "") {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Enter a valid order number and checkout phone number."
    ]);
    exit;
}

try {
    $statement = $pdo->prepare(
        "SELECT order_id, customer_phone, order_type, table_number, total_amount,
                order_status, created_at, updated_at
         FROM orders
         WHERE order_id = :order_id"
    );
    $statement->execute([":order_id" => $orderId]);
    $order = $statement->fetch();

    $savedPhone = $order
        ? preg_replace("/\\D/", "", $order["customer_phone"])
        : "";
    if (!$order || !hash_equals($savedPhone, $phone)) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "We couldn't find an order with that number and phone combination."
        ]);
        exit;
    }

    $itemsStatement = $pdo->prepare(
        "SELECT foods.food_name, order_items.quantity,
                order_items.unit_price, order_items.subtotal
         FROM order_items
         JOIN foods ON foods.food_id = order_items.food_id
         WHERE order_items.order_id = :order_id"
    );
    $itemsStatement->execute([":order_id" => $orderId]);

    echo json_encode([
        "success" => true,
        "order" => [
            "orderId" => (int) $order["order_id"],
            "orderType" => $order["order_type"],
            "tableNumber" => $order["table_number"],
            "status" => $order["order_status"],
            "total" => $order["total_amount"],
            "createdAt" => $order["created_at"],
            "updatedAt" => $order["updated_at"],
            "items" => $itemsStatement->fetchAll()
        ]
    ]);
} catch (PDOException $e) {
    error_log("Bloom Cafe order tracking failed: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Order status could not be loaded. Please try again."
    ]);
}
