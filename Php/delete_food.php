<?php

require_once "admin-auth.php";
requireAdmin();
require_once "conn.php";
$pdo->exec("USE bloom_cafe");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    exit("Invalid request method.");
}

$foodId = filter_var($_POST["food_id"] ?? null, FILTER_VALIDATE_INT);
if (!$foodId) {
    http_response_code(400);
    exit("Invalid food ID.");
}

try {
    $pdo->beginTransaction();

    $foodStatement = $pdo->prepare(
        "SELECT food_id FROM foods WHERE food_id = :food_id FOR UPDATE"
    );
    $foodStatement->execute([":food_id" => $foodId]);
    if (!$foodStatement->fetch()) {
        $pdo->rollBack();
        http_response_code(404);
        exit("Food not found.");
    }

    $ordersStatement = $pdo->prepare(
        "SELECT COUNT(*) FROM order_items WHERE food_id = :food_id"
    );
    $ordersStatement->execute([":food_id" => $foodId]);
    if ((int) $ordersStatement->fetchColumn() > 0) {
        $archiveStatement = $pdo->prepare(
            "UPDATE foods SET is_available = 0 WHERE food_id = :food_id"
        );
        $archiveStatement->execute([":food_id" => $foodId]);
        $pdo->commit();
        header("Location: manage-foods.php?status=archived");
        exit;
    }

    $deleteStatement = $pdo->prepare(
        "DELETE FROM foods WHERE food_id = :food_id"
    );
    $deleteStatement->execute([":food_id" => $foodId]);
    $pdo->commit();
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    if ($e->getCode() === "23000") {
        try {
            $archiveStatement = $pdo->prepare(
                "UPDATE foods SET is_available = 0 WHERE food_id = :food_id"
            );
            $archiveStatement->execute([":food_id" => $foodId]);
            if ($archiveStatement->rowCount() > 0) {
                header("Location: manage-foods.php?status=archived");
                exit;
            }
        } catch (PDOException $archiveError) {
            error_log("Bloom Cafe food archive failed: " . $archiveError->getMessage());
        }
    }

    error_log("Bloom Cafe food deletion failed: " . $e->getMessage());
    header("Location: manage-foods.php?status=delete-error");
    exit;
}

header("Location: manage-foods.php?status=deleted");
exit;
