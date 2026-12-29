
<?php


require_once "conn.php";


$pdo->exec("USE bloom_cafe");

$sql = "CREATE TABLE IF NOT EXISTS order_items (

    order_item_id INT AUTO_INCREMENT PRIMARY KEY,

    order_id INT NOT NULL,

    food_id INT NOT NULL,

    quantity INT NOT NULL,

    unit_price DECIMAL(10,2) NOT NULL,

    subtotal DECIMAL(10,2) NOT NULL,

    FOREIGN KEY (order_id)
        REFERENCES orders(order_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    FOREIGN KEY (food_id)
        REFERENCES foods(food_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

) ENGINE=InnoDB";


$pdo->exec($sql);

echo "Order items table created successfully!";

?>
