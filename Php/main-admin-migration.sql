USE bloom_cafe;

ALTER TABLE staff
    ADD COLUMN is_main_admin TINYINT(1) NOT NULL DEFAULT 0;

UPDATE staff
SET is_main_admin = 0;

UPDATE staff
SET is_main_admin = 1
WHERE staff_id = 1
  AND email = 'bloom@gmail.com'
  AND role = 'admin'
  AND is_active = 1;

SELECT staff_id, staff_name, email, role, is_active, is_main_admin
FROM staff
WHERE is_main_admin = 1;
