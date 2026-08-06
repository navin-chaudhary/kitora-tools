-- Run this in MySQL Workbench while connected as root
-- (Query → Execute All or click the lightning bolt)

CREATE DATABASE IF NOT EXISTS `devtools`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- App user (matches .env DATABASE_URL)
CREATE USER IF NOT EXISTS 'devtools'@'localhost' IDENTIFIED BY 'devtools';
CREATE USER IF NOT EXISTS 'devtools'@'127.0.0.1' IDENTIFIED BY 'devtools';
CREATE USER IF NOT EXISTS 'devtools'@'%' IDENTIFIED BY 'devtools';

GRANT ALL PRIVILEGES ON `devtools`.* TO 'devtools'@'localhost';
GRANT ALL PRIVILEGES ON `devtools`.* TO 'devtools'@'127.0.0.1';
GRANT ALL PRIVILEGES ON `devtools`.* TO 'devtools'@'%';

FLUSH PRIVILEGES;

SELECT 'devtools database + user ready' AS status;
SHOW DATABASES LIKE 'devtools';
