CREATE DATABASE crud_db;
USE crud_db;

CREATE TABLE products (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    title    VARCHAR(255),
    price    DECIMAL(10,2),
    taxes    DECIMAL(10,2),
    ads      DECIMAL(10,2),
    discount DECIMAL(10,2),
    total    DECIMAL(10,2),
    count    INT,
    category VARCHAR(100)
);