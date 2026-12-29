<?php
include 'conn.php';
$pdo->exec("USE bloom_cafe");

$sql="CREATE TABLE categories (

    category_id INT AUTO_INCREMENT PRIMARY KEY,

    category_name VARCHAR(255) NOT NULL,

    description TEXT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

) ENGINE=InnoDB";


$pdo->exec($sql);

echo "Table is created successfully";
 
?>