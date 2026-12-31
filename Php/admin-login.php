<?php

header("Content-Type: application/json; charset=utf-8");
require_once "admin-auth.php";
require_once "conn.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Use the sign-in form to log in."
    ]);
    exit;
}

$email = trim((string) ($_POST["email"] ?? ""));
$password = $_POST["password"] ?? "";

if ($email === "" || !is_string($password) || $password === "") {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Enter your administrator email and password."
    ]);
    exit;
}

try {
    $pdo->exec("USE bloom_cafe");
    $statement = $pdo->prepare(
        "SELECT staff_id, staff_name, email, password, role, is_main_admin
         FROM staff
         WHERE email = :email
           AND role = 'admin'
           AND is_active = 1
         LIMIT 1"
    );
    $statement->execute([":email" => $email]);
    $admin = $statement->fetch();

    if (!$admin || !password_verify($password, $admin["password"])) {
        http_response_code(401);
        echo json_encode([
            "success" => false,
            "message" => "Email or password is incorrect."
        ]);
        exit;
    }

    session_regenerate_id(true);
    $_SESSION["admin_id"] = (int) $admin["staff_id"];
    $_SESSION["admin_name"] = $admin["staff_name"];
    $_SESSION["admin_role"] = $admin["role"];
    $_SESSION["admin_is_main"] = (int) $admin["is_main_admin"] === 1;

    echo json_encode([
        "success" => true,
        "message" => "Signed in successfully."
    ]);
} catch (PDOException $e) {
    error_log("Bloom Cafe admin login failed: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Sign-in is temporarily unavailable. Check the XAMPP MySQL service."
    ]);
}
