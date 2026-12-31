<?php

header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
require_once __DIR__ . "/admin-auth.php";
requireMainAdmin();

if (!isset($_SESSION["staff_csrf_token"])) {
    $_SESSION["staff_csrf_token"] = bin2hex(random_bytes(32));
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#28494D">
    <title>Manage Staff | Bloom Café</title>
    <link rel="stylesheet" href="../css/admin-nav.css">
    <link rel="stylesheet" href="../css/manage-staff.css">
</head>
<body class="admin-tools-page manage-staff-page"
      data-csrf-token="<?= htmlspecialchars($_SESSION["staff_csrf_token"], ENT_QUOTES, "UTF-8") ?>"
      data-admin-id="<?= (int) $_SESSION["admin_id"] ?>">
    <?php $adminActivePage = "staff"; include __DIR__ . "/admin-nav.php"; ?>

    <main class="staff-container">
        <header class="staff-page-heading">
            <div>
                <p class="staff-eyebrow">BLOOM CAFÉ · ADMINISTRATION</p>
                <h1>Manage Staff</h1>
                <p>Review employee accounts and manage access to the café system.</p>
            </div>
            <button class="staff-primary-button" id="addStaffButton" type="button">＋ Add Staff</button>
        </header>

        <div class="staff-message" id="staffMessage" role="status" aria-live="polite" hidden></div>

        <section class="staff-stats" aria-label="Staff overview">
            <article class="staff-stat-card">
                <span>Total staff</span>
                <strong id="totalStaff">—</strong>
            </article>
            <article class="staff-stat-card">
                <span>Active</span>
                <strong id="activeStaff">—</strong>
            </article>
            <article class="staff-stat-card">
                <span>Inactive</span>
                <strong id="inactiveStaff">—</strong>
            </article>
            <article class="staff-stat-card">
                <span>Administrators</span>
                <strong id="adminStaff">—</strong>
            </article>
        </section>

        <section class="staff-list-card" aria-labelledby="staffListTitle">
            <div class="staff-list-heading">
                <div>
                    <p class="staff-eyebrow">TEAM DIRECTORY</p>
                    <h2 id="staffListTitle">Staff accounts</h2>
                </div>
                <span id="staffCount" class="staff-count">Loading staff…</span>
            </div>

            <div class="staff-filters">
                <label class="staff-search">
                    <span>Search</span>
                    <input id="staffSearch" type="search" placeholder="Name, username, or email" autocomplete="off">
                </label>
                <label>
                    <span>Role</span>
                    <select id="roleFilter">
                        <option value="">All roles</option>
                        <option value="admin">Admin</option>
                        <option value="cashier">Cashier</option>
                        <option value="waiter">Waiter</option>
                    </select>
                </label>
                <label>
                    <span>Status</span>
                    <select id="statusFilter">
                        <option value="">All statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </label>
            </div>

            <div class="staff-table-wrapper">
                <table class="staff-table">
                    <thead>
                        <tr>
                            <th scope="col">Staff ID</th>
                            <th scope="col">Staff Name</th>
                            <th scope="col">Username</th>
                            <th scope="col">Email</th>
                            <th scope="col">Role</th>
                            <th scope="col">Account Status</th>
                            <th scope="col">Created Date</th>
                            <th scope="col">Actions</th>
                        </tr>
                    </thead>
                    <tbody id="staffTableBody">
                        <tr><td colspan="8" class="staff-empty">Loading staff accounts…</td></tr>
                    </tbody>
                </table>
            </div>
        </section>
        <footer class="staff-footer">Bloom Café administration · Staff information from <strong>bloom_cafe</strong></footer>
    </main>

    <dialog class="staff-dialog" id="staffDialog" aria-labelledby="staffDialogTitle">
        <form id="staffForm">
            <div class="staff-dialog-heading">
                <div>
                    <p class="staff-eyebrow">STAFF ACCOUNT</p>
                    <h2 id="staffDialogTitle">Add Staff</h2>
                </div>
                <button class="staff-close-button" type="button" data-close-dialog="staffDialog" aria-label="Close">×</button>
            </div>
            <div class="staff-dialog-message" id="staffFormMessage" role="alert" hidden></div>
            <input type="hidden" id="staffId">
            <label>
                Staff Name
                <input type="text" id="staffName" maxlength="150" autocomplete="name" required>
            </label>
            <label>
                Username
                <input type="text" id="staffUsername" maxlength="100" autocomplete="username" required>
            </label>
            <label>
                Email
                <input type="email" id="staffEmail" maxlength="150" autocomplete="email" required>
            </label>
            <label>
                Role
                <select id="staffRole" required>
                    <option value="admin">Admin</option>
                    <option value="cashier">Cashier</option>
                    <option value="waiter">Waiter</option>
                </select>
            </label>
            <fieldset id="newStaffPasswords">
                <legend>Initial password</legend>
                <label>
                    Password
                    <input type="password" id="staffPassword" autocomplete="new-password" minlength="8">
                </label>
                <label>
                    Confirm Password
                    <input type="password" id="staffConfirmPassword" autocomplete="new-password" minlength="8">
                </label>
                <p class="staff-form-hint">Use at least 8 characters. Passwords are never shown after saving.</p>
            </fieldset>
            <div class="staff-dialog-actions">
                <button class="staff-secondary-button" type="button" data-close-dialog="staffDialog">Cancel</button>
                <button class="staff-primary-button" id="saveStaffButton" type="submit">Add Staff</button>
            </div>
        </form>
    </dialog>

    <dialog class="staff-dialog staff-detail-dialog" id="detailDialog" aria-labelledby="detailDialogTitle">
        <div class="staff-dialog-heading">
            <div>
                <p class="staff-eyebrow">STAFF PROFILE</p>
                <h2 id="detailDialogTitle">Staff details</h2>
            </div>
            <button class="staff-close-button" type="button" data-close-dialog="detailDialog" aria-label="Close">×</button>
        </div>
        <dl class="staff-detail-list" id="staffDetails"></dl>
        <div class="staff-dialog-actions">
            <button class="staff-secondary-button" type="button" data-close-dialog="detailDialog">Close</button>
        </div>
    </dialog>

    <dialog class="staff-dialog" id="passwordDialog" aria-labelledby="passwordDialogTitle">
        <form id="passwordForm">
            <div class="staff-dialog-heading">
                <div>
                    <p class="staff-eyebrow">ACCOUNT SECURITY</p>
                    <h2 id="passwordDialogTitle">Reset password</h2>
                </div>
                <button class="staff-close-button" type="button" data-close-dialog="passwordDialog" aria-label="Close">×</button>
            </div>
            <div class="staff-dialog-message" id="passwordFormMessage" role="alert" hidden></div>
            <input type="hidden" id="passwordStaffId">
            <label>
                New password
                <input type="password" id="resetPassword" autocomplete="new-password" minlength="8" required>
            </label>
            <label>
                Confirm new password
                <input type="password" id="confirmResetPassword" autocomplete="new-password" minlength="8" required>
            </label>
            <p class="staff-form-hint">Use at least 8 characters. The password will be securely hashed.</p>
            <div class="staff-dialog-actions">
                <button class="staff-secondary-button" type="button" data-close-dialog="passwordDialog">Cancel</button>
                <button class="staff-primary-button" type="submit">Reset password</button>
            </div>
        </form>
    </dialog>

    <script src="../js/manage-staff.js"></script>
</body>
</html>
