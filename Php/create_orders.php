
<?php


require_once "conn.php";


$pdo->exec("USE bloom_cafe");
$sql = "CREATE TABLE IF NOT EXISTS orders (

    order_id INT AUTO_INCREMENT PRIMARY KEY,

    customer_name VARCHAR(150) NOT NULL,

    customer_phone VARCHAR(20) NOT NULL,

    order_type VARCHAR(20) NOT NULL,

    table_number VARCHAR(20) NULL,

    delivery_address TEXT NULL,

    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,

    order_status VARCHAR(30) NOT NULL DEFAULT 'Pending',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP

) ENGINE=InnoDB";


$pdo->exec($sql);

echo "Orders table created successfully!";

?>
