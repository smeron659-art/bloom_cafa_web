
<?php

header("Content-Type: application/json; charset=utf-8");

require_once "conn.php";

$pdo->exec("USE bloom_cafe");

try {

    $data = json_decode(file_get_contents("php://input"), true);

    if (!$data || !is_array($data)) {
        throw new Exception("Invalid order information.");
    }

    $customer = $data["customer"] ?? [];
    $items = $data["items"] ?? [];
    $orderType = $data["orderType"] ?? "";

    $customerName = trim(
        ($customer["firstName"] ?? "") . " " .
        ($customer["lastName"] ?? "")
    );

    $customerPhone = trim($customer["phone"] ?? "");

    if ($customerName === "" || $customerPhone === "") {
        throw new Exception("Customer name and phone are required.");
    }

    if (!in_array($orderType, ["Dine-In", "Delivery"], true)) {
        throw new Exception("Invalid order type.");
    }

    if (!is_array($items) || count($items) === 0) {
        throw new Exception("Your cart is empty.");
    }

    $tableNumber = null;
    $deliveryAddress = null;

    if ($orderType === "Dine-In") {

        $tableNumber = $data["tableNumber"] ?? "";

        if ($tableNumber === "") {
            throw new Exception("Please select a table.");
        }

    } else {

        $address = $data["deliveryAddress"] ?? [];

        $street = trim($address["street"] ?? "");
        $area = trim($address["area"] ?? "");
        $city = trim($address["city"] ?? "");
        $landmark = trim($address["landmark"] ?? "");
        $instructions = trim($address["instructions"] ?? "");

        if ($street === "" || $area === "" || $city === "") {
            throw new Exception("Please provide your delivery address.");
        }

        $deliveryAddress = "Street: " . $street .
            ", Area: " . $area .
            ", City: " . $city .
            ", Landmark: " . $landmark .
            ", Instructions: " . $instructions;
    }

    $pdo->beginTransaction();

    $totalAmount = 0;
    $orderItems = [];

    foreach ($items as $item) {

        $foodId = filter_var(
            $item["id"] ?? null,
            FILTER_VALIDATE_INT
        );

        $quantity = filter_var(
            $item["quantity"] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$foodId || !$quantity || $quantity <= 0) {
            throw new Exception("Invalid food or quantity.");
        }

        $sql = "SELECT food_id, food_name, price
                FROM foods
                WHERE food_id = :food_id
                AND is_available = 1";

        $stmt = $pdo->prepare($sql);

        $stmt->execute([
            ":food_id" => $foodId
        ]);

        $food = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$food) {
            throw new Exception("A selected food is unavailable.");
        }

        $unitPrice = (float) $food["price"];

        $subtotal = $unitPrice * $quantity;

        $totalAmount += $subtotal;

        $orderItems[] = [
            "food_id" => $foodId,
            "food_name" => $food["food_name"],
            "quantity" => $quantity,
            "unit_price" => $unitPrice,
            "subtotal" => $subtotal
        ];
    }

    $sql = "INSERT INTO orders
            (
                customer_name,
                customer_phone,
                order_type,
                table_number,
                delivery_address,
                total_amount,
                order_status
            )
            VALUES
            (
                :customer_name,
                :customer_phone,
                :order_type,
                :table_number,
                :delivery_address,
                :total_amount,
                :order_status
            )";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ":customer_name" => $customerName,
        ":customer_phone" => $customerPhone,
        ":order_type" => $orderType,
        ":table_number" => $tableNumber,
        ":delivery_address" => $deliveryAddress,
        ":total_amount" => $totalAmount,
        ":order_status" => "Pending"
    ]);

    $orderId = $pdo->lastInsertId();

    $sql = "INSERT INTO order_items
            (
                order_id,
                food_id,
                quantity,
                unit_price,
                subtotal
            )
            VALUES
            (
                :order_id,
                :food_id,
                :quantity,
                :unit_price,
                :subtotal
            )";

    $stmt = $pdo->prepare($sql);

    foreach ($orderItems as $item) {

        $stmt->execute([
            ":order_id" => $orderId,
            ":food_id" => $item["food_id"],
            ":quantity" => $item["quantity"],
            ":unit_price" => $item["unit_price"],
            ":subtotal" => $item["subtotal"]
        ]);
    }

    $pdo->commit();

    $confirmedItems = [];
    foreach ($orderItems as $item) {
        $confirmedItems[] = [
            "id" => $item["food_id"],
            "name" => $item["food_name"],
            "price" => $item["unit_price"],
            "quantity" => $item["quantity"]
        ];
    }

    echo json_encode([
        "success" => true,
        "message" => "Order placed successfully.",
        "order_id" => $orderId,
        "order" => [
            "customer" => $customer,
            "orderType" => $orderType,
            "tableNumber" => $tableNumber,
            "deliveryAddress" => $address ?? null,
            "items" => $confirmedItems,
            "totals" => [
                "subtotal" => $totalAmount,
                "delivery" => 0,
                "tax" => 0,
                "total" => $totalAmount
            ],
            "status" => "Pending",
            "date" => date(DATE_ATOM)
        ]
    ]);

} catch (Throwable $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    if ($e instanceof PDOException) {
        error_log("Bloom Cafe order save failed: " . $e->getMessage());
        http_response_code(500);
        $message = "The order could not be saved. Please try again.";
    } else {
        http_response_code(400);
        $message = $e->getMessage();
    }

    echo json_encode([
        "success" => false,
        "message" => $message
    ]);
}
?>
