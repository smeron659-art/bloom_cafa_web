<?php

if (session_status() !== PHP_SESSION_ACTIVE) {
    ini_set("session.use_strict_mode", "1");

    $isHttps = isset($_SERVER["HTTPS"]) &&
        $_SERVER["HTTPS"] !== "" &&
        strtolower($_SERVER["HTTPS"]) !== "off";

    session_set_cookie_params([
        "lifetime" => 0,
        "path" => "/",
        "secure" => $isHttps,
        "httponly" => true,
        "samesite" => "Lax"
    ]);
    session_start();
}

function requireAdmin()
{
    if (
        isset($_SESSION["admin_id"], $_SESSION["admin_role"]) &&
        $_SESSION["admin_role"] === "admin"
    ) {
        return;
    }

    $acceptsJson = strpos($_SERVER["HTTP_ACCEPT"] ?? "", "application/json") !== false;
    if ($acceptsJson) {
        http_response_code(401);
        header("Content-Type: application/json; charset=utf-8");
        echo json_encode([
            "success" => false,
            "message" => "Please sign in with an administrator account."
        ]);
        exit;
    }

    $scriptDirectory = str_replace("\\", "/", dirname($_SERVER["SCRIPT_NAME"] ?? ""));
    $projectRoot = preg_replace("#/(?:Php|pages/admin)$#", "", $scriptDirectory);
    $loginUrl = rtrim($projectRoot, "/") . "/pages/admin/login.html";
    header("Location: " . $loginUrl);
    exit;
}

function requireMainAdmin()
{
    requireAdmin();
    require_once __DIR__ . "/conn.php";

    try {
        $pdo->exec("USE bloom_cafe");
        $statement = $pdo->prepare(
            "SELECT staff_id
             FROM staff
             WHERE staff_id = :staff_id
               AND role = 'admin'
               AND is_active = 1
               AND is_main_admin = 1
             LIMIT 1"
        );
        $statement->execute([
            ":staff_id" => (int) $_SESSION["admin_id"]
        ]);

        if (!$statement->fetch()) {
            adminAuthDeny(403, "Only the main administrator can manage staff.");
        }
        $_SESSION["admin_is_main"] = true;
    } catch (PDOException $e) {
        error_log("Bloom Cafe main administrator authorization failed: " . $e->getMessage());
        adminAuthDeny(500, "Staff authorization is temporarily unavailable.");
    }
}

function adminAuthDeny($status, $message)
{
    http_response_code($status);

    $acceptsJson = strpos($_SERVER["HTTP_ACCEPT"] ?? "", "application/json") !== false;
    if ($acceptsJson) {
        header("Content-Type: application/json; charset=utf-8");
        echo json_encode([
            "success" => false,
            "message" => $message
        ]);
        exit;
    }

    header("Content-Type: text/plain; charset=utf-8");
    exit($message);
}
