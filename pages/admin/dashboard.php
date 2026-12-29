<?php
require_once "../../Php/admin-auth.php";
requireAdmin();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#28494D">
    <title>Admin Dashboard | Bloom Café</title>
    <link rel="stylesheet" href="../../css/global.css">
    <link rel="stylesheet" href="../../css/admin.css?v=20261229-dashboard-finalstyle">
</head>
<body class="admin-page">
    <header class="admin-topbar">
        <a class="admin-brand" href="../index.html" aria-label="Bloom Café home">
            <span class="admin-brand-mark" aria-hidden="true">B</span>
            <span>Bloom <strong>CAFÉ</strong><small>ADMINISTRATION</small></span>
        </a>
        <nav class="admin-topbar-actions" aria-label="Admin pages">
            <a class="active" href="dashboard.php" aria-current="page">Dashboard</a>
            <a href="../../Php/manage-foods.php">Manage foods</a>
            <a href="../../Php/manage-orders.php">Manage orders</a>
            <a href="../index.html">View café <span aria-hidden="true">↗</span></a>
            <form action="../../Php/admin-logout.php" method="POST">
                <button class="admin-logout" type="submit">Sign out</button>
            </form>
        </nav>
    </header>

    <main class="admin-main">
        <section class="dashboard-heading" aria-labelledby="dashboardTitle">
            <div>
                <p class="admin-eyebrow">BLOOM CAFÉ · ADMINISTRATION</p>
                <h1 id="dashboardTitle">Welcome back</h1>
                <p class="heading-copy">Your café at a glance. Keep orders moving and your menu fresh.</p>
            </div>
            <div class="heading-actions">
                <div class="date-block">
                    <span>Today</span>
                    <time id="dashboardDate"></time>
                </div>
                <button class="refresh-button" id="refreshOrders" type="button">
                    <span aria-hidden="true">↻</span> Refresh data
                </button>
            </div>
        </section>

        <div class="dashboard-message" id="dashboardMessage" role="status" aria-live="polite" hidden></div>
        <div class="summary-caption">
            <span class="summary-live-dot" aria-hidden="true"></span>
            <span>LIVE DATABASE SUMMARY</span>
            <span class="summary-caption-divider" aria-hidden="true">·</span>
            <span id="dashboardUpdated">Loading…</span>
        </div>

        <section class="stats-grid" aria-label="Bloom Café summary">
            <article class="stat-card">
                <span class="stat-icon" aria-hidden="true">↗</span>
                <p>Total orders</p>
                <strong id="totalOrders">—</strong>
                <span>Saved in the database</span>
            </article>
            <article class="stat-card">
                <span class="stat-icon" aria-hidden="true">◷</span>
                <p>Pending</p>
                <strong id="pendingOrders">—</strong>
                <span>Waiting for staff</span>
            </article>
            <article class="stat-card">
                <span class="stat-icon" aria-hidden="true">✓</span>
                <p>In progress</p>
                <strong id="activeOrders">—</strong>
                <span>Confirmed, preparing, or ready</span>
            </article>
            <article class="stat-card">
                <span class="stat-icon" aria-hidden="true">✦</span>
                <p>Available foods</p>
                <strong id="availableFoods">—</strong>
                <span>Currently on the customer menu</span>
            </article>
        </section>

        <section class="dashboard-actions" aria-labelledby="actionsTitle">
            <div class="section-heading">
                <div>
                    <p class="admin-eyebrow">YOUR WORKSPACE</p>
                    <h2 id="actionsTitle">Where would you like to go?</h2>
                </div>
            </div>
            <div class="action-grid">
                <a class="action-card" href="../../Php/manage-orders.php">
                    <span class="action-icon orders-icon" aria-hidden="true">☷</span>
                    <span class="action-card-copy">
                        <strong>Manage orders</strong>
                        <span>Open customer orders, view their details, and update status.</span>
                    </span>
                    <span class="action-arrow" aria-hidden="true">→</span>
                </a>
                <a class="action-card" href="../../Php/manage-foods.php">
                    <span class="action-icon foods-icon" aria-hidden="true">✦</span>
                    <span class="action-card-copy">
                        <strong>Manage foods</strong>
                        <span>Add menu items, update prices, or change availability.</span>
                    </span>
                    <span class="action-arrow" aria-hidden="true">→</span>
                </a>
            </div>
        </section>

        <footer class="dashboard-footer">
            Bloom Café administration <span>·</span> Summary from the <strong>bloom_cafe</strong> database
        </footer>
    </main>

    <script src="../../js/admin.js?v=20261229-dashboard-finalstyle"></script>
</body>
</html>
