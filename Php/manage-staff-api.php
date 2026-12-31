<?php

header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");

require_once __DIR__ . "/admin-auth.php";
requireMainAdmin();
require_once __DIR__ . "/conn.php";

try {
    $pdo->exec("USE bloom_cafe");
} catch (PDOException $e) {
    error_log("Bloom Cafe staff database selection failed: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Staff information is temporarily unavailable."
    ]);
    exit;
}

function staffApiRespond($status, $payload)
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

function staffInputText($input, $key)
{
    return isset($input[$key]) && is_string($input[$key])
        ? trim($input[$key])
        : "";
}

function staffTextLength($value)
{
    if (!preg_match_all("/./us", $value, $matches)) {
        return 0;
    }

    return count($matches[0]);
}

function staffValidRole($role)
{
    return in_array($role, ["admin", "cashier", "waiter"], true);
}

function staffFindById($pdo, $staffId)
{
    $statement = $pdo->prepare(
        "SELECT staff_id, is_main_admin, is_active
         FROM staff
         WHERE staff_id = :staff_id
         LIMIT 1"
    );
    $statement->execute([":staff_id" => $staffId]);
    return $statement->fetch();
}

function staffDuplicateExists($pdo, $username, $email, $staffId = null)
{
    $sql = "SELECT staff_id
            FROM staff
            WHERE (username = :username OR email = :email)";
    $parameters = [
        ":username" => $username,
        ":email" => $email
    ];

    if ($staffId !== null) {
        $sql .= " AND staff_id <> :staff_id";
        $parameters[":staff_id"] = $staffId;
    }

    $sql .= " LIMIT 1";
    $statement = $pdo->prepare($sql);
    $statement->execute($parameters);
    return (bool) $statement->fetch();
}

function staffDuplicateConstraint($exception)
{
    return isset($exception->errorInfo[1]) &&
        (int) $exception->errorInfo[1] === 1062;
}

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $conditions = [];
    $parameters = [];
    $searchValue = $_GET["search"] ?? "";
    $roleValue = $_GET["role"] ?? "";
    $statusValue = $_GET["status"] ?? "";
    $search = is_string($searchValue) ? trim($searchValue) : "";
    $role = is_string($roleValue) ? $roleValue : "";
    $status = is_string($statusValue) ? $statusValue : "";

    if (strlen($search) > 120) {
        $search = substr($search, 0, 120);
    }
    if ($search !== "") {
        $conditions[] = "(staff_name LIKE :staff_name
            OR username LIKE :username
            OR email LIKE :email)";
        $searchTerm = "%" . $search . "%";
        $parameters[":staff_name"] = $searchTerm;
        $parameters[":username"] = $searchTerm;
        $parameters[":email"] = $searchTerm;
    }
    if ($role !== "" && staffValidRole($role)) {
        $conditions[] = "role = :role";
        $parameters[":role"] = $role;
    }
    if ($status === "active" || $status === "inactive") {
        $conditions[] = "is_active = :is_active";
        $parameters[":is_active"] = $status === "active" ? 1 : 0;
    }

    $where = $conditions ? " WHERE " . implode(" AND ", $conditions) : "";
    try {
        $stats = $pdo->query(
            "SELECT
                COUNT(*) AS total_staff,
                COALESCE(SUM(is_active = 1), 0) AS active_staff,
                COALESCE(SUM(is_active = 0), 0) AS inactive_staff,
                COALESCE(SUM(role = 'admin'), 0) AS administrators
             FROM staff"
        )->fetch();

        $statement = $pdo->prepare(
            "SELECT staff_id, staff_name, username, email, role, is_active,
                    created_at, is_main_admin
             FROM staff" . $where . "
             ORDER BY staff_id DESC"
        );
        $statement->execute($parameters);
        $staff = $statement->fetchAll();

        foreach ($staff as &$member) {
            $member["staff_id"] = (int) $member["staff_id"];
            $member["is_active"] = (int) $member["is_active"];
            $member["is_main_admin"] = (int) $member["is_main_admin"];
        }
        unset($member);

        staffApiRespond(200, [
            "success" => true,
            "stats" => [
                "total" => (int) $stats["total_staff"],
                "active" => (int) $stats["active_staff"],
                "inactive" => (int) $stats["inactive_staff"],
                "admins" => (int) $stats["administrators"]
            ],
            "staff" => $staff
        ]);
    } catch (PDOException $e) {
        error_log("Bloom Cafe staff list failed: " . $e->getMessage());
        staffApiRespond(500, [
            "success" => false,
            "message" => "Staff information could not be loaded."
        ]);
    }
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Allow: GET, POST");
    staffApiRespond(405, [
        "success" => false,
        "message" => "Use GET to list staff or POST to update staff."
    ]);
}

$submittedToken = $_SERVER["HTTP_X_CSRF_TOKEN"] ?? "";
if (
    !isset($_SESSION["staff_csrf_token"]) ||
    !is_string($submittedToken) ||
    !hash_equals($_SESSION["staff_csrf_token"], $submittedToken)
) {
    staffApiRespond(403, [
        "success" => false,
        "message" => "This request could not be verified. Reload the page and try again."
    ]);
}

$rawInput = file_get_contents("php://input");
$input = json_decode($rawInput, true);
if (!is_array($input) || json_last_error() !== JSON_ERROR_NONE) {
    staffApiRespond(400, [
        "success" => false,
        "message" => "The request data is invalid."
    ]);
}

$action = staffInputText($input, "action");
$currentAdminId = (int) $_SESSION["admin_id"];

try {
    if ($action === "create") {
        $staffName = staffInputText($input, "staff_name");
        $username = staffInputText($input, "username");
        $email = staffInputText($input, "email");
        $password = isset($input["password"]) && is_string($input["password"])
            ? $input["password"]
            : "";
        $confirmPassword = isset($input["confirm_password"]) && is_string($input["confirm_password"])
            ? $input["confirm_password"]
            : "";
        $role = staffInputText($input, "role");

        if (
            $staffName === "" ||
            staffTextLength($staffName) > 150 ||
            $username === "" ||
            staffTextLength($username) > 100 ||
            $email === "" ||
            staffTextLength($email) > 150 ||
            !filter_var($email, FILTER_VALIDATE_EMAIL) ||
            !staffValidRole($role) ||
            strlen($password) < 8 ||
            strlen($password) > 4096 ||
            $password !== $confirmPassword
        ) {
            staffApiRespond(422, [
                "success" => false,
                "message" => "Enter valid staff details, a valid email, and matching passwords of at least 8 characters."
            ]);
        }
        if (staffDuplicateExists($pdo, $username, $email)) {
            staffApiRespond(409, [
                "success" => false,
                "message" => "That username or email is already in use."
            ]);
        }

        $statement = $pdo->prepare(
            "INSERT INTO staff
                (staff_name, username, email, password, role, is_active)
             VALUES
                (:staff_name, :username, :email, :password, :role, 1)"
        );
        $statement->execute([
            ":staff_name" => $staffName,
            ":username" => $username,
            ":email" => $email,
            ":password" => password_hash($password, PASSWORD_DEFAULT),
            ":role" => $role
        ]);

        staffApiRespond(201, [
            "success" => true,
            "message" => "Staff member added successfully."
        ]);
    }

    $staffId = filter_var($input["staff_id"] ?? null, FILTER_VALIDATE_INT);
    if (!$staffId || $staffId < 1) {
        staffApiRespond(400, [
            "success" => false,
            "message" => "A valid staff ID is required."
        ]);
    }

    $target = staffFindById($pdo, $staffId);
    if (!$target) {
        staffApiRespond(404, [
            "success" => false,
            "message" => "That staff account was not found."
        ]);
    }

    if ($action === "update") {
        $staffName = staffInputText($input, "staff_name");
        $username = staffInputText($input, "username");
        $email = staffInputText($input, "email");
        $role = staffInputText($input, "role");

        if (
            $staffName === "" ||
            staffTextLength($staffName) > 150 ||
            $username === "" ||
            staffTextLength($username) > 100 ||
            $email === "" ||
            staffTextLength($email) > 150 ||
            !filter_var($email, FILTER_VALIDATE_EMAIL) ||
            !staffValidRole($role) ||
            ((int) $target["is_main_admin"] === 1 && $role !== "admin")
        ) {
            staffApiRespond(422, [
                "success" => false,
                "message" => "Enter valid staff details. The main administrator must keep the Admin role."
            ]);
        }
        if (staffDuplicateExists($pdo, $username, $email, $staffId)) {
            staffApiRespond(409, [
                "success" => false,
                "message" => "That username or email is already in use."
            ]);
        }

        $statement = $pdo->prepare(
            "UPDATE staff
             SET staff_name = :staff_name,
                 username = :username,
                 email = :email,
                 role = :role
             WHERE staff_id = :staff_id"
        );
        $statement->execute([
            ":staff_name" => $staffName,
            ":username" => $username,
            ":email" => $email,
            ":role" => $role,
            ":staff_id" => $staffId
        ]);

        staffApiRespond(200, [
            "success" => true,
            "message" => "Staff information updated successfully."
        ]);
    }

    if ($action === "status") {
        $activeValue = $input["is_active"] ?? null;
        if (!in_array($activeValue, [0, 1, "0", "1"], true)) {
            staffApiRespond(422, [
                "success" => false,
                "message" => "Choose a valid account status."
            ]);
        }
        if ($staffId === $currentAdminId) {
            staffApiRespond(403, [
                "success" => false,
                "message" => "You cannot deactivate your own account."
            ]);
        }
        if ((int) $target["is_main_admin"] === 1) {
            staffApiRespond(403, [
                "success" => false,
                "message" => "The main administrator account cannot be deactivated."
            ]);
        }

        $statement = $pdo->prepare(
            "UPDATE staff SET is_active = :is_active WHERE staff_id = :staff_id"
        );
        $statement->execute([
            ":is_active" => (int) $activeValue,
            ":staff_id" => $staffId
        ]);
        staffApiRespond(200, [
            "success" => true,
            "message" => (int) $activeValue === 1
                ? "Staff account activated."
                : "Staff account deactivated."
        ]);
    }

    if ($action === "reset_password") {
        $password = isset($input["password"]) && is_string($input["password"])
            ? $input["password"]
            : "";
        $confirmPassword = isset($input["confirm_password"]) && is_string($input["confirm_password"])
            ? $input["confirm_password"]
            : "";
        if (
            strlen($password) < 8 ||
            strlen($password) > 4096 ||
            $password !== $confirmPassword
        ) {
            staffApiRespond(422, [
                "success" => false,
                "message" => "Enter matching passwords of at least 8 characters."
            ]);
        }

        $statement = $pdo->prepare(
            "UPDATE staff SET password = :password WHERE staff_id = :staff_id"
        );
        $statement->execute([
            ":password" => password_hash($password, PASSWORD_DEFAULT),
            ":staff_id" => $staffId
        ]);
        staffApiRespond(200, [
            "success" => true,
            "message" => "Staff password reset successfully."
        ]);
    }

    if ($action === "delete") {
        if ($staffId === $currentAdminId) {
            staffApiRespond(403, [
                "success" => false,
                "message" => "You cannot delete your own account."
            ]);
        }
        if ((int) $target["is_main_admin"] === 1) {
            staffApiRespond(403, [
                "success" => false,
                "message" => "The main administrator account cannot be deleted."
            ]);
        }
        if ((int) $target["is_active"] === 1) {
            staffApiRespond(409, [
                "success" => false,
                "message" => "Deactivate this account first. Deactivation is safer when you are unsure whether records depend on it."
            ]);
        }

        $statement = $pdo->prepare("DELETE FROM staff WHERE staff_id = :staff_id");
        $statement->execute([":staff_id" => $staffId]);
        staffApiRespond(200, [
            "success" => true,
            "message" => "Staff account deleted."
        ]);
    }

    staffApiRespond(400, [
        "success" => false,
        "message" => "Choose a valid staff action."
    ]);
} catch (PDOException $e) {
    error_log("Bloom Cafe staff update failed: " . $e->getMessage());

    if (staffDuplicateConstraint($e)) {
        staffApiRespond(409, [
            "success" => false,
            "message" => "That username or email is already in use."
        ]);
    }
    if ($action === "delete" && isset($e->errorInfo[1]) && (int) $e->errorInfo[1] === 1451) {
        staffApiRespond(409, [
            "success" => false,
            "message" => "This inactive account is linked to existing records and cannot be deleted. It remains inactive to preserve history."
        ]);
    }

    staffApiRespond(500, [
        "success" => false,
        "message" => "The staff request could not be completed."
    ]);
}
