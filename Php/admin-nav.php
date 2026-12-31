<?php
$adminActivePage = $adminActivePage ?? "";
?>
<header class="cafe-admin-nav">
    <a class="cafe-admin-brand" href="../pages/admin/dashboard.php">
        <span class="cafe-admin-mark" aria-hidden="true">B</span>
        <span>Bloom <strong>CAFÉ</strong><small>ADMINISTRATION</small></span>
    </a>
    <nav aria-label="Admin navigation">
        <a href="../pages/admin/dashboard.php"<?= $adminActivePage === "dashboard" ? ' class="active" aria-current="page"' : "" ?>>Dashboard</a>
        <a href="manage-foods.php"<?= $adminActivePage === "foods" ? ' class="active" aria-current="page"' : "" ?>>Manage foods</a>
        <a href="manage-orders.php"<?= $adminActivePage === "orders" ? ' class="active" aria-current="page"' : "" ?>>Manage orders</a>
        <?php if (!empty($_SESSION["admin_is_main"])): ?>
            <a href="manage-staff.php"<?= $adminActivePage === "staff" ? ' class="active" aria-current="page"' : "" ?>>Manage Staff</a>
        <?php endif; ?>
        <a class="cafe-admin-home" href="../pages/index.html">View café <span aria-hidden="true">↗</span></a>
        <form action="admin-logout.php" method="POST">
            <button class="cafe-admin-logout" type="submit">Sign out</button>
        </form>
    </nav>
</header>
