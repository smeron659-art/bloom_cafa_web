
<?php

require_once "conn.php";

$pdo->exec("USE bloom_cafe");

$sql = "SELECT category_id, category_name FROM categories";

$stmt = $pdo->query($sql);

$categories = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($categories as $category) {

    echo "<option value='" . htmlspecialchars($category['category_id']) . "'>";

    echo htmlspecialchars($category['category_name']);

    echo "</option>";

}

?>
