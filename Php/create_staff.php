
<?php

require_once "conn.php";

$pdo->exec("USE bloom_cafe");


$sql = "CREATE TABLE IF NOT EXISTS staff (

    staff_id INT AUTO_INCREMENT PRIMARY KEY,

    staff_name VARCHAR(150) NOT NULL,

    username VARCHAR(100) NOT NULL UNIQUE,

    email VARCHAR(150) NOT NULL UNIQUE,

    password VARCHAR(255) NOT NULL,

    role VARCHAR(30) NOT NULL DEFAULT 'staff',

    is_active TINYINT(1) NOT NULL DEFAULT 1,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP

) ENGINE=InnoDB";

$pdo->exec($sql);
echo "Staff table created successfully!";

?>
