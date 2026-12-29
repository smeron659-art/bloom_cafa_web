
<?php
require_once "conn.php";

$pdo->exec("USE bloom_cafe");


$sql = "CREATE TABLE IF NOT EXISTS foods (

    food_id INT AUTO_INCREMENT PRIMARY KEY,

    category_id INT NOT NULL,

    food_name VARCHAR(150) NOT NULL,

    description TEXT NULL,

    price DECIMAL(10,2) NOT NULL,

    image VARCHAR(255) NULL,

    is_available TINYINT(1) NOT NULL DEFAULT 1,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (category_id)
        REFERENCES categories(category_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

) ENGINE=InnoDB";

$pdo->exec($sql);
echo "Foods table created successfully!";

?>
