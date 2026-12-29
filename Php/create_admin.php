<?php

$remoteAddress = $_SERVER["REMOTE_ADDR"] ?? "";
if (!in_array($remoteAddress, ["127.0.0.1", "::1"], true)) {
    http_response_code(403);
    exit("Admin setup is available only from this computer.");
}

require_once __DIR__ . "/admin-auth.php";
require_once __DIR__ . "/conn.php";

if (!isset($_SESSION["admin_setup_token"])) {
    $_SESSION["admin_setup_token"] = bin2hex(random_bytes(32));
}

try {
    $pdo->exec("USE bloom_cafe");
    $setupAllowed = (int) $pdo->query("SELECT COUNT(*) FROM staff")->fetchColumn() === 0;
} catch (PDOException $e) {
    error_log("Bloom Cafe admin setup check failed: " . $e->getMessage());
    http_response_code(500);
    exit("Admin setup is unavailable. Check the XAMPP MySQL service and staff table.");
}

$message = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $submittedToken = $_POST["csrf_token"] ?? "";
    if (
        !is_string($submittedToken) ||
        !hash_equals($_SESSION["admin_setup_token"], $submittedToken)
    ) {
        http_response_code(403);
        exit("Invalid setup request. Reload the page and try again.");
    }

    if (!$setupAllowed) {
        $message = "A staff account already exists. Use the admin sign-in page.";
    } else {
        $staffName = trim((string) ($_POST["staff_name"] ?? ""));
        $username = trim((string) ($_POST["username"] ?? ""));
        $adminPassword = $_POST["password"] ?? "";

        if (
            $staffName === "" ||
            $username === "" ||
            !is_string($adminPassword) ||
            strlen($adminPassword) < 8
        ) {
            $message = "Enter a name, username, and password with at least 8 characters.";
        } else {
            try {
                $statement = $pdo->prepare(
                    "INSERT INTO staff
                        (staff_name, username, email, password, role, is_active)
                     VALUES
                        (:staff_name, :username, 'bloom@gmail.com', :password, 'admin', 1)"
                );
                $statement->execute([
                    ":staff_name" => $staffName,
                    ":username" => $username,
                    ":password" => password_hash($adminPassword, PASSWORD_DEFAULT)
                ]);
                $setupAllowed = false;
                $message = "Admin account created. Sign in with bloom@gmail.com and the password you chose.";
            } catch (PDOException $e) {
                error_log("Bloom Cafe admin creation failed: " . $e->getMessage());
                $message = "Could not create the account. Check that the username is not already in use.";
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Create First Admin | Bloom Café</title>
</head>
<body>
    <h1>Create the first admin account</h1>
    <p>Email: <strong>bloom@gmail.com</strong></p>

    <?php if ($message !== ""): ?>
        <p role="status"><?= htmlspecialchars($message, ENT_QUOTES, "UTF-8") ?></p>
    <?php endif; ?>

    <?php if ($setupAllowed): ?>
        <form method="POST">
            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION["admin_setup_token"], ENT_QUOTES, "UTF-8") ?>">
            <label>
                Admin name
                <input type="text" name="staff_name" autocomplete="name" required>
            </label>
            <br><br>
            <label>
                Username
                <input type="text" name="username" autocomplete="username" required>
            </label>
            <br><br>
            <label>
                Password (at least 8 characters)
                <input type="password" name="password" minlength="8" autocomplete="new-password" required>
            </label>
            <br><br>
            <button type="submit">Create Admin</button>
        </form>
    <?php else: ?>
        <p><a href="../pages/admin/login.html">Go to admin sign in</a></p>
    <?php endif; ?>
</body>
</html>
