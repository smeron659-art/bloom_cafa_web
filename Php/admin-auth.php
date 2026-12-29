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
